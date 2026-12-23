#!/usr/bin/env node
/**
 * Genera las prendas 3D de la web (assets/3d/*.cx) sin modelos externos.
 * 1. Maniquí y prenda como funciones de distancia (SDF).  2. Malla con «surface nets».
 * 3. Simulación de tela (PBD) sobre el maniquí: de ahí salen las arrugas.  4. Cuellos.  5. Archivo compacto con gzip.
 * Cada vértice guarda su posición final y la de reposo: con la de reposo el sombreador dibuja costuras, franjas y logos.
 * Uso: node docs/generadores/prendas.mjs [prenda…]
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SALIDA = join(dirname(fileURLToPath(import.meta.url)), '../../assets/3d');
const H = 0.0102;                       // tamaño de celda (m)
const hip = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

/* ---------- Formas ---------- */
/** Volumen por secciones [y, medio ancho, medio fondo, centro z], con sección de superelipse. */
function seccion(tabla, p = 2.35) {
  return (x, y, z) => {
    let i = 0; while (i < tabla.length - 2 && y > tabla[i + 1][0]) i++;
    const A = tabla[i], B = tabla[i + 1]; let t = clamp((y - A[0]) / (B[0] - A[0]), 0, 1); t = t * t * (3 - 2 * t) * .5 + t * .5;
    const a = A[1] + (B[1] - A[1]) * t, b = A[2] + (B[2] - A[2]) * t, c = A[3] + (B[3] - A[3]) * t;
    const k = Math.pow(Math.pow(Math.abs(x) / a, p) + Math.pow(Math.abs(z - c) / b, p), 1 / p);
    return (k - 1) * Math.min(a, b);
  };
}
function cono(a, b, ra, rb, infinito = false) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l2 = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => {
    let t = ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / l2; t = infinito ? Math.max(0, t) : clamp(t, 0, 1);
    return hip(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - (ra + (rb - ra) * Math.min(t, 1.15));
  };
}

/* ---------- Maniquí ---------- */
export const BRAZO = { hombro: [.172, 1.388, -.004], codo: [.312, 1.135, .008], muneca: [.392, .905, .062] };
const espejo = (v) => [-v[0], v[1], v[2]];
const torso = seccion([[.55, .188, .130, 0], [.80, .182, .126, 0], [.92, .178, .121, 0], [1.06, .148, .102, .002], [1.16, .160, .108, .004], [1.28, .180, .120, .008], [1.36, .176, .106, .002], [1.41, .132, .082, -.004], [1.455, .070, .064, -.006], [1.60, .058, .060, .004]]);
const CODO_CORTA = [.375, 1.170, .008];                       // manga corta: brazo más abierto
const brazosCon = (codo, muneca) => [1, -1].flatMap((s) => { const m = s > 0 ? (v) => v : espejo; return [cono(m(BRAZO.hombro), m(codo), .054, .042), cono(m(codo), m(muneca), .042, .030)]; });
const brazos = brazosCon(BRAZO.codo, BRAZO.muneca), brazosCorta = brazosCon(CODO_CORTA, [.55, .96, .04]);
export const PIERNA = { cadera: [.088, .90, .0], rodilla: [.112, .48, .012], tobillo: [.128, .075, -.012] };
const piernas = [1, -1].flatMap((s) => { const m = s > 0 ? (v) => v : espejo; return [cono(m(PIERNA.cadera), m(PIERNA.rodilla), .083, .056), cono(m(PIERNA.rodilla), m(PIERNA.tobillo), .056, .040)]; });
const cuerpoCon = (lista) => (x, y, z) => { let d = torso(x, y, z); for (const b of lista) d = smin(d, b(x, y, z), .035); return d; };
const cuerpo = cuerpoCon(brazos), cuerpoCorta = cuerpoCon(brazosCorta);
const cadera = seccion([[.72, .150, .110, -.004], [.80, .172, .122, -.004], [.92, .177, .122, -.002], [1.04, .150, .104, .002], [1.2, .150, .104, .002]]);
const bajo = (x, y, z) => { let d = y > .74 ? cadera(x, y, z) : 1; for (const b of piernas) d = smin(d, b(x, y, z), .03); return d; };

