/* /ordenar/: junta varias prendas en un pedido con los mismos datos que usa el sistema de pedidos de Contexaz
   (datos generales; prenda, color, tela, cantidad; tallas por grupo, por persona o mixtas). Nada se envía ni se guarda en el servidor:
   el borrador vive en esta pestaña y el pedido sale por WhatsApp. */
import { describir } from './armador.js';
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const CLAVE = 'contexaz-pedido', LARGO = 3000, TOPE = 20;
const el = (t, clase = '', texto = '') => { const n = document.createElement(t); if (clase) n.className = clase; if (texto) n.textContent = texto; return n; };
const entero = (v) => Math.max(0, Math.min(99999, parseInt(v, 10) || 0)), plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

export function iniciar({ D, armador, mini, inicial }) {
  const f = $('[data-armador]'), g = $('[data-datos]'), c = f.elements, d = g.elements, lista = $('[data-lista]'), personas = $('[data-personas]', f), aviso = $('[data-conciliar]', f), agregar = $('[data-agregar]', f), estado = $('[data-estado-pedido]'), logos = new Map();
  let items = [], editando = null, serie = 1;

  /* ---------- Tallas ---------- */
  const modo = () => c.modo.value, usa = { pendiente: [0, 0], agrupado: [1, 0], persona: [0, 1], mixto: [1, 1] };
  const grupo = () => { const o = {}; $$('[data-talla]', f).forEach((i) => { if (entero(i.value)) o[i.dataset.talla] = entero(i.value); }); $$('[data-otra]', f).forEach((r) => { const [t, n] = $$('input', r), k = t.value.trim(); if (k && entero(n.value)) o[k] = (o[k] || 0) + entero(n.value); }); return o; };
  const gente = () => $$('[data-persona]', personas).map((r) => Object.fromEntries($$('input', r).map((i) => [i.dataset.campo, i.value.trim()]))).filter((p) => p.nombre || p.talla);
  function filaOtra(t = '', n = '') { const r = el('div', 'fila fila--otra'); r.dataset.otra = ''; for (const [v, e, x] of [[t, 'Talla', { maxLength: 12, placeholder: 'Talla' }], [n, 'Cantidad', { inputMode: 'numeric', placeholder: '0' }]]) { const i = Object.assign(el('input'), { type: 'text', value: v, ...x }); i.setAttribute('aria-label', e); r.append(i); } r.append(quitar(r, 'Quitar esta talla')); $('[data-otras]', f).append(r); return r; }
  function filaPersona(p = {}) {
    const r = el('div', 'persona'); r.dataset.persona = '';
    for (const [k, e, x] of [['nombre', 'Nombre', { maxLength: 60 }], ['talla', 'Talla', { maxLength: 12 }], ['cantidad', 'Cantidad', { inputMode: 'numeric', value: '1' }], ['area', 'Área o curso', { maxLength: 40 }], ['nota', 'Observación', { maxLength: 60 }]]) { const i = Object.assign(el('input', 'persona__' + k), { type: 'text', autocomplete: 'off', placeholder: e, ...x }); if (p[k]) i.value = p[k]; if (k === 'talla') i.setAttribute('list', 'tallas-lista'); i.dataset.campo = k; i.setAttribute('aria-label', e); r.append(i); }
    r.append(quitar(r, 'Quitar esta persona')); personas.append(r); return r;
  }
  function quitar(r, t) { const b = el('button', 'enlace', 'Quitar'); b.type = 'button'; b.setAttribute('aria-label', t); b.onclick = () => { r.remove(); conciliar(); }; return b; }
  /** La suma de tallas tiene que dar la cantidad, como en el sistema de pedidos. */
  function conciliar() {
    const [a, b] = usa[modo()]; $('[data-grupo-tallas]', f).hidden = !a; $('[data-grupo-personas]', f).hidden = !b; if (b && !$('[data-persona]', personas)) filaPersona();
    const total = entero(c.cantidad.value), puestas = (a ? Object.values(grupo()).reduce((x, y) => x + y, 0) : 0) + (b ? gente().reduce((x, p) => x + entero(p.cantidad), 0) : 0); aviso.hidden = !(a || b); aviso.classList.toggle('bien', puestas === total && total > 0);
    const falta = total - puestas; aviso.textContent = !total ? `Repartidas: ${puestas}. Escribe arriba la cantidad total.` : !falta ? `Cuadra: ${plural(total, 'prenda repartida', 'prendas repartidas')}.` : falta > 0 ? `Repartidas ${puestas} de ${total}. ${falta === 1 ? 'Falta 1' : `Faltan ${falta}`}.` : `Repartiste ${puestas} y el total es ${total}. ${falta === -1 ? 'Sobra 1' : `Sobran ${-falta}`}.`;
    const sinTalla = b && gente().some((p) => !p.nombre || !p.talla || !entero(p.cantidad)); if (!falta && sinTalla) { aviso.textContent = 'A alguna persona le falta el nombre, la talla o la cantidad.'; aviso.classList.remove('bien'); }
    return !(a || b) || (total > 0 && !falta && !sinTalla);
  }
  function limpiarTallas(x = {}) {
    c.cantidad.value = x.cantidad || ''; c.tela.value = x.tela || ''; c.nota.value = x.nota || ''; c.modo.value = x.modo || 'pendiente'; $('[data-otras]', f).replaceChildren(); personas.replaceChildren(); const t = { ...(x.grupo || {}) };
    $$('[data-talla]', f).forEach((i) => { i.value = t[i.dataset.talla] || ''; delete t[i.dataset.talla]; }); for (const [k, n] of Object.entries(t)) filaOtra(k, n); (x.gente || []).forEach(filaPersona); conciliar();
  }
  $('[data-mas-talla]', f).onclick = () => { $('input', filaOtra()).focus(); }; $('[data-mas-persona]', f).onclick = () => { $('input', filaPersona()).focus(); };
  f.addEventListener('input', conciliar); f.addEventListener('change', (e) => e.target.name === 'modo' && conciliar());

  /* ---------- Lista ---------- */
  const tallasTxt = (x) => [...(usa[x.modo][0] ? Object.entries(x.grupo).map(([t, n]) => `${t}: ${n}`) : []), ...(usa[x.modo][1] ? [`${plural(x.gente.length, 'persona', 'personas')} con nombre`] : [])].join(', ');
  const renglones = (x) => describir(D, x.cod, { ...x, tallas: tallasTxt(x) });
  agregar.onclick = async () => {
    if (!conciliar()) { aviso.scrollIntoView({ block: 'nearest' }); aviso.classList.remove('salta'); void aviso.offsetWidth; aviso.classList.add('salta'); return; }
    if (editando === null && items.length >= TOPE) { decir(`Llegaste a ${TOPE} modelos. Envía este pedido y arma otro.`); return; }
    agregar.disabled = true; const id = editando ?? serie++, x = { id, cod: armador.codigo(), ...armador.marca(), tela: c.tela.value.trim(), cantidad: entero(c.cantidad.value), modo: modo(), grupo: grupo(), gente: gente(), nota: c.nota.value.trim(), mini: await mini() }; logos.set(id, armador.logo());
    const i = items.findIndex((y) => y.id === id), nuevo = i < 0; if (nuevo) items.push(x); else items[i] = x; soltar(); pintar(); agregar.disabled = false;
    decir(nuevo ? `Agregada: ${renglones(x)[0]}.` : 'Cambios guardados.'); $('#pedido').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); $('#t-pedido').focus({ preventScroll: true });
  };
  function soltar() { editando = null; c.espalda.value = ''; agregar.textContent = 'Agregar al pedido'; limpiarTallas(); armador.ir(0); }
  const subir = () => $('#armar').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  $('[data-otra-prenda]').onclick = () => { if (editando !== null) soltar(); subir(); };
  function editar(x) { editando = x.id; armador.cargar(x.cod, x, logos.get(x.id)); limpiarTallas(x); agregar.textContent = 'Guardar cambios'; subir(); }
  const decir = (t) => { estado.textContent = t; };

  function mensaje(corto) {
    const v = (k) => d[k].value.trim(), cab = [v('nombre') && `De: ${v('nombre')}`, v('contacto') && `Contacto: ${v('contacto')}`, v('linea') && `Línea: ${v('linea')}`, v('fecha') && `Lo necesito para: ${v('fecha').split('-').reverse().join('/')}`, v('obs') && `Observaciones: ${v('obs')}`].filter(Boolean);
    const cuerpo = items.map((x, i) => [`${i + 1}. ${renglones(x)[0]}`, ...renglones(x).slice(1), ...(usa[x.modo][1] ? corto ? ['Personas: envío la lista aparte'] : ['Personas:', ...x.gente.map((p) => `- ${[p.nombre, `talla ${p.talla}`, entero(p.cantidad) > 1 && `${entero(p.cantidad)} prendas`, p.area, p.nota].filter(Boolean).join(', ')}`)] : []), `Ver en 3D: ${D.url}ordenar/?u=${x.cod}`].join('\n'));
    return [D.armar.saludo_pedido, cab.join('\n'), ...cuerpo, resumen()].filter(Boolean).join('\n\n');
  }
  const resumen = () => { const n = items.reduce((a, x) => a + x.cantidad, 0), sin = items.filter((x) => !x.cantidad).length; return `Total: ${plural(items.length, 'modelo', 'modelos')}, ${plural(n, 'prenda', 'prendas')}${sin ? ` y ${sin} sin cantidad` : ''}`; };
  function pintar() {
    $('[data-vacio]').hidden = !!items.length; $('[data-resumen]').textContent = items.length ? resumen() : 'Sin prendas todavía';
    lista.replaceChildren(...items.map((x, i) => {
      const li = el('li', 'pieza-pedido'), t = renglones(x), caja = el('div'), acc = el('p', 'pieza-pedido__acc'); if (x.mini) { const im = el('img'); im.src = x.mini; im.alt = ''; im.width = 96; im.height = 120; li.append(im); } else li.append(el('span', 'pieza-pedido__sin'));
      caja.append(el('h3', '', t[0]), ...t.slice(1).map((s) => el('p', '', s)));
      for (const [n, h] of [['Editar', () => editar(x)], ['Duplicar', () => { if (items.length >= TOPE) return; const y = { ...structuredClone(x), id: serie++ }; logos.set(y.id, logos.get(x.id)); items.splice(i + 1, 0, y); pintar(); decir('Prenda duplicada.'); }], ['Quitar', () => { items.splice(i, 1); if (editando === x.id) soltar(); pintar(); decir('Prenda quitada.'); }]]) { const b = el('button', 'enlace', n); b.type = 'button'; b.setAttribute('aria-label', `${n}: ${t[0]}`); b.onclick = h; acc.append(b); }
      caja.append(acc); li.append(caja); return li;
    }));
    salida();
  }
  function salida() {
    const t = mensaje(false), largo = t.length > LARGO, hay = !!items.length; $('[data-globo-pedido]').textContent = hay ? t : 'Agrega una prenda para ver el mensaje.'; $('[data-largo]').hidden = !(hay && largo);
    $('[data-enviar-pedido]').href = `https://wa.me/${D.wa}?text=${encodeURIComponent(largo ? mensaje(true) : t)}`; try { sessionStorage.setItem(CLAVE, JSON.stringify({ items, serie, datos: Object.fromEntries(['nombre', 'contacto', 'linea', 'fecha', 'obs'].map((k) => [k, d[k].value])) })); } catch { /* sin espacio o bloqueado: el pedido sigue en pantalla */ }
  }
  const listo = () => { if (!items.length) { decir('Agrega al menos una prenda.'); subir(); return false; } if (!d.nombre.value.trim()) { decir('Escribe tu nombre o el de tu institución.'); d.nombre.focus(); return false; } return true; };
  $('[data-enviar-pedido]').addEventListener('click', (e) => { if (!listo()) e.preventDefault(); });
  $('[data-copiar]').addEventListener('click', async () => { if (!items.length) { decir('Agrega al menos una prenda.'); return; } try { await navigator.clipboard.writeText(mensaje(false)); decir('Pedido copiado.'); } catch { $('.orden__ver').open = true; getSelection().selectAllChildren($('[data-globo-pedido]')); decir('Selecciona y copia el texto del mensaje.'); } });
  g.addEventListener('submit', (e) => e.preventDefault()); g.addEventListener('input', salida);

  const hoy = new Date(); d.fecha.min = new Date(hoy - hoy.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  try { const b = JSON.parse(sessionStorage.getItem(CLAVE)); if (b) { items = b.items.filter((x) => inicial(x.cod)); serie = b.serie; for (const [k, v] of Object.entries(b.datos)) d[k].value = v; } } catch { items = []; }
  limpiarTallas(); pintar();
}
