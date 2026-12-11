/* Fanta Bagarospi - navigazione e condivisione centralizzate.
   Caricare con <script src="../assets/navigazione.js" defer></script>
   nei giornali/interviste, e con <script src="assets/navigazione.js" defer></script>
   nella homepage. */
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script) return;
  const root = new URL('../', script.src);
  const home = new URL('index.html', root);
  const path = location.pathname;
  const isArticle = /\/(giornali|interviste)\/[^/]+\.html$/i.test(path);
  const isHome = !isArticle;

  // In homepage, use real page navigation instead of the legacy iframe reader.
  if (isHome) {
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest('.read') : null;
      if (!target) return;
      const file = target.getAttribute('data-file');
      if (!file || !/^(giornali|interviste)\/[a-z0-9_.-]+\.html$/i.test(file)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      location.assign(new URL(file, root).href);
    }, true);
    return;
  }

  const isInterview = /\/interviste\//i.test(path);
  const fileName = decodeURIComponent(path.split('/').pop() || '');
  const numberMatch = fileName.match(/(\d+)/);
  const number = numberMatch ? String(Number(numberMatch[1])) : '';
  const firstText = (selectors) => {
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el?.textContent?.trim()) return el.textContent.trim().replace(/\s+/g, ' ');
    }
    return '';
  };
  const title = firstText(isInterview
    ? ['.interview-title', 'article h1', 'h1']
    : ['.hero-headline', '.article-title', 'main h1', 'h1']);
  const team = title
    .replace(/^intervista\s+(?:al|alla|a|ad)\s+(?:presidente\s+)?(?:di|della|del)?\s*/i, '')
    .replace(/^presidente\s+(?:di|della|del)\s*/i, '')
    .trim();
  const shareText = isInterview
    ? `Leggi l'intervista del presidente di ${team || 'Fanta Bagarospi'}`
    : `Leggi la pagina di giornale della giornata ${number || 'del Fanta Bagarospi'}`;
  const shareUrl = location.href.split('#')[0];
  const message = `${shareText}\n${shareUrl}`;

  const style = document.createElement('style');
  style.textContent = `
    #fb-navigation { position:relative; z-index:2147483640; display:flex; align-items:center;
      justify-content:space-between; gap:8px; flex-wrap:wrap; min-height:58px;
      padding:9px max(12px, env(safe-area-inset-right)) 9px max(12px, env(safe-area-inset-left));
      background:#07111f; color:#fff; border-bottom:2px solid #35e07d;
      font:700 13px/1.2 system-ui,-apple-system,Arial,sans-serif; }
    #fb-navigation .fb-actions {display:flex; gap:7px; flex-wrap:wrap;}
    #fb-navigation a,#fb-navigation button {display:inline-flex; align-items:center; justify-content:center;
      min-height:42px; border-radius:10px; padding:10px 12px; border:1px solid #36536b;
      background:#153047; color:#fff; text-decoration:none; font:inherit; cursor:pointer;
      touch-action:manipulation;}
    #fb-navigation .fb-back {background:#35e07d; color:#06140c; border-color:#35e07d;}
    #fb-navigation .fb-whatsapp {background:#177d45; border-color:#177d45;}
    #fb-navigation a:focus-visible,#fb-navigation button:focus-visible {outline:3px solid #fff;outline-offset:2px;}
    #fb-navigation .fb-status {position:absolute;left:-9999px;}
    @media(max-width:420px){#fb-navigation{font-size:12px}#fb-navigation a,#fb-navigation button{padding:9px 10px}}
    @media print {#fb-navigation {display:none!important}}
  `;
  document.head.appendChild(style);

  const bar = document.createElement('nav');
  bar.id = 'fb-navigation';
  bar.setAttribute('aria-label', 'Navigazione e condivisione Fanta Bagarospi');
  const back = document.createElement('a');
  back.className = 'fb-back';
  back.href = home.href;
  back.textContent = '← Fanta Bagarospi';
  const actions = document.createElement('div');
  actions.className = 'fb-actions';
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = '📋 Copia link';
  const whatsapp = document.createElement('a');
  whatsapp.className = 'fb-whatsapp';
  whatsapp.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  whatsapp.target = '_blank';
  whatsapp.rel = 'noopener noreferrer';
  whatsapp.textContent = 'WhatsApp ↗';
  const status = document.createElement('span');
  status.className = 'fb-status';
  status.setAttribute('role', 'status');
  actions.append(copy, whatsapp);
  bar.append(back, actions, status);
  document.body.insertBefore(bar, document.body.firstChild);

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      copy.textContent = '✓ Copiato!';
      status.textContent = 'Link copiato';
      setTimeout(() => { copy.textContent = '📋 Copia link'; }, 2200);
    } catch {
      // Fallback for browsers that do not allow clipboard access.
      const field = document.createElement('textarea');
      field.value = shareUrl;
      field.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand('copy');
      field.remove();
      status.textContent = ok ? 'Link copiato' : 'Seleziona e copia il link dalla barra del browser';
      copy.textContent = ok ? '✓ Copiato!' : 'Copia dalla barra URL';
      setTimeout(() => { copy.textContent = '📋 Copia link'; }, 2200);
    }
  });
   // Nasconde il pulsante STAMPA nei giornali
document.querySelectorAll('.toolbar, .btn-stampa').forEach(el => {
  el.style.display = 'none';
});
})();
