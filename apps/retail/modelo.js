/* Costo = margen × ventas perdidas + costo de guardar × unidades-día. Cuantil óptimo = margen / (margen + guardar × 7). */
const Modelo = (() => {
  const REVISION = 7, DIAS = 175;
  const cuantil = (m, h) => m / (m + h * REVISION);
  const cercano = (G, q) => G.grilla.reduce((a, g) => Math.abs(g.q - q) < Math.abs(a.q - q) ? g : a);
  function politicas(G, m, h) {
    const g = cercano(G, cuantil(m, h));
    return {q: g.q, filas: Object.entries(g.politicas).map(([n, p]) => ({nombre: n, costo: m * p.perdidas + h * p.unidades_dia,
      servicio: 100 * (1 - p.perdidas / G.demanda), inventario: p.unidades_dia / DIAS, perdidas: p.perdidas, ej: p}))};
  }
  return {cuantil, cercano, politicas, DIAS};
})();
if (typeof module !== 'undefined') module.exports = Modelo;
