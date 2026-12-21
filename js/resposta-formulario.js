/* CS GAPPY — confirmações dos formulários Apps Script. */
'use strict';

function respostaDoFormulario(evento, iframe, tipo, nonce) {
  const origemGoogle = /^https:\/\/(?:script\.google\.com|[a-z0-9-]+\.googleusercontent\.com)$/;
  if (!nonce || !origemGoogle.test(evento.origin) ||
      evento.data?.type !== tipo || evento.data.nonce !== nonce) return false;

  const destino = iframe?.contentWindow;
  if (!destino) return false;

  // O Apps Script pode executar a resposta num iframe interno.
  for (let fonte = evento.source; fonte; fonte = fonte.parent) {
    if (fonte === destino) return true;
    if (fonte === fonte.parent) break;
  }
  return false;
}
