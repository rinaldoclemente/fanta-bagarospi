(function () {
  // === CONFIGURAZIONE ===
  // Cambia con l'URL del tuo sito quando lo pubblichi online (lascia "" per usare l'URL corrente)
  const BASE_SITE_URL = "";

  // Testo del link in alto a sinistra
  const BACK_LABEL = "<- fanta bagarospi";
  const HOME_URL = "#top";

  // Inietta stile della barra (nascosto automaticamente in stampa)
  const style = document.createElement("style");
  style.textContent = `
    .bg-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      padding-bottom: 5px;
      margin-bottom: 7px;
      border-bottom: 1px dashed rgba(20, 20, 20, 0.3);
      font-family: 'Oswald', sans-serif;
      font-size: 10px;
      letter-spacing: 0.6px;
      text-transform: uppercase;
    }

    .bg-back {
      color: #141414;
      text-decoration: none;
      font-weight: 700;
    }

    .bg-back:hover {
      color: #b80d3d;
      text-decoration: underline;
    }

    .bg-actions {
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .bg-btn {
      appearance: none;
      border: 1px solid #141414;
      background: #ffffff;
      color: #141414;
      font-family: 'Oswald', sans-serif;
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      padding: 2px 7px;
      border-radius: 2px;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      line-height: 1.25;
    }

    .bg-btn:hover {
      background: #141414;
      color: #ffffff;
    }

    .bg-btn-wa {
      background: #128c7e;
      border-color: #0b5e54;
      color: #ffffff;
    }

    .bg-btn-wa:hover {
      background: #0b5e54;
      color: #ffffff;
    }

    @media print {
      .bg-bar {
        display: none !important;
      }
    }
  `;
  document.head.appendChild(style);

  // Calcola l'URL finale da mettere nella barra del browser e da condividere
  function buildTargetUrl(slugOrHash) {
    const currentBase = BASE_SITE_URL
      ? BASE_SITE_URL.replace(/\/+$/, "")
      : window.location.href.split("#")[0];

    if (!slugOrHash) return currentBase;
    if (slugOrHash.startsWith("#")) return `${currentBase}${slugOrHash}`;
    if (slugOrHash.startsWith("http")) return slugOrHash;
    return `${currentBase.replace(/\/[^/]*$/, "")}/${slugOrHash.replace(/^\/+/, "")}`;
  }

  // Aggiorna davvero l'URL nella barra in alto del browser
  function updateBrowserUrl(url, title) {
    if (title) document.title = title;
    try {
      if (window.location.protocol !== "file:") {
        window.history.pushState({ url, title }, title || "", url);
      } else {
        // Fallback locale se aperto via file://
        const hashPart = url.includes("#") ? url.slice(url.indexOf("#")) : "";
        if (hashPart) window.location.hash = hashPart;
      }
    } catch (_) {
      // Ignora eventuali restrizioni del browser
    }
  }

  // Costruisce il messaggio WhatsApp richiesto
  function buildWhatsAppMessage(box, url) {
    const customMsg = box.getAttribute("data-wa-message");
    if (customMsg) return `${customMsg}: ${url}`;

    const type = (box.getAttribute("data-share-type") || "").toLowerCase();
    const subject = box.getAttribute("data-share-subject") || "";

    if (type === "intervista") {
      const presidentOf = subject || "X";
      return `Leggi l'intervista del presidente di ${presidentOf}: ${url}`;
    }

    if (type === "giornata" || type === "pagina") {
      const giornata = subject || "X";
      return `Leggi la pagina di giornale della giornata ${giornata}: ${url}`;
    }

    // Default se non specificato
    const heading = box.querySelector(".article-title, h1, h2");
    const fallbackTitle = heading ? heading.textContent.trim() : document.title;
    return `Leggi su La Gazzetta dei Bagarospi (${fallbackTitle}): ${url}`;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const input = document.createElement("input");
      input.value = text;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
  }

  function mountBar(box, index) {
    if (box.querySelector(".bg-bar")) return;

    const rawTarget = box.getAttribute("data-url") || (box.id ? `#${box.id}` : `#sezione-${index + 1}`);
    const shareUrl = buildTargetUrl(rawTarget);
    const waText = buildWhatsAppMessage(box, shareUrl);

    const bar = document.createElement("div");
    bar.className = "bg-bar";

    const backLink = document.createElement("a");
    backLink.className = "bg-back";
    backLink.href = HOME_URL;
    backLink.textContent = BACK_LABEL;
    backLink.addEventListener("click", () => {
      updateBrowserUrl(buildTargetUrl("#top"), document.title);
    });

    const actions = document.createElement("div");
    actions.className = "bg-actions";

    const urlBtn = document.createElement("button");
    urlBtn.type = "button";
    urlBtn.className = "bg-btn";
    urlBtn.textContent = "Cambia / Copia URL";
    urlBtn.addEventListener("click", async () => {
      updateBrowserUrl(shareUrl, document.title);
      await copyText(shareUrl);
      const old = urlBtn.textContent;
      urlBtn.textContent = "URL aggiornato e copiato!";
      setTimeout(() => {
        urlBtn.textContent = old;
      }, 1600);
    });

    const waLink = document.createElement("a");
    waLink.className = "bg-btn bg-btn-wa";
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.textContent = "WhatsApp";
    waLink.href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
    waLink.addEventListener("click", () => {
      updateBrowserUrl(shareUrl, document.title);
    });

    actions.appendChild(urlBtn);
    actions.appendChild(waLink);
    bar.appendChild(backLink);
    bar.appendChild(actions);

    box.prepend(bar);
  }

  // Espone una funzione globale utile se cambi pagina/vista via JS
  window.BagarospiNav = {
    goTo: function (urlOrSlug, pageTitle) {
      const target = buildTargetUrl(urlOrSlug);
      updateBrowserUrl(target, pageTitle || document.title);
    }
  };

  window.addEventListener("popstate", (event) => {
    if (event.state && event.state.title) {
      document.title = event.state.title;
    }
  });

  function init() {
    // Se il body stesso rappresenta una pagina di giornata o un'intervista
    const pageType = document.body.getAttribute("data-share-type");
    const pageSubject = document.body.getAttribute("data-share-subject");
    const pageUrlAttr = document.body.getAttribute("data-url");

    if (pageType || pageUrlAttr) {
      const targetUrl = buildTargetUrl(pageUrlAttr || "");
      updateBrowserUrl(targetUrl, document.title);
    }

    const targets = document.querySelectorAll(".article-card, .callout-box, .interview-box");
    if (targets.length > 0) {
      targets.forEach((el, idx) => mountBar(el, idx));
    } else {
      const mainEl = document.querySelector("main") || document.body;
      mountBar(mainEl, 0);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
</script>
