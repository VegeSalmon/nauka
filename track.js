// Wspólne, anonimowe zbieranie odpowiedzi dla wszystkich materiałów na stronie Nauka.
// Użycie w materiale: <script src="../../track.js"></script>, potem
//   NaukaTrack.init("przedmiot/temat");
//   NaukaTrack.log({t:"answer", r:runda, mo:tryb, se:sekcja, it:pytanie, re:odpowiedź, ok:true/false, tr:próba, rt:ms});
// Domyślnie identyfikator żyje tylko do zamknięcia strony i nic nie jest zapisywane na urządzeniu.
// Po zgodzie (setConsent(true)) losowy identyfikator trafia do localStorage, żeby łączyć wizyty z różnych dni.
// Pytanie o zgodę: okno pokazywane raz, po pierwszej skończonej rundzie (zdarzenie round_end) w dowolnym materiale.
// Odpowiedź (tak/nie) jest pamiętana dla całej strony; zmienić ją można checkboxem w materiale albo na stronie /prywatnosc/.
(function () {
  var ENDPOINT = window.NAUKA_ENDPOINT || "https://nauka-api.vegesalmon.workers.dev"; // Worker nauka-api + baza D1 „nauka” (wdrożone 7 XII 2026)
  var VERSION = "1";
  var K_CONSENT = "nauka-consent", K_UID = "nauka-uid";

  function rid() {
    try {
      var a = new Uint8Array(12); crypto.getRandomValues(a);
      return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    } catch (e) { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
  }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function persistentId() { var u = get(K_UID); if (!u) { u = rid(); put(K_UID, u); } return u; }

  var sid = rid();
  var consent = get(K_CONSENT) === "1";
  var decided = get(K_CONSENT) !== null; // "1" = zgoda, "0" = odmowa, brak = jeszcze nie pytano
  var asking = false;
  var uid = consent ? persistentId() : sid;
  var material = null, queue = [], timer = null;
  var enabled = !!ENDPOINT && (/(^|\.)github\.io$/.test(location.hostname) || window.NAUKA_TRACK_FORCE === true);

  function send(beacon) {
    if (!queue.length) return;
    if (!enabled || !material) { queue = []; return; }
    while (queue.length) {
      var body = JSON.stringify({ u: uid, s: sid, p: consent, v: VERSION, m: material, e: queue.splice(0, 100) });
      if (beacon && navigator.sendBeacon) {
        navigator.sendBeacon(ENDPOINT + "/e", new Blob([body], { type: "text/plain" }));
      } else {
        fetch(ENDPOINT + "/e", { method: "POST", body: body, headers: { "Content-Type": "text/plain" }, keepalive: true })
          .catch(function () {});
      }
    }
  }

  window.NaukaTrack = {
    init: function (m) { material = m; },
    log: function (e) {
      if (!enabled) return;
      e.c = Date.now(); queue.push(e);
      if (e.t === "round_end" && !decided && !asking) { asking = true; setTimeout(function () { ask(e); }, 700); }
      clearTimeout(timer);
      if (queue.length >= 20) send(false); else timer = setTimeout(function () { send(false); }, 8000);
    },
    flush: function () { send(false); },
    enabled: function () { return enabled; },
    consent: function () { return consent; },
    setConsent: setConsent,
  };

  function setConsent(yes) {
    consent = !!yes; decided = true;
    put(K_CONSENT, consent ? "1" : "0");
    if (consent) { uid = persistentId(); } else { put(K_UID, null); uid = sid; }
    var cb = document.getElementById("consent"); if (cb) cb.checked = consent;
  }

  // Okno z pytaniem o zgodę. Oba przyciski wyglądają tak samo; Esc = „Nie”.
  function ask(e) {
    if (decided || !document.body) return;
    var dark = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
    var bg = dark ? "#16212a" : "#ffffff", fg = dark ? "#e4ecf2" : "#13202a", mu = dark ? "#93a4b1" : "#566874",
        ln = dark ? "#33434f" : "#c3ced6", ac = dark ? "#72aceb" : "#1c5ea8";
    var m = /(\d+)\s*\/\s*(\d+)/.exec(typeof e.re === "string" ? e.re : "");
    var score = m && e.re.indexOf("przerwan") < 0 ? "Masz " + m[1] + "/" + m[2] + ". " : "";
    var root = document.createElement("div");
    root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-labelledby", "nt-h");
    root.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit";
    var btn = "flex:1;min-width:120px;padding:12px 14px;font:inherit;font-weight:700;font-size:16px;border-radius:10px;cursor:pointer;background:transparent;color:" + fg + ";border:2px solid " + ac;
    root.innerHTML =
      '<div style="background:' + bg + ';color:' + fg + ';max-width:420px;width:100%;border-radius:14px;padding:20px 20px 16px;box-shadow:0 10px 40px rgba(0,0,0,.35);line-height:1.45">' +
      '<h2 id="nt-h" style="margin:0 0 8px;font-size:20px;line-height:1.25">' + score + 'Zapisać twoje wyniki na następną sesję?</h2>' +
      '<p style="margin:0 0 8px;font-size:15px">Wtedy wyniki z różnych dni połączą się w jedną anonimową historię. Dzięki temu da się sprawdzić, jak szybko się zapomina, i zbudować narzędzie, które podpowie, co i kiedy powtórzyć.</p>' +
      '<p style="margin:0 0 14px;font-size:13px;color:' + mu + '">W tej przeglądarce zapisze się tylko losowy identyfikator. Bez imienia, e-maila i adresu IP. Klikając „Tak”, potwierdzasz, że masz co najmniej 16 lat albo zgodę rodzica. Zdanie możesz zmienić w każdej chwili. <a href="' + privacyUrl() + '" target="_blank" rel="noopener" style="color:' + ac + '">Jak to działa</a></p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" data-a="1" style="' + btn + '">Tak, zapisuj</button><button type="button" data-a="0" style="' + btn + '">Nie, dzięki</button></div></div>';
    function done(yes) {
      setConsent(yes);
      document.removeEventListener("keydown", onKey, true);
      if (root.parentNode) root.parentNode.removeChild(root);
      if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (x) {}
    }
    function onKey(ev) { if (ev.key === "Escape") { ev.stopPropagation(); done(false); } else if (ev.key !== "Tab" && ev.key !== "Enter" && ev.key !== " ") { ev.stopPropagation(); } }
    root.addEventListener("click", function (ev) { var a = ev.target.getAttribute && ev.target.getAttribute("data-a"); if (a !== null && a !== undefined) done(a === "1"); });
    var prevFocus = document.activeElement;
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(root);
    var box = root.firstChild; box.setAttribute("tabindex", "-1"); box.style.outline = "none"; box.focus(); // fokus na oknie, nie na „Tak”, żeby żaden przycisk nie był wyróżniony
  }
  function privacyUrl() {
    var s = document.querySelector('script[src$="track.js"]');
    try { return new URL("prywatnosc/", s ? s.src : location.href).href; } catch (x) { return "/nauka/prywatnosc/"; }
  }

  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") send(true); });
  window.addEventListener("pagehide", function () { send(true); });
})();
