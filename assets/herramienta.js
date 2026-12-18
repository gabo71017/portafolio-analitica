
function fmt(n,d=0){return n.toLocaleString('es-CO',{minimumFractionDigits:d,maximumFractionDigits:d})}
function tool(cfg){
 const seg=document.getElementById('seg'),kpis=document.getElementById('kpis'),bars=document.getElementById('bars'),rows=document.querySelectorAll('#tbl tbody tr');
 function render(i){
  [...seg.children].forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)});
  const o=cfg.options[i];
  kpis.innerHTML=o.kpis.map(k=>`<div class="kpi"><div class="v">${k[0]}</div><div class="l">${k[1]}</div></div>`).join('');
  const max=Math.max(...cfg.options.map(x=>Math.abs(x.bar)));
  bars.innerHTML=cfg.options.map((x,j)=>`<div class="bar-row"><span>${x.label}</span><div class="bar-track"><div class="bar-fill ${j===i?'hl':''}" style="width:${Math.abs(x.bar)/max*100}%"></div></div><span class="bar-val">${x.barLabel}</span></div>`).join('');
  rows.forEach((r,j)=>r.classList.toggle('hl',i===j));
  const ex=document.getElementById('explain'); if(ex) ex.textContent=o.explain||'';
 }
 cfg.options.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o.label;b.onclick=()=>render(i);seg.appendChild(b)});
 render(cfg.start||0);
}
