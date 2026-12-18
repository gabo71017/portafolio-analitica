/* Utilidades de formato y gráficos en canvas, sin dependencias. */
const UI = (() => {
  /* Paleta auditada del portafolio (PALETA.md): el acento sale de --accent de cada app. */
  const acento = (typeof document !== 'undefined' && getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()) || '#1f5fa8';
  const C = {n: '#1a1d21', a: acento, o: '#1a1d21', g: '#9a9587', v: '#1e7a4c', l: '#e2ded2', s: '#5c6066', t: '#1a1d21'};
  const fmt = (v, d = 0) => Number(v).toLocaleString('es-CO', {minimumFractionDigits: d, maximumFractionDigits: d});
  const tip = typeof document !== 'undefined' ? document.createElement('div') : {style: {}}; tip.className = 'tip'; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => document.body.appendChild(tip));
  function lienzo(cv) {
    const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.font = '12px Archivo, system-ui, sans-serif';
    return [x, r.width, r.height];
  }
  function marcas(a, b, n = 5) {
    const p = Math.pow(10, Math.floor(Math.log10((b - a) / n || 1))), e = [1, 2, 2.5, 5, 10].find(k => (b - a) / (k * p) <= n) * p;
    const o = []; for (let v = Math.ceil(a / e) * e; v <= b + 1e-9; v += e) o.push(+v.toFixed(10)); return o;
  }
  // series: [{nombre, color, puntos:[[x,y]], ancho, guion}], extra: dibujos adicionales
  function linea(cv, o) {
    const [x, w, h] = lienzo(cv), m = {l: 50, r: 14, t: 12, b: o.etx ? 40 : 28};
    const xs = o.series.flatMap(s => s.puntos.map(p => p[0])), ys = o.series.flatMap(s => s.puntos.map(p => p[1]));
    const x0 = o.x0 ?? Math.min(...xs), x1 = o.x1 ?? Math.max(...xs);
    let y0 = o.y0 ?? Math.min(0, ...ys), y1 = o.y1 ?? Math.max(...ys) * 1.08; if (y1 === y0) y1 = y0 + 1;
    const lg = o.logx, tx = v => lg ? Math.log(v) : v;
    const X = v => m.l + (tx(v) - tx(x0)) / (tx(x1) - tx(x0)) * (w - m.l - m.r), Y = v => h - m.b - (v - y0) / (y1 - y0) * (h - m.t - m.b);
    x.strokeStyle = C.l; x.fillStyle = C.s; x.lineWidth = 1; x.textAlign = 'right'; x.textBaseline = 'middle';
    for (const v of marcas(y0, y1)) { x.beginPath(); x.moveTo(m.l, Y(v)); x.lineTo(w - m.r, Y(v)); x.stroke(); x.fillText((o.fy || fmt)(v), m.l - 8, Y(v)); }
    x.textAlign = 'center'; x.textBaseline = 'top';
    for (const v of (o.xt || marcas(x0, x1, 6))) x.fillText((o.fx || fmt)(v), X(v), h - m.b + 8);
    if (o.etx) { x.fillText(o.etx, (m.l + w - m.r) / 2, h - 16); }
    if (o.antes) o.antes(x, X, Y, w, h, m);
    for (const s of o.series) {
      x.save(); x.strokeStyle = s.color; x.lineWidth = s.ancho || 2.5; x.lineJoin = x.lineCap = 'round'; if (s.guion) x.setLineDash(s.guion);
      x.beginPath(); s.puntos.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); x.stroke(); x.restore();
    }
    if (o.despues) o.despues(x, X, Y, w, h, m);
    cv.onmousemove = e => {
      const r = cv.getBoundingClientRect(), px = e.clientX - r.left; if (px < m.l || px > w - m.r) { cv.onmouseleave(); return; }
      const s0 = o.series[0].puntos; let k = 0; s0.forEach((p, i) => { if (Math.abs(X(p[0]) - px) < Math.abs(X(s0[k][0]) - px)) k = i; });
      linea(cv, {...o, despues: (x, X, Y, w, h, m) => {
        if (o.despues) o.despues(x, X, Y, w, h, m);
        x.strokeStyle = C.s; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(X(s0[k][0]), m.t); x.lineTo(X(s0[k][0]), h - m.b); x.stroke(); x.setLineDash([]);
        o.series.forEach(s => s.puntos[k] && (x.fillStyle = s.color, x.beginPath(), x.arc(X(s.puntos[k][0]), Y(s.puntos[k][1]), 5, 0, 7), x.fill()));
      }});
      tip.innerHTML = `<b>${(o.fxt || o.fx || fmt)(s0[k][0])}</b><br>` + o.series.filter(s => s.nombre && s.puntos[k]).map(s => `${s.nombre}: ${(o.fyt || o.fy || fmt)(s.puntos[k][1])}`).join('<br>');
      tip.style.display = 'block'; tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY - 10) + 'px';
    };
    cv.onmouseleave = () => { tip.style.display = 'none'; if (!o._) linea(cv, {...o, _: 1}); };
  }
  // cats: etiquetas; series: [{nombre,color,vals}]
  function barras(cv, o) {
    const [x, w, h] = lienzo(cv); x.font = '13px Archivo, system-ui'; const m = {l: o.horiz ? 20 + Math.max(...o.cats.map(c => x.measureText(c).width)) : 46, r: o.horiz ? 60 : 10, t: 12, b: o.horiz ? 8 : 34};
    const vals = o.series.flatMap(s => s.vals), y1 = o.y1 ?? (Math.max(...vals, 0) * 1.12 || 1), y0 = Math.min(0, ...vals) * 1.12, ns = o.series.length, nc = o.cats.length;
    const caja = [];
    if (o.horiz) {
      const B = (h - m.t - m.b) / nc, X = v => m.l + (v - y0) / (y1 - y0) * (w - m.l - m.r);
      o.cats.forEach((c, i) => { x.fillStyle = C.t; x.textAlign = 'right'; x.textBaseline = 'middle'; x.font = '13px Archivo, system-ui'; x.fillText(c, m.l - 10, m.t + B * (i + .5));
        o.series.forEach((s, j) => { const v = s.vals[i], bh = B * .62 / ns, y = m.t + B * i + B * .19 + j * bh, c2 = s.colores ? s.colores[i] : s.color;
          x.fillStyle = c2; x.beginPath(); x.roundRect(Math.min(X(0), X(v)), y, Math.abs(X(v) - X(0)), bh - 2, 0); x.fill();
          x.fillStyle = C.t; x.textAlign = 'left'; x.fillText((o.fy || fmt)(v), Math.max(X(v), X(0)) + 6, y + bh / 2); caja.push([Math.min(X(0), X(v)), y, Math.abs(X(v) - X(0)) + 40, bh, c, s.nombre, v]); }); });
    } else {
      const B = (w - m.l - m.r) / nc, Y = v => h - m.b - (v - y0) / (y1 - y0) * (h - m.t - m.b);
      x.strokeStyle = C.l; x.fillStyle = C.s; x.textAlign = 'right'; x.textBaseline = 'middle';
      for (const v of marcas(y0, y1)) { x.beginPath(); x.moveTo(m.l, Y(v)); x.lineTo(w - m.r, Y(v)); x.stroke(); x.fillText((o.fy || fmt)(v), m.l - 8, Y(v)); }
      o.cats.forEach((c, i) => { x.fillStyle = C.s; x.textAlign = 'center'; x.textBaseline = 'top'; x.fillText(c, m.l + B * (i + .5), h - m.b + 8);
        o.series.forEach((s, j) => { const v = s.vals[i], bw = B * .7 / ns, bx = m.l + B * i + B * .15 + j * bw;
          x.fillStyle = s.colores ? s.colores[i] : s.color; x.beginPath(); x.roundRect(bx + 1, Math.min(Y(0), Y(v)), bw - 2, Math.abs(Y(v) - Y(0)), 0); x.fill();
          caja.push([bx, m.t, bw, h - m.t - m.b, c, s.nombre, v]); }); });
    }
    cv.onmousemove = e => { const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      const k = caja.find(b => px >= b[0] && px <= b[0] + b[2] && py >= b[1] && py <= b[1] + b[3]);
      if (!k) { tip.style.display = 'none'; return; }
      tip.innerHTML = `<b>${k[4]}</b><br>${k[5] ? k[5] + ': ' : ''}${(o.fy || fmt)(k[6])}`; tip.style.display = 'block'; tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY - 10) + 'px'; };
    cv.onmouseleave = () => tip.style.display = 'none';
  }
  function kpi(el, titulo, valor, delta, mejorSiBaja = true) {
    let d = '';
    if (delta !== undefined && delta !== null && isFinite(delta) && Math.abs(delta) > 1e-9) {
      const bien = mejorSiBaja ? delta < 0 : delta > 0; d = `<i class="${bien ? 'mejor' : 'peor'}">${delta > 0 ? '+' : '−'}${fmt(Math.abs(delta), 1)} frente al actual</i>`;
    } else if (delta !== undefined) d = '<i style="color:var(--s)">igual al actual</i>';
    el.innerHTML = `<span>${titulo}</span><b>${valor}</b>${d}`;
  }
  function rango(id, f, dec = 0, suf = '') {
    const el = document.getElementById(id), out = document.querySelector(`label[for=${id}] b`);
    const act = () => { if (out) out.textContent = fmt(+el.value, dec) + suf; f(); }; el.addEventListener('input', act); if (out) out.textContent = fmt(+el.value, dec) + suf; return el;
  }
  return {C, fmt, linea, barras, kpi, rango, lienzo};
})();
if (typeof module !== 'undefined') module.exports = UI;
