/* Borda en vivo lo que escribe la persona: cada puntada es un trazo con su luz y su sombra.
   De la última puntada queda un hilo suelto que se mueve con el viento (cadena de puntos con peso, aire y largo fijo). */
export function iniciar(sec, { quieto, pausado }) {
  const k = sec.querySelector('canvas'), x = k.getContext('2d'), h = document.createElement('canvas'), z = h.getContext('2d'), campo = sec.querySelector('input'); campo.parentElement.hidden = false; h.className = 'bordado__hilo'; h.setAttribute('aria-hidden', 'true'); k.after(h);
  let cola = [], visto = false, vez = 0, d = 1, ancho = 0, letra = 100, grosor = 3;
  let sem = 3; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  function preparar() {
    d = Math.min(devicePixelRatio || 1, 2); const W = k.width = Math.round(k.clientWidth * d), H = k.height = Math.round(k.clientHeight * d); ancho = k.clientWidth; h.width = Math.round(h.clientWidth * d); h.height = Math.round(h.clientHeight * d); const t = (campo.value.trim() || 'Contexaz'), m = document.createElement('canvas'); m.width = W; m.height = H; const y = m.getContext('2d', { willReadFrequently: true });
    /* la palabra deja libre la derecha: ahí vuela el hilo */
    let c = H * .86; y.font = `700 ${c}px Rubik, sans-serif`; const w = y.measureText(t).width; c = Math.min(c, c * W * (ancho < 600 ? .76 : .66) / w); y.font = `700 ${c}px Rubik, sans-serif`; y.textBaseline = 'middle'; y.fillText(t, 0, H * .53); const p = y.getImageData(0, 0, W, H).data, hay = (a, b) => a >= 0 && b >= 0 && a < W && b < H && p[(((b | 0) * W + (a | 0)) << 2) + 3] > 120;
    /* relleno: líneas inclinadas, cortadas en puntadas y trabadas como un tatami */
    const an = -.42, ux = Math.cos(an), uy = Math.sin(an), sep = Math.max(2.2 * d, c / 74), largo = c / 7.5, R = Math.hypot(W, H) / 2, s = []; sem = 3;
    for (let j = -R; j < R; j += sep) { let ini = null; const px = W / 2 - uy * j, py = H / 2 + ux * j, fase = (Math.round(j / sep) * .38 % 1) * largo; for (let i = -R; i <= R; i += 1.5) { const a = px + ux * i, b = py + uy * i, v = hay(a, b), corta = ini !== null && v && (i + fase) % largo < 1.5 && i - ini > largo * .3; if (v && ini === null) ini = i; if (ini !== null && (!v || corta)) { if (i - ini > sep * .6) s.push([px + ux * ini, py + uy * ini, a, b]); ini = v ? i : null; } } }
    s.sort((a, b) => a[0] - b[0] + (azar() - .5) * c * .10);
    /* la última puntada es la de más a la derecha en la curva baja de la última letra */
    let u = 0; s.forEach((q, i) => { if (q[2] + q[3] * .35 > s[u][2] + s[u][3] * .35) u = i; }); if (s.length) s.push(...s.splice(u, 1));
    cola = s; letra = c; grosor = sep * 1.12; x.clearRect(0, 0, W, H); x.lineCap = 'round';
  }
  function puntada([a, b, c, e]) {
    const g = grosor, q = (azar() - .5) * 26; x.strokeStyle = 'rgba(0,0,0,.42)'; x.lineWidth = g * 1.15; x.beginPath(); x.moveTo(a + g * .3, b + g * .6); x.lineTo(c + g * .3, e + g * .6); x.stroke();
    const r = x.createLinearGradient(a, b, c, e); r.addColorStop(0, `rgb(${176 + q},${56 + q * .5},0)`); r.addColorStop(.35, `rgb(255,${104 + q},${14 + Math.max(0, q)})`); r.addColorStop(.6, `rgb(255,${140 + q},${54 + Math.max(0, q)})`); r.addColorStop(1, `rgb(${188 + q},${60 + q * .5},0)`); x.strokeStyle = r; x.lineWidth = g; x.beginPath(); x.moveTo(a, b); x.lineTo(c, e); x.stroke();
  }

  /* ---------- Hilo suelto ---------- */
  const N = 40; let P = [], ancla = null, meta = null, reloj = 0, resto = 0, previo = 0, corre = false, aLaVista = false;
  const amarrar = (q, ya) => { meta = [q[2], q[3] + (k.offsetTop - h.offsetTop) * d]; if (ya || !ancla) ancla = [...meta]; if (!P.length) P = Array.from({ length: N }, (_, i) => ({ x: ancla[0] + i * .8, y: ancla[1], a: ancla[0] + i * .8, b: ancla[1] })); };
  function mover(dt) {
    reloj += dt; const c = letra, t = reloj, libre = Math.max(c * .5, h.width - meta[0]), tramo = Math.min(c * 2.7, libre * .94) / (N - 1), racha = 1.75 + .75 * Math.sin(t * .62) + .4 * Math.sin(t * 1.73 + 1);
    ancla[0] += (meta[0] - ancla[0]) * .3; ancla[1] += (meta[1] - ancla[1]) * .3;
    for (let i = 1; i < N; i++) { const p = P[i], s = i / N, vx = (p.x - p.a) / dt, vy = (p.y - p.b) / dt, ax = 4.2 * (c * racha * .62 - vx), ay = 4.2 * (c * (1.25 * Math.sin(t * 2.3 - s * 6.2) + .5 * Math.sin(t * 3.9 - s * 11 + 2)) * (.35 + s * .65) - vy) + c * .62; p.a = p.x; p.b = p.y; p.x += vx * dt + ax * dt * dt; p.y += vy * dt + ay * dt * dt; }
    for (let r = 0; r < 26; r++) { P[0].x = ancla[0]; P[0].y = ancla[1]; for (let i = 1; i < N; i++) { const p = P[i - 1], q = P[i], ex = q.x - p.x, ey = q.y - p.y, l = Math.hypot(ex, ey) || 1e-6, f = (l - tramo) / l; if (i === 1) { q.x -= ex * f; q.y -= ey * f; } else { p.x += ex * f * .5; p.y += ey * f * .5; q.x -= ex * f * .5; q.y -= ey * f * .5; } } }
    for (let i = 1; i < N - 1; i++) { const p = P[i], a = P[i - 1], b = P[i + 1]; p.x += ((a.x + b.x) / 2 - p.x) * .12; p.y += ((a.y + b.y) / 2 - p.y) * .12; }
    P[0].x = ancla[0]; P[0].y = ancla[1];
  }
  function trazo(ox, oy) { z.beginPath(); z.moveTo(P[0].x + ox, P[0].y + oy); for (let i = 1; i < N - 1; i++) z.quadraticCurveTo(P[i].x + ox, P[i].y + oy, (P[i].x + P[i + 1].x) / 2 + ox, (P[i].y + P[i + 1].y) / 2 + oy); }
  function pintarHilo() {
    z.clearRect(0, 0, h.width, h.height); if (!P.length) return; const g = grosor * 1.15; z.lineCap = 'round'; z.lineJoin = 'round';
    z.strokeStyle = 'rgba(0,0,0,.34)'; z.lineWidth = g; trazo(g * .8, g * 2.4); z.stroke(); z.strokeStyle = '#b54100'; z.lineWidth = g; trazo(0, 0); z.stroke(); z.strokeStyle = '#ff6a10'; z.lineWidth = g * .72; z.stroke();
    z.lineCap = 'butt'; z.setLineDash([g * .8, g * .9]); z.strokeStyle = 'rgba(255,186,128,.8)'; z.lineWidth = g * .34; z.stroke(); z.setLineDash([]); z.lineCap = 'round';
    /* punta deshilachada */
    const f = P[N - 2], e = P[N - 4], an = Math.atan2(f.y - e.y, f.x - e.x); z.strokeStyle = '#ff7a26'; z.lineWidth = Math.max(1, g * .26); for (const v of [-.5, -.12, .32]) { z.beginPath(); z.moveTo(f.x, f.y); z.quadraticCurveTo(f.x + Math.cos(an) * g * 1.8, f.y + Math.sin(an) * g * 1.8, f.x + Math.cos(an + v) * g * 4, f.y + Math.sin(an + v) * g * 4); z.stroke(); }
  }
  function volar(t) { if (!aLaVista || !P.length || quieto.matches) { corre = false; return; } requestAnimationFrame(volar); const dt = Math.min(.05, (t - previo) / 1000 || 0); previo = t; if (pausado()) return; resto += dt; while (resto >= 1 / 60) { mover(1 / 60); resto -= 1 / 60; } pintarHilo(); }
  const soltar = () => { if (!corre && aLaVista && !quieto.matches) { corre = true; previo = performance.now(); requestAnimationFrame(volar); } };
  new IntersectionObserver((e) => { aLaVista = e[e.length - 1].isIntersecting; soltar(); }).observe(h);

  function coser() {
    const yo = ++vez; preparar(); const total = cola.length; if (!total) { P = []; pintarHilo(); return; } let i = 0;
    if (quieto.matches) { cola.forEach(puntada); P = []; amarrar(cola[total - 1], true); reloj = 2; for (let n = 0; n < 240; n++) mover(1 / 60); pintarHilo(); return; }
    const t0 = performance.now(); let perdido = 0, ant = t0; P = []; amarrar(cola[0], true); soltar();
    const f = (t) => { if (yo !== vez) return; if (pausado()) perdido += t - ant; ant = t; const m = Math.min(total, Math.ceil(total * Math.max(0, t - t0 - perdido) / 2400)); for (; i < m; i++) puntada(cola[i]); if (i) amarrar(cola[i - 1]); if (i < total) requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  document.fonts.load('700 60px Rubik').then(() => new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !visto) { visto = true; o.disconnect(); coser(); } }, { threshold: .35 }).observe(k));
  let t = 0; campo.addEventListener('input', () => { clearTimeout(t); t = setTimeout(coser, 260); }); addEventListener('resize', () => { if (visto && Math.abs(k.clientWidth - ancho) > 4) { clearTimeout(t); t = setTimeout(coser, 200); } });
}
