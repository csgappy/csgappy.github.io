'use strict';
const $=id=>document.getElementById(id), c=$('game'), ctx=c.getContext('2d'), W=360,H=480;
const sprite=new Image();sprite.src='cabeca.webp';
let id, best=0;try{id=localStorage.getItem('gappy-player');if(!id){id=crypto.randomUUID();localStorage.setItem('gappy-player',id)}best=Number(localStorage.getItem('gappy-flappy-best'))||0}catch{ id=crypto.randomUUID() }
$('personal').textContent=best;
let rows=[], online=false, playing=false,y=220,v=0,score=0,pipes=[],tick=0,last=0,acc=0,session=null,run=0,ended=null;
const endpoint=window.GAPPY_SCORE_URL;
async function api(action,data={}){if(!endpoint)throw Error('Ranking ainda não configurado.');const res=await fetch(endpoint,{method:'POST',body:JSON.stringify({action,id,...data}),redirect:'follow'});const obj=await res.json();if(!obj.ok)throw Error(obj.error||'Erro no ranking');return obj}
function renderRank(){const ol=$('scores');ol.replaceChildren();for(let i=0;i<10;i++){const li=document.createElement('li');for(const t of [i===0?'👑 1.º':`${i+1}.º`,rows[i]?.name||'—',rows[i]?.score??'—']){const s=document.createElement('span');s.textContent=t;li.append(s)}ol.append(li)}}
async function refresh(){try{const r=await api('list');rows=r.rows;online=true;$('rankstatus').textContent='Recordes de sempre'}catch(e){online=false;$('rankstatus').textContent=endpoint?'Ranking indisponível.':'Ranking global por configurar.'}renderRank()}
const X=83,R=13,PW=52,STEP=1000/60;
const speed=()=>1.85+Math.min(score/100,0.65);
const gapSize=()=>176-Math.min(score*0.35,22);
let center=240;
function draw(){
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#1769D2');bg.addColorStop(.55,'#071B3B');bg.addColorStop(1,'#040D1F');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(117,185,245,.10)';for(let i=0;i<18;i++){const h=35+(i*37%100);ctx.fillRect(i*22,H-h,12,h)}
 ctx.strokeStyle='rgba(117,185,245,.12)';for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(0,80*i);ctx.lineTo(W,80*i);ctx.stroke()}
 for(const p of pipes){for(const [a,b] of [[0,p.top],[p.top+p.gap,H]]){const g=ctx.createLinearGradient(p.x,0,p.x+PW,0);g.addColorStop(0,'#1769D2');g.addColorStop(1,'#071B3B');ctx.fillStyle=g;ctx.fillRect(p.x,a,PW,b-a);ctx.strokeStyle='#75B9F5';ctx.lineWidth=2;ctx.strokeRect(p.x+1,a+1,PW-2,b-a-2);ctx.fillStyle='#75B9F5';ctx.fillRect(p.x,a===0?b-5:a,PW,5)}}
 ctx.save();ctx.translate(X,y);ctx.rotate(Math.max(-.20,Math.min(.40,v*.055)));if(sprite.complete&&sprite.naturalWidth){ctx.drawImage(sprite,-17,-20,34,40)}else{ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.fill()}ctx.restore();ctx.font='bold 30px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(score,W/2,40)
}
function step(){tick++;v=Math.min(v+.25,8);y+=v;
 if(!pipes.length||pipes[pipes.length-1].x<W-155){const gap=gapSize();center=Math.max(125,Math.min(355,center+(Math.random()-.5)*100));pipes.push({x:W+10,top:center-gap/2,gap,passed:false})}
 for(const p of pipes){p.x-=speed();if(p.x+PW<X-R&&!p.passed){p.passed=true;score++}if(p.x<X+R&&p.x+PW>X-R&&(y-R<p.top||y+R>p.top+p.gap)){finish();return}}
 pipes=pipes.filter(p=>p.x+PW>0);if(y<R||y>H-R)finish()
}
function frame(t){if(!playing)return;acc+=Math.max(0,Math.min(t-last,50));last=t;while(acc>=STEP&&playing){step();acc-=STEP}draw();if(playing)requestAnimationFrame(frame)}
 document.addEventListener('visibilitychange',()=>{last=performance.now();acc=0});
async function start(){if(playing)return;const my=++run;ended=null;$('entry').hidden=true;$('notice').textContent='';session=null;playing=true;y=240;v=-3;center=240;score=0;pipes=[];tick=0;acc=0;last=performance.now();$('overlay').hidden=true;requestAnimationFrame(frame);if(endpoint){try{const r=await api('start');if(my===run){session=r.token;if(ended)qualify(ended)}}catch{if(my===run)$('notice').textContent='Partida local: ranking indisponível.'}}}
async function qualify(result){if(!session||result.run!==run||result.checked)return;result.checked=true;try{const r=await api('check',{token:session,score:result.score});if(result.run!==run)return;rows=r.rows;renderRank();$('entry').hidden=!r.eligible;if(r.eligible)$('notice').textContent='Entraste na disputa pelo Top 10!';}catch(e){$('notice').textContent=e.message}}
function finish(){playing=false;best=Math.max(best,score);try{localStorage.setItem('gappy-flappy-best',best)}catch{}$('personal').textContent=best;$('message').textContent=`Fim de jogo — ${score} pontos`;$('start').textContent='Jogar novamente';$('overlay').hidden=false;ended={run,score};qualify(ended)}
function flap(){if(playing)v=-5.6}c.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();flap()}});document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&playing&&e.target.tagName!=='INPUT'){e.preventDefault();flap()}});$('start').addEventListener('click',start);$('entry').addEventListener('submit',async e=>{e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;try{const r=await api('save',{token:session,score:ended.score,name:$('nick').value.trim()});rows=r.rows;renderRank();$('entry').hidden=true;$('notice').textContent='Recorde registado!'}catch(err){$('notice').textContent=err.message}finally{button.disabled=false}});sprite.onload=()=>{if(!playing)draw()};draw();refresh();
