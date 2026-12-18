/* Misma lógica que src/rutas.py: zonas, ahorros de Clarke-Wright, recocido simulado y 2-opt. */
const Modelo = (() => {
  const FACTOR = 1.3;
  function distancias(B, xs, ys) {
    const X = [B[0], ...xs], Y = [B[1], ...ys], n = X.length, D = [];
    for (let i = 0; i < n; i++) { D.push(new Float64Array(n)); for (let j = 0; j < n; j++) D[i][j] = FACTOR * Math.hypot(X[i] - X[j], Y[i] - Y[j]); }
    return {D, X, Y};
  }
  const largo = (r, D) => { let s = 0, a = 0; for (const b of r) { s += D[a][b]; a = b; } return s + D[a][0]; };
  const total = (R, D) => R.reduce((s, r) => s + largo(r, D), 0);
  function porZonas(D, X, Y, q, Q) {
    const idx = [...Array(q.length - 1).keys()].map(i => i + 1), ang = i => Math.atan2(Y[i] - Y[0], X[i] - X[0]);
    idx.sort((a, b) => ang(a) - ang(b) || a - b);
    const grupos = []; let g = [], c = 0;
    for (const i of idx) { if (c + q[i] > Q) { grupos.push(g); g = []; c = 0; } g.push(i); c += q[i]; }
    grupos.push(g);
    return grupos.map(g => { const falta = new Set(g), r = []; let a = 0;
      while (falta.size) { let m = null; for (const j of falta) if (m === null || D[a][j] < D[a][m]) m = j; falta.delete(m); r.push(m); a = m; } return r; });
  }
  function ahorros(D, q, Q) {
    const n = q.length, ruta = new Map(), carga = new Map(), de = new Array(n);
    for (let i = 1; i < n; i++) { ruta.set(i, [i]); carga.set(i, q[i]); de[i] = i; }
    const p = [];
    for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) p.push([D[0][i] + D[0][j] - D[i][j], i, j]);
    p.sort((x, y) => y[0] - x[0] || y[1] - x[1] || y[2] - x[2]);
    for (const [s, i, j] of p) {
      const a = de[i], b = de[j];
      if (s <= 0 || a === b || carga.get(a) + carga.get(b) > Q) continue;
      let A = ruta.get(a), B = ruta.get(b);
      if ((i !== A[0] && i !== A[A.length - 1]) || (j !== B[0] && j !== B[B.length - 1])) continue;
      if (A[A.length - 1] !== i) A = [...A].reverse(); if (B[0] !== j) B = [...B].reverse();
      ruta.set(a, [...A, ...B]); carga.set(a, carga.get(a) + carga.get(b)); carga.delete(b);
      for (const k of ruta.get(b)) de[k] = a; ruta.delete(b);
    }
    return [...ruta.values()];
  }
  function dosOpt(r, D) {
    const p = [0, ...r, 0]; let mejora = true;
    while (mejora) { mejora = false;
      for (let i = 1; i < p.length - 2; i++) for (let j = i + 1; j < p.length - 1; j++)
        if (D[p[i - 1]][p[j]] + D[p[i]][p[j + 1]] < D[p[i - 1]][p[i]] + D[p[j]][p[j + 1]] - 1e-9) { const s = p.slice(i, j + 1).reverse(); p.splice(i, s.length, ...s); mejora = true; } }
    return p.slice(1, -1);
  }
  function azar(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // generador por pasos para poder animar el avance
  function* recocido(rutas, D, q, Q, pasos = 110000, semilla = 0) {
    const g = azar(semilla + 1), rnd = n => Math.floor(g() * n), suma = r => r.reduce((s, i) => s + q[i], 0);
    const R = [...rutas.map(r => [...r]), []]; let act = total(R, D), mejor = act, M = R.map(r => [...r]);
    const t0 = 1.2, t1 = .01;
    for (let k = 0; k < pasos; k++) {
      if (k % 4000 === 0) yield {k, mejor, M};
      const T = t0 * Math.pow(t1 / t0, k / pasos), a = rnd(R.length), b = rnd(R.length), A = R[a], B = R[b];
      if (!A.length) continue;
      if (a === b) {
        if (A.length < 3) continue;
        let i = rnd(A.length), j = rnd(A.length); if (i === j) continue; if (i > j) [i, j] = [j, i];
        const pi = i ? A[i - 1] : 0, pj = j + 1 < A.length ? A[j + 1] : 0, delta = D[pi][A[j]] + D[A[i]][pj] - D[pi][A[i]] - D[A[j]][pj];
        if (delta < 0 || g() < Math.exp(-delta / T)) { R[a] = [...A.slice(0, i), ...A.slice(i, j + 1).reverse(), ...A.slice(j + 1)]; act += delta; }
      } else {
        const tipo = g(); let nA, nB;
        if (tipo < .45) { const i = rnd(A.length), j = rnd(B.length + 1); nA = [...A.slice(0, i), ...A.slice(i + 1)]; nB = [...B.slice(0, j), A[i], ...B.slice(j)]; }
        else if (tipo < .75 && B.length) { const i = rnd(A.length), j = rnd(B.length); nA = [...A.slice(0, i), B[j], ...A.slice(i + 1)]; nB = [...B.slice(0, j), A[i], ...B.slice(j + 1)]; }
        else { const i = rnd(A.length + 1), j = rnd(B.length + 1); nA = [...A.slice(0, i), ...B.slice(j)]; nB = [...B.slice(0, j), ...A.slice(i)]; }
        if (suma(nA) > Q || suma(nB) > Q) continue;
        const delta = largo(nA, D) + largo(nB, D) - largo(A, D) - largo(B, D);
        if (delta < 0 || g() < Math.exp(-delta / T)) { R[a] = nA; R[b] = nB; act += delta; }
      }
      if (act < mejor - 1e-9) { mejor = act; M = R.map(r => [...r]); }
    }
    const fin = M.filter(r => r.length).map(r => dosOpt(r, D));
    yield {k: pasos, mejor: total(fin, D), M: fin, fin: true};
  }
  return {distancias, total, porZonas, ahorros, recocido};
})();
if (typeof module !== 'undefined') module.exports = Modelo;
