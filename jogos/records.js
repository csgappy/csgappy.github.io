// A fila pertence ao jogo, nunca ao ecrã de uma ronda.
window.GappyRecords = (()=>{
 let queue=Promise.resolve(), pending=null;
 const name=()=>{try{return localStorage.getItem('gappy-nick')||''}catch{return ''}};
 const remember=n=>{try{localStorage.setItem('gappy-nick',n)}catch{}};
 const entry=()=>document.getElementById('entry');
 const notice=()=>document.getElementById('notice');
 const enqueue=fn=>{const task=queue.then(fn);queue=task.catch(()=>{});return task};
 function offer(active){if(active()&&pending){entry().hidden=false;entry().querySelector('button').disabled=false;document.getElementById('nick').value=name();notice().textContent='Regista o recorde de '+pending.result.score+' pontos.'}}
 function retain(o){if(!pending||o.result.score>=pending.result.score)pending=o}
 async function submit(o,n,automatic){try{const r=await o.api('save',{token:o.result.token,score:o.result.score,name:n});remember(n);o.refresh(r.rows);if(pending&&pending.result.score<=o.result.score)pending=null;if(o.active()){entry().hidden=true;notice().textContent=automatic?'Recorde atualizado automaticamente!':'Recorde registado!'}}catch(e){retain(o);if(o.active()){offer(o.active);notice().textContent='Não foi possível registar: '+e.message+' Podes tentar novamente.'}}}
 return {name,remember,offer,
 qualify(o){offer(o.active);if(!o.result.score)return;return enqueue(async()=>{try{const token=await o.result.session;if(!token)throw Error('Ranking indisponível.');o.result.token=token;const r=await o.api('check',{token,score:o.result.score});o.refresh(r.rows);if(!r.eligible)return;if(o.active())document.getElementById('message').textContent='Novo recorde para o Top 10!';const n=name();if(n)await submit(o,n,true);else{retain(o);offer(o.active)}}catch(e){if(o.active())notice().textContent=e.message}})},
 save(o){const candidate=pending;if(!candidate||!o.name)return;pending=null;entry().hidden=true;return enqueue(()=>submit({...candidate,active:o.active},o.name,false))}
 };
})();
