/* Une el desplazamiento con la prenda 3D y da vida a los controles. Sin dependencias. */
const doc = document.documentElement, $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (t) => t * t * (3 - 2 * t);
const D = JSON.parse($('#datos').textContent), quieto = matchMedia('(prefers-reduced-motion: reduce)'), movil = matchMedia('(max-width: 899px)');
doc.classList.add('listo');

/* ---------- Menú ---------- */
const nav = $('#menu'), bMenu = $('[data-menu]'), cab = $('[data-cab]'); bMenu.hidden = false;
const abrir = (v) => { nav.classList.toggle('abierto', v); bMenu.setAttribute('aria-expanded', v); bMenu.textContent = v ? 'Cerrar' : 'Menú'; };
bMenu.addEventListener('click', () => abrir(!nav.classList.contains('abierto')));
nav.addEventListener('click', (e) => e.target.closest('a') && abrir(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('abierto')) { abrir(false); bMenu.focus(); } });

/* ---------- Diseños ---------- */
const PRENDAS = Object.fromEntries(D.armar.prendas.map((p) => [p.id, p]));
/** «prenda.manga.cuello.abajo.diseño.cuerpo.manga.detalle.abajo.reflectivo» → configuración del motor */
export function leerDiseno(c) {
  const [pr, manga, cuello, abajo, diseno, c1, c2, c3, c4, r] = String(c).split('.'), p = PRENDAS[pr], hex = (v) => /^[0-9a-f]{6}$/i.test(v) ? '#' + v : null;
  if (!p || !p.mangas.includes(manga) || !p.cuellos.includes(cuello) || !(abajo in D.armar.abajo) || !(diseno in D.armar.disenos) || ![c1, c2, c3, c4].every(hex)) return null;
  return { arriba: p.malla || manga, abajo: abajo === 'no' ? null : abajo, cuello, cierre: p.cierre, bolsillo: p.bolsillo, puno: manga === 'larga', reflectivo: r === '1', patron: diseno === 'hombros' ? 'bloque' : diseno, colores: { cuerpo: hex(c1), manga: hex(c2), detalle: hex(c3), abajo: hex(c4) } };
}

/* ---------- Texto o logo sobre la tela ---------- */
const luz = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return (r * .3 + g * .59 + b * .11) / 255; };
export const contraste = (h, a = '#ffffff', b = '#111821') => luz(h) > .55 ? b : a;
export function rotulo(texto, color) {
  const k = document.createElement('canvas'), x = k.getContext('2d'), f = '700 200px Rubik, sans-serif'; x.font = f; const w = Math.min(1500, x.measureText(texto).width + 50);
  k.width = 1024; k.height = Math.round(clamp(1024 * 230 / w, 150, 1024)); x.font = f; x.scale(1024 / w, 1024 / w); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(texto, w / 2, k.height * w / 2048 + 8, w - 40); return k;
}

/* ---------- Escena ---------- */
const lienzo = $('#lienzo'), puestos = $$('[data-puesto]'), secLineas = $('[data-lineas]'), artic = $$('[data-linea]'), botonesI = $$('[data-ir]');
const PORTADA = [ /* sin prendas oscuras arriba: el título pasa por delante */
  { d: 'polo.corta.polo.no.rayas.3fa9a5.3fa9a5.ffffff.111821.0', giro: .32 },
  { d: 'casaca.larga.polo.no.hombros.d9f03a.d9f03a.a9aeb4.111821.1', giro: -.32 },
  { d: 'camiseta.corta.redondo.no.degrade.ff2f7e.ff2f7e.ffc814.231043.0', giro: .34 },
  { d: 'medica.corta.v.no.liso.8fc1ea.8fc1ea.1f55c4.0f7c86.0', giro: -.3, pecho: 'DRA. ANA' },
  { d: 'camiseta.corta.redondo.no.franjas.ffc814.ffc814.1f55c4.231043.0', giro: .3 },
];
let motor = null, armador = null, activo = '', indice = 0, paso = 0, pausado = false, sucio = 2, calidad = 1, soft = false, clave = '', turno = 0, tPaso = 0, arrastre = 0, vel = 0, agarrado = false, giroBase = .3, cam = null, vista = { zoom: 1, foco: null, giro: null };
const marcar = () => { sucio = Math.max(sucio, 2); if (soft) pedirCuadro(); };

