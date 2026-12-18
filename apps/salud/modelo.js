/* Misma lógica que src/cola.py: cola con prioridad por triage y médicos que cambian cada 4 horas. */
const Modelo = (() => {
  const FRANJA = 240;
  class Monticulo {
    constructor(menor) { this.a = []; this.menor = menor; }
    get size() { return this.a.length; } top() { return this.a[0]; }
    push(v) { const a = this.a; a.push(v); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (!this.menor(a[i], a[p])) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } }
    pop() { const a = this.a, r = a[0], u = a.pop(); if (a.length) { a[0] = u; let i = 0; for (;;) { const l = 2 * i + 1, d = l + 1; let m = i;
      if (l < a.length && this.menor(a[l], a[m])) m = l; if (d < a.length && this.menor(a[d], a[m])) m = d; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return r; }
  }
  const tupla = (x, y) => x[0] !== y[0] ? x[0] < y[0] : x[1] !== y[1] ? x[1] < y[1] : x[2] < y[2];
  const dotacion = x => x.map((v, i) => v + x[(i + x.length - 1) % x.length]);
  function simular(P, cap) {
    const t = P.t, tri = P.triage, dur = P.dur, n = t.length, nf = cap.length, espera = new Float64Array(n);
    const cola = new Monticulo(tupla), fin = new Monticulo((x, y) => x < y);
    let ocup = 0, i = 0, cambio = n ? (Math.floor(t[0] / FRANJA) + 1) * FRANJA : 0;
    while (i < n || cola.size) {
      const ahora = Math.min(i < n ? t[i] : Infinity, fin.size ? fin.top() : Infinity, cambio);
      if (ahora === cambio) cambio += FRANJA;
      while (fin.size && fin.top() <= ahora) { fin.pop(); ocup--; }
      while (i < n && t[i] <= ahora) { cola.push([tri[i], t[i], i]); i++; }
      const c = cap[Math.floor(ahora / FRANJA) % nf];
      while (cola.size && ocup < c) { const [, ta, k] = cola.pop(); espera[k] = ahora - ta; fin.push(ahora + dur[k]); ocup++; }
    }
    return espera;
  }
  function percentil(v, q) { const s = Float64Array.from(v).sort(), p = (s.length - 1) * q / 100, a = Math.floor(p); return s[a] + (s[Math.min(a + 1, s.length - 1)] - s[a]) * (p - a); }
  function indicadores(P, e) {
    let su = 0, nu = 0, u30 = 0, m2 = 0, s = 0;
    for (let i = 0; i < e.length; i++) { s += e[i]; if (e[i] > 120) m2++; if (P.triage[i] <= 3) { nu++; su += e[i]; if (e[i] <= 30) u30++; } }
    return {espera_media: s / e.length, espera_p90: percentil(e, 90), espera_urgente: su / nu, urgente_30min: 100 * u30 / nu, mas_2h: 100 * m2 / e.length};
  }
  function porHora(P, e) {
    const s = new Array(24).fill(0), c = new Array(24).fill(0);
    for (let i = 0; i < e.length; i++) { const h = Math.floor(P.t[i] / 60) % 24; s[h] += e[i]; c[h]++; }
    return s.map((v, h) => v / c[h]);
  }
  return {dotacion, simular, indicadores, porHora};
})();
if (typeof module !== 'undefined') module.exports = Modelo;
