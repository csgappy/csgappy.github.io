const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let D={generos:[],artistas:[]},gen='';
function card(a,i){
  const img=`<img src="${esc(a.foto)}" alt="Foto de ${esc(a.nome)}" loading="lazy">`;
  return `<a class="card" style="--h:${190+(i||0)*37}" href="artista.html?id=${encodeURIComponent(a.id)}"><div class="ph"><span class="num">${String((i||0)+1).padStart(2,"0")}</span><span class="isl">${esc(a.ilha||"Açores")}</span>${a.foto?"":`<b>${esc(a.nome[0])}</b>`}${a.foto?img:""}</div><div class="info"><h3>${esc(a.nome)}</h3>${a.generos.map(g=>`<span class="tag">${esc(g)}</span>`).join('')}${a.demo?'<span class="tag demo">DEMO</span>':''}<span class="go" aria-hidden="true">→</span></div></a>`;
}
function render(){
  const q=norm($('#q').value),ilha=$('#ilha').value;
  const r=D.artistas.filter(a=>(!q||norm(a.nome).includes(q))&&(!gen||a.generos.includes(gen))&&(!ilha||a.ilha===ilha));
  $('#lista').innerHTML=r.map(card).join('');
  $('#vazio').hidden=r.length>0;
  $('#cont').textContent=r.length+' artista(s)';
  document.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.g===gen));
}
fetch('data/artistas.json').then(r=>r.json()).then(d=>{
  D=d;$('#n1').textContent=d.artistas.length;$('#n2').textContent=d.generos.length;
  $('#destaque').innerHTML=d.artistas.slice(0,5).map(card).join('');
  const ilhas=[...new Set(d.artistas.map(a=>a.ilha).filter(Boolean))].sort();
  $('#ilha').innerHTML='<option value="">Todas as ilhas</option>'+ilhas.map(i=>`<option>${esc(i)}</option>`).join('');
  $('#chips').innerHTML=`<button class="chip" data-g="" aria-pressed="true">Todos</button>`+d.generos.map(g=>`<button class="chip" data-g="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('');
  $('#chips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;gen=b.dataset.g;render();$('#diretorio').scrollIntoView()};
  $('#q').oninput=render;$('#ilha').onchange=render;render();
}).catch(()=>{$('#lista').innerHTML='<p class="empty">Não foi possível carregar os artistas. Usa o GitHub Pages ou um servidor local.</p>'});
$('.burger').onclick=e=>{const o=$('#menu').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};
$('#menu').onclick=e=>{if(e.target.tagName==='A')$('#menu').classList.remove('open')};
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.1});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')});