function rotular(m, { pecho = '', espalda = '', logo = null, lugar = 'lado', bordado = 1 }, cfg) {
  const fondo = cfg.colores.cuerpo, c = contraste(fondo), centro = lugar === 'centro', pon = (i, k, ancho, x, y, alto) => { let w = ancho, h = ancho * k.height / k.width; if (h > alto) { w *= alto / h; h = alto; } m.logo(i, k, [x, y, w, h], i ? 0 : bordado); };
  const abierta = cfg.cierre === 'chef' || cfg.cierre === 'cierre' || cfg.cierre === 'botones', bajo = cfg.patron === 'bloque', x = centro && !abierta ? 0 : bajo ? .080 : .088, y = centro && !abierta ? (cfg.cierre === 'polo' ? 1.17 : 1.23) : cfg.bolsillo === 'pecho' ? 1.315 : bajo ? 1.268 : 1.305, an = centro && !abierta ? .115 : bajo ? .037 : .042;
  if (logo) pon(0, logo, an, x, y, centro ? .12 : .048); else if (pecho) pon(0, rotulo(pecho, c), an, x, y, centro ? .1 : .04); else m.logo(0, null);
  const ce = contraste(cfg.patron === 'bloque' ? cfg.colores.detalle : fondo);
  if (espalda) pon(1, rotulo(espalda, espalda.length > 3 ? ce : c), espalda.length > 3 ? .15 : .115, 0, espalda.length > 3 ? 1.30 : 1.19, .135); else m.logo(1, null);
}
/** Cambia la prenda: si la malla es la misma, cose el color; si no, desteje y vuelve a tejer. */
let obra = Promise.resolve();
function vestir(diseno, extra = {}, rapido = false) {
  const k = diseno + JSON.stringify([extra.pecho, extra.espalda, extra.lugar, extra.bordado, extra.n]); if (k === clave || !motor) return; clave = k; const yo = ++turno, cfg = leerDiseno(diseno); if (!cfg) return;
  obra = (async () => {
    const E = motor.estado, a = E.cfg, misma = a && a.arriba === cfg.arriba && a.abajo === cfg.abajo && a.cuello === cfg.cuello; await Promise.all([cfg.arriba, cfg.abajo].filter(Boolean).map((n) => motor.precargar(n))); if (yo !== turno) return;
    if (quieto.matches || soft || pausado || (!a && performance.now() > 3000)) { /* si llegó tarde, reemplaza la foto sin volver a tejer */ await motor.poner(cfg); rotular(motor, extra, cfg); E.cose = 1; E.modo = 0; marcar(); return; }
    if (a && !misma) { E.modo = 1; await animar(.42, (t) => { E.cose = Math.min(E.cose, 1 - t); }, yo); if (yo !== turno) return; }
    await motor.poner(cfg); if (yo !== turno) return; rotular(motor, extra, cfg); E.modo = misma ? 0 : 1; E.cose = 0; await animar(rapido ? .75 : misma ? 1 : 1.35, (t) => { E.cose = suave(t); }, yo);
  })().catch(() => { clave = ''; });
}
const animaciones = new Set();
const animar = (s, f, yo) => new Promise((r) => { const a = { t: 0, s, f, r, yo }; animaciones.add(a); });

