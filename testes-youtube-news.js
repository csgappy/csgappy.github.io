/* CS GAPPY — testes do cache público e, com o caminho do módulo, do motor Apps Script. */
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
if (!process.argv[2]) {
  const { channels } = require('./data/youtube-news.json');
  assert.ok(Array.isArray(channels), 'O cache deve conter uma lista de canais');
  const ids = new Set();
  for (const channel of channels) {
    assert.match(channel.id, /^UC[\w-]{22}$/);
    assert.ok(!ids.has(channel.id), `Canal repetido: ${channel.id}`);
    ids.add(channel.id);
    assert.equal(typeof channel.name, 'string', channel.id);
    assert.ok(Array.isArray(channel.profiles), channel.id);
    for (const profile of channel.profiles) {
      assert.match(profile.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.equal(typeof profile.name, 'string', profile.id);
    }
    for (const kind of ['video', 'short']) {
      const item = channel[kind];
      if (item === null) continue;
      const label = `${channel.id} (${kind})`;
      assert.ok(item && typeof item === 'object', label);
      assert.match(item.video, /^[\w-]{11}$/, label);
      assert.equal(typeof item.title, 'string', label);
      assert.ok(Number.isFinite(Date.parse(item.published)), label);
    }
  }
  console.log(`OK: cache do YouTube News, ${channels.length} canais`);
  return;
}
const ctx=vm.createContext({Date,Math,Map,Set,console});vm.runInContext(fs.readFileSync(process.argv[2],'utf8'),ctx);
let n=0;function test(name,fn){fn();n++;console.log('OK',name);}
const cid='UC'+'a'.repeat(22),vid='a'.repeat(11),sh='b'.repeat(11);
let calls=[],mode='ok';const row={id:cid,name:'Canal',manual:true,excluded:false,profiles:[],video:{},short:{}},state={channels:{[cid]:row},aliases:{},slots:{}};
ctx.ytApi_=(endpoint,q)=>{calls.push([endpoint,q]);if(endpoint==='playlistItems'){if(mode==='404')throw Error('YouTube: HTTP 404');if(mode==='empty')return {items:[]};return {items:[{contentDetails:{videoId:q.playlistId.startsWith('UULF')?vid:sh}}]};}return {items:q.id.split(',').map(id=>({id,status:{privacyStatus:'public',uploadStatus:'processed',embeddable:true},snippet:{channelId:cid,channelTitle:'Canal',title:id,publishedAt:'2020-01-01T00:00:00Z',liveBroadcastContent:mode==='live'?'live':'none',thumbnails:{}}}))};};
const collect=k=>ctx.ytCollect_(state,k,null,Date.now()+5000);
test('normalização de canal',()=>{assert.equal(ctx.ytAlias_('https://www.youtube.com/@Pedrem/videos'),'forHandle:@pedrem');assert.equal(ctx.ytAlias_('https://youtube.com/channel/'+cid),'id:'+cid);assert.throws(()=>ctx.ytAlias_('https://evil.com/@pedrem'));});
test('categorias independentes e validação em lote',()=>{collect(['video','short']);assert.equal(row.video.item.video,vid);assert.equal(row.short.item.video,sh);assert.equal(calls.filter(x=>x[0]==='videos').length,1);assert.ok(calls.filter(x=>x[0]==='playlistItems').every(x=>x[1].maxResults===1));});
test('404 preserva cache',()=>{mode='404';collect(['video']);assert.equal(row.video.item.video,vid);});
test('lista vazia limpa só categoria consultada',()=>{mode='empty';collect(['video']);assert.equal(row.video.item,null);assert.equal(row.short.item.video,sh);});
test('direto inelegível',()=>{mode='live';collect(['short']);assert.equal(row.short.item,null);});
test('exclusão persistente no feed',()=>{row.excluded=true;assert.equal(ctx.ytPublic_(state).channels.length,0);row.excluded=false;assert.equal(ctx.ytPublic_(state).channels.length,1);});
test('RPC anónimas rejeitadas',()=>{ctx.exigirAvaliador_=()=>{throw Error('negado')};for(const name of ['ytList','ytAdd','ytUpdate','ytChange','ytInstall'])assert.throws(()=>ctx[name](),/negado/);});
console.log(n+' testes YouTube passaram');
