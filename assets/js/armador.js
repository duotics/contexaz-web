/* Armador: opciones → prenda 3D → texto del pedido. El diseño viaja en un código corto (?u=…) que abre la misma prenda.
   La portada usa el corto (3 pasos y mensaje directo); /ordenar/ usa el completo y pedido.js arma la lista. */
const $ = (q, e) => e.querySelector(q), $$ = (q, e) => [...e.querySelectorAll(q)];
const baja = (t) => t[0].toLowerCase() + t.slice(1);
const oscuro = (h) => (parseInt(h.slice(0, 2), 16) * .3 + parseInt(h.slice(2, 4), 16) * .59 + parseInt(h.slice(4, 6), 16) * .11) < 150;
const PARTES = ['prenda', 'manga', 'cuello', 'abajo', 'diseno', 'cuerpo', 'mangas', 'detalle', 'bajo', 'reflectivo'];
const abrirCodigo = (cod) => Object.fromEntries(cod.toLowerCase().split('.').map((v, i) => [PARTES[i], i === 9 ? +v || 0 : v]));

/** Renglones que describen una prenda. `x`: pecho, espalda, logo, tecnica, tela, cantidad, tallas, nota. */
export function describir(D, cod, x = {}) {
  const A = D.armar, S = abrirCodigo(cod), p = A.prendas.find((q) => q.id === S.prenda), nombres = Object.fromEntries(A.colores), color = (h) => nombres[h] ? nombres[h].toLowerCase() : '#' + h, solo = S.abajo === 'no', l = [];
  l.push(`${p.nombre}${p.mangas.length > 1 ? ' de ' + baja(A.mangas[S.manga]) : ''}${p.cuellos.length > 1 ? ', ' + baja(A.cuellos[S.cuello]) : ''}${solo ? '' : ' ' + baja(A.abajo[S.abajo])}`);
  l.push(`Colores: ${S.cuerpo === S.mangas ? color(S.cuerpo) : `cuerpo ${color(S.cuerpo)}, mangas ${color(S.mangas)}`}, detalles ${color(S.detalle)}${solo ? '' : `, ${S.abajo === 'short' ? 'pantaloneta' : 'pantalón'} ${color(S.bajo)}`}`);
  if (S.diseno !== 'liso' || S.reflectivo) l.push(`Diseño: ${A.disenos[S.diseno].toLowerCase()}${S.reflectivo ? ', con cintas reflectivas' : ''}`);
  const m = [x.logo ? 'mi logo (lo envío por aquí)' : x.pecho && `«${x.pecho}» en el pecho`, x.espalda && `«${x.espalda}» en la espalda`].filter(Boolean);
  if (m.length) l.push(`Marca: ${m.join(' y ')}${x.tecnica ? `, ${x.tecnica === 'asesoria' ? 'recomiéndenme la técnica' : A.tecnicas[x.tecnica].toLowerCase()}` : ''}`);
  if (x.tela) l.push(`Tela: ${x.tela}`);
  l.push(`Cantidad: ${x.cantidad > 0 ? x.cantidad + (x.tallas ? '' : ' aprox.') : 'por definir'}${x.tallas ? ` (${x.tallas})` : ''}`); if (x.nota) l.push(`Nota: ${x.nota}`); return l;
}

