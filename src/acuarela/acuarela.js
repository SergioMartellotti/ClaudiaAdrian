// El agua sobre la tinta.
//
// La portada es una acuarela de Claudia separada en dos capas: la línea y el color.
// Cada gota calcula cuánto tarda el agua en llegar a cada punto del papel. Los trazos de
// tinta frenan el agua, por eso el pigmento llena una forma hasta su contorno antes de
// pasar a la siguiente. El mapa de llegadas se calcula en la CPU (pocas celdas, solo
// cuando cae una gota) y el shader pinta lo que ya se mojó.

const ANCHO = 360; // celdas de la grilla de agua
const NUNCA = 1e6;

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 salida;
uniform sampler2D tinta, color, silueta, llegada;
uniform vec2 grilla; uniform float ahora;

float azar(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azar(i), azar(i + vec2(1,0)), f.x), mix(azar(i + vec2(0,1)), azar(i + vec2(1,1)), f.x), f.y);
}
float papel(vec2 p){ return ruido(p) * .5 + ruido(p * 2.3) * .3 + ruido(p * 5.1) * .2; }

// x: cuánto se mojó (0 a 1), y: hace cuánto. Se interpola lo mojado, no el tiempo.
vec2 agua(vec2 u){
  vec2 q = u * grilla - .5; ivec2 i = ivec2(floor(q)); vec2 f = fract(q); ivec2 m = ivec2(grilla) - 1;
  vec2 s = vec2(0.0);
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
    float t = ahora - texelFetch(llegada, clamp(i + ivec2(x, y), ivec2(0), m), 0).r;
    float w = (x == 0 ? 1.0 - f.x : f.x) * (y == 0 ? 1.0 - f.y : f.y);
    s += w * vec2(smoothstep(0.0, .30, t), clamp(t, 0.0, 9.0));
  }
  return s;
}

