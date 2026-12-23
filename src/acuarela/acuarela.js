// El agua sobre la tinta.
//
// La portada es una acuarela de Claudia separada en dos capas: la línea y el color.
// Cada gota calcula cuánto tarda el agua en llegar a cada punto del papel. Los trazos de
// tinta frenan el agua, por eso el pigmento llena una forma hasta su contorno antes de
// pasar a la siguiente. El mapa de llegadas se calcula en la CPU (pocas celdas, solo
// cuando cae una gota) y el shader pinta lo que ya se mojó.
//
//   crearAgua      el mapa de llegadas
//   PINTURA        el shader; lo usan la portada y el cuadro de la muestra
//   crearAcuarela  las dos cosas en un lienzo propio, para la portada

const ANCHO = 360; // celdas de la grilla de agua
const NUNCA = 1e6;
const SECADO = 5; // segundos que tarda en secar lo último que se mojó

/** Define `vec4 acuarela(vec2 u)`: color y transparencia del papel en u, desde arriba a la izquierda. */
export const PINTURA = `
uniform highp sampler2D tinta, color, silueta, llegada;
uniform vec2 grilla; uniform float ahora;

float azar(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azar(i), azar(i + vec2(1,0)), f.x), mix(azar(i + vec2(0,1)), azar(i + vec2(1,1)), f.x), f.y);
}
float papel(vec2 p){ return ruido(p) * .6 + ruido(p * 2.3) * .3 + ruido(p * 5.1) * .1; }
vec4 pesos(float t){ return vec4((1.0 - t) * (1.0 - t) * (1.0 - t), 4.0 + t * t * (3.0 * t - 6.0), 1.0 + 3.0 * t * (1.0 + t - t * t), t * t * t) / 6.0; }

// x: cuánto se mojó (0 a 1), y: hace cuánto. Promedia las 16 celdas de alrededor, así la
// orilla sale curva, como la de una mancha, y no escalonada como la grilla.
vec2 agua(vec2 u){
  vec2 q = u * grilla - .5; ivec2 i = ivec2(floor(q)); ivec2 m = ivec2(grilla) - 1;
  vec4 a = pesos(fract(q.x)), b = pesos(fract(q.y));
  vec2 s = vec2(0.0);
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    float t = ahora - texelFetch(llegada, clamp(i + ivec2(x, y) - 1, ivec2(0), m), 0).r;
    s += a[x] * b[y] * vec2(smoothstep(0.0, .30, t), clamp(t, 0.0, 9.0));
  }
  return vec2(s.x, s.y / max(s.x, .05));
}

vec4 acuarela(vec2 u){
  float grano = papel(u * grilla * .3);
  vec2 corre = (vec2(papel(u * grilla * .16 + 7.0), papel(u * grilla * .16 + 31.0)) - .5) * 6.0 / grilla;
  vec2 a = agua(u + corre);
  float m = smoothstep(.36, .54, a.x + (grano - .5) * .3);
  float linea = texture(tinta, u).r;
  vec3 c = texture(color, u).rgb;
  float seco = smoothstep(.2, 4.5, a.y);
  float orilla = m * (1.0 - smoothstep(.5, .97, a.x)); // el pigmento se junta donde el agua se frena
  vec3 mojado = c * mix(vec3(1.0), c, .75);            // y mojado es más hondo
  c = mix(mojado, c, seco) * (1.0 - orilla * mix(.26, .1, seco));
  c *= mix(1.0, linea, .8);
  return vec4(mix(vec3(linea), c, m), texture(silueta, u).r * smoothstep(0.0, .012, u.x));
}`;

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
${PINTURA}
in vec2 uv; out vec4 salida;
void main(){ salida = acuarela(uv); salida.rgb *= salida.a; }`;

const cargar = (src) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

/** Le devuelve el turno al navegador, para que atienda un toque o dibuje entre dos cuentas largas. */
const respiro = () => new Promise((r) => setTimeout(r));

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
    this.clave = 0; // la de la última celda que salió
  }
  vaciar() {
    this.k.length = this.v.length = 0;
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
    const primera = v[0];
    this.clave = k[0];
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
    return primera;
  }
}

/** Por dónde y cuándo corre el agua sobre el papel. Recibe la línea y la silueta, ya cargadas. */
export function crearAgua(tinta, silueta) {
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

  const llegada = new Float32Array(W * H).fill(NUNCA); // en qué segundo se moja cada celda
  const dist = new Float64Array(W * H);
  const frente = new Frente();
  const inicio = performance.now();
  const ahora = () => (performance.now() - inicio) / 1000;
  let ultima = -100; // cuándo se moja la última celda en camino

  const agua = {
    W, H, llegada, ahora,
    version: 0, // cambia cada vez que cambia el mapa
    /** Todavía hay algo mojándose o secándose. */
    corre: () => ahora() - ultima < SECADO,
    /** Parte del dibujo que ya tiene color, de 0 a 1. */
    cubierto() {
      const t = ahora();
      let n = 0;
      for (let i = 0; i < llegada.length; i++) if (llegada[i] < t && adentro[i] > 0.5) n++;
      return n / celdas;
    },
    /** Cae una gota en (x, y), de 0 a 1 sobre el dibujo. `alcance` es hasta dónde llega. */
    gota(x, y, alcance = 60, demora = 0) {
      const cx = Math.floor(x * W);
      const cy = Math.floor(y * H);
      if (cx < 1 || cy < 1 || cx >= W - 1 || cy >= H - 1) return;
      const t0 = ahora() + demora;
      dist.fill(NUNCA);
      dist[cy * W + cx] = 0;
      frente.vaciar();
      frente.poner(0, cy * W + cx);
      while (frente.k.length) {
        const i = frente.sacar();
        const d = frente.clave;
        if (d > alcance) break;
        if (d > dist[i]) continue;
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
            if (nd > alcance) {
              // Sin fuerza para cruzar el trazo, igual llega a tocarlo: no queda un filo blanco.
              if (costo[j] > 4 && t + 0.1 < llegada[j]) llegada[j] = t + 0.1;
            } else if (nd < dist[j]) {
              dist[j] = nd;
              frente.poner(nd, j);
            }
          }
      }
      agua.version++;
    },
    /** Deja el dibujo en tinta, sin color. */
    secar() {
      llegada.fill(NUNCA);
      ultima = ahora();
      agua.version++;
    },
    /** Muestra de una vez lo que ya se mojó, sin animación. */
    quieto() {
      for (let i = 0; i < llegada.length; i++) if (llegada[i] < NUNCA) llegada[i] = -20;
      agua.version++;
    },
  };
  return agua;
}

/** La acuarela en su propio lienzo. Devuelve null si el navegador no tiene WebGL2. */
export async function crearAcuarela(lienzo, imagenes, alCubrir) {
  const gl = lienzo.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  let prog;
  let partes;
  function compilar() {
    prog = gl.createProgram();
    partes = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].map(([tipo, src]) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      return s;
    });
    gl.linkProgram(prog);
  }

  // Los shaders se compilan aparte mientras bajan las imágenes: así la página no se traba.
  const aparte = gl.getExtension('KHR_parallel_shader_compile');
  compilar();
  const [tinta, color, silueta] = await Promise.all([imagenes.tinta, imagenes.color, imagenes.silueta].map(cargar));
  while (aparte && !gl.isContextLost() && !gl.getProgramParameter(prog, aparte.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 20));

  const agua = crearAgua(tinta, silueta);
  let vista = -1; // versión del mapa que ya está en la placa
  let medida = 0;
  let cuadro = 0;
  let uAhora;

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
  const armado = [
    () => {
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(partes.map((s) => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      const pos = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    },
    () => textura(0, 'tinta', tinta),
    () => textura(1, 'color', color),
    () => {
      textura(2, 'silueta', silueta);
      textura(3, 'llegada', null);
      gl.uniform2f(gl.getUniformLocation(prog, 'grilla'), agua.W, agua.H);
      uAhora = gl.getUniformLocation(prog, 'ahora');
      vista = -1;
    },
  ];
  // La primera vez se arma de a un paso: todo junto traba un teléfono casi medio segundo.
  for (const paso of armado) {
    await respiro();
    paso();
  }

  function pintar() {
    if (vista !== agua.version) {
      vista = agua.version;
      gl.activeTexture(gl.TEXTURE3);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, agua.W, agua.H, 0, gl.RED, gl.FLOAT, agua.llegada);
    }
    const t = agua.ahora();
    gl.uniform1f(uAhora, t);
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (t - medida > 0.1) {
      medida = t;
      alCubrir?.(agua.cubierto());
    }
  }
  function girar() {
    pintar();
    cuadro = agua.corre() ? requestAnimationFrame(girar) : 0;
  }
  const despertar = () => {
    if (!cuadro) cuadro = requestAnimationFrame(girar);
  };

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

  // Un teléfono puede soltar la placa de video si la página queda en segundo plano. Al volver se
  // arma de nuevo, con lo que ya estaba pintado: si no, el dibujo desaparecería.
  const alSoltar = (e) => e.preventDefault();
  const alVolver = () => {
    compilar();
    armado.forEach((paso) => paso());
    pintar();
    despertar();
  };
  lienzo.addEventListener('webglcontextlost', alSoltar);
  lienzo.addEventListener('webglcontextrestored', alVolver);

  return {
    gota(...g) {
      agua.gota(...g);
      despertar();
    },
    secar() {
      agua.secar();
      despertar();
    },
    quieto() {
      agua.quieto();
      pintar();
      alCubrir?.(agua.cubierto());
    },
    destruir() {
      ro.disconnect();
      cancelAnimationFrame(cuadro);
      lienzo.removeEventListener('webglcontextlost', alSoltar);
      lienzo.removeEventListener('webglcontextrestored', alVolver);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