const tapa = (g, a, b, fin) => (x, y, z) => { const p = proy(x, y, z, a, b); return Math.max(g(x, y, z), p.t * p.l - fin); };

/* ---------- Prendas: volumen de reposo ---------- */
function superior({ holgura = 0, manga = .30, boca = .078, largo = .745, largoHombro = 0, kManga = .045 }) {
  const e = holgura, t = seccion([[.60, .206 + e, .146 + e, .002], [.92, .205 + e, .146 + e, .002], [1.06, .198 + e, .140 + e, .003], [1.20, .204 + e, .143 + e, .005], [1.29, .208 + e, .142 + e, .006], [1.36, .196 + e, .121 + e * .8, .001], [1.415, .142 + e * .6, .092 + e * .5, -.004], [1.462, .083, .078, -.005], [1.60, .070, .072, .004]], 2.45);
  const corta = manga < .33, S = BRAZO.hombro, C = corta ? CODO_CORTA : BRAZO.codo, M = BRAZO.muneca;
  const mangas = [1, -1].flatMap((s) => { const m = s > 0 ? (v) => v : espejo;
    return corta ? [tapa(cono(m(S), m(C), .080 + e * .7, boca + e * .5, true), m(S), m(C), manga + .034)] : [cono(m(S), m(C), .079 + e * .7, .066 + e * .5), cono(m(C), m(M), .066 + e * .5, boca, true)]; });
  const f = (x, y, z) => { let d = t(x, y, z); for (const g of mangas) d = smin(d, g(x, y, z), kManga); return d; };
  /** Distancia recorrida por la manga desde el hombro (0 = hombro) y separación al eje. */
  const tManga = (x, y, z) => { x = Math.abs(x); const p1 = proy(x, y, z, S, C); if (corta || p1.t < 1) return p1.t * p1.l; const p2 = proy(x, y, z, C, M); return p1.l + Math.max(0, p2.t) * p2.l; };
  return { f, tManga, caja: [-.60, .60, largo - 2.2 * H, 1.535, -.27, .30], manga, largo, sobra: (x, y, z) => (tManga(x, y, z) > manga + .016 && sisa(x, y, z, S, C, M, corta, e) > .003) || escote(x, y, z) < -.012, col: corta ? cuerpoCorta : cuerpo, margen: (y) => .0045 + .022 * clamp((1.04 - y) / .10, 0, 1) };
}
/** Costura de la sisa, igual que en el sombreador: >0 es manga. */
const sisa = (x, y, z, S, C, M, corta, h) => {
  x = Math.abs(x); let p = proy(x, y, z, S, C), t = Math.max(0, p.t) * p.l, a = S, b = C, u = Math.max(0, p.t); if (!corta && p.t >= 1) { const l = p.l; p = proy(x, y, z, C, M); u = Math.max(0, p.t); t = l + u * p.l; a = C; b = M; }
  const da = hip(x - a[0] - (b[0] - a[0]) * u, y - a[1] - (b[1] - a[1]) * u, z - a[2] - (b[2] - a[2]) * u), R = (corta ? .084 : .081 - .054 * t) + h * .8, k = clamp((y - 1.17) / .08, 0, 1), w = k * k * (3 - 2 * k);
  return ((x - (corta ? .207 : .206) - h * .8) - (da - R)) * (1 - w) + (x - (.183 + (1.44 - y) * .140)) * w;
};
/** Borde del escote redondo, igual que en el sombreador: <0 se corta. */
export const ESCOTE = { c: [0, 1.492, .012], r: [.084, .070, .098] };
const escote = (x, y, z) => { const { c, r } = ESCOTE, k = 1 - clamp((y - 1.468) * 6, 0, .35); return (hip((x - c[0]) / r[0] * k, Math.min(0, (y - c[1]) / r[1]), (z - c[2]) / r[2] * k) - 1) * .078; };
const proy = (x, y, z, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = hip(dx, dy, dz); return { t: ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (l * l), l }; };
function inferior({ fin, boca, rod = .088, e = 0 }) {
  const c = seccion([[.60, .19 + e, .136 + e, -.004], [.82, .191 + e, .138 + e, -.004], [.94, .186 + e, .130 + e, -.002], [1.045, .158, .112, .002], [1.2, .156, .110, .002]]);
  const P = PIERNA, corto = fin > .3;
  const ps = [1, -1].flatMap((s) => { const m = s > 0 ? (v) => v : espejo;
    return corto ? [cono(m(P.cadera), m(P.rodilla), .104 + e, boca, true)] : [cono(m(P.cadera), m(P.rodilla), .100 + e, rod), cono(m(P.rodilla), m(P.tobillo), rod, boca, true)]; });
  const piernasF = (x, y, z) => Math.min(...(x > 0 ? ps.slice(0, ps.length / 2) : ps.slice(ps.length / 2)).map((g) => g(x, y, z)));
  const f = (x, y, z) => { let d = piernasF(x, y, z); if (Math.abs(x) < .05) d = Math.max(d, .0035 - Math.abs(x)); const t = Math.max(c(x, y, z), .80 - y); return smin(d, t, .035); };
  return { f, caja: [-.30, .30, fin - 2.2 * H, 1.062, -.22, .24], largo: fin, sobra: () => false, col: bajo, margen: () => .003 };
}
const PRENDAS = {
  corta: { ...superior({ manga: .215, boca: .088, largo: .755 }), estira: [1.02, 1.055], rigidez: .12, cuellos: true },
  larga: { ...superior({ manga: .515, boca: .050, largo: .745, holgura: .002 }), estira: [1.02, 1.07], rigidez: .12, cuellos: true },
  casaca: { ...superior({ manga: .520, boca: .058, largo: .775, holgura: .016 }), estira: [1.015, 1.06], cuellos: true, rigidez: .3 },
  pantalon: { ...inferior({ fin: .055, boca: .074 }), estira: [1.01, 1.05], rigidez: .15 },
  short: { ...inferior({ fin: .555, boca: .118, e: .004 }), estira: [1.02, 1.03], rigidez: .15 },
};

