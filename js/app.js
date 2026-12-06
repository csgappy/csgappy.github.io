const $=s=>document.querySelector(s),{filtrar,ordenar,baralhar,outro}=CSG;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ILHAS=['Santa Maria','São Miguel','Terceira','Graciosa','São Jorge','Pico','Faial','Flores','Corvo','Várias ilhas'];
let D={generos:[],artistas:[]},base=[],gen='';
function card(a,i){
  const img=a.foto?`<img src="${esc(a.foto)}" alt="Foto de ${esc(a.nome)}" loading="lazy">`:`<b>${esc([...a.nome][0])}</b>`;
  return `<a class="card" style="--h:${190+i*37}" href="artistas/${encodeURIComponent(a.id)}/"><div class="ph"><span class="num">${String(i+1).padStart(2,'0')}</span>${a.ilha?`<span class="isl">${esc(a.ilha)}</span>`:''}${img}</div><div class="info"><h3>${esc(a.nome)}${CSG.selo(a)}</h3>${a.generos.map(g=>`<span class="tag">${esc(g)}</span>`).join('')}${a.demo?'<span class="tag demo">DEMO</span>':''}<span class="go" aria-hidden="true">→</span></div></a>`;
}
function render(){
  const r=filtrar(base,{q:$('#q').value,gen,ilha:$('#ilha').value});
  $('#lista').innerHTML=r.map(card).join('');$('#vazio').hidden=r.length>0;
  $('#cont').textContent=r.length+' artista(s)';
  document.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.g===gen));
}
function ordem(){const m=$('#ordem').value;base=ordenar(D.artistas,m);$('#baralhar').hidden=m!=='aleatorios';render()}
fetch('data/artistas.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  d.artistas=d.artistas.filter(x=>x&&x.id&&x.nome&&!x.demo);D=d;$('#n1').textContent=d.artistas.length;$('#n2').textContent=new Set(d.artistas.flatMap(a=>a.generos)).size;CSGBirthday.home(d.artistas);
  $('#destaque').innerHTML=baralhar(d.artistas).slice(0,5).map(card).join('');
  const ilhas=ILHAS.filter(i=>d.artistas.some(a=>a.ilha===i));
  $('#ilha').innerHTML='<option value="">Todas as ilhas</option>'+ilhas.map(i=>`<option>${esc(i)}</option>`).join('');
  $('#chips').innerHTML=`<button class="chip" data-g="" aria-pressed="true">Todos</button>`+d.generos.filter(g=>d.artistas.some(a=>a.generos.includes(g))).map(g=>`<button class="chip" data-g="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('');
  $('#chips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;gen=b.dataset.g;render();$('#diretorio').scrollIntoView()};
  $('#q').oninput=render;$('#ilha').onchange=render;$('#ordem').onchange=ordem;$('#baralhar').onclick=ordem;
  const rb=$('#rnd');rb.disabled=false;rb.onclick=()=>{let u='';try{u=sessionStorage.getItem('csg-ult')||''}catch(e){}const a=outro(d.artistas,u);if(!a)return;try{sessionStorage.setItem('csg-ult',a.id)}catch(e){}location.href='artistas/'+encodeURIComponent(a.id)+'/'};
  ordem();
}).catch(()=>{$('#lista').innerHTML='<p class="empty">Não foi possível carregar os artistas. Usa o GitHub Pages ou um servidor local.</p>'});
$('.burger').onclick=e=>{const o=$('#menu').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};
$('#menu').onclick=e=>{if(e.target.tagName==='A')$('#menu').classList.remove('open')};
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.1});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')});
