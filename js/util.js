(function(r){
function idade(n,h){h=h||new Date();var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(n||'');if(!m)return null;var a=h.getFullYear()-(+m[1]),mm=h.getMonth()+1;if(mm<+m[2]||(mm===+m[2]&&h.getDate()<+m[3]))a--;return a>=0?a:null}
function norm(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function baralhar(l){var a=l.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function filtrar(l,o){var q=norm(o.q||'');return l.filter(function(a){return(!q||norm(a.nome).includes(q))&&(!o.gen||(a.generos||[]).includes(o.gen))&&(!o.area||a.areaPrincipal===o.area||(a.areasSecundarias||[]).includes(o.area))&&(!o.esp||(a.especialidades||[]).includes(o.esp))&&(!o.ilha||a.ilha===o.ilha)&&Object.entries(o.campos||{}).every(function(kv){return !kv[1]||String((a.camposArea||{})[kv[0]]||'')===kv[1]})})}
function ordenar(l,m){if(m==='aleatorios')return baralhar(l);if(m==='recentes')return l.slice().sort(function(a,b){return(b.adicionado||'').localeCompare(a.adicionado||'')||a.nome.localeCompare(b.nome,'pt')});return l.slice().sort(function(a,b){return a.nome.localeCompare(b.nome,'pt')})}
function outro(l,u){var c=l.length>1?l.filter(function(a){return a.id!==u}):l;return c[Math.floor(Math.random()*c.length)]}
function dataValida(s,h){var m=/^(\d{4})(?:-(\d{2})-(\d{2}))?$/.exec(s||'');if(!m)return false;h=h||new Date();var y=+m[1];if(y<1900||y>h.getFullYear())return false;if(!m[2])return true;var d=new Date(Date.UTC(y,+m[2]-1,+m[3]));if(d.getUTCFullYear()!==y||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3])return false;return d<=new Date(Date.UTC(h.getFullYear(),h.getMonth(),h.getDate()))}
function selo(a){return a&&a.verificado===true&&!a.demo?'<span class="verified-badge" style="background-image:url(/img/selos/'+(/^[a-z0-9-]+$/.test(a.areaPrincipal||'')?a.areaPrincipal:'musica')+'.svg)" role="img" aria-label="Perfil reclamado pelo titular" title="Perfil reclamado pelo titular"></span>':''}
var api={selo:selo,dataValida:dataValida,idade:idade,norm:norm,baralhar:baralhar,filtrar:filtrar,ordenar:ordenar,outro:outro};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else r.CSG=api;
})(this);