/* ---------- Malla: surface nets ---------- */
function malla({ f, caja, sobra }) {
  const [x0, x1, y0, y1, z0, z1] = caja, nx = Math.ceil((x1 - x0) / H) + 1, ny = Math.ceil((y1 - y0) / H) + 1, nz = Math.ceil((z1 - z0) / H) + 1;
  const g = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[id(i, j, k)] = f(x0 + i * H, y0 + j * H, z0 + k * H);
  const vs = [], mapa = new Int32Array(nx * ny * nz).fill(-1), quads = [];
  const ar = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => g[id(i + (n & 1), j + (n >> 1 & 1), k + (n >> 2))]); let m = 0; c.forEach((v, n) => { if (v < 0) m |= 1 << n; });
    if (!m || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of ar) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    mapa[id(i, j, k)] = vs.length; vs.push([x0 + (i + sx / n) * H, y0 + (j + sy / n) * H, z0 + (k + sz / n) * H]);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = g[id(i, j, k)] < 0;
    const cara = (o, q) => { const v = q.map((c) => mapa[id(...c)]); if (v.some((n) => n < 0)) return; quads.push(o ? v : v.reverse()); };
    if (a !== g[id(i + 1, j, k)] < 0) cara(a, [[i, j - 1, k - 1], [i, j, k - 1], [i, j, k], [i, j - 1, k]]);
    if (a !== g[id(i, j + 1, k)] < 0) cara(a, [[i - 1, j, k - 1], [i - 1, j, k], [i, j, k], [i, j, k - 1]]);
    if (a !== g[id(i, j, k + 1)] < 0) cara(a, [[i - 1, j - 1, k], [i, j - 1, k], [i, j, k], [i - 1, j, k]]);
  }
  const vivos = quads.filter((q) => !q.every((v) => sobra(...vs[v])));
  const usa = new Int32Array(vs.length).fill(-1), P = []; for (const q of vivos) for (let n = 0; n < 4; n++) { if (usa[q[n]] < 0) { usa[q[n]] = P.length; P.push(vs[q[n]]); } q[n] = usa[q[n]]; }
  return { P, quads: vivos };
}

