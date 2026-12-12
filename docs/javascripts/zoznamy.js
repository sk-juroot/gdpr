/*
 * Kontrolné zoznamy: zaškrtávacie políčka sa dajú odškrtávať a majú
 * prístupný názov podľa textu položky. Stav sa nikam neukladá.
 */
(function () {
  "use strict";
  function init() {
    document.querySelectorAll(".task-list-item input[type=checkbox]").forEach(function (cb) {
      if (cb.dataset.ready) return;
      cb.dataset.ready = "1";
      cb.disabled = false;
      var li = cb.closest(".task-list-item");
      if (li) cb.setAttribute("aria-label", li.textContent.replace(/\s+/g, " ").trim());
    });
  }
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
