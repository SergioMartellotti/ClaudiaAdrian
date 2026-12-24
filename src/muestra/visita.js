// La visita: caminar, mirar alrededor y pararse frente a una obra.

import * as THREE from 'three';
import { construirSala } from './sala.js';
import { ESTORBOS, PUERTAS, SALAS, VANO } from './plano.js';

const OJOS = 1.6; // altura de la mirada
const AIRE = 0.3; // lo más cerca que se llega a una pared
const ENTRADA = { x: 0, y: OJOS, z: 6.3, giro: 0, cabeceo: 0 };

const suave = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const girarHacia = (de, a, t) => de + vuelta(a - de) * t;
const salaDe = (z) => PUERTAS.filter((p) => z <= p).length; // 0 es el hall

export async function iniciarVisita(lienzo, { alAvanzar, alMirar }) {
  const chico = matchMedia('(max-width: 48rem), (pointer: coarse)').matches;
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const camara = new THREE.PerspectiveCamera(50, 1, 0.05, 60);
  camara.rotation.order = 'YXZ';

  let sucio = true;
  let terminado = false;
  const sala = await construirSala(renderer, { alAvanzar, chico });
  const { obras, marca, agua } = sala;

  const yo = { ...ENTRADA };
  const mira = { giro: 0, cabeceo: 0 }; // lo que falta girar
  const paso = { x: 0, z: 0 }; // velocidad al caminar con teclado o rueda
  const teclas = new Set();
  let enSala = 0; // la última que se avisó
  let viaje = null;
  let viendo = null; // id de la obra que se está mirando
  let regada = false;

  // ── Encuadre ──
  function encuadrar() {
    const w = lienzo.clientWidth;
    const h = lienzo.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.fov = camara.aspect < 0.8 ? 66 : camara.aspect < 1.2 ? 58 : 50;
    camara.updateProjectionMatrix();
    sala.ubicarNombre(camara.aspect < 1.35);
    if (viendo && !viaje) Object.assign(yo, frenteA(viendo));
    sucio = true;
  }

  /** Desde dónde se ve la obra entera, con aire para la ficha de abajo. */
  function frenteA(id) {
    const o = obras.get(id);
    const t = Math.tan((camara.fov * Math.PI) / 360);
    // El menú y el cartel ocupan unos 150 px (`pie`: lo que suma un cartel más largo).
    // Con el teléfono acostado hay que alejarse más para que no tapen la obra.
    const alto = lienzo.clientHeight;
    const aire = Math.max(1.44, alto / Math.max(150, alto - 150 - (o.pie ?? 0)));
    const d = Math.max((o.h * aire) / 2 / t, (o.w * 1.12) / 2 / (t * camara.aspect), o.hoja ? 0.64 : 1.2);
    const s = SALAS[salaDe(o.centro.z + o.normal.z * 0.5)];
    const fondo = Math.abs(o.normal.x) > 0.5 ? s.x * 2 : s.desde - s.hasta;
    // El bloque se mira un poco desde arriba (`picado`), para verle también la tapa
    if (o.picado) {
      const p = o.centro.clone().addScaledVector(o.normal, d * Math.cos(o.picado));
      return { x: p.x, y: p.y + d * Math.sin(o.picado) - o.h * 0.06, z: p.z, giro: Math.atan2(o.normal.x, o.normal.z), cabeceo: -o.picado };
    }
    const p = o.centro.clone().addScaledVector(o.normal, Math.min(d, fondo - AIRE));
    // La obra queda un poco arriba del centro: abajo está la ficha
    return { x: p.x, y: o.centro.y - o.h * 0.06, z: p.z, giro: Math.atan2(o.normal.x, o.normal.z), cabeceo: 0 };
  }

  // ── Viajes ──
  function ir(destino, id = null) {
    paso.x = paso.z = mira.giro = mira.cabeceo = 0;
    const a = salaDe(yo.z);
    const b = salaDe(destino.z);
    const puntos = [new THREE.Vector3(yo.x, yo.y, yo.z)];
    const dir = Math.sign(b - a);
    for (let i = a; i !== b; i += dir) {
      const z = PUERTAS[dir > 0 ? i : i - 1];
      for (const d of [0.9, -0.9]) puntos.push(new THREE.Vector3(0, OJOS, z + d * dir));
    }
    puntos.push(new THREE.Vector3(destino.x, destino.y, destino.z));
    viendo = id;
    enSala = b;
    alMirar(id, b);
    marca.visible = false;
    if (calma) {
      Object.assign(yo, destino);
      viaje = null;
      sucio = true;
      return;
    }
    const curva = new THREE.CatmullRomCurve3(puntos, false, 'centripetal');
    const largo = curva.getLength();
    viaje = {
      curva, destino, t: 0,
      dura: Math.min(6.5, Math.max(0.9, 0.7 + largo / 2.7)),
      de: { giro: yo.giro, cabeceo: yo.cabeceo },
      cruza: a !== b || largo > 6,
    };
    sucio = true;
  }

  function viajar(dt) {
    const v = viaje;
    v.t = Math.min(1, v.t + dt / v.dura);
    const k = v.t < 0.5 ? 2 * v.t * v.t : 1 - 2 * (1 - v.t) * (1 - v.t);
    const p = v.curva.getPointAt(k);
    yo.x = p.x;
    yo.y = p.y;
    yo.z = p.z;
    let giro = v.de.giro;
    if (v.cruza) {
      const tg = v.curva.getTangentAt(Math.min(1, k + 0.02));
      giro = girarHacia(giro, Math.atan2(-tg.x, -tg.z), suave(0, 0.28, v.t)); // primero mira hacia donde camina
      yo.giro = girarHacia(giro, v.destino.giro, suave(0.6, 1, v.t));
    } else yo.giro = girarHacia(giro, v.destino.giro, suave(0, 0.9, v.t));
    yo.cabeceo = v.de.cabeceo + (v.destino.cabeceo - v.de.cabeceo) * suave(0, 0.7, v.t);
    if (v.t >= 1) {
      Object.assign(yo, v.destino);
      viaje = null;
    }
  }

  /** Mantiene al visitante dentro de las salas; solo se pasa de una a otra por la puerta. */
  function caminar(dx, dz) {
    const i = salaDe(yo.z);
    const s = SALAS[i];
    let x = yo.x + dx;
    let z = yo.z + dz;
    const enPuerta = Math.abs(x) < VANO.medio - 0.35;
    const arriba = s.desde - (i === 0 ? AIRE : enPuerta ? -0.5 : AIRE);
    const abajo = s.hasta + (i === SALAS.length - 1 ? AIRE : enPuerta ? -0.5 : AIRE);
    const cerca = PUERTAS.some((p) => Math.abs(z - p) < AIRE + 0.13);
    const lx = cerca ? VANO.medio - 0.35 : s.x - AIRE;
    x = Math.min(lx, Math.max(-lx, x));
    z = Math.min(arriba, Math.max(abajo, z));
    // Ni el tabique ni la peana se atraviesan
    for (const b of ESTORBOS) {
      const dentro = (a, c) => Math.abs(a - b.x) < b.ancho / 2 + AIRE && Math.abs(c - b.z) < b.fondo / 2 + AIRE;
      if (!dentro(x, z)) continue;
      if (dentro(yo.x, z)) z = yo.z;
      else x = yo.x;
    }
    const anduvo = Math.hypot(x - yo.x, z - yo.z);
    yo.x = x;
    yo.z = z;
    if (viendo && obras.get(viendo).hoja && cercaDe(viendo, 1.4)) return; // se acercó a mirar el boceto
    yo.y += (OJOS - yo.y) * Math.min(1, anduvo * 1.5);
    if (anduvo > 0.0005) soltarObra();
    if (salaDe(z) !== enSala) {
      enSala = salaDe(z);
      alMirar(viendo, enSala);
    }
  }
  function soltarObra() {
    if (viendo) {
      viendo = null;
      alMirar(null, salaDe(yo.z));
    }
  }

  // ── Puntero ──
  const rayo = new THREE.Raycaster();
  const pt = new THREE.Vector2();
  let dedo = null; // { x, y, movido, pinta }
  let segundo = null; // pellizco
  const punteros = new Map();

  function apuntar(e) {
    const r = lienzo.getBoundingClientRect();
    pt.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    rayo.setFromCamera(pt, camara);
    return rayo.intersectObjects(sala.tocables, false)[0] ?? null;
  }
  const cercaDe = (id, d) => Math.hypot(obras.get(id).centro.x - yo.x, obras.get(id).centro.z - yo.z) < d;

  function mojar(alcance) {
    const t = rayo.intersectObject(sala.cuadroDeAgua, false)[0];
    if (t) agua.gota(t.uv.x, 1 - t.uv.y, alcance);
  }

  function alBajar(e) {
    if (e.button) return;
    lienzo.setPointerCapture(e.pointerId);
    punteros.set(e.pointerId, [e.clientX, e.clientY]);
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      segundo = Math.hypot(a[0] - b[0], a[1] - b[1]);
      dedo = null;
      return;
    }
    const t = apuntar(e);
    const id = t?.object.userData.obra;
    dedo = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, movido: false };
    if (viaje) return;
    if (id === 'acuarela' && viendo === 'acuarela') {
      dedo.pinta = true;
      mojar(75);
    }
  }

  let ultimaGota = [0, 0];
  function alMover(e) {
    if (punteros.has(e.pointerId)) punteros.set(e.pointerId, [e.clientX, e.clientY]);
    if (segundo && punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      avanzar((d - segundo) * 0.006);
      segundo = d;
      return;
    }
    const t = apuntar(e);
    const id = t?.object.userData.obra;

    if (dedo) {
      if (!dedo.movido && Math.hypot(e.clientX - dedo.x0, e.clientY - dedo.y0) > (e.pointerType === 'touch' ? 9 : 5)) dedo.movido = true;
      if (!dedo.movido || viaje) return;
      if (dedo.pinta) {
        mojar(40);
        return;
      }
      // Arrastrar la sala para mirar alrededor
      const k = (camara.fov * Math.PI) / 180 / lienzo.clientHeight;
      mira.giro += (e.clientX - dedo.x) * k * 1.1;
      mira.cabeceo += (e.clientY - dedo.y) * k * 0.9;
      dedo.x = e.clientX;
      dedo.y = e.clientY;
      lienzo.style.cursor = 'grabbing';
      sucio = true;
      return;
    }

    if (e.pointerType === 'touch') return;
    if (id === 'acuarela' && cercaDe('acuarela', 6) && Math.hypot(e.clientX - ultimaGota[0], e.clientY - ultimaGota[1]) > 12) {
      ultimaGota = [e.clientX, e.clientY];
      mojar(34);
    }
    lienzo.style.cursor = id && id !== viendo ? 'pointer' : '';
    const enPiso = t?.object === sala.piso && !viaje;
    if (enPiso) marca.position.set(t.point.x, 0.01, t.point.z);
    if (enPiso !== marca.visible || enPiso) sucio = true;
    marca.visible = enPiso;
  }

  function alSoltar(e) {
    punteros.delete(e.pointerId);
    if (punteros.size < 2) segundo = null;
    const d = dedo;
    dedo = null;
    lienzo.style.cursor = '';
    if (!d || e.type === 'pointercancel') return;
    if (d.movido || (d.pinta && viendo === 'acuarela')) return;
    const t = apuntar(e);
    if (!t) return;
    const id = t.object.userData.obra;
    if (id) {
      if (id !== viendo) ir(frenteA(id), id);
      return;
    }
    // Al piso, o hasta donde alcance si tocó una pared
    const p = t.point.clone();
    const i = salaDe(t.object === sala.piso ? p.z : p.z + Math.sign(yo.z - p.z) * 0.4);
    const s = SALAS[i];
    const lejos = 1.9; // de las paredes, para no quedar con la nariz contra un cuadro
    p.x = Math.min(s.x - lejos, Math.max(-s.x + lejos, p.x));
    p.z = Math.min(s.desde - lejos, Math.max(s.hasta + lejos, p.z));
    ir({ x: p.x, y: OJOS, z: p.z, giro: yo.giro, cabeceo: 0 });
  }

  function avanzar(m) {
    if (viaje) return;
    if (viendo && obras.get(viendo).hoja) m *= 0.3; // de cerca, pasos cortos
    paso.x -= Math.sin(yo.giro) * m;
    paso.z -= Math.cos(yo.giro) * m;
    sucio = true;
  }
  function alRodar(e) {
    e.preventDefault();
    avanzar(-Math.sign(e.deltaY) * Math.min(120, Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1)) * 0.02);
  }
  const TECLAS = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'izq', ArrowRight: 'der', w: 'w', s: 's', a: 'a', d: 'd' };
  function alTeclear(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!t) return;
    e.preventDefault();
    if (e.type === 'keydown') teclas.add(t);
    else teclas.delete(t);
    sucio = true;
  }
  const soltarTeclas = () => teclas.clear();

  // ── Cuadro a cuadro: solo se dibuja cuando algo cambia ──
  let antes = performance.now();
  let pedido = 0;
  function cuadro(ahora) {
    if (terminado) return;
    pedido = requestAnimationFrame(cuadro);
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;

    if (viaje) {
      viajar(dt);
      sucio = true;
    } else {
      if (teclas.size) {
        const v = 9 * dt;
        const f = (teclas.has('w') ? 1 : 0) - (teclas.has('s') ? 1 : 0);
        const l = (teclas.has('d') ? 1 : 0) - (teclas.has('a') ? 1 : 0);
        paso.x += (-Math.sin(yo.giro) * f + Math.cos(yo.giro) * l) * v;
        paso.z += (-Math.cos(yo.giro) * f - Math.sin(yo.giro) * l) * v;
        mira.giro += ((teclas.has('izq') ? 1 : 0) - (teclas.has('der') ? 1 : 0)) * 1.7 * dt;
      }
      const quieto = Math.abs(mira.giro) + Math.abs(mira.cabeceo) < 1e-4 && Math.hypot(paso.x, paso.z) < 1e-3;
      if (!quieto) {
        const g = 1 - Math.exp(-dt * 16);
        yo.giro += mira.giro * g;
        yo.cabeceo = Math.min(0.75, Math.max(-0.75, yo.cabeceo + mira.cabeceo * g));
        mira.giro *= 1 - g;
        mira.cabeceo *= 1 - g;
        const largo = Math.hypot(paso.x, paso.z);
        const tope = Math.min(1, 2.6 / (largo || 1));
        caminar(paso.x * tope * dt * 1.2, paso.z * tope * dt * 1.2);
        const roce = Math.exp(-dt * 4.5);
        paso.x *= roce * tope;
        paso.z *= roce * tope;
        sucio = true;
      }
    }

    // Las primeras gotas caen al entrar a la sala del color
    if (!regada && salaDe(yo.z) === 2) {
      regada = true;
      [[0.165, 0.565, 60, 0.3], [0.52, 0.42, 70, 0.9], [0.46, 0.75, 70, 1.7], [0.64, 0.27, 75, 2.4], [0.71, 0.45, 60, 3.2]].forEach(
        ([x, y, a, t]) => agua.gota(x, y, a, calma ? 0 : t),
      );
      if (calma) agua.quieto();
    }

    if (sala.correrAgua()) sucio = true;
    if (!sucio) return;
    sucio = false;

    camara.position.set(yo.x, yo.y, yo.z);
    camara.rotation.set(yo.cabeceo, yo.giro, 0);
    renderer.render(sala.escena, camara);
  }

  const ro = new ResizeObserver(encuadrar);
  ro.observe(lienzo);
  encuadrar();
  const oidos = [
    [lienzo, 'pointerdown', alBajar],
    [lienzo, 'pointermove', alMover],
    [lienzo, 'pointerup', alSoltar],
    [lienzo, 'pointercancel', alSoltar],
    [lienzo, 'wheel', alRodar, { passive: false }],
    [lienzo, 'webglcontextrestored', () => { sucio = true; }], // el teléfono soltó la placa de video y la devolvió
    [window, 'keydown', alTeclear],
    [window, 'keyup', alTeclear],
    [window, 'blur', soltarTeclas],
  ];
  oidos.forEach(([q, n, f, o]) => q.addEventListener(n, f, o));
  pedido = requestAnimationFrame(cuadro);

  return {
    ver: (id) => ir(frenteA(id), id),
    /** Entra a una sala y se para apenas pasada la puerta. */
    entrar(i) {
      if (i === 0) return ir({ ...ENTRADA });
      // En una ventana angosta se ve menos a los costados: más atrás, contra la puerta
      ir({ x: 0, y: OJOS, z: SALAS[i].desde - (i === 1 || camara.aspect < 1.1 ? 0.8 : 1.6), giro: 0, cabeceo: 0 });
    },
    secar: agua.secar,
    destruir() {
      terminado = true;
      cancelAnimationFrame(pedido);
      ro.disconnect();
      oidos.forEach(([q, n, f, o]) => q.removeEventListener(n, f, o));
      sala.destruir();
      renderer.dispose();
    },
  };
}