/* ---------- Tela ---------- */
function simular(def, { P, quads }, pasos = 460) {
  const n = P.length, p = new Float64Array(n * 3), q = new Float64Array(n * 3), r = new Float64Array(n * 3);
  P.forEach((v, i) => { for (let k = 0; k < 3; k++) { r[i * 3 + k] = v[k]; p[i * 3 + k] = v[k] + (azar() - .5) * .0022; q[i * 3 + k] = p[i * 3 + k]; } });
  const [ex, ey] = def.estira, L = (a, b) => hip((r[a * 3] - r[b * 3]) * ex, (r[a * 3 + 1] - r[b * 3 + 1]) * ey, (r[a * 3 + 2] - r[b * 3 + 2]) * ex);
  const ya = new Map(), A = [], ady = new Map(), con = (a, b, k) => { const c = a < b ? a * n + b : b * n + a; if (!ya.has(c)) { ya.set(c, 1); A.push([a, b, L(a, b), k]); } };
  for (const c of quads) {
    for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; con(a, b, .95); const e = a < b ? a * n + b : b * n + a, o = a < b ? [c[(k + 3) % 4], c[(k + 2) % 4]] : [c[(k + 2) % 4], c[(k + 3) % 4]]; const v = ady.get(e); if (v) { con(v[0], o[0], def.rigidez || .22); con(v[1], o[1], def.rigidez || .22); } else ady.set(e, o); }
    con(c[0], c[2], .45); con(c[1], c[3], .45);
  }
  for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; }
  const m = A.length, ia = new Int32Array(m), ib = new Int32Array(m), l0 = new Float64Array(m), k0 = new Float64Array(m); A.forEach((c, i) => { ia[i] = c[0] * 3; ib[i] = c[1] * 3; l0[i] = c[2]; k0[i] = c[3]; });
  const dt = 1 / 90, g = -1.5 * dt * dt, E = .0015, col = def.col;
  for (let s = 0; s < pasos; s++) {
    const cal = s > pasos * .75 ? .90 : .985;
    for (let i = 0; i < n * 3; i += 3) for (let k = 0; k < 3; k++) { const v = (p[i + k] - q[i + k]) * cal; q[i + k] = p[i + k]; p[i + k] += clamp(v, -.006, .006) + (k === 1 ? g : 0); }
    for (let it = 0; it < 26; it++) for (let c = 0; c < m; c++) {
      const a = ia[c], b = ib[c], dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, w = (d - l0[c]) / d * .5 * k0[c];
      p[a] += dx * w; p[a + 1] += dy * w; p[a + 2] += dz * w; p[b] -= dx * w; p[b + 1] -= dy * w; p[b + 2] -= dz * w;
    }
    for (let i = 0; i < n * 3; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2], mg = def.margen(y); const d0 = col(x, y, z); if (d0 > mg + .03) continue;
      let gx = (col(x + E, y, z) - d0) / E, gy = (col(x, y + E, z) - d0) / E, gz = (col(x, y, z + E) - d0) / E; const gl = hip(gx, gy, gz) || 1, d = d0 / Math.max(gl, .6) - mg; if (d >= 0) continue;
      gx /= gl; gy /= gl; gz /= gl; p[i] -= gx * d; p[i + 1] -= gy * d; p[i + 2] -= gz * d;
      for (let k = 0; k < 3; k++) q[i + k] += (p[i + k] - q[i + k]) * .55;                 // rozamiento
    }
    if (def.cintura) for (let i = 0; i < n * 3; i += 3) if (r[i + 1] > def.cintura) for (let k = 0; k < 3; k++) { p[i + k] = r[i + k]; q[i + k] = r[i + k]; }
    if (def.cuellos) for (let i = 0; i < n * 3; i += 3) if (r[i + 1] > 1.44 && Math.abs(r[i]) < .12) for (let k = 0; k < 3; k++) { p[i + k] += (r[i + k] - p[i + k]) * .25; }
  }
  // Suaviza el ruido de la rejilla sin borrar arrugas (Taubin)
  const vec = Array.from({ length: n }, () => []); for (const c of quads) for (let k = 0; k < 4; k++) { vec[c[k]].push(c[(k + 1) % 4], c[(k + 3) % 4]); }
  for (const w of [.5, -.52, .5, -.52, .5, -.5]) { const o = p.slice(); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { let s = 0; for (const v of vec[i]) s += o[v * 3 + k]; p[i * 3 + k] += (s / vec[i].length - o[i * 3 + k]) * w; } }
  return { p, r, vec };
}
function normales(p, quads) {
  const N = new Float64Array(p.length);
  for (const [a, b, c, d] of quads) { const A = a * 3, B = b * 3, C = c * 3, D = d * 3, ux = p[C] - p[A], uy = p[C + 1] - p[A + 1], uz = p[C + 2] - p[A + 2], vx = p[D] - p[B], vy = p[D + 1] - p[B + 1], vz = p[D + 2] - p[B + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [A, B, C, D]) { N[i] += x; N[i + 1] += y; N[i + 2] += z; } }
  for (let i = 0; i < N.length; i += 3) { const l = hip(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N;
}
/** Hundido o saliente de cada punto frente a su entorno: oscurece el fondo de las arrugas. */
function cavidad(p, N, vec) {
  let o = p.slice(); const n = vec.length; for (let v = 0; v < 9; v++) { const a = o.slice(); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { let s = 0; for (const w of vec[i]) s += a[w * 3 + k]; o[i * 3 + k] = s / vec[i].length; } }
  return Float32Array.from({ length: n }, (_, i) => clamp(((p[i * 3] - o[i * 3]) * N[i * 3] + (p[i * 3 + 1] - o[i * 3 + 1]) * N[i * 3 + 1] + (p[i * 3 + 2] - o[i * 3 + 2]) * N[i * 3 + 2]) / .006, -1, 1));
}

/* ---------- Cuellos ---------- */
function cuello(def, sim, tipo) {
  const NU = 72, NV = 13, { f } = def, borde = [];
  const ini = tipo === 'polo' ? .05 : .035;                              // abertura al frente
  for (let i = 0; i <= NU; i++) {
    const a = Math.PI / 2 + (ini + (1 - 2 * ini) * i / NU) * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a); let lo = .02, hi = .2;
    // punto donde el escote corta la prenda en reposo
    let mej = null; for (let y = 1.36; y < 1.53; y += .002) { let l = .02, h = .2; for (let k = 0; k < 22; k++) { const m = (l + h) / 2; f(dx * m, y, dz * m) < 0 ? l = m : h = m; } const e = Math.abs(escote(dx * l, y, dz * l)); if (!mej || e < mej.e) mej = { e, v: [dx * l, y, dz * l] }; }
    let s = [0, 0, 0], w = 0; for (let j = 0; j < sim.r.length; j += 3) { const d = hip(sim.r[j] - mej.v[0], sim.r[j + 1] - mej.v[1], sim.r[j + 2] - mej.v[2]); if (d < .025) { const q = Math.pow(1 - d / .025, 2); w += q; for (let k = 0; k < 3; k++) s[k] += (sim.p[j + k] - sim.r[j + k]) * q; } }
    borde.push({ v: mej.v.map((x, k) => x + (w ? s[k] / w : 0)), a, u: i / NU });
  }
  for (let v = 0; v < 26; v++) for (let i = 1; i < NU; i++) for (let k = 0; k < 3; k++) borde[i].v[k] = borde[i].v[k] * .5 + (borde[i - 1].v[k] + borde[i + 1].v[k]) * .25;
  const p = [], rr = [], quads = [];
  borde.forEach(({ v, u }, i) => {
    const A = borde[Math.max(0, i - 1)].v, B = borde[Math.min(NU, i + 1)].v; let tx = B[0] - A[0], tz = B[2] - A[2]; const l = hip(tx, tz) || 1; tx /= l; tz /= l; const ox = tz, oz = -tx, fuera = Math.sign(ox * v[0] + oz * (v[2] - .0)) || 1, nx = ox * fuera, nz = oz * fuera;
    const fr = Math.pow(Math.abs(u - .5) * 2, 6), atras = 1 - Math.abs(u - .5) * 2;
    // perfil: [hacia fuera, hacia arriba]
    const perfil = tipo === 'polo'
      ? (s) => { const alto = .024 + .012 * atras, cae = .040 + .010 * atras + .022 * fr; if (s < .34) { const t = s / .34; return [-.004 * t + .001, alto * t - .004]; } if (s < .5) { const t = (s - .34) / .16, a = t * Math.PI; return [.0035 - .0075 * Math.cos(a) + .0, alto - .004 + .006 * Math.sin(a)]; } const t = (s - .5) / .5; return [.011 + .016 * t + .012 * t * t * (1 - fr * .4), alto - .004 - cae * t]; }
      : (s) => [-.007 * s + .002 + .002 * Math.sin(s * 3), (.040 + .004 * atras) * s - .004];
    for (let j = 0; j < NV; j++) { const s = j / (NV - 1), [o, h] = perfil(s), ade = tipo === 'polo' && s > .5 ? fr * (s - .5) * .020 : 0; p.push(v[0] + nx * o - Math.sign(u - .5) * tx * 0, v[1] + h, v[2] + nz * o + ade); rr.push(u, s, 0); }
  });
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV - 1; j++) { const a = i * NV + j; quads.push([a, a + NV, a + NV + 1, a + 1]); }
  return { p: Float64Array.from(p), r: Float64Array.from(rr), quads };
}

