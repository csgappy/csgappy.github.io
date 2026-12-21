/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
const $=s=>document.querySelector(s),{filtrar,ordenar,baralhar,outro}=CSG;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ILHAS=['Santa Maria','São Miguel','Terceira','Graciosa','São Jorge','Pico','Faial','Flores','Corvo','Várias ilhas'];
const lista=$('#lista'), chips=$('#chips');
let D={generos:[],artistas:[]},base=[],rendered='';
function card(a,i){
  const variantes=a.fotoVariantes||[];
  const responsive=variantes.length?` srcset="${esc(variantes.map(v=>v.url+' '+v.width+'w').join(', '))}" sizes="auto, (max-width: 700px) 48vw, 300px"`:'';
  const img=a.foto?`<img src="${esc(variantes.find(v=>Math.max(v.width,v.height)>=480)?.url||variantes.at(-1)?.url||(a.foto.startsWith('http')?a.foto:'/'+a.foto))}" alt="Foto de ${esc(a.nome)}" loading="lazy" decoding="async"${responsive}>`:`<b>${esc([...a.nome][0])}</b>`;
  return `<a class="card" style="--h:${190+i*37}" href="/personalidades/${encodeURIComponent(a.id)}/"><div class="ph"><span class="num">${String(i+1).padStart(2,'0')}</span>${a.ilha?`<span class="isl">${esc(a.ilha)}</span>`:''}${img}</div><div class="info"><h3>${esc(a.nome)}${CSG.selo(a)}</h3><span class="tag">${esc(D.areas.find(x=>x.id===a.areaPrincipal)?.nome||'Música')}</span>${a.demo?'<span class="tag demo">DEMO</span>':''}<span class="go" aria-hidden="true">→</span></div></a>`;
}
function render(){
  const r=filtrar(base,{q:$('#q').value,gen:$('#gen').value,area:$('#area').value,esp:$('#esp').value,ilha:$('#ilha').value,campos:Object.fromEntries([...$('#filtros-area').querySelectorAll('select')].map(x=>[x.dataset.campo,x.value]))});
  const order=r.map(a=>a.id).join('/');
  if(order!==rendered){lista.innerHTML=r.map(card).join('');rendered=order;}
  $('#vazio').hidden=r.length>0;
  $('#cont').textContent=r.length+' personalidade(s)';
}
function ordem(){const m=$('#ordem').value;base=ordenar(D.artistas,m);render()}
fetch('/data/artistas.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  d.artistas=d.artistas.filter(x=>x&&x.id&&x.nome&&!x.demo);D=d;if($('#n1'))$('#n1').textContent=d.artistas.length;if($('#n2'))$('#n2').textContent=d.areas.length;if($('#aniversarios-hoje'))window.CSGBirthday?.home(d.artistas);
  if($('#destaque'))$('#destaque').innerHTML=baralhar(d.artistas).slice(0,10).map(card).join('');
  const rb=$('#rnd');if(rb){rb.disabled=false;rb.onclick=()=>{let u='';try{u=sessionStorage.getItem('csg-ult')||''}catch(e){}const a=outro(d.artistas,u);if(!a)return;try{sessionStorage.setItem('csg-ult',a.id)}catch(e){}location.href='/personalidades/'+encodeURIComponent(a.id)+'/'}};
  if(chips){
  $('#chips').innerHTML=`<button class="chip" data-g="" aria-pressed="true">Todos</button>`+d.areas.map(g=>`<button class="chip" data-g="${esc(g.id)}" aria-pressed="false"><img width="24" height="24" alt="" src="${esc(g.selo.startsWith('/')?g.selo:'/'+g.selo)}"> ${esc(g.nome)}</button>`).join('');
  $('#chips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;location.href='/personalidades/?area='+encodeURIComponent(b.dataset.g)};
  }
  if(!lista)return;
  const ilhas=ILHAS;
  $('#ilha').innerHTML='<option value="">Todas as ilhas</option>'+ilhas.map(i=>`<option>${esc(i)}</option>`).join('');
  $('#area').replaceChildren(new Option('Todas as áreas',''),...d.areas.map(x=>new Option(x.nome,x.id)));
  function updateAreaOptions(){const a=d.areas.find(x=>x.id===$('#area').value);$('#esp').replaceChildren(new Option('Todas as especialidades',''),...(a?.especialidades||[]).map(x=>new Option(x,x)));$('#esp').hidden=true;$('#gen').replaceChildren(new Option('Todos os géneros',''),...d.generos.map(x=>new Option(x,x)));$('#gen').hidden=a?.id!=='musica';const box=$('#filtros-area');box.replaceChildren();for(const k of a?.filtros||[]){const sel=document.createElement('select');sel.dataset.campo=k;sel.setAttribute('aria-label',k);const vals=[...new Set(d.artistas.filter(p=>p.areaPrincipal===a.id||(p.areasSecundarias||[]).includes(a.id)).map(p=>(p.areaPrincipal===a.id?p.camposArea:p.camposSecundarios?.[a.id])?.[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'));sel.replaceChildren(new Option(k+' — todos',''),...vals.map(v=>new Option(v,v)));sel.onchange=render;box.append(sel);}}
  $('#area').onchange=()=>{updateAreaOptions();render()};$('#esp').onchange=render;$('#gen').onchange=render;
  $('#q').oninput=render;$('#ilha').onchange=render;$('#ordem').onchange=ordem;$('#baralhar').onclick=()=>{$('#ordem').value='aleatorios';ordem()};
  const requested=new URLSearchParams(location.search).get('area');if(requested&&d.areas.some(a=>a.id===requested))$('#area').value=requested;updateAreaOptions();ordem();
}).catch(()=>{const target=$('#lista')||$('#destaque')||$('#chips');if(target)target.innerHTML='<p class="empty">Não foi possível carregar as personalidades. Usa o GitHub Pages ou um servidor local.</p>'}).finally(()=>lista?.removeAttribute('aria-busy'));
if(!$('.site-header')){
$('.burger').onclick=e=>{const o=$('#menu').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};
$('#menu').onclick=e=>{if(e.target.tagName==='A')$('#menu').classList.remove('open')};
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
if(!$('.site-header'))document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')});
