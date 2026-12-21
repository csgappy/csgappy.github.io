/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
// Shared record queue. No final request for scores already confirmed.
window.GappyRecords=(()=>{
 const game=location.pathname.split('/').filter(Boolean).pop(), key='gappy-pending-v3-'+game, ck='gappy-confirmed-'+game;
 const lower=game==='gappy-reaction-test', better=(a,b)=>!b||(lower?a<b:a>b);
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const name=()=>{try{return localStorage.getItem('gappy-nick')||''}catch{return ''}},remember=n=>{try{localStorage.setItem('gappy-nick',n)}catch{}};
 let pending=get(key,null), confirmed=get(ck,0), busy=false, timer, delay=5000, context=null;
 const el=id=>document.getElementById(id), active=()=>context&&context.active();
 function offer(){if(active()&&pending&&!name()){el('entry').hidden=false;el('entry').querySelector('button').disabled=false;el('nick').value='';el('notice').textContent='Regista o recorde de '+pending.score+(lower?' ms.':' pontos.')}}
 function retain(p){if(!pending||better(p.score,pending.score)){pending=p;put(key,pending)}}
 function clear(p){if(pending&&pending.token===p.token){pending=null;put(key,null)}}
 function retry(){clearTimeout(timer);timer=setTimeout(drain,delay+Math.random()*3000);delay=Math.min(delay*2,120000)}
 async function drain(){if(busy||!pending||!context)return;const p=pending,n=name();if(!n){offer();return}busy=true;try{const r=await context.api('save',{token:p.token,score:p.score,name:n,...(lower?{times:p.times}:{})});context.refresh(r.rows);if(r.confirmed&&better(r.confirmed,confirmed))confirmed=r.confirmed;put(ck,confirmed);if(r.invalidName){remember('');offer();return}clear(p);delay=5000;if(active()){el('entry').hidden=true;el('notice').textContent=r.saved?'Recorde atualizado automaticamente!':r.expired?'Sessão expirada; recorde pessoal mantido.':'Classificação atualizada.'}}catch(e){if(active())el('notice').textContent='Recorde pendente. Nova tentativa automática.';retry();return}finally{busy=false}if(pending)drain()}
 return {name,remember,offer,init(o){context=o;drain()},async qualify(o){context=o;offer();if(!o.result.score||!better(o.result.score,confirmed)||!better(o.result.score,pending?.score||0))return;const token=await o.result.session;if(!token){if(o.active())el('notice').textContent='Sessão indisponível; recorde pessoal mantido.';return}if(!better(o.result.score,confirmed))return;retain({token,score:o.result.score,...(lower?{times:o.result.times}:{})});if(name())drain();else offer()},save(o){const n=o.name;if(!/^[\p{L}\p{N} _.-]{1,16}$/u.test(n)||/^[. -]/.test(n)){el('notice').textContent='Usa 1 a 16 letras, números ou espaços.';return}remember(n);el('entry').hidden=true;drain()}};
})();

// Shared adaptive ranking refresh; one outstanding poll per page.
window.GappyRanking={start(refresh){
 let timer=null,busy=false,failures=0,lastAttempt=-Infinity;
 function schedule(){clearTimeout(timer);if(!document.hidden){const base=Math.min(300000,30000*2**failures);timer=setTimeout(poll,base+Math.random()*15000)}}
 async function poll(){if(busy||document.hidden)return;busy=true;lastAttempt=performance.now();try{const ok=await refresh();failures=ok===false?Math.min(4,failures+1):0}catch{failures=Math.min(4,failures+1)}finally{busy=false;schedule()}}
 document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden&&!busy){if(performance.now()-lastAttempt<30000)schedule();else timer=setTimeout(poll,1000+Math.random()*4000)}});
 window.addEventListener('online',()=>{if(!document.hidden&&!busy){clearTimeout(timer);timer=setTimeout(poll,1000+Math.random()*4000)}});
 poll();
}};
