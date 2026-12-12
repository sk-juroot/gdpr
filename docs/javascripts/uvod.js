/*
 * Filter činností na úvode podľa roly. Bez JavaScriptu zostáva
 * na úvode úplný zoznam a tlačidlá vedú na stránky rolí.
 * Zvolenú rolu si zapamätá rola.js (lokálne úložisko prehliadača),
 * aby stránky otvárali pokyny pre túto rolu. „Všetko“ voľbu vymaže.
 * Nič sa neodosiela.
 */
(function () {
  "use strict";

  var ROLES = [
    { id: "vsetko", label: "Všetko" },
    { id: "studenti", label: "Som študent/ka", page: "roly/studenti/",
      tasks: ["dotaznik", "rozhovory-a-nahravky", "zaverecna-praca", "prax-a-staze", "nahravanie-vyucby", "ai", "subory-a-email"] },
    { id: "vyucujuci", label: "Učím", page: "roly/vyucujuci/",
      tasks: ["znamky-a-komunikacia", "nahravanie-vyucby", "zaverecna-praca", "dotaznik", "prax-a-staze", "ai", "subory-a-email"] },
    { id: "vyskumnici", label: "Robím výskum", page: "roly/vyskumnici/",
      tasks: ["dpia-a-etika", "dotaznik", "rozhovory-a-nahravky", "subory-a-email", "ai", "anonymizacia", "vyskumne-data"] },
    { id: "administrativa", label: "Pracujem v administratíve", page: "roly/administrativa/",
      tasks: ["studijna-agenda", "personalna-agenda", "posta-a-zmluvy", "systemy-a-kamery", "podujatia", "subory-a-email", "ai"] }
  ];

  function slug(href) {
    var m = /situacie\/([^\/#.]+)/.exec(href || "");
    return m ? m[1] : null;
  }

  function init() {
    var heading = document.getElementById("co-idete-robit");
    if (!heading || heading.dataset.ready) return;
    var grid = heading.nextElementSibling;
    while (grid && !grid.classList.contains("grid") && grid.tagName !== "H2") grid = grid.nextElementSibling;
    if (!grid || !grid.classList.contains("grid")) return;
    var fallback = document.querySelector(".gdpr-roles-static");
    if (fallback) fallback.classList.add("gdpr-hidden");
    heading.dataset.ready = "1";

    var base = (document.querySelector("link[rel=canonical]") || {}).href || "./";
    var bar = document.createElement("div");
    bar.className = "gdpr-roles";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Zobraziť činnosti pre");
    var hint = document.createElement("p");
    hint.className = "gdpr-role-hint";
    hint.setAttribute("aria-live", "polite");

    var buttons = ROLES.map(function (r) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "md-button";
      b.textContent = r.label;
      b.setAttribute("aria-pressed", r.id === "vsetko" ? "true" : "false");
      b.addEventListener("click", function () {
        apply(r);
        if (window.GDPR_ROLA) window.GDPR_ROLA.set(r.tasks ? r.id : null);
      });
      bar.appendChild(b);
      return b;
    });

    function apply(role) {
      buttons.forEach(function (b, i) { b.setAttribute("aria-pressed", ROLES[i] === role ? "true" : "false"); });
      var shown = 0;
      grid.querySelectorAll("li").forEach(function (li) {
        var a = li.querySelector("a");
        var ok = !role.tasks || role.tasks.indexOf(slug(a && a.getAttribute("href"))) !== -1;
        li.classList.toggle("gdpr-hidden", !ok);
        if (ok) shown++;
      });
      // skryť nadpisy skupín bez viditeľných činností
      grid.querySelectorAll("ul").forEach(function (ul) {
        var any = ul.querySelector("li:not(.gdpr-hidden)");
        ul.classList.toggle("gdpr-hidden", !any);
        var label = ul.previousElementSibling;
        if (label && label.tagName === "P") label.classList.toggle("gdpr-hidden", !any);
      });
      if (role.tasks) {
        hint.innerHTML = "Zobrazených " + shown + " činností. Na stránkach činností uvidíte najprv pokyny pre túto rolu. " +
          "Rýchle odpovede a rozdiely oproti iným rolám nájdete na stránke <a href='" +
          new URL(role.page, base).href + "'>" + role.label + "</a>.";
      } else {
        hint.textContent = "";
      }
    }

    heading.insertAdjacentElement("afterend", bar);
    bar.insertAdjacentElement("afterend", hint);

    // predtým zvolená rola
    var saved = window.GDPR_ROLA && window.GDPR_ROLA.get();
    ROLES.forEach(function (r) { if (r.id === saved) apply(r); });
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