function medir() {
  const H = innerHeight; let m = null, mejor = 0;
  for (const p of puestos) { const r = p.getBoundingClientRect(); if (!r.width) continue; const v = clamp((Math.min(H, r.bottom) - Math.max(0, r.top)) / Math.min(H, r.height)); if (v > mejor) { mejor = v; m = { id: p.dataset.puesto, r }; } }
  return mejor > .04 ? m : null;
}
function encuadrar(m) { const r = m.r, n = m.id; return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width * (n === 'inicio' && !movil.matches ? .98 : .94), h: r.height * (n === 'inicio' ? .9 : .95) }; }
let ultimo = '';
function decidir() {
  if (secLineas) {
    const r = secLineas.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight || 1)), i = Math.min(artic.length - 1, Math.floor(p * artic.length));
    if (i !== indice || !artic[i].classList.contains('activa')) { indice = i; artic.forEach((a, k) => a.classList.toggle('activa', k === i)); botonesI.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); if (movil.matches) botonesI[i].parentElement.parentElement.scrollTo({ left: botonesI[i].offsetLeft - 40, behavior: 'smooth' }); }
  }
  const m = medir(); lienzo.classList.toggle('fuera', !m); const id = m ? m.id : ''; if (id && id !== activo) { activo = id; arrastre = 0; vista = { zoom: 1, foco: null, giro: null }; if (id === 'armar') armador?.enfoca(); }
  const tono = activo === 'lineas' ? artic[indice] : activo === 'armar' ? $('#armar') : document.body, est = getComputedStyle(tono), llave = activo + (activo === 'lineas' ? indice : '');
  if (llave !== ultimo && doc.classList.contains('con-3d')) { ultimo = llave; const f = est.getPropertyValue('--fondo').trim(), t = est.getPropertyValue('--tinta').trim(); if (D.vista === 'portada') { document.body.style.backgroundColor = f; $('.lineas__indice')?.style.setProperty('--tinta', t); $('.lineas__titulo')?.style.setProperty('color', t); } }
  return m;
}
function elegir() {
  if (activo === 'lineas') { const l = D.lineas[indice]; giroBase = l.giro; vestir(l.diseno, l); }
  else if (activo === 'linea') { const l = D.lineas[0]; giroBase = l.giro; vestir(l.diseno, l); }
  else if (activo === 'armar' && armador) { giroBase = .3; const d = armador.actual(); vestir(d.diseno, d, true); }
  else if (activo === 'inicio') { const p = PORTADA[paso]; giroBase = p.giro; vestir(p.d, p); }
}

