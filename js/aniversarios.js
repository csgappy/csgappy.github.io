/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
(function(root){
'use strict';
const months=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const days=[31,29,31,30,31,30,31,31,30,31,30,31];
const pad=n=>String(n).padStart(2,'0');
function today(now=new Date()) {const p=new Intl.DateTimeFormat('pt-PT',{timeZone:'Atlantic/Azores',month:'2-digit',day:'2-digit'}).formatToParts(now);return p.find(x=>x.type==='month').value+'-'+p.find(x=>x.type==='day').value;}
function matches(artists,key){return artists.filter(a=>a&&!a.demo&&a.aniversario===key).sort((a,b)=>a.nome.localeCompare(b.nome,'pt'));}
function draw(el,artists,prefix,greeting){el.replaceChildren();for(const a of artists){const link=document.createElement('a');link.className='birthday-card';link.href=prefix+'personalidades/'+encodeURIComponent(a.id)+'/';const photo=document.createElement('div');photo.className='birthday-photo';if(a.foto){const img=document.createElement('img');img.src=/^https?:\/\//i.test(a.foto)?a.foto:prefix+a.foto;if(a.fotoVariantes?.length){img.src=a.fotoVariantes[0].url;img.srcset=a.fotoVariantes.map(v=>v.url+' '+v.width+'w').join(', ');img.sizes='80px';}img.decoding='async';img.alt='';img.loading='lazy';photo.append(img);}else photo.textContent=a.nome[0];const body=document.createElement('div');const h=document.createElement('h3');h.textContent=greeting?'Feliz aniversário, '+a.nome:a.nome;h.insertAdjacentHTML('beforeend',CSG.selo(a));if(greeting)h.append('!');const p=document.createElement('p');p.textContent=greeting?'O CS GAPPY deseja-te um excelente aniversário!':Number(a.aniversario.slice(3))+' de '+months[Number(a.aniversario.slice(0,2))-1];const more=document.createElement('span');more.textContent='Ver perfil →';body.append(h,p,more);link.append(photo,body);el.append(link);}}
function home(artists){const section=document.getElementById('aniversarios-hoje');if(!section)return;const dedicated=section.querySelector('#birthday-today-list');const target=dedicated||section.querySelector('#birthday-list');if(!target)return;let last='';function refresh(){const key=today();if(key===last)return;last=key;const found=matches(artists,key);draw(target,found,dedicated?'../':'',true);section.hidden=!found.length;}refresh();setInterval(refresh,15000);document.addEventListener('visibilitychange',refresh);}
async function page(){
  const m=document.getElementById('birthday-month'),d=document.getElementById('birthday-day');
  const status=document.getElementById('birthday-status'),list=document.getElementById('birthday-list');
  m.replaceChildren(new Option('Todos os meses',''));
  months.forEach((name,i)=>m.add(new Option(name,i+1)));
  function fill(wanted){
    d.replaceChildren(new Option('Todos os dias',''));
    const max=m.value?days[Number(m.value)-1]:31;
    for(let i=1;i<=max;i++)d.add(new Option(i,i));
    d.value=Number(wanted)<=max?wanted:'';
  }
  fill('');
  try{
    const r=await fetch('../data/artistas.json',{cache:'no-cache'});
    if(!r.ok)throw Error();
    const data=await r.json();
    const publicos=data.artistas.filter(a=>a&&!a.demo&&typeof a.aniversario==='string'&&/^\d{2}-\d{2}$/.test(a.aniversario)&&
      Number(a.aniversario.slice(3))>=1&&Number(a.aniversario.slice(3))<=days[Number(a.aniversario.slice(0,2))-1]);
    const island=document.getElementById('birthday-island'),area=document.getElementById('birthday-area');
    island.replaceChildren(new Option('Todas as ilhas',''),...Array.from(new Set(publicos.map(a=>a.ilha).filter(Boolean))).map(x=>new Option(x,x)));
    area.replaceChildren(new Option('Todas as áreas',''),...data.areas.map(x=>new Option(x.nome,x.id)));
    island.onchange=area.onchange=render;
    function render(){
      const found=publicos.filter(a=>(!island.value||a.ilha===island.value)&&(!area.value||a.areaPrincipal===area.value||(a.areasSecundarias||[]).includes(area.value))&&(!m.value||a.aniversario.slice(0,2)===pad(m.value))&&(!d.value||a.aniversario.slice(3)===pad(d.value)))
        .sort((a,b)=>a.aniversario.localeCompare(b.aniversario)||a.nome.localeCompare(b.nome,'pt'));
      status.textContent=found.length?(found.length===1?'1 aniversário':found.length+' aniversários'):
        (m.value||d.value?'Nenhum aniversário encontrado com estes filtros.':'Ainda não há aniversários publicados.');
      draw(list,found,'../',false);
    }
    m.onchange=()=>{fill(d.value);render();};
    d.onchange=render;
    render();
    home(publicos);
  }catch(e){status.textContent='Não foi possível carregar os aniversários.';}finally{list.removeAttribute('aria-busy');}
}
const api={today,matches,home,page};if(typeof module!=='undefined')module.exports=api;else root.CSGBirthday=api;
})(typeof window==='undefined'?globalThis:window);
