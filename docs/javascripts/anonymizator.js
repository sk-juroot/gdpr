/*
 * Spúšťač anonymizačného nástroja
 *
 * Na stránku sa vloží cez:
 *   <div class="gdpr-anonymizator"></div>
 *
 * Samotný nástroj (adresár anonymizator/) sa načíta až na stránke,
 * kde je tento prvok. Všetky súbory sú na tej istej adrese ako manuál.
 */
(function () {
  "use strict";
  var skript = document.currentScript && document.currentScript.src;
  var zaklad = skript ? new URL("../anonymizator/", skript).href : null;

  function init() {
    var koren = document.querySelector(".gdpr-anonymizator:not([data-spusteny])");
    if (!koren || !zaklad) return;
    koren.setAttribute("data-spusteny", "");
    import(zaklad + "app.mjs").then(function (m) {
      m.spusti(koren, zaklad);
    }).catch(function () {
      koren.textContent = "Nástroj sa nepodarilo načítať. Skúste obnoviť stránku alebo použiť novší prehliadač.";
    });
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