let antes = 0, lento = 0, bien = 0, pedido = false, giro = .3, alto = null;
const pedirCuadro = () => { if (!pedido) { pedido = true; requestAnimationFrame(cuadro); } };
function talla() { const d = Math.min(devicePixelRatio || 1, soft ? 1 : 1.75) * calidad * (soft ? .7 : 1), w = Math.round(innerWidth * d), h = Math.round(lienzo.clientHeight * d); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } return d; }
function cuadro(t) {
  pedido = false; if (!motor) return; const dt = Math.min(.1, (t - antes) / 1000 || .016); antes = t; const m = decidir(); if (!soft) pedirCuadro(); if (!m || !motor.listo()) { if (soft && m) setTimeout(pedirCuadro, 60); return; }
  elegir(); const E = motor.estado, fijo = quieto.matches || pausado || soft;
  for (const a of animaciones) { a.t += dt / a.s; const v = clamp(a.t); if (a.yo === turno) a.f(v); if (v >= 1 || a.yo !== turno) { animaciones.delete(a); a.r(); } sucio = 2; }
  if (!fijo) { E.t += dt; if (activo === 'inicio' && !agarrado && (tPaso += dt) > 5) { tPaso = 0; paso = (paso + 1) % PORTADA.length; } }
  const q = encuadrar(m), k = 1 - Math.exp(-dt * (soft ? 99 : 9)); if (!cam || quieto.matches) cam = q; else for (const i of ['x', 'y', 'w', 'h']) cam[i] += (q[i] - cam[i]) * (i === 'y' && Math.abs(q.y - cam.y) < 60 ? 1 : k);
  if (!agarrado) { vel *= Math.exp(-dt * 3.2); arrastre += vel * dt; }
  const meta = (vista.giro ?? giroBase) + arrastre + (fijo ? 0 : Math.sin(E.t * .55) * .13); giro += (meta - giro) * (agarrado || soft ? 1 : k); E.giro = giro; E.brisa = fijo ? 0 : 1;
  E.zoom += (vista.zoom - E.zoom) * k; const f = vista.foco; E.focoY = E.focoY ?? null; E.foco = f == null ? (E.foco == null ? null : Math.abs(E.foco - E.centro) < .004 ? null : E.foco + (E.centro - E.foco) * k) : (E.foco ?? E.centro) + (f - (E.foco ?? E.centro)) * k;
  const d = talla(); E.marco = [cam.x * d, cam.y * d, cam.w * d, cam.h * d]; E.suave = k;
  const quietoYa = fijo && !animaciones.size && !agarrado && Math.abs(vel) < .01 && Math.abs(meta - giro) < .001; if (quietoYa && !soft && sucio <= 0 && scrollY === cuadro.y) return; cuadro.y = scrollY; sucio--;
  if (motor.dibujar() && !doc.classList.contains('con-3d')) { doc.classList.add('con-3d'); ultimo = ''; }
  if (!soft && !fijo) { if (dt > .034) { lento++; bien = 0; } else if (dt < .02) { bien++; lento = Math.max(0, lento - .5); } if (lento > 24 && calidad > .45) { calidad *= .82; lento = 0; } else if (bien > 400 && calidad < 1) { calidad = Math.min(1, calidad * 1.12); bien = 0; } }
}

for (const p of puestos) {
  let x0 = 0, t0 = 0; p.addEventListener('pointerdown', (e) => { if (!motor || e.button) return; agarrado = true; x0 = e.clientX; t0 = e.timeStamp; vel = 0; p.setPointerCapture(e.pointerId); $('[data-pista]')?.classList.add('ido'); });
  p.addEventListener('pointermove', (e) => { if (!agarrado || !p.hasPointerCapture(e.pointerId)) return; const dx = (e.clientX - x0) * .0105; arrastre += dx; vel = clamp(dx / Math.max(.008, (e.timeStamp - t0) / 1000), -7, 7) * .6; x0 = e.clientX; t0 = e.timeStamp; marcar(); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) p.addEventListener(n, () => { agarrado = false; });
}
botonesI.forEach((b) => b.addEventListener('click', () => { const r = secLineas.getBoundingClientRect(), i = +b.dataset.ir; scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * ((i + .5) / artic.length), behavior: quieto.matches ? 'auto' : 'smooth' }); }));
const bPausa = $('[data-pausa]'); bPausa.addEventListener('click', () => { pausado = !pausado; bPausa.setAttribute('aria-pressed', pausado); bPausa.setAttribute('aria-label', pausado ? 'Reanudar animaciones' : 'Pausar animaciones'); marcar(); });
quieto.addEventListener('change', marcar); addEventListener('resize', marcar);

const forzada = new URLSearchParams(location.search).get('gl') === 'sw';
async function encender(blando = false) {
  if (motor) return motor; const { crear } = await import(D.motor);
  const m = crear(lienzo, { base: D.base, version: D.v, forzar: blando || forzada, alPerder: () => { motor = null; doc.classList.remove('con-3d'); } }); if (!m) return null;
  soft = blando; motor = m; await Promise.race([document.fonts.load('700 40px Rubik'), new Promise((r) => setTimeout(r, 900))]); if (!blando) bPausa.hidden = false; pedirCuadro(); return m;
}

