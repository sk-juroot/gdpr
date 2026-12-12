/*
 * Rola čitateľa: Som študent/ka · Učím · Robím výskum · Pracujem v administratíve
 *
 * - Záložky (pymdownx.tabbed), ktorých názvy sú len názvy rolí, sú „prepínač
 *   roly“. Keď si čitateľ vyberie rolu (na úvode, v záložke alebo
 *   v sprievodcovi), manuál ju na ďalších stránkach otvorí ako prvú.
 * - Štítky <span class="gdpr-rola" data-rola="vyucujuci">Ak učíte</span>
 *   pri jednotlivých krokoch sa pri zvolenej role zvýraznia.
 * - Odkaz na kotvu vnútri skrytej záložky túto záložku otvorí.
 *
 * Rola sa pamätá v lokálnom úložisku prehliadača (ako svetlý/tmavý režim),
 * nikam sa neodosiela. Voľba „Všetko“ na úvode ju vymaže.
 */
(function () {
  "use strict";

  var ROLES = [
    { id: "studenti", label: "Som študent/ka", ak: "Ak študujete" },
    { id: "vyucujuci", label: "Učím", ak: "Ak učíte" },
    { id: "vyskumnici", label: "Robím výskum", ak: "Ak robíte výskum" },
    { id: "administrativa", label: "Pracujem v administratíve", ak: "Ak pracujete v administratíve" }
  ];
  var KEY = "__gdpr_rola";
  var listeners = [];

  function byLabel(text) {
    text = (text || "").replace(/\s+/g, " ").trim();
    for (var i = 0; i < ROLES.length; i++) if (ROLES[i].label === text) return ROLES[i];
    return null;
  }
  function byId(id) {
    for (var i = 0; i < ROLES.length; i++) if (ROLES[i].id === id) return ROLES[i];
    return null;
  }

  function get() {
    try {
      var v = window.__md_get ? window.__md_get(KEY) : JSON.parse(localStorage.getItem(KEY));
      return byId(v) ? v : null;
    } catch (e) { return null; }
  }

  function set(id) {
    id = byId(id) ? id : null;
    try {
      if (window.__md_set) window.__md_set(KEY, id);
      else localStorage.setItem(KEY, JSON.stringify(id));
    } catch (e) { /* súkromný režim a pod. */ }
    apply();
    listeners.forEach(function (fn) { fn(id); });
  }

  /* Záložky, ktoré obsahujú len názvy rolí */
  function roleSets() {
    var out = [];
    document.querySelectorAll(".tabbed-set").forEach(function (set) {
      var labels = set.querySelectorAll(":scope > .tabbed-labels > label");
      if (!labels.length) return;
      var all = Array.prototype.every.call(labels, function (l) { return byLabel(l.textContent); });
      if (all) out.push(set);
    });
    return out;
  }

  function selectIn(set, id) {
    var labels = set.querySelectorAll(":scope > .tabbed-labels > label");
    for (var i = 0; i < labels.length; i++) {
      var r = byLabel(labels[i].textContent);
      if (r && r.id === id) {
        var input = document.getElementById(labels[i].htmlFor);
        if (input && !input.checked) input.checked = true;
        return true;
      }
    }
    return false;
  }

  function apply() {
    var id = get();
    if (id) document.body.setAttribute("data-gdpr-rola", id);
    else document.body.removeAttribute("data-gdpr-rola");
    if (!id) return;
    roleSets().forEach(function (set) { selectIn(set, id); });
  }

  /* Otvoriť záložku, v ktorej je cieľ odkazu (#kotva) */
  function revealHash() {
    var hash = decodeURIComponent((location.hash || "").slice(1));
    if (!hash) return;
    var target = document.getElementById(hash);
    if (!target) return;
    var block = target.closest(".tabbed-block"), changed = false;
    while (block) {
      var set = block.closest(".tabbed-set");
      var blocks = set.querySelectorAll(":scope > .tabbed-content > .tabbed-block");
      var idx = Array.prototype.indexOf.call(blocks, block);
      var inputs = set.querySelectorAll(":scope > input");
      if (inputs[idx] && !inputs[idx].checked) { inputs[idx].checked = true; changed = true; }
      block = set.parentElement ? set.parentElement.closest(".tabbed-block") : null;
    }
    if (changed) target.scrollIntoView();
  }

  function init() {
    var sets = roleSets();
    sets.forEach(function (ts) {
      ts.classList.add("gdpr-role-tabs");
      if (ts.dataset.rolaReady) return;
      ts.dataset.rolaReady = "1";
      var bar = ts.querySelector(":scope > .tabbed-labels");
      var cap = document.createElement("span");
      cap.className = "gdpr-role-caption";
      cap.setAttribute("aria-hidden", "true");
      cap.textContent = "Kto ste:";
      bar.insertBefore(cap, bar.firstChild);
      ts.querySelectorAll(":scope > input").forEach(function (input) {
        input.addEventListener("change", function () {
          if (!input.checked) return;
          var label = ts.querySelector("label[for='" + input.id + "']");
          var r = label && byLabel(label.textContent);
          if (r && r.id !== get()) set(r.id);
          else if (r) apply();
        });
      });
    });
    // štítky: prístupný popis
    document.querySelectorAll(".gdpr-rola").forEach(function (s) {
      if (!s.getAttribute("title")) s.setAttribute("title", "Tento krok sa týka len tejto roly");
    });
    apply();
    revealHash();
  }

  window.GDPR_ROLA = {
    roles: ROLES,
    get: get,
    set: set,
    byId: byId,
    onChange: function (fn) { listeners.push(fn); }
  };

  window.addEventListener("hashchange", revealHash);
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