void main(){
  float grano = papel(uv * grilla * .55);
  vec2 corre = (vec2(papel(uv * grilla * .21 + 7.0), papel(uv * grilla * .21 + 31.0)) - .5) * 5.0 / grilla;
  vec2 a = agua(uv + corre);
  float m = smoothstep(.30, .62, a.x + (grano - .5) * .55);
  float linea = texture(tinta, uv).r;
  vec3 c = texture(color, uv).rgb;
  float seco = smoothstep(.2, 4.5, a.y);
  float orilla = 4.0 * m * (1.0 - m) + (1.0 - smoothstep(0.0, .9, a.y)) * m * .8;
  vec3 mojado = c * mix(vec3(1.0), c, .75);           // el pigmento mojado es más hondo
  c = mix(mojado, c, seco) * (1.0 - .16 * orilla * (1.0 - seco));
  c *= mix(1.0, linea, .8);
  vec3 r = mix(vec3(linea), c, m);
  float s = texture(silueta, uv).r * smoothstep(0.0, .012, uv.x);
  salida = vec4(r * s, s);
}`;

const cargar = (src) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

function leerGris(img, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data;
  const g = new Float32Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = d[i * 4] / 255;
  return g;
}

/** Montículo binario mínimo: saca siempre la celda que el agua alcanza primero. */
class Frente {
  constructor() {
    this.k = [];
    this.v = [];
  }
  get vacio() {
    return this.k.length === 0;
  }
  poner(clave, valor) {
    const { k, v } = this;
    let i = k.push(clave) - 1;
    v.push(valor);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (k[p] <= clave) break;
      k[i] = k[p];
      v[i] = v[p];
      i = p;
    }
    k[i] = clave;
    v[i] = valor;
  }
  sacar() {
    const { k, v } = this;
    const r = [k[0], v[0]];
    const uk = k.pop();
    const uv = v.pop();
    const n = k.length;
    if (n) {
      let i = 0;
      for (;;) {
        let h = i * 2 + 1;
        if (h >= n) break;
        if (h + 1 < n && k[h + 1] < k[h]) h++;
        if (k[h] >= uk) break;
        k[i] = k[h];
        v[i] = v[h];
        i = h;
      }
      k[i] = uk;
      v[i] = uv;
    }
    return r;
  }
}

export async function crearAcuarela(lienzo, imagenes, alCubrir, alPintar) {
  const gl = lienzo.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!alPintar });
  if (!gl) return null;

  const [tinta, color, silueta] = await Promise.all([imagenes.tinta, imagenes.color, imagenes.silueta].map(cargar));
  const W = ANCHO;
  const H = Math.round((ANCHO * tinta.naturalHeight) / tinta.naturalWidth);

  // Costo de mojar cada celda: papel liso, barato; trazo de tinta, caro.
  const fino = leerGris(tinta, W * 3, H * 3);
  const adentro = leerGris(silueta, W, H);
  const costo = new Float32Array(W * H);
  let celdas = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let min = 1;
      for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) min = Math.min(min, fino[(y * 3 + b) * W * 3 + x * 3 + a]);
      const i = y * W + x;
      const dentro = adentro[i] > 0.5;
      if (dentro) celdas++;
      costo[i] = (dentro ? 1 : 5) * (0.75 + Math.random() * 0.5) + (1 - min) * 15;
    }

  // ── WebGL ──
  const sombra = (tipo, src) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sombra(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sombra(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  const textura = (n, nombre, img) => {
    gl.activeTexture(gl.TEXTURE0 + n);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(prog, nombre), n);
    if (!img) {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      return;
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };
  textura(0, 'tinta', tinta);
  textura(1, 'color', color);
  textura(2, 'silueta', silueta);
  textura(3, 'llegada', null);
  gl.uniform2f(gl.getUniformLocation(prog, 'grilla'), W, H);
  const uAhora = gl.getUniformLocation(prog, 'ahora');

  // ── El agua ──
  const llegada = new Float32Array(W * H).fill(NUNCA);
  let sucio = true;
  let cuadro = 0;
  let ultima = -100; // momento en que se moja la última celda en camino
  let medida = 0;
  let cubierto = 0;
  const inicio = performance.now();
  const ahora = () => (performance.now() - inicio) / 1000;

  function pintar() {
    if (sucio) {
      gl.activeTexture(gl.TEXTURE3);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, W, H, 0, gl.RED, gl.FLOAT, llegada);
      sucio = false;
    }
    const t = ahora();
    gl.uniform1f(uAhora, t);
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    alPintar?.();
    if (t - medida > 0.18) {
      medida = t;
      let n = 0;
      for (let i = 0; i < llegada.length; i++) if (llegada[i] < t && adentro[i] > 0.5) n++;
      cubierto = n / celdas;
      alCubrir?.(cubierto);
    }
  }
  function girar() {
    pintar();
    cuadro = ahora() - ultima < 5 ? requestAnimationFrame(girar) : 0; // 5 s: lo que tarda en secar
  }
  const despertar = () => {
    if (!cuadro) cuadro = requestAnimationFrame(girar);
  };

  /** Cae una gota en (x, y), de 0 a 1 sobre el dibujo. `agua` es hasta dónde llega. */
  function gota(x, y, agua = 60, demora = 0) {
    const cx = Math.floor(x * W);
    const cy = Math.floor(y * H);
    if (cx < 1 || cy < 1 || cx >= W - 1 || cy >= H - 1) return;
    const t0 = ahora() + demora;
    const dist = new Map([[cy * W + cx, 0]]);
    const frente = new Frente();
    frente.poner(0, cy * W + cx);
    while (!frente.vacio) {
      const [d, i] = frente.sacar();
      if (d > agua) break;
      if (d > dist.get(i)) continue;
      const t = t0 + (d / 42) * (0.55 + (0.9 * d) / (d + 70)); // arranca rápido y se frena
      if (t < llegada[i]) {
        llegada[i] = t;
        if (t > ultima) ultima = t;
      }
      const px = i % W;
      const py = (i / W) | 0;
      for (let b = -1; b <= 1; b++)
        for (let a = -1; a <= 1; a++) {
          if ((!a && !b) || px + a < 0 || px + a >= W || py + b < 0 || py + b >= H) continue;
          const j = i + b * W + a;
          let c = costo[j];
          if (a && b) c = 1.414 * Math.max(c, Math.min(costo[i + a], costo[i + b * W])); // no se cuela en diagonal
          const nd = d + c;
          if (nd > agua) {
            // Sin fuerza para cruzar el trazo, igual llega a tocarlo: no queda un filo blanco.
            if (costo[j] > 4 && t + 0.1 < llegada[j]) llegada[j] = t + 0.1;
          } else if (nd < (dist.get(j) ?? NUNCA)) {
            dist.set(j, nd);
            frente.poner(nd, j);
          }
        }
    }
    sucio = true;
    despertar();
  }

  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(lienzo.clientWidth * dpr);
    const h = Math.round(lienzo.clientHeight * dpr);
    if (w && h && (w !== lienzo.width || h !== lienzo.height)) {
      lienzo.width = w;
      lienzo.height = h;
      pintar();
    }
  }
  const ro = new ResizeObserver(medir);
  ro.observe(lienzo);
  medir();

  return {
    gota,
    /** Deja el dibujo en tinta, sin color. */
    secar() {
      llegada.fill(NUNCA);
      ultima = ahora();
      sucio = true;
      despertar();
    },
    /** Muestra de una vez lo que ya se mojó, sin animación. */
    quieto() {
      for (let i = 0; i < llegada.length; i++) if (llegada[i] < NUNCA) llegada[i] = -20;
      sucio = true;
      pintar();
    },
    destruir() {
      ro.disconnect();
      cancelAnimationFrame(cuadro);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