export function iniciar(f, { D, leerDiseno, alCambiar, alMirar, foto }) {
  const A = D.armar, prendas = Object.fromEntries(A.prendas.map((p) => [p.id, p])), c = f.elements, S = abrirCodigo(A.inicial), CLAVE = { cuerpo: 'cuerpo', manga: 'mangas', detalle: 'detalle', abajo: 'bajo' };
  const texto = (n) => c[n]?.value.trim() || ''; let logo = null, n = 0, mangasAparte = false;
  const tabs = $$('[role=tab]', f), panes = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls'))), sig = $('[data-siguiente]', f), finales = $$('[data-final]', f), env = $('[data-enviar]', f), globo = $('[data-globo]', f);
  $$('[data-color]', f).forEach((s) => { s.style.setProperty('--c', '#' + s.dataset.color); s.style.setProperty('--x', oscuro(s.dataset.color) ? '#fff' : '#111821'); });

  const codigo = () => PARTES.map((k) => S[k]).join('.'), zona = () => c.zona.value;
  const marca = () => ({ pecho: texto('pecho'), espalda: texto('espalda'), logo: !!logo, lugar: c.lugar?.value || 'lado', tecnica: c.tecnica?.value || '' });
  function pintar() {
    const p = prendas[S.prenda]; if (!p.mangas.includes(S.manga)) S.manga = p.mangas[0]; if (!p.cuellos.includes(S.cuello)) S.cuello = p.cuellos[0];
    for (const k of ['prenda', 'manga', 'cuello', 'abajo', 'diseno']) if (c[k]) c[k].value = S[k]; if (c.reflectivo) c.reflectivo.checked = !!S.reflectivo;
    for (const [g, ops] of [['manga', p.mangas], ['cuello', p.cuellos]]) { const fs = $(`[data-grupo=${g}]`, f); if (!fs) continue; fs.hidden = ops.length < 2; $$('input', fs).forEach((i) => { i.closest('label').hidden = !ops.includes(i.value); }); }
    $$('[data-zona]', f).forEach((z) => { $('i', z).style.setProperty('--c', '#' + S[CLAVE[z.dataset.zona]]); }); $('[data-zona=abajo]', f).hidden = S.abajo === 'no'; if (S.abajo === 'no' && zona() === 'abajo') c.zona.value = 'cuerpo';
    const h = S[CLAVE[zona()]]; $$('input[name=color]', f).forEach((i) => { i.checked = i.value === h; }); c.libre.value = '#' + h; escribir();
  }
  function escribir() {
    if (globo) { const t = `${A.saludo}\n\n${[...describir(D, codigo(), { ...marca(), cantidad: +texto('cantidad'), nota: texto('nota') }), `Ver en 3D: ${D.url}?u=${codigo()}`].join('\n')}`; globo.textContent = t; env.href = `https://wa.me/${D.wa}?text=${encodeURIComponent(t)}`; }
  }
  const cambio = () => { pintar(); alCambiar(); };

  /* ---------- Pasos ---------- */
  const PECHO = { zoom: 1.75, foco: 1.24, giro: .22 }, MIRA = { marca: PECHO };
  function ir(i, foco) {
    tabs.forEach((t, k) => { const v = k === i; t.setAttribute('aria-selected', v); t.tabIndex = v ? 0 : -1; t.classList.toggle('hecho', k < i); panes[k].hidden = !v; }); $('.panel__cuerpo', f).scrollTop = 0; if (foco) tabs[i].focus();
    const ult = i === tabs.length - 1; sig.hidden = ult; finales.forEach((b) => { b.hidden = !ult; }); alMirar(MIRA[tabs[i].id.slice(4)] || {});
  }
  const donde = () => tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
  tabs.forEach((t, i) => { t.addEventListener('click', () => ir(i)); t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); ir((i + d + tabs.length) % tabs.length, true); } }); });
  sig.addEventListener('click', () => ir(donde() + 1));

  /* ---------- Entradas ---------- */
  f.addEventListener('submit', (e) => e.preventDefault());
  f.addEventListener('change', (e) => {
    const { name, value, checked } = e.target;
    if (['prenda', 'manga', 'cuello', 'abajo', 'diseno'].includes(name)) { S[name] = value; cambio(); }
    else if (name === 'reflectivo') { S.reflectivo = checked ? 1 : 0; cambio(); }
    else if (name === 'zona') { alMirar(value === 'abajo' ? { zoom: 1.3, foco: .5 } : {}); pintar(); }
    else if (name === 'color') teñir(value); else if (name === 'libre') teñir(value.slice(1));
    else if (name === 'lugar' || name === 'tecnica') { n++; cambio(); }
    else if (name === 'logo') cargarLogo(e.target.files[0]);
  });
  function teñir(h) { const z = zona(); if (z === 'cuerpo' && !mangasAparte) S.mangas = h.toLowerCase(); if (z === 'manga') mangasAparte = true; S[CLAVE[z]] = h.toLowerCase(); cambio(); }
  let espera = 0; f.addEventListener('input', (e) => { if (['pecho', 'espalda'].includes(e.target.name)) { clearTimeout(espera); espera = setTimeout(cambio, 350); } else if (['cantidad', 'nota'].includes(e.target.name)) escribir(); });
  c.pecho.addEventListener('focus', () => alMirar(PECHO)); c.espalda?.addEventListener('focus', () => alMirar({ zoom: 1.5, foco: 1.2, giro: Math.PI - .25 }));
  function cargarLogo(a) {
    if (!a) return; const u = URL.createObjectURL(a), i = new Image(); i.onload = () => { const k = document.createElement('canvas'), m = Math.min(1, 1024 / Math.max(i.naturalWidth || 512, i.naturalHeight || 512)), w = Math.max(2, Math.round((i.naturalWidth || 512) * m)), h = Math.max(2, Math.round((i.naturalHeight || 512) * m)); k.width = w; k.height = h; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h); URL.revokeObjectURL(u); limpiar(x, w, h); ponerLogo(k); alMirar(PECHO); cambio(); }; i.onerror = () => URL.revokeObjectURL(u); i.src = u;
  }
  function ponerLogo(k) { logo = k; n++; if (!k) c.logo.value = ''; $('[data-quitar]', f).hidden = !k; }
  /** Si el logo viene con fondo blanco liso, lo vuelve transparente (solo el blanco que toca el borde). */
  function limpiar(x, w, h) {
    const d = x.getImageData(0, 0, w, h), p = d.data, blanco = (i) => p[i * 4 + 3] > 200 && p[i * 4] > 238 && p[i * 4 + 1] > 238 && p[i * 4 + 2] > 238; if (![0, w - 1, (h - 1) * w, h * w - 1].every(blanco)) return;
    const pila = [], v = new Uint8Array(w * h), pon = (i) => { if (!v[i] && blanco(i)) { v[i] = 1; pila.push(i); } }; for (let i = 0; i < w; i++) { pon(i); pon((h - 1) * w + i); } for (let j = 0; j < h; j++) { pon(j * w); pon(j * w + w - 1); }
    while (pila.length) { const i = pila.pop(), a = i % w; p[i * 4 + 3] = 0; if (a) pon(i - 1); if (a < w - 1) pon(i + 1); if (i >= w) pon(i - w); if (i < (h - 1) * w) pon(i + w); } x.putImageData(d, 0, 0);
  }
  $('[data-quitar]', f).addEventListener('click', () => { ponerLogo(null); cambio(); });
  $('[data-imagen]', f)?.addEventListener('click', () => { const k = foto(); if (!k) return; k.toBlob(async (b) => { const a = new File([b], 'mi-uniforme-contexaz.png', { type: 'image/png' }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [a] })) { try { await navigator.share({ files: [a], title: 'Mi uniforme Contexaz' }); return; } catch (e) { if (e.name === 'AbortError') return; } } const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = a.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); }); });

  pintar();
  return {
    codigo, marca, ir, logo: () => logo,
    actual: () => ({ ...marca(), diseno: codigo(), logo, bordado: c.tecnica?.value === 'sublimado' ? 0 : 1, n }),
    enfoca: () => { const m = MIRA[tabs[donde()].id.slice(4)]; if (m) alMirar(m); },
    /** Abre un código. `x` trae la marca de una prenda ya guardada; `k`, su logo. */
    cargar(cod, x, k) {
      if (!leerDiseno(cod)) return; Object.assign(S, abrirCodigo(cod)); mangasAparte = S.cuerpo !== S.mangas;
      if (x && 'tecnica' in x) { c.pecho.value = x.pecho || ''; if (c.lugar) c.lugar.value = x.lugar || 'lado'; if (c.tecnica) c.tecnica.value = x.tecnica || 'bordado'; ponerLogo(k || null); } if (x && c.espalda) c.espalda.value = x.espalda || ''; ir(0); cambio();
    },
  };
}
