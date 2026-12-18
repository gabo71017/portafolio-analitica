/* Misma lógica que src/politica.py: la ganancia se estima con el experimento aleatorizado (probabilidad 0,5). */
const Modelo = (() => {
  const orden = s => s.map((v, i) => i).sort((a, b) => s[b] - s[a] || a - b);
  function evaluar(D, costo, margen, meses) {
    const n = D.uplift.length, v = D.factura.map(f => f * margen * meses), neto = D.uplift.map((u, i) => u * v[i] - costo);
    const k = neto.filter(x => x > 0).length, ev = new Float64Array(n), real = new Float64Array(n);
    for (let i = 0; i < n; i++) { const q = D.fuga[i] * v[i], t = D.contactado[i]; ev[i] = q * (1 - t) / .5 - q * t / .5 - costo; real[i] = D.efecto[i] * v[i] - costo; }
    const sel = ix => { const c = new Uint8Array(n); ix.forEach(i => c[i] = 1); return c; };
    const oR = orden(D.riesgo), oU = orden(D.uplift.map((u, i) => u * v[i])), oV = orden(D.riesgo.map((r, i) => r * v[i]));
    const pol = [['Llamar a todos', new Uint8Array(n).fill(1)], ['Mayor riesgo de fuga', sel(oR.slice(0, k))], ['Mayor valor en riesgo', sel(oV.slice(0, k))],
      ['Donde la llamada paga', sel(oU.slice(0, k))], ['Efecto conocido (límite)', Uint8Array.from(real, x => x > 0)]];
    const filas = pol.map(([nombre, c]) => { let s = 0, s2 = 0, g = 0, nc = 0, dn = 0;
      for (let i = 0; i < n; i++) { const z = c[i] * ev[i]; s += z; s2 += z * z; if (c[i]) { g += real[i]; nc++; if (D.efecto[i] < 0) dn++; } }
      const m = s / n, ee = Math.sqrt((s2 - n * m * m) / (n - 1) / n);
      return {nombre, contactados: 100 * nc / n, ganancia: 10 * m, ic: [10 * (m - 1.96 * ee), 10 * (m + 1.96 * ee)], verdadera: 10 * g / n, empeoran: nc ? 100 * dn / nc : 0}; });
    const curva = o => { const p = [[0, 0]]; let s = 0; o.forEach((i, j) => { s += real[i]; if ((j + 1) % Math.round(n / 50) === 0) p.push([100 * (j + 1) / n, 10 * s / n]); }); return p; };
    return {k, filas, curvas: {efecto: curva(oU), riesgo: curva(oR)}};
  }
  return {evaluar};
})();
if (typeof module !== 'undefined') module.exports = Modelo;
