/* CS GAPPY | https://csgappy.github.io/ | Navegação pública centralizada. */
(()=>{const h=document.querySelector('.site-header');if(!h)return;const b=h.querySelector('.burger'),m=h.querySelector('#menu');if(!b||!m)return;const close=()=>{m.classList.remove('open');b.setAttribute('aria-expanded','false')};b.onclick=()=>{b.setAttribute('aria-expanded',String(m.classList.toggle('open')))};m.onclick=e=>{if(e.target.closest('a'))close()};document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});document.addEventListener('click',e=>{if(!h.contains(e.target)&&!e.target.closest('.mobile-dock'))close()});if(location.pathname==='/'){const sync=()=>{const target=location.hash||'#inicio';for(const a of m.querySelectorAll('a')){if(a.getAttribute('href')==='/')a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}};window.addEventListener('hashchange',sync);sync()}})();
/* CS GAPPY — iluminação partilhada e menu móvel */
(()=>{
  const surfaces='.card,.birthday-card,.song-card,.game-card,.novidade,.related-songs a,.news-media,.about-feature';
  let pending, frame=0;
  document.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch')return;
    pending=event;
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const {target,clientX,clientY}=pending;
      pending=null;
      const surface=target.closest?.(surfaces);
      if(!surface||!surface.isConnected)return;
      const {left,top}=surface.getBoundingClientRect();
      surface.style.setProperty('--mx',(clientX-left)+'px');
      surface.style.setProperty('--my',(clientY-top)+'px');
    });
  },{passive:true});
})();
(()=>{const menu=document.querySelector('.site-header #menu');if(!menu)return;const dock=document.createElement('nav');dock.className='mobile-dock';dock.setAttribute('aria-label','Navegação móvel');const icons=['M3 10 12 3l9 7v11h-6v-7H9v7H3z','M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-4','M4 5h16v16H4z M4 10h16 M8 2v6 M16 2v6','M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5','M7 8h10a4 4 0 0 1 4 4l1 5-3 2-4-4H9l-4 4-3-2 1-5a4 4 0 0 1 4-4 M7 11v4 M5 13h4 M17 12h.1 M19 14h.1','M4 6h16 M4 12h16 M4 18h16'];const entries=[['/','Início'],['/personalidades/','Pessoas'],['/aniversarios/','Datas'],['/letras/','Letras'],['/jogos/','Jogos']];const svg=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[i]}"/></svg>`;entries.forEach(([url,label],i)=>{const a=document.createElement('a');a.href=url;a.innerHTML=svg(i)+label;if(url==='/'?location.pathname==='/':location.pathname.startsWith(url))a.setAttribute('aria-current','page');dock.append(a)});const b=document.createElement('button');b.type='button';b.innerHTML=svg(5)+'Mais';b.setAttribute('aria-expanded','false');dock.append(b);document.body.append(dock);const panel=document.createElement('nav');panel.id='mobile-more';panel.className='mobile-more';panel.setAttribute('aria-label','Mais opções');panel.hidden=true;for(const a of menu.querySelectorAll('a')){if(!entries.some(([url])=>new URL(a.href).pathname===url)){panel.append(a.cloneNode(true))}};for(const a of document.querySelectorAll('.site-footer a')){if(!panel.querySelector('a[href='+JSON.stringify(a.getAttribute('href'))+']')&&!entries.some(([url])=>new URL(a.href).pathname===url))panel.append(a.cloneNode(true))}document.body.append(panel);b.setAttribute('aria-controls',panel.id);const close=()=>{panel.hidden=true;b.setAttribute('aria-expanded','false')};b.onclick=e=>{e.stopPropagation();panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden))};document.addEventListener('click',e=>{if(!panel.contains(e.target)&&!dock.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});panel.addEventListener('click',e=>{if(e.target.closest('a'))close()})})();

/* CS GAPPY — endereços antigos */
if(location.pathname==='/'){const routes={'#inicio':'/','#diretorio':'/personalidades/','#sobre':'/sobre/','#areas':'/areas/'};if(routes[location.hash])location.replace(routes[location.hash]);}