/* ---------- Cabecera, hilo de avance y títulos ---------- */
const tonos = $$('main > section, footer'), metas = $$('a[href^="#"]', nav).map((a) => [a, $(a.hash)]);
function cabecera() {
  const h = cab.offsetHeight; doc.style.setProperty('--avance', clamp(scrollY / (doc.scrollHeight - innerHeight || 1)).toFixed(4));
  const s = tonos.find((x) => { const r = x.getBoundingClientRect(); return r.top <= h * .6 && r.bottom > h * .6; }) || tonos[0], enL = s === secLineas, el = enL ? (doc.classList.contains('con-3d') ? artic[indice] : artic.find((x) => x.getBoundingClientRect().bottom > h * .6) || artic[0]) : s, c = getComputedStyle(el);
  const n = s.classList, opaca = !(enL || n.contains('inicio') || n.contains('ficha') || n.contains('armar')), tinta = c.color, corrida = !enL && !opaca && s.getBoundingClientRect().top < -h * .35; cab.style.setProperty('--cab-tinta', tinta); cab.style.setProperty('--cab-fondo', opaca ? c.backgroundColor : corrida ? c.getPropertyValue('--fondo') : 'transparent'); cab.classList.toggle('con-tela', corrida || n.contains('contacto') || n.contains('perdida'));
 
  let v = null; for (const [a, x] of metas) if (x && x.getBoundingClientRect().top < innerHeight * .4) v = a; for (const [a] of metas) a === v ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}
let enCab = false; const alBajar = () => { if (!enCab) { enCab = true; requestAnimationFrame(() => { enCab = false; cabecera(); corte(); }); } }; addEventListener('scroll', alBajar, { passive: true }); addEventListener('resize', alBajar);
new MutationObserver(alBajar).observe(doc, { attributes: true, attributeFilter: ['class'] });
const ver = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); ver.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('.bordado h2,.proceso h2,.clientes h2,.preguntas h2,.contacto__titulo,.detalle h2,.otras h2').forEach((h) => { h.classList.add('entra'); ver.observe(h); });

/* ---------- Del molde a la prenda ---------- */
const pro = $('[data-proceso]'), piezas = $$('[data-pieza]').map((g) => [g, ...g.dataset.pieza.split(',').map(Number)]), pasos = pro ? $$('.pasos li', pro) : [];
if (pro && !quieto.matches) pro.classList.add('con-corte');
function corte() {
  if (!pro || quieto.matches) return; const r = pro.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
  const fijo = !movil.matches, p = fijo ? clamp(-r.top / (r.height - innerHeight)) : clamp((innerHeight * .9 - $('.molde', pro).getBoundingClientRect().top) / (innerHeight * .75)), une = 1 - suave(clamp((p - .34) / .34));
  for (const [g, x, y, a] of piezas) g.style.transform = `translate(${x * une}px, ${y * une}px) rotate(${a * une}deg)`;
  pro.style.setProperty('--cosido', suave(clamp((p - .62) / .16)).toFixed(3)); const i = Math.min(pasos.length - 1, Math.floor(p * pasos.length)); pasos.forEach((l, k) => l.classList.toggle('activo', k === i));
}

/* ---------- Cifras ---------- */
const cuenta = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; cuenta.unobserve(e.target); const n = +e.target.dataset.cifra, fin = e.target.textContent; if (quieto.matches) return; const t0 = performance.now(); const f = (t) => { const p = clamp((t - t0) / 1300), v = Math.round(n * (1 - Math.pow(1 - p, 4))); e.target.textContent = p < 1 ? (v >= 10000 ? String(v).replace(/\B(?=(\d{3})+$)/g, '\u00a0') : v) : fin; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }), { threshold: .6 });
$$('[data-cifra]').forEach((c) => cuenta.observe(c));

