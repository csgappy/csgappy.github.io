// Identidade partilhada; apenas guardar nome após confirmação do servidor.
window.GappyRecords = {
 name(){try{return localStorage.getItem('gappy-nick')||''}catch{return ''}},
 remember(name){try{localStorage.setItem('gappy-nick',name)}catch{}},
 async save({result,api,refresh,active,name,automatic=false}){
  const entry=document.getElementById('entry'), button=entry.querySelector('button'), notice=document.getElementById('notice');
  if(!result?.eligible||!active()||button.disabled)return;
  button.disabled=true; entry.hidden=true; notice.textContent='A registar recorde…';
  try{const response=await api('save',{token:result.token,score:result.score,name});this.remember(name);result.eligible=false;if(active()){refresh(response.rows);notice.textContent=automatic?'Recorde atualizado automaticamente!':'Recorde registado!'}}
  catch(e){if(active()){entry.hidden=false;document.getElementById('nick').value=name;notice.textContent='Não foi possível registar: '+e.message+' Podes tentar novamente.'}}
  finally{button.disabled=false}
 },
 async eligible(options){const name=this.name();if(name){await this.save({...options,name,automatic:true})}else{document.getElementById('entry').hidden=false}}
};