/* ---------- Archivo ---------- */
function empacar(nombre, partes) {
  const cab = { v: 1, partes: [] }, trozos = [];
  for (const { id, p, r, quads, cav } of partes) {
    const n = p.length / 3, planos = [], pone = (val) => { const b0 = Buffer.alloc(n), b1 = Buffer.alloc(n); let ant = 0; for (let i = 0; i < n; i++) { const q = val(i), d = (q - ant) << 16 >> 16; ant = q; const z = (d << 1 ^ d >> 31) & 65535; b0[i] = z & 255; b1[i] = z >> 8; } planos.push(b1, b0); };
    for (let k = 0; k < 3; k++) pone((i) => Math.round(r[i * 3 + k] * 12000));
    for (let k = 0; k < 3; k++) pone((i) => Math.round((p[i * 3 + k] - (id === 'tela' ? r[i * 3 + k] : 0)) * 12000));
    planos.push(Buffer.from(Int8Array.from({ length: n }, (_, i) => Math.round((cav ? cav[i] : 0) * 127)).buffer));
    const idx = []; for (const [a, b, c, d] of quads) { const dd = (i, j) => hip(p[i * 3] - p[j * 3], p[i * 3 + 1] - p[j * 3 + 1], p[i * 3 + 2] - p[j * 3 + 2]); idx.push(...(dd(a, c) < dd(b, d) ? [a, b, c, a, c, d] : [b, c, d, b, d, a])); }
    const m = idx.length, i0 = Buffer.alloc(m), i1 = Buffer.alloc(m); let ant = 0; idx.forEach((x, i) => { const d = (x - ant) << 16 >> 16; ant = x; const z = (d << 1 ^ d >> 31) & 65535; i0[i] = z & 255; i1[i] = z >> 8; }); planos.push(i1, i0);
    cab.partes.push({ id, n, m }); trozos.push(...planos);
  }
  const j = Buffer.from(JSON.stringify(cab)), l = Buffer.alloc(4); l.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([l, j, ...trozos]), { level: 9 });
  mkdirSync(SALIDA, { recursive: true }); writeFileSync(join(SALIDA, `${nombre}.cx`), z); return z.length;
}

const pedidas = process.argv.slice(2).filter((a) => PRENDAS[a]);
for (const nombre of pedidas.length ? pedidas : Object.keys(PRENDAS)) {
  const t = Date.now(), def = PRENDAS[nombre]; if (nombre === 'pantalon' || nombre === 'short') def.cintura = 1.03;
  const m = malla(def), s = simular(def, m), N = normales(s.p, m.quads), partes = [{ id: 'tela', p: s.p, r: s.r, quads: m.quads, cav: cavidad(s.p, N, s.vec) }];
  if (def.cuellos) for (const c of ['polo', 'alto']) partes.push({ id: c, ...cuello(def, s, c) });
  const b = empacar(nombre, partes); let mx = 0; for (let i = 0; i < s.p.length; i++) mx = Math.max(mx, Math.abs(s.p[i] - s.r[i]));
  console.log(`${nombre}: ${m.P.length} vértices, ${m.quads.length * 2} triángulos, ${(b / 1024).toFixed(0)} KB, se mueve hasta ${(mx * 100).toFixed(1)} cm, ${((Date.now() - t) / 1000).toFixed(1)} s`);
}