/* ---------- Bordado y armador: llegan cuando hacen falta ---------- */
const cerca = (el, f, m = '600px') => { if (!el) return; const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: m }); o.observe(el); };
cerca($('[data-bordado]'), () => import(D.bordado).then((m) => m.iniciar($('[data-bordado]'), { quieto, pausado: () => pausado })));
const fArmar = $('[data-armador]');
async function abrirArmador() {
  if (!fArmar || armador) return armador; const m = await import(D.armador);
  if (armador) return armador; const foto = () => { if (!motor) return null; const E = motor.estado, g = { ...E }, w = lienzo.width, h = lienzo.height; lienzo.width = 1080; lienzo.height = 1350; Object.assign(E, { marco: [540, 675, 960, 1230], zoom: 1, foco: null, giro: .3, cose: 1, modo: 0, suave: 1 }); motor.dibujar(); const k = document.createElement('canvas'); k.width = 1080; k.height = 1350; const x = k.getContext('2d'); x.fillStyle = '#efe9dc'; x.fillRect(0, 0, 1080, 1350); x.drawImage(lienzo, 0, 0); Object.assign(E, g); lienzo.width = w; lienzo.height = h; marcar(); return k; };
  const mini = async () => { await Promise.race([obra, new Promise((r) => setTimeout(r, 1500))]); const g = foto(); if (!g) return ''; const k = document.createElement('canvas'); k.width = 192; k.height = 240; k.getContext('2d').drawImage(g, 0, 0, 192, 240); return k.toDataURL('image/jpeg', .82); };
  armador = m.iniciar(fArmar, { D, leerDiseno, alCambiar: async () => { if (!motor) await encender(true); marcar(); }, alMirar: (v) => { vista = { zoom: 1, foco: null, giro: null, ...v }; arrastre = 0; marcar(); }, foto });
  if (D.vista === 'ordenar') (await import(D.pedido)).iniciar({ D, armador, inicial: leerDiseno, mini });
  return armador;
}
const pista = $('[data-pista]');
if (fArmar) {
  fArmar.hidden = false; const u = new URLSearchParams(location.search).get('u');
  if (u && leerDiseno(u)) abrirArmador().then((a) => a.cargar(u)); else cerca($('#armar'), abrirArmador, '900px');
  $$('[data-cargar]').forEach((a) => a.addEventListener('click', async (e) => { e.preventDefault(); const l = D.lineas[+a.dataset.cargar]; (await abrirArmador()).cargar(l.diseno, l); $('#armar').scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth' }); }));
}

/* ---------- Formulario: Turnstile solo baja si alguien lo abre ---------- */
const correo = $('[data-correo]');
if (correo) {
  const f = $('form', correo), est = $('[data-estado]', correo), caja = $('[data-turnstile]', correo); let id = null;
  correo.addEventListener('toggle', () => { if (!correo.open || id !== null) return; id = ''; window.alTurnstile = () => { id = window.turnstile.render(caja, { sitekey: D.turnstile, language: 'es', theme: 'light' }); }; const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=alTurnstile'; s.async = true; s.onerror = () => { est.textContent = 'No cargó la verificación. Escríbenos por WhatsApp.'; }; document.head.append(s); });
  f.addEventListener('submit', async (e) => { e.preventDefault(); const b = $('button[type=submit]', f); b.disabled = true; est.textContent = 'Enviando…'; try { const r = await fetch(f.action, { method: 'POST', body: new FormData(f) }), j = await r.json(); est.textContent = j.mensaje; if (j.ok) f.reset(); } catch { est.textContent = 'No se pudo enviar. Escríbenos por WhatsApp.'; } b.disabled = false; if (id) window.turnstile?.reset(id); });
}

cabecera(); corte();
/* La escena llega después del contenido: primero se lee, luego se teje */
const arrancar = () => encender(false).then((m) => { if (m && pista) pista.hidden = false; }).catch(() => {});
if (puestos.length) { const listo = () => ('requestIdleCallback' in window ? requestIdleCallback(arrancar, { timeout: 1200 }) : setTimeout(arrancar, 200)); document.readyState === 'complete' ? listo() : addEventListener('load', listo, { once: true }); }
