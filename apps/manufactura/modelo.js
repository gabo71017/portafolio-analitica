/* Misma lógica que src/politicas.py y la elección de umbrales de src/analisis.py. */
const Modelo = (() => {
  function costoDiario(vida, orden, P, F, aviso) {
    let c = 0, d = 0, ok = 0;
    for (let i = 0; i < vida.length; i++) { const o = orden[i] < 0 ? Infinity : orden[i], paro = o + aviso;
      if (paro < vida[i]) { c += P; d += paro; ok++; } else { c += F; d += vida[i]; } }
    return {costo: c / d, dias: d, a_tiempo: ok / vida.length};
  }
  const lleno = (n, v) => new Array(n).fill(v);
  const argmin = a => a.reduce((k, v, i) => v < a[k] ? i : k, 0);
  function evaluar(D, P, F, aviso) {
    const V = D.val, T = D.test, cd = (s, o) => costoDiario(s.vida, o, P, F, aviso);
    const edades = [...Array(250).keys()].map(i => i + 10);
    const ie = argmin(edades.map(e => cd(V, lleno(V.vida.length, e)).costo));
    const curva = D.us.map((u, k) => cd(V, V.modelo[k]).costo);
    const im = argmin(curva), iv = argmin(D.uvib.map((u, k) => cd(V, V.vib[k]).costo));
    const pol = [['Esperar a la falla', lleno(T.vida.length, -1)], [`Cambio por edad (${edades[ie]} días)`, lleno(T.vida.length, edades[ie])],
      ['Alarma de vibración', T.vib[iv]], ['Modelo predictivo', T.modelo[im]], ['Falla conocida (límite)', T.vida.map(v => v - aviso - 1)]];
    const tot = T.vida.reduce((a, b) => a + b, 0);
    return {umbral: D.us[im], curva, edad: edades[ie], filas: pol.map(([n, o]) => { const r = cd(T, o); return {nombre: n, costo: 1000 * r.costo, evitadas: 100 * r.a_tiempo, vida: 100 * r.dias / tot}; })};
  }
  return {costoDiario, evaluar};
})();
if (typeof module !== 'undefined') module.exports = Modelo;
