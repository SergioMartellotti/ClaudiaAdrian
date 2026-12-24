// Construye las salas. La luz está pintada: cada pared lleva un mapa con el foco de cada obra,
// la sombra que hace y el oscurecimiento de las esquinas. Así se ve igual en cualquier equipo.

import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { capas, ruta } from '../datos/obras.js';
import { crearAgua, PINTURA } from '../acuarela/acuarela.js';
import { ALTO, VANO, SALAS, PUERTAS, TABIQUE, PEANA, exentas, paredes } from './plano.js';

const FUENTE = '"Truculenta Variable", "Trebuchet MS", sans-serif';
const PX_PARED = 85; // píxeles por metro del mapa de luz: son degradés y sombras difusas, no piden más

const basico = (o) => new THREE.MeshBasicMaterial(o);

function lienzo(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return [c, c.getContext('2d')];
}

const cargarImagen = (src) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error('No se pudo cargar ' + src));
    i.src = src;
  });

/** Grano muy fino para que los degradés no hagan escalones. */
let grano;
function motear(x, w, h) {
  if (!grano) {
    const [c, g] = lienzo(256, 256);
    const d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() < 0.5 ? 0 : 255;
      d.data[i + 3] = Math.random() * 5;
    }
    g.putImageData(d, 0, 0);
    grano = c;
  }
  x.fillStyle = x.createPattern(grano, 'repeat');
  x.fillRect(0, 0, w, h);
}

