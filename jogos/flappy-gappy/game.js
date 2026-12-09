'use strict';
const $=id=>document.getElementById(id), c=$('game'), ctx=c.getContext('2d'), W=360,H=480;
const sprite=new Image();sprite.src='cabeca.webp?v=7';
let id, best=0;try{id=localStorage.getItem('gappy-player');if(!id){id=crypto.randomUUID();localStorage.setItem('gappy-player',id)}best=Number(localStorage.getItem('gappy-flappy-best'))||0}catch{ id=crypto.randomUUID() }
$('personal').textContent=best;
let rows=[], online=false, playing=false,y=220,v=0,score=0,pipes=[],tick=0,last=0,acc=0,session=null,run=0,ended=null;
const endpoint=window.GAPPY_SCORE_URL;
async function api(action,data={}){if(!endpoint)throw Error('Ranking ainda não configurado.');const res=await fetch(endpoint,{method:'POST',body:JSON.stringify({action,id,game:"flappy-gappy",...data}),redirect:'follow'});const obj=await res.json();if(!obj.ok)throw Error(obj.error||'Erro no ranking');if(obj.game!== 'flappy-gappy')throw Error('Ranking incompatível: atualiza a implementação do Apps Script.');return obj}
function renderRank(){const ol=$('scores');ol.replaceChildren();for(let i=0;i<10;i++){const li=document.createElement('li');for(const t of [i===0?'👑 1.º':`${i+1}.º`,rows[i]?.name||'—',rows[i]?.score??'—']){const s=document.createElement('span');s.textContent=t;li.append(s)}ol.append(li)}}
async function refresh(){try{const r=await api('list');rows=r.rows;online=true;$('rankstatus').textContent='Recordes de sempre'}catch(e){online=false;$('rankstatus').textContent=endpoint?'Ranking indisponível.':'Ranking global por configurar.'}renderRank()}
const X=83,R=13,PW=52,STEP=1000/60;
const speed=()=>1.85+Math.min(score/100,0.65);
const gapSize=()=>176-Math.min(score*0.35,22);
let center=240, paused=false, countdown=0, raf=0;
const stage=c.parentElement, mobile=matchMedia('(max-width:760px), (pointer:coarse)');
function resize(){const r=c.getBoundingClientRect();if(!r.width||!r.height)return;const d=Math.min(devicePixelRatio||1,3);c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);ctx.setTransform(c.width/W,0,0,c.height/H,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';draw()}
function immersive(on){document.body.classList.toggle('arcade-immersive',on);$('full').setAttribute('aria-pressed',String(on));$('full').textContent=on?'×':'⛶';$('full').setAttribute('aria-label',on?'Sair do ecrã inteiro':'Ecrã inteiro');resize()}
$('full').addEventListener('click',()=>immersive(!document.body.classList.contains('arcade-immersive')));document.addEventListener('keydown',e=>{if(e.key==='Escape')immersive(false)});$('exitRound').addEventListener('click',()=> $('quit').click());
function pause(){if(!playing||paused)return;paused=true;cancelAnimationFrame(raf);$('pause').hidden=false;$('resume').textContent='Continuar';countdown++;}
function resume(){if(!playing||!paused)return;const n=++countdown;let t=3;$('resume').disabled=true;$('resume').textContent=t;function next(){if(n!==countdown||!playing)return;if(document.hidden){$('resume').disabled=false;$('resume').textContent='Continuar';return}if(--t>0){$('resume').textContent=t;setTimeout(next,1000)}else{paused=false;$('pause').hidden=true;$('resume').disabled=false;last=performance.now();acc=0;raf=requestAnimationFrame(frame)}}setTimeout(next,1000)}

// Cache the scenery and pipe artwork once; no extra per-frame gradients.
const scenery=document.createElement('canvas');scenery.width=W*3;scenery.height=H*3;
const bgc=scenery.getContext('2d');bgc.scale(3,3);
const sky=bgc.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#020d25');sky.addColorStop(.55,'#06204c');sky.addColorStop(1,'#075bc2');bgc.fillStyle=sky;bgc.fillRect(0,0,W,H);
function silhouette(points,color){bgc.fillStyle=color;bgc.beginPath();bgc.moveTo(0,H);for(const [x,y] of points)bgc.lineTo(x,y);bgc.lineTo(W,H);bgc.closePath();bgc.fill()}
silhouette([[0,385],[40,365],[76,378],[140,337],[171,350],[220,322],[252,347],[300,331],[360,355]],'#08254e');
silhouette([[0,411],[65,384],[104,397],[173,368],[225,394],[290,363],[360,380]],'#041936');
bgc.fillStyle='#03112a';for(let i=0;i<19;i++){const x=i*21-5,h=22+(i*37%49),y=H-h;bgc.fillRect(x,y,19,h);bgc.beginPath();bgc.moveTo(x-2,y);bgc.lineTo(x+9,y-7);bgc.lineTo(x+21,y);bgc.fill();bgc.fillStyle='#0a3870';for(let j=0;j<2;j++)bgc.fillRect(x+5+j*8,y+10,3,6);bgc.fillStyle='#03112a'}
// Twin church towers and central gable, inspired by the cover.
bgc.fillRect(145,422,70,58);bgc.beginPath();bgc.moveTo(153,422);bgc.lineTo(180,402);bgc.lineTo(207,422);bgc.fill();for(const x of [145,200]){bgc.fillRect(x,395,15,85);bgc.beginPath();bgc.moveTo(x-2,395);bgc.quadraticCurveTo(x+7,374,x+17,395);bgc.fill();bgc.fillRect(x+6,377,2,12);bgc.fillRect(x+2,381,10,2);bgc.fillStyle='#0a3870';bgc.fillRect(x+5,405,5,12);bgc.fillStyle='#03112a'}
const pipeArt=document.createElement('canvas');pipeArt.width=PW*3;pipeArt.height=24*3;const pc=pipeArt.getContext('2d');pc.scale(3,3);
function metal(x,w){const g=pc.createLinearGradient(x,0,x+w,0);for(const [at,col] of [[0,'#65eaff'],[.06,'#168ee9'],[.22,'#43caff'],[.39,'#087be5'],[.72,'#0349ae'],[.94,'#031d50'],[1,'#71e6ff']])g.addColorStop(at,col);return g}
pc.fillStyle=metal(0,PW);pc.fillRect(0,0,PW,24);pc.strokeStyle='#8cecff';pc.lineWidth=2;pc.strokeRect(1,1,PW-2,22);pc.fillStyle='rgba(255,255,255,.2)';pc.fillRect(3,3,PW-6,2);
function pipe(x,a,b,upper){const h=b-a;if(h<=0)return;const cap=Math.min(15,h);ctx.drawImage(pipeArt,0,15,PW*3,36,x+4,a+(upper?0:cap),PW-8,Math.max(0,h-cap));ctx.drawImage(pipeArt,x,upper?b-cap:a,PW,cap)}
function draw(){
 ctx.drawImage(scenery,0,0,W,H);
 for(const p of pipes){pipe(p.x,0,p.top,true);pipe(p.x,p.top+p.gap,H,false)}
 ctx.save();ctx.translate(X,y);ctx.rotate(Math.max(-.20,Math.min(.40,v*.055)));if(sprite.complete&&sprite.naturalWidth){ctx.drawImage(sprite,-17,-20,34,40)}else{ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.fill()}ctx.restore();ctx.font='bold 30px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(score,W/2,40)
}
function step(){tick++;v=Math.min(v+.25,8);y+=v;
 if(!pipes.length||pipes[pipes.length-1].x<W-155){const gap=gapSize();center=Math.max(125,Math.min(355,center+(Math.random()-.5)*100));pipes.push({x:W+10,top:center-gap/2,gap,passed:false})}
 for(const p of pipes){p.x-=speed();if(p.x+PW<X-R&&!p.passed){p.passed=true;score++}if(p.x<X+R&&p.x+PW>X-R&&(y-R<p.top||y+R>p.top+p.gap)){finish();return}}
 pipes=pipes.filter(p=>p.x+PW>0);if(y<R||y>H-R)finish()
}
function frame(t){if(!playing||paused)return;acc+=Math.max(0,Math.min(t-last,50));last=t;while(acc>=STEP&&playing){step();acc-=STEP}draw();if(playing&&!paused)raf=requestAnimationFrame(frame)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(paused){countdown++;$('resume').disabled=false;$('resume').textContent='Continuar'}else pause()}});window.addEventListener('blur',pause);$('resume').addEventListener('click',resume);$('pauseButton').addEventListener('click',pause);$('quit').addEventListener('click',()=>{countdown++;playing=false;paused=false;run++;ended=null;$('entry').hidden=true;$('roundStats').hidden=true;$('exitRound').hidden=true;$('notice').textContent='';cancelAnimationFrame(raf);$('pause').hidden=true;$('resume').disabled=false;$('pauseButton').hidden=true;immersive(false);$('message').textContent='Flappy Gappy';$('start').textContent='Jogar';$('overlay').hidden=false;score=0;pipes=[];y=240;v=0;draw()});
async function start(){if(playing||$('entry').querySelector('button').disabled)return;const my=++run;ended=null;$('roundStats').hidden=true;$('exitRound').hidden=true;$('entry').hidden=true;$('notice').textContent='';session=null;playing=true;paused=false;$('pauseButton').hidden=false;y=240;v=-3;center=240;score=0;pipes=[];tick=0;acc=0;last=performance.now();$('overlay').hidden=true;raf=requestAnimationFrame(frame);if(endpoint){try{const r=await api('start');if(my===run){session=r.token;if(ended)qualify(ended)}}catch{if(my===run)$('notice').textContent='Partida local: ranking indisponível.'}}}
async function qualify(result){if(!session||result.checked||result.run!==run)return;result.checked=true;const token=session;const button=$('entry').querySelector('button');button.disabled=true;$('notice').textContent='A verificar recorde…';try{const r=await api('check',{token,score:result.score});if(!(result.run===run&&!playing&&ended===result))return;rows=r.rows;renderRank();result.token=token;result.eligible=r.eligible;$('notice').textContent='';button.disabled=false;if(r.eligible){$('message').textContent='Novo recorde para o Top 10!';await GappyRecords.eligible({result,api,refresh:values=>{rows=values;renderRank()},active:()=>result.run===run&&!playing&&ended===result})}}catch(e){if(result.run===run&&!playing&&ended===result)$('notice').textContent=e.message}finally{button.disabled=false}}
function finish(){playing=false;paused=false;$('pauseButton').hidden=true;const newBest=score>best;best=Math.max(best,score);try{localStorage.setItem('gappy-flappy-best',best)}catch{}$('personal').textContent=best;$('message').textContent=`Fim de jogo — ${score} pontos`;$('roundStats').hidden=false;$('roundStats').textContent=`Nesta ronda: ${score} · Recorde pessoal: ${best}`;if(newBest)$('message').textContent='Novo recorde pessoal!';$('exitRound').hidden=false;$('start').textContent='Jogar novamente';$('overlay').hidden=false;$('entry').hidden=true;$('notice').textContent='';ended={run,score};qualify(ended)}
function flap(){if(playing&&!paused)v=-5.6}c.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){e.preventDefault();flap()}});document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&playing&&!paused&&e.target.tagName!=='INPUT'&&e.target.tagName!=='BUTTON'){e.preventDefault();flap()}});$('start').addEventListener('click',start);$('entry').addEventListener('submit',async e=>{e.preventDefault();const result=ended;if(!result)return;await GappyRecords.save({...{result,api,refresh:values=>{rows=values;renderRank()},active:()=>result.run===run&&!playing&&ended===result},name:$('nick').value.trim()})});sprite.onload=()=>{if(!playing)draw()};new ResizeObserver(resize).observe(stage);window.addEventListener('resize',resize);resize();refresh();
