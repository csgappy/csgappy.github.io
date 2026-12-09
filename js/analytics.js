/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
(() => {
  'use strict';
  const id = 'G-30ZSHVQ1NH', key = 'csg-analytics-v1';
  let choice = null;
  try { const saved = JSON.parse(localStorage.getItem(key)); if (saved && saved.until > Date.now() && ['yes','no'].includes(saved.value)) choice = saved.value; } catch {}
  window['ga-disable-' + id] = choice !== 'yes';
  let loaded = false;
  function start() {
    if (loaded || choice !== 'yes') return;
    loaded = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js', new Date());
    gtag('config', id, {allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:document.referrer.split(/[?#]/)[0],cookie_expires:15552000,cookie_update:false});
    const script = document.createElement('script');
    script.async = true; script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function clearCookies() {
    for (const item of document.cookie.split(';')) {
      const name = item.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of ['',location.hostname,'.'+location.hostname]) document.cookie = name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'');
    }
  }
  const panel = document.createElement('aside');
  panel.className = 'csg-consent'; panel.setAttribute('aria-label','Preferências de cookies');
  panel.innerHTML = '<strong>Cookies e privacidade</strong><p>Com a tua autorização, usamos o Google Analytics para perceber como o site é utilizado. Podes recusar sem perder acesso a qualquer funcionalidade. <a href="/privacidade/">Saber mais</a>.</p><div class="csg-consent-actions"><button type="button" data-choice="yes">Aceitar</button><button type="button" data-choice="no">Recusar</button></div>';
  const settings = document.createElement('button'); settings.type='button'; settings.className='csg-consent-settings'; settings.textContent='Preferências de cookies';
  function show() { panel.hidden=false; settings.hidden=true; panel.querySelector('button').focus(); }
  function hide() { panel.hidden=true; settings.hidden=false; }
  function select(value) {
    const wasLoaded = loaded; choice=value;
    try { localStorage.setItem(key,JSON.stringify({value,until:Date.now()+15552000000})); } catch {}
    if (value==='no') {
      window['ga-disable-'+id]=true;
      if (wasLoaded && window.gtag) gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      clearCookies();
      if (wasLoaded) { location.reload(); return; }
    } else start();
    hide(); settings.focus();
  }
  panel.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>select(b.dataset.choice)));
  settings.addEventListener('click',show);
  const mount = () => { document.body.append(panel,settings); if(choice) hide(); else settings.hidden=true; if(choice==='yes') start(); else clearCookies(); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
})();