/** Degradé negro que se va apagando, sobre el rectángulo [x, y, w, h]. */
function sombrear(x, [x0, y0, x1, y1], fuerza, [a, b, w, h]) {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, `rgba(0,0,0,${fuerza})`);
  g.addColorStop(0.35, `rgba(0,0,0,${fuerza * 0.32})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(a, b, w, h);
}

/** Pared hecha de rectángulos (para dejar el hueco de la puerta), cada uno con su parte del mapa. */
function planoConRects(rects, ancho) {
  const pos = [];
  const uv = [];
  const idx = [];
  rects.forEach(([x0, y0, x1, y1], i) => {
    for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) {
      pos.push(x, y, 0);
      uv.push(x / ancho + 0.5, y / ALTO);
    }
    const b = i * 4;
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** Caja con un tono por cara: la de arriba recibe la luz, la de abajo queda en sombra. */
function caja(w, h, d, color, frente) {
  const t = (k) => basico({ color: new THREE.Color(color).multiplyScalar(k) });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [t(0.62), t(0.62), t(1), t(0.38), frente ?? t(0.9), t(0.4)]);
}

/** Hace que una cara de la caja muestre solo un recorte de la imagen: [x, y, ancho, alto], de 0 a 1 y desde abajo. */
function pegar(geometria, cara, [x, y, w, h]) {
  const uv = geometria.attributes.uv;
  for (let i = cara * 4; i < cara * 4 + 4; i++) uv.setXY(i, x + uv.getX(i) * w, y + uv.getY(i) * h);
}

/** Corta una ficha en renglones cortos. */
function partir(texto, largo) {
  const r = [''];
  for (const p of texto.split(' ')) {
    if (r.at(-1) && (r.at(-1) + ' ' + p).length > largo) r.push(p);
    else r[r.length - 1] = (r.at(-1) + ' ' + p).trim();
  }
  return r;
}

export async function construirSala(renderer, { alAvanzar, chico }) {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#f4f4f4');
  const obras = new Map(); // id → { ...datos, w, h, centro, normal, grupo }
  const tocables = [];
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  function aTextura(fuente) {
    const t = fuente instanceof HTMLCanvasElement ? new THREE.CanvasTexture(fuente) : new THREE.Texture(fuente);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    t.needsUpdate = true;
    return t;
  }

  /** La imagen redibujada, con un máximo de píxeles por lado. */
  function conTope(i, tope) {
    const k = Math.min(1, tope / Math.max(i.naturalWidth, i.naturalHeight));
    const [c, x] = lienzo(i.naturalWidth * k, i.naturalHeight * k);
    x.drawImage(i, 0, 0, c.width, c.height);
    return c;
  }

  // ── Imágenes y letra ──
  const nombres = new Set(exentas.map((e) => e.img));
  for (const p of paredes)
    for (const o of p.obras ?? []) {
      if (o.img) nombres.add(o.img);
      o.partes?.forEach((q) => nombres.add(q.img));
    }
  // En el teléfono las fotos van en una versión de 1024 px (public/obras/chicas): pesan la mitad.
  const version = (n) => ruta(chico && n.endsWith('.webp') ? 'chicas/' + n : n);
  const imgs = {};
  let hechas = 0;
  await Promise.all([
    ...[...nombres].map(async (n) => {
      imgs[n] = await cargarImagen(version(n));
      alAvanzar?.(++hechas / nombres.size);
    }),
    ...[100, 400, 800, 900].map((p) => document.fonts.load(`${p} 40px "Truculenta Variable"`, 'Claudia Adrián')),
  ]);

  const texturas = {};
  function texturaDe(n) {
    if (texturas[n]) return texturas[n];
    const i = imgs[n];
    return (texturas[n] = aTextura(n.endsWith('.svg') ? conTope(i, chico ? 1500 : 2048) : i));
  }

  /** Letras de vinilo sobre la pared. Se da el ancho total o el cuerpo, en metros.
      `crece`: cada letra pesa más que la anterior, como el título de la página. */
  function vinilo({ texto, peso, ancho, cuerpo, alto, crece }) {
    const m = lienzo(8, 8)[1];
    const tramos = (t) => (crece ? [...t].map((l, i) => [l, Math.round(100 + (800 * i) / (t.length - 1))]) : [[t, peso]]);
    const letra = (pix, p) => `${p} ${pix}px ${FUENTE}`;
    const largo = (t, pix) => tramos(t).reduce((suma, [l, p]) => ((m.font = letra(pix, p)), suma + m.measureText(l).width), 0);
    const medir = (pix) => Math.max(...texto.map((t) => largo(t, pix))) / pix;
    const tam = cuerpo ?? ancho / medir(300);
    const densidad = cuerpo < 0.03 ? 4000 : cuerpo < 0.1 ? 900 : chico ? 260 : 420;
    const k = Math.min(densidad, 2000 / (tam * medir(tam * densidad)));
    const w = tam * (medir(tam * k) + 0.16);
    const h = tam * (alto * (texto.length - 1) + 1.25);
    const [c, x] = lienzo(w * k, h * k);
    texto.forEach((t, i) => {
      let a = tam * 0.04 * k;
      for (const [l, p] of tramos(t)) {
        x.font = letra(tam * k, p);
        x.fillText(l, a, (0.92 + i * alto) * tam * k);
        a += x.measureText(l).width;
      }
    });
    const malla = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basico({ map: aTextura(c), transparent: true, depthWrite: false }));
    return { malla, w, h };
  }

  /** Forma calada: varias capas de la misma silueta dan el espesor de la madera. */
  const CAPAS = chico ? 9 : 16;
  function calado(nombre, w, h, espesor) {
    const plano = new THREE.PlaneGeometry(w, h);
    const m = new THREE.InstancedMesh(plano, basico({ map: texturaDe(nombre), alphaTest: 0.5 }), CAPAS);
    const mm = new THREE.Matrix4();
    const tono = new THREE.Color();
    for (let i = 0; i < CAPAS; i++) {
      m.setMatrixAt(i, mm.makeTranslation(0, 0, (espesor * i) / CAPAS));
      const k = 0.3 + 0.16 * (i / CAPAS);
      m.setColorAt(i, tono.setRGB(k, k * 0.93, k * 0.86));
    }
    m.frustumCulled = false;
    const frente = new THREE.Mesh(plano, basico({ map: texturaDe(nombre), transparent: true, depthWrite: false }));
    frente.position.z = espesor;
    const g = new THREE.Group();
    g.add(m, frente);
    return g;
  }

  /** Sombra difusa con la forma de la imagen. */
  function sombraDe(nombre, w, h) {
    const k = 110;
    const aire = 0.22;
    const [c, x] = lienzo((w + aire * 2) * k, (h + aire * 2) * k);
    x.shadowColor = 'rgba(6,26,42,1)';
    x.shadowBlur = 0.085 * k;
    x.shadowOffsetX = 4000;
    x.drawImage(imgs[nombre], aire * k - 4000, aire * k, w * k, h * k);
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(w + aire * 2, h + aire * 2),
      basico({ map: aTextura(c), transparent: true, depthWrite: false, opacity: 0.6 }),
    );
    s.renderOrder = -1; // siempre antes que la obra: si no, según el ángulo, la sombra la tapa
    return s;
  }

  /** Sombra difusa de un rectángulo, en su propio plano. */
  function sombraRecta(w, h, difuso, fuerza) {
    const k = Math.min(3000, 12 / difuso);
    const aire = difuso * 1.5;
    const [c, x] = lienzo((w + aire * 2) * k, (h + aire * 2) * k);
    x.shadowColor = '#000';
    x.shadowBlur = difuso * k;
    x.shadowOffsetX = 4000;
    x.fillRect(aire * k - 4000, aire * k, w * k, h * k);
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(w + aire * 2, h + aire * 2),
      basico({ map: aTextura(c), transparent: true, depthWrite: false, opacity: fuerza }),
    );
    s.renderOrder = -1;
    return s;
  }

  /** Papel blanco con la sombra que le hace el marco arriba y a la izquierda. */
  function papelBlanco(w, h, densidad = 130) {
    const [c, x] = lienzo(w * densidad, h * densidad);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    sombrear(x, [0, 0, 0, 10], 0.28, [0, 0, c.width, c.height]);
    sombrear(x, [0, 0, 7, 0], 0.14, [0, 0, c.width, c.height]);
    return aTextura(c);
  }

  let cuadroDeAgua = null; // el que se pinta

  // ── Luz de cada pared ──
  function mapaDeLuz(p) {
    const m = p.ancho / 2;
    const altura = p.alto ?? ALTO;
    const PXM = p.alto ? 300 : PX_PARED; // el tabique se mira de muy cerca
    const W = p.ancho * PXM;
    const H = altura * PXM;
    const [c, x] = lienzo(W, H);
    const px = (v) => (v + m) * PXM;
    const py = (v) => (altura - v) * PXM;
    x.fillStyle = '#ececec';
    x.fillRect(0, 0, W, H);

    const foco = (cx, cy, rx, ry, f) => {
      x.save();
      x.translate(px(cx), py(cy));
      x.scale(rx * PXM, ry * PXM);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(255,255,255,${f})`);
      g.addColorStop(0.45, `rgba(255,255,255,${f * 0.72})`);
      g.addColorStop(0.8, `rgba(255,255,255,${f * 0.16})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(-1, -1, 2, 2);
      x.restore();
    };
    for (const o of p.obras ?? []) foco(o.x, o.y + 0.25, o.alto * o.r * 0.62 + 1.15, o.alto * 0.6 + 1.15, 0.95);
    for (const t of p.textos ?? []) if (t.solo !== 'alta') foco(t.x + 1.4, t.y - 0.5, 2.6, 1.9, 0.7);

    const todo = [0, 0, W, H];
    if (!p.alto) {
      sombrear(x, [0, 0, PXM * 1.1, 0], 0.13, todo);
      sombrear(x, [W, 0, W - PXM * 1.1, 0], 0.13, todo);
    }
    sombrear(x, [0, H, 0, H - PXM * 0.9], 0.15, todo);
    if (!p.alto) sombrear(x, [0, 0, 0, PXM * 0.8], 0.07, todo);
    for (const b of p.bultos ?? []) {
      x.save();
      x.shadowColor = 'rgba(0,0,0,.3)';
      x.shadowBlur = 0.55 * PXM;
      x.shadowOffsetX = 9000;
      x.fillStyle = '#000';
      x.fillRect(px(b.x - b.w / 2) - 9000, py(b.h - 0.22), b.w * PXM, b.h * PXM);
      x.restore();
    }
    x.fillStyle = 'rgba(0,0,0,.62)'; // la ranura de sombra entre la pared y el piso
    x.fillRect(0, H - 0.035 * PXM, W, 0.035 * PXM);

    for (const o of p.obras ?? []) {
      if (!['papel', 'oleo', 'mosaico'].includes(o.tipo) || o.hoja) continue;
      const aire = o.tipo === 'papel' ? (o.aire ?? 0.13) + 0.03 : 0;
      const w = o.alto * o.r + aire * 2;
      const h = o.alto + aire * 2;
      for (const [difuso, baja, f] of [[0.05, 0.03, 0.5], [0.22, 0.12, 0.34]]) {
        x.save();
        x.shadowColor = `rgba(0,0,0,${f})`;
        x.shadowBlur = difuso * PXM;
        x.shadowOffsetX = 9000;
        x.shadowOffsetY = baja * PXM;
        x.fillStyle = '#000';
        x.fillRect(px(o.x - w / 2) - 9000, py(o.y + h / 2), w * PXM, h * PXM);
        x.restore();
      }
    }
    motear(x, W, H);
    return aTextura(c);
  }

  // ── Cada tipo de obra. Devuelven el tamaño total, con marco ──
  const colgar = {
    papel(g, o, w, h) {
      const aire = o.aire ?? 0.13;
      const filo = o.hoja ? 0.018 : 0.03;
      const fondo = o.hoja ? 0.03 : 0.045;
      const pw = o.hoja ? o.hoja[0] + 0.17 : w + aire * 2; // papel blanco (o paspartú) dentro del marco
      const ph = o.hoja ? o.hoja[1] + 0.17 : h + aire * 2;
      const fw = pw + filo * 2;
      const fh = ph + filo * 2;
      for (const [lw, lh, lx, ly] of [
        [fw, filo, 0, (fh - filo) / 2],
        [fw, filo, 0, -(fh - filo) / 2],
        [filo, fh, -(fw - filo) / 2, 0],
        [filo, fh, (fw - filo) / 2, 0],
      ]) {
        const b = caja(lw, lh, fondo, o.marco);
        b.position.set(lx, ly, fondo / 2);
        g.add(b);
      }
      const papel = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), basico({ map: papelBlanco(pw, ph, o.hoja ? 1600 : 130) }));
      papel.position.z = fondo * 0.4;
      const mat = basico({ transparent: true, depthWrite: false });
      const dibujo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      dibujo.position.z = fondo * 0.4 + 0.005;
      g.add(papel, dibujo);
      if (o.relieve) {
        const bulto = sombraDe(o.img, w, h); // la madera hace sombra sobre el fondo blanco
        bulto.material.opacity = 0.42;
        bulto.position.set(0.012, -0.035, fondo * 0.4 + 0.0025);
        g.add(bulto);
      }
      if (o.hoja) {
        // La hoja apoyada en el paspartú, y la sombra del marco: de cerca, el mapa de la pared no alcanza
        const hoja = new THREE.Mesh(new THREE.PlaneGeometry(...o.hoja), basico({ color: '#fdfdfb' }));
        hoja.position.z = fondo * 0.4 + 0.003;
        const bajoHoja = sombraRecta(...o.hoja, 0.012, 0.3);
        bajoHoja.position.set(0.0014, -0.0024, fondo * 0.4 + 0.0015);
        const bajoMarco = sombraRecta(fw, fh, 0.09, 0.42);
        bajoMarco.position.set(0, -0.028, 0.003);
        g.add(bajoMarco, bajoHoja, hoja);
      }
      if (o.ventana) {
        // El borde del paspartú hace sombra sobre la acuarela
        const [c, x] = lienzo(w * 400, h * 400);
        sombrear(x, [0, 0, 0, 12], 0.34, [0, 0, c.width, c.height]);
        sombrear(x, [0, 0, 9, 0], 0.22, [0, 0, c.width, c.height]);
        x.strokeStyle = 'rgba(0,0,0,.2)';
        x.lineWidth = 2;
        x.strokeRect(0, 0, c.width, c.height);
        const borde = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basico({ map: aTextura(c), transparent: true, depthWrite: false }));
        borde.position.z = fondo * 0.4 + 0.008;
        borde.renderOrder = 1; // siempre encima de la acuarela
        g.add(borde);
      }
      if (o.agua) cuadroDeAgua = dibujo;
      else mat.map = texturaDe(o.img);
      return [fw, fh];
    },
    mural(g, o, w, h) {
      const d = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basico({ map: texturaDe(o.img), transparent: true, depthWrite: false }));
      d.position.z = 0.004;
      g.add(d);
      return [w, h];
    },
    oleo(g, o, w, h) {
      const b = caja(w, h, 0.06, o.canto, basico({ map: texturaDe(o.img) }));
      b.position.z = 0.03;
      g.add(b);
      return [w, h];
    },
    /** Cuatro placas apenas separadas: cada una lleva su cuarto de la foto. */
    mosaico(g, o, w, h) {
      const placa = w / 2 - 0.012;
      const frente = basico({ map: texturaDe(o.img) });
      for (const col of [0, 1])
        for (const fila of [0, 1]) {
          const b = caja(placa, placa, 0.045, o.canto, frente);
          pegar(b.geometry, 4, [col / 2, fila / 2, 0.5, 0.5]);
          b.position.set((col - 0.5) * (w / 2), (fila - 0.5) * (h / 2), 0.035);
          g.add(b);
        }
      return [w, h];
    },
    calados(g, o, w, h) {
      for (const q of o.partes) {
        const qw = q.alto * q.r;
        const s = sombraDe(q.img, qw, q.alto);
        s.position.set(q.x + 0.015, q.y - 0.085, 0.004);
        const k = calado(q.img, qw, q.alto, 0.075);
        k.position.set(q.x, q.y, 0.02);
        g.add(s, k);
      }
      return [w, h];
    },
  };

  for (const p of paredes) {
    const grupo = new THREE.Group();
    grupo.position.set(p.x, 0, p.z);
    grupo.rotation.y = (p.giro * Math.PI) / 180;
    escena.add(grupo);
    const m = p.ancho / 2;
    const v = VANO.medio;
    const rects = p.vano ? [[-m, 0, -v, ALTO], [v, 0, m, ALTO], [-v, VANO.alto, v, ALTO]] : [[-m, 0, m, ALTO]];
    const frente = basico({ map: mapaDeLuz(p), color: p.color });
    let pared;
    if (p.alto) {
      pared = caja(p.ancho, p.alto, p.grosor, '#f2f2f2', frente);
      pared.position.set(0, p.alto / 2, -p.grosor / 2);
    } else pared = new THREE.Mesh(planoConRects(rects, p.ancho), frente);
    grupo.add(pared);
    tocables.push(pared);

    for (const t of p.textos ?? []) {
      const { malla, w, h } = vinilo(t);
      malla.position.set(t.x + w / 2, t.y - h / 2, 0.006);
      malla.userData.solo = t.solo;
      grupo.add(malla);
    }

    for (const o of p.obras ?? []) {
      const g = new THREE.Group();
      g.position.set(o.x, o.y, 0);
      grupo.add(g);
      const [fw, fh] = colgar[o.tipo](g, o, o.alto * o.r, o.alto);

      // La letra acompaña al cuadro: a los chicos se los mira de cerca y una ficha grande no entraría
      const f = vinilo({ texto: partir(o.ficha, 25), peso: 450, cuerpo: o.hoja ? 0.019 : Math.min(0.062, fh * 0.04), alto: 1.2 });
      const fx = o.x + fw / 2 + (o.hoja ? 0.04 : 0.14);
      f.malla.position.set(fx + f.w / 2, o.y - fh / 2 + f.h / 2, 0.006);
      if (fx + f.w < m) grupo.add(f.malla);

      // Zona sensible: sin dibujo, solo para el puntero
      const extra = o.hoja ? 0.2 : 0; // a los chicos se los puede tocar con menos puntería
      const toque = new THREE.Mesh(new THREE.PlaneGeometry(fw + extra, fh + extra * 2), basico({ colorWrite: false, depthWrite: false, transparent: true }));
      toque.position.z = o.hoja ? 0.04 : 0.08;
      toque.userData.obra = o.id;
      g.add(toque);
      tocables.push(toque);

      grupo.updateMatrixWorld(true);
      obras.set(o.id, {
        ...o, w: fw, h: fh, grupo: g,
        centro: g.getWorldPosition(new THREE.Vector3()),
        normal: new THREE.Vector3(0, 0, 1).applyQuaternion(grupo.quaternion),
      });
    }
  }

  // ── El bloque de madera, en su peana ──
  for (const e of exentas) {
    const g = new THREE.Group();
    g.position.set(e.x, 0, e.z);
    const peana = caja(PEANA.lado, PEANA.alto, PEANA.lado, '#f4f4f4');
    peana.position.y = PEANA.alto / 2;
    const sombra = sombraRecta(e.lado, e.lado, 0.07, 0.5);
    sombra.rotation.x = -Math.PI / 2;
    sombra.position.set(-0.01, PEANA.alto + 0.002, -0.01);
    const bloque = caja(e.lado, e.lado, e.lado, '#e9e6e0');
    const pintada = basico({ map: texturaDe(e.img) });
    for (const [cara, parte] of [[4, 0], [0, 1], [2, 2]]) {
      pegar(bloque.geometry, cara, [parte / 3, 0, 1 / 3, 1]);
      bloque.material[cara] = pintada;
    }
    bloque.position.y = PEANA.alto + e.lado / 2 + 0.003;
    const f = vinilo({ texto: partir(e.ficha, 22), peso: 450, cuerpo: 0.032, alto: 1.2 });
    f.malla.position.set(0, PEANA.alto - 0.14 - f.h / 2, PEANA.lado / 2 + 0.003);
    const toque = new THREE.Mesh(new THREE.BoxGeometry(PEANA.lado, e.lado * 1.3, PEANA.lado), basico({ colorWrite: false, depthWrite: false, transparent: true }));
    toque.position.copy(bloque.position);
    toque.userData.obra = e.id;
    g.add(peana, sombra, bloque, f.malla, toque);
    escena.add(g);
    tocables.push(peana, toque);
    const a = (e.giro * Math.PI) / 180;
    obras.set(e.id, {
      ...e, w: e.lado * 1.42, h: e.lado * 1.45, grupo: g,
      centro: new THREE.Vector3(e.x, bloque.position.y, e.z),
      normal: new THREE.Vector3(Math.sin(a), 0, Math.cos(a)),
    });
  }

  // ── Puertas: el espesor del muro ──
  for (const z of PUERTAS) {
    for (const lado of [1, -1]) {
      const [c, x] = lienzo(32, 512);
      const g = x.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#c9c9c9');
      g.addColorStop(0.5, '#e9e9e9');
      g.addColorStop(1, '#bdbdbd');
      x.fillStyle = g;
      x.fillRect(0, 0, 32, 512);
      const j = new THREE.Mesh(new THREE.PlaneGeometry(0.3, VANO.alto), basico({ map: aTextura(c) }));
      j.position.set(lado * VANO.medio, VANO.alto / 2, z);
      j.rotation.y = (-lado * Math.PI) / 2;
      escena.add(j);
    }
    const dintel = new THREE.Mesh(new THREE.PlaneGeometry(VANO.medio * 2, 0.3), basico({ color: '#b4b4b4' }));
    dintel.rotation.x = Math.PI / 2;
    dintel.position.set(0, VANO.alto, z);
    escena.add(dintel);
  }

  // ── Techo: lucernario, rieles y focos ──
  for (const s of SALAS) {
    const largo = s.desde - s.hasta;
    const [c, x] = lienzo(s.x * 2 * 70, largo * 70);
    x.fillStyle = '#e9e9e9';
    x.fillRect(0, 0, c.width, c.height);
    const lw = c.width * 0.3;
    const lh = c.height * 0.56;
    const lx = (c.width - lw) / 2;
    const ly = (c.height - lh) / 2;
    x.shadowColor = '#fff';
    x.shadowBlur = 90;
    x.fillStyle = '#fff';
    x.fillRect(lx, ly, lw, lh);
    x.shadowBlur = 0;
    x.strokeStyle = 'rgba(0,0,0,.16)';
    x.lineWidth = 3;
    for (let i = 0; i < 4; i++) x.strokeRect(lx, ly + (lh * i) / 4, lw, lh / 4);
    motear(x, c.width, c.height);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(s.x * 2, largo), basico({ map: aTextura(c) }));
    t.rotation.x = Math.PI / 2;
    t.position.set(0, ALTO, (s.desde + s.hasta) / 2);
    escena.add(t);
  }
  const negro = '#161616';
  for (const s of SALAS.slice(1))
    for (const lado of [-1, 1]) {
      const r = caja(0.035, 0.03, s.desde - s.hasta - 1.6, negro);
      r.position.set(lado * (s.x - 1.7), ALTO - 0.02, (s.desde + s.hasta) / 2);
      escena.add(r);
    }
  const focos = [];
  for (const o of obras.values()) {
    if (o.hoja) continue; // los bocetos comparten uno, abajo
    const lat = new THREE.Vector3(o.normal.z, 0, -o.normal.x);
    for (const d of o.w < 2.8 && o.tipo !== 'calados' ? [0] : [-0.3, 0.3])
      focos.push([
        o.centro.clone().addScaledVector(o.normal, 1.7).addScaledVector(lat, d * o.w).setY(ALTO - 0.13),
        o.centro.clone().addScaledVector(lat, d * o.w),
      ]);
  }
  const { x: tx, z: tz } = TABIQUE;
  focos.push([new THREE.Vector3(SALAS[1].x - 1.7, ALTO - 0.13, tz + 1.7), new THREE.Vector3(tx, 1.6, tz)]);
  const tubos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.05, 0.2, 16).rotateX(Math.PI / 2), basico({ color: negro }), focos.length);
  const aux = new THREE.Object3D();
  focos.forEach(([de, a], i) => {
    aux.position.copy(de);
    aux.lookAt(a);
    aux.updateMatrix();
    tubos.setMatrixAt(i, aux.matrix);
  });
  escena.add(tubos);

  // ── Un banco para sentarse a mirar ──
  const BANCO = { x: 2.5, z: -16.1, w: 0.5, l: 2.1 };
  const banco = new THREE.Group();
  const tabla = caja(BANCO.w, 0.07, BANCO.l, '#b98a5a');
  tabla.position.y = 0.43;
  banco.add(tabla);
  for (const z of [-0.8, 0.8]) {
    const pata = caja(0.42, 0.395, 0.06, '#8d6539');
    pata.position.set(0, 0.2, z);
    banco.add(pata);
  }
  banco.position.set(BANCO.x, 0, BANCO.z);
  escena.add(banco);

  // ── Piso de cemento pulido, con reflejo ──
  const z0 = SALAS[0].desde;
  const z1 = SALAS.at(-1).hasta;
  const E = 64; // píxeles por metro
  const [pc, px] = lienzo(12 * E, (z0 - z1) * E);
  px.fillStyle = '#fff';
  px.fillRect(0, 0, pc.width, pc.height);
  for (let i = 0; i < 600; i++) {
    const r = 30 + Math.random() * 170;
    const cx = Math.random() * pc.width;
    const cy = Math.random() * pc.height;
    const g = px.createRadialGradient(cx, cy, 0, cx, cy, r);
    const t = Math.random() < 0.5 ? '0,0,0' : '255,255,255';
    g.addColorStop(0, `rgba(${t},.045)`);
    g.addColorStop(1, `rgba(${t},0)`);
    px.fillStyle = g;
    px.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  for (const s of SALAS) {
    const a = (6 - s.x) * E;
    const b = (s.hasta - z1) * E;
    const w = s.x * 2 * E;
    const h = (s.desde - s.hasta) * E;
    sombrear(px, [a, 0, a + E, 0], 0.34, [a, b, w, h]);
    sombrear(px, [a + w, 0, a + w - E, 0], 0.34, [a, b, w, h]);
  }
  px.save();
  px.shadowColor = 'rgba(0,0,0,.6)';
  px.shadowBlur = 26;
  px.shadowOffsetX = 5000;
  px.fillStyle = '#000';
  px.fillRect((6 + BANCO.x - BANCO.w / 2) * E - 5000, (BANCO.z - BANCO.l / 2 - z1) * E, BANCO.w * E, BANCO.l * E);
  px.fillRect((6 + TABIQUE.x - TABIQUE.ancho / 2) * E - 5000, (TABIQUE.z - TABIQUE.grosor - z1) * E, TABIQUE.ancho * E, TABIQUE.grosor * E);
  px.fillRect((6 + PEANA.x - PEANA.lado / 2) * E - 5000, (PEANA.z - PEANA.lado / 2 - z1) * E, PEANA.lado * E, PEANA.lado * E);
  px.restore();
  motear(px, pc.width, pc.height);

  const lado = chico ? 512 : 1024;
  const piso = new Reflector(new THREE.PlaneGeometry(12, z0 - z1), {
    textureWidth: lado,
    textureHeight: lado,
    multisample: chico ? 0 : 4,
    shader: {
      name: 'Piso',
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, mapa: { value: null } },
      vertexShader: `uniform mat4 textureMatrix; varying vec4 vR; varying vec2 vUv; varying vec3 vP;
        void main(){
          vUv = uv; vR = textureMatrix * vec4(position, 1.0); vP = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `uniform sampler2D tDiffuse, mapa; varying vec4 vR; varying vec2 vUv; varying vec3 vP;
        float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec3 m = texture2D(mapa, vUv).rgb;
          vec3 v = normalize(cameraPosition - vP);
          vec2 q = vR.xy / vR.w;
          float giro = azar(gl_FragCoord.xy) * 6.2831;
          vec3 r = vec3(0.0);
          for (int i = 0; i < 14; i++) {
            float k = (float(i) + .5) / 14.0, a = giro + float(i) * 2.39996;
            r += texture2D(tDiffuse, q + vec2(cos(a), sin(a) * 2.2) * sqrt(k) * .010).rgb;
          }
          r /= 14.0;
          float f = .16 + .62 * pow(1.0 - clamp(v.y, 0.0, 1.0), 3.0); // más espejo cuanto más rasante
          gl_FragColor = vec4(mix(vec3(.56) * m, r * mix(vec3(1.0), m, .6), f), 1.0);
          #include <colorspace_fragment>
        }`,
    },
  });
  piso.material.uniforms.mapa.value = aTextura(pc);
  piso.rotation.x = -Math.PI / 2;
  piso.position.z = (z0 + z1) / 2;
  escena.add(piso);
  tocables.push(piso);

  // Señala en el piso adónde se va a caminar
  const marca = new THREE.Mesh(
    new THREE.RingGeometry(0.17, 0.2, 48).rotateX(-Math.PI / 2),
    basico({ color: '#000', transparent: true, opacity: 0.55, depthWrite: false }),
  );
  marca.visible = false;
  escena.add(marca);

  // ── La acuarela que se pinta ──
  // El mismo shader de la portada, directo sobre el cuadro. Antes se dibujaba en un lienzo oculto
  // y se copiaba como textura: en Edge la copia no se actualizaba y el cuadro quedaba siempre en tinta.
  const imagenes = await Promise.all([capas.tinta, capas.color, capas.silueta].map(cargarImagen));
  const agua = crearAgua(imagenes[0], imagenes[2]);
  const [tinta, color, silueta] = imagenes.map((img) => {
    // En una tableta llega la imagen grande, la de la portada: se achica para no gastar memoria de más
    const t = aTextura(chico && img.naturalWidth > 1080 ? conTope(img, 1080) : img);
    t.colorSpace = THREE.NoColorSpace; // el shader hace la cuenta con los colores tal como vienen
    t.flipY = false;
    return t;
  });
  const llegada = new THREE.DataTexture(agua.llegada, agua.W, agua.H, THREE.RedFormat, THREE.FloatType);
  const pintura = new THREE.ShaderMaterial({
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    uniforms: {
      tinta: { value: tinta }, color: { value: color }, silueta: { value: silueta }, llegada: { value: llegada },
      grilla: { value: new THREE.Vector2(agua.W, agua.H) }, ahora: { value: 0 },
    },
    vertexShader: `varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `${PINTURA}
      varying vec2 vUv;
      void main(){
        vec4 p = acuarela(vec2(vUv.x, 1.0 - vUv.y));
        gl_FragColor = sRGBTransferEOTF(vec4(p.rgb, 1.0)); // a luz lineal, para que el piso también la refleje bien
        #include <colorspace_fragment>
        gl_FragColor *= p.a;
      }`,
  });
  cuadroDeAgua.material = pintura;
  let vista = -1; // versión del mapa que ya está en la placa

  return {
    escena, obras, tocables, piso, marca, agua, cuadroDeAgua,
    /** Pone al día la acuarela. Devuelve si cambió algo y hay que volver a dibujar. */
    correrAgua() {
      if (vista === agua.version && !agua.corre()) return false;
      if (vista !== agua.version) llegada.needsUpdate = true;
      vista = agua.version;
      pintura.uniforms.ahora.value = agua.ahora();
      return true;
    },
    /** El nombre va al costado de la puerta, o arriba si la ventana es angosta. */
    ubicarNombre(angosta) {
      escena.traverse((o) => {
        if (o.userData.solo) o.visible = o.userData.solo === (angosta ? 'alta' : 'ancha');
      });
    },
    destruir() {
      piso.dispose();
      [tinta, color, silueta, llegada].forEach((t) => t.dispose());
      escena.traverse((o) => {
        o.geometry?.dispose();
        for (const mt of [o.material].flat()) {
          mt?.map?.dispose();
          mt?.dispose();
        }
      });
    },
  };
}
