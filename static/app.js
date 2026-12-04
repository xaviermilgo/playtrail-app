(function () {
  "use strict";
  var view = document.getElementById("view");
  var LANG = store("lang") || "en";

  var T = {
    en: {
      find: "Find Your Airplay", findLead: "Search for an artist to see where and when their songs played on the Kenyan stations we record.",
      search: "Search an artist", go: "Search", demoTry: "Try the demo artist",
      plays: "plays", playsFound: "plays found", stations: "stations", songs: "songs",
      guide: "Rights Guide", stmtTitle: "Check Your Society Statement", guideLead: "Ask about your rights under Kenya's Copyright Act, collecting societies, contracts and registering your work. Legal information, not legal advice.",
      ask: "Ask the guide", askPlaceholder: "Type your question (English, Kiswahili or Sheng)", send: "Send",
      checkStmt: "Check my society statement", verify: "How to verify",
      stmtLead: "Paste the text of your royalty or distribution statement. The guide compares it with the airplay evidence and lists plays that look missing. No money amounts are calculated.",
      loadDemo: "Load fictitious example statement", compare: "Compare with evidence",
      draftLetter: "Draft an enquiry letter", draftAsk: "Please draft the enquiry letter to my society about the plays missing from my statement.",
      sugg: ["I have plays on these stations. What can I do?", "What is the difference between songwriter, performer and producer rights?", "Which collecting society should I join, and are they licensed now?", "How do I register my song with KECOBO?", "What contract terms sign away my rights?", "Draft a letter to my society asking for my statement"]
    },
    sw: {
      find: "Tafuta nyimbo zako redioni", findLead: "Tafuta msanii kuona nyimbo zake zilipochezwa kwenye vituo tunavyorekodi.",
      search: "Tafuta msanii", go: "Tafuta", demoTry: "Jaribu msanii wa mfano",
      plays: "michezo", playsFound: "michezo iliyopatikana", stations: "vituo", songs: "nyimbo",
      guide: "Mwongozo wa haki", guideLead: "Uliza kuhusu haki zako chini ya Sheria ya Hakimiliki ya Kenya, vyama vya kukusanya mirabaha, mikataba na usajili. Ni taarifa za kisheria, si ushauri wa kisheria.",
      ask: "Uliza mwongozo", askPlaceholder: "Andika swali lako (Kiingereza, Kiswahili au Sheng)", send: "Tuma",
      checkStmt: "Kagua taarifa ya chama changu", verify: "Jinsi ya kuthibitisha",
      stmtLead: "Bandika maandishi ya taarifa yako ya mirabaha. Mwongozo utaiilinganisha na ushahidi wa redio. Hakuna kiasi cha pesa kinachokokotolewa.",
      loadDemo: "Weka taarifa ya mfano (ya kubuni)", compare: "Linganisha na ushahidi",
      draftLetter: "Andaa barua ya ombi", draftAsk: "Tafadhali niandalie barua kwa chama changu kuhusu michezo isiyoonekana kwenye taarifa yangu.",
      sugg: ["Nina michezo kwenye vituo hivi. Nifanye nini?", "Tofauti ya haki za mtunzi, mwimbaji na mtayarishaji ni ipi?", "Nijiunge na chama gani cha mirabaha? Kina leseni sasa?", "Nasajili wimbo wangu KECOBO vipi?", "Ni masharti gani ya mkataba yananinyang'anya haki?", "Niandikie barua kwa chama changu kuomba taarifa ya mirabaha"]
    },
    sh: {
      find: "Check ngoma zako kwa radio", findLead: "Search msanii uone ngoma zake zimechezwa wapi na lini.",
      search: "Search msanii", go: "Search", demoTry: "Jaribu msanii wa demo",
      plays: "plays", playsFound: "plays zimepatikana", stations: "stations", songs: "ngoma",
      guide: "Rights guide", guideLead: "Uliza kuhusu haki zako, ma-society, ma-contract na ku-register ngoma. Ni info ya sheria, si legal advice.",
      ask: "Uliza guide", askPlaceholder: "Andika swali (English, Kiswahili ama Sheng)", send: "Tuma",
      checkStmt: "Check statement ya society", verify: "Ku-verify",
      stmtLead: "Paste statement yako ya royalties. Guide ita-compare na evidence ya radio. Hakuna pesa ina-calculate.",
      loadDemo: "Weka statement ya demo (fake)", compare: "Compare na evidence",
      draftLetter: "Andika barua ya query", draftAsk: "Niandikie barua ya query kwa society juu ya plays hazikuonekana kwa statement.",
      sugg: ["Niko na plays kwa hizi stations, nifanye aje?", "Songwriter, performer na producer wako na rights tofauti aje?", "Ni society gani iko na licence saa hii?", "Na-register ngoma yangu KECOBO aje?", "Ni clauses gani kwa contract zinanikula rights?", "Niandikie barua ya ku-request statement kutoka society"]
    }
  };
  function t(k) { return (T[LANG] || T.en)[k] || T.en[k]; }
  T.sw.stmtTitle = T.sw.checkStmt; T.sh.stmtTitle = T.sh.checkStmt;

  function store(k, v) {
    try {
      if (v === undefined) return sessionStorage.getItem("pt_" + k);
      sessionStorage.setItem("pt_" + k, v);
    } catch (e) { return null; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(html) { view.innerHTML = html; window.scrollTo(0, 0); }
  var API = (window.PLAYTRAIL_API || "").replace(/\/$/, "");  // set on GitHub Pages; same-origin on the server
  // Source code: from ?code= in a shared link (then removed from the address bar), else what this browser saved.
  // It only tells the server where the visitor came from; without one the visit counts as "default".
  var CODE = (function () {
    var m = /[?&]code=([^&#]*)/.exec(location.search), c = "";
    try { c = localStorage.getItem("pt_code") || ""; } catch (e) {}
    if (m) {
      c = decodeURIComponent(m[1]).trim();
      try { localStorage.setItem("pt_code", c); } catch (e) {}
    }
    return c;
  })();
  // FULL: a visitor with a known source code sees Now Playing and the live wording; "default" (no or unknown code) does not.
  var FULL = false;
  // Deep links: ?artist= (or author=) and ?station= (or channel=) open the live view filtered. Applied once.
  var LINK = (function () {
    var out = { artist: "", station: "" };
    try {
      var p = new URLSearchParams(location.search);
      out.artist = (p.get("artist") || p.get("author") || "").trim().slice(0, 80);
      out.station = (p.get("station") || p.get("channel") || "").trim().slice(0, 80);
    } catch (e) {}
    return out;
  })();
  // the address bar keeps only the filter (never the code), so a copied link shares the view, not the code
  function setQuery(artist, station) {
    var p = [];
    if (artist) p.push("artist=" + encodeURIComponent(artist));
    if (station) p.push("station=" + encodeURIComponent(station));
    try { history.replaceState(null, "", location.pathname + (p.length ? "?" + p.join("&") : "") + location.hash); } catch (e) {}
  }
  setQuery(LINK.artist, LINK.station);
  function api(path, body) {
    var h = CODE ? { "X-Access-Code": CODE } : {};
    if (body) h["Content-Type"] = "application/json";
    var opt = body ? { method: "POST", headers: h, body: JSON.stringify(body) } : { headers: h };
    // e.net marks a network or server failure, so the page can tell it apart from a bug in its own drawing code
    return fetch(API + path, opt).catch(function (e) { e.net = true; throw e; }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error(j.error || ("Error " + r.status)); e.net = r.status >= 500 || r.status === 0; throw e; }
        return j;
      });
    });
  }
  // a profile on the Airplay page: real link (opens in a new tab too); in-page clicks go through openProfile
  // loading placeholders: grey shapes where the content will appear (aria-hidden; the container carries aria-busy)
  function sk(w, h, extra) { return '<span class="skel" style="width:' + w + ';height:' + h + (extra || "") + '"></span>'; }
  function skRows(n) {
    var o = ""; for (var i = 0; i < n; i++) o += '<li class="sk-row" aria-hidden="true">' + sk(30 + (i * 17) % 30 + "%", "18px") + sk(50 + (i * 23) % 30 + "%", "12px", ";margin-top:10px") + '</li>';
    return o;
  }
  function skPlays(n) {
    var o = '<ol class="plist" aria-hidden="true">'; for (var i = 0; i < n; i++) o += '<li class="pitem sk-play">' + sk("38px", "14px") + sk("64px", "64px", ";border-radius:10px") +
      '<div class="pbody">' + sk(45 + (i * 19) % 35 + "%", "17px") + sk("40%", "13px", ";margin-top:9px") + sk("30%", "12px", ";margin-top:9px") + '</div></li>';
    return o + '</ol>';
  }
  function skTiles(n) { var o = ""; for (var i = 0; i < n; i++) o += '<li class="tile sk-tile" aria-hidden="true">' + sk("60%", "16px") + sk("40%", "11px", ";margin-top:10px") + sk("80%", "12px", ";margin-top:14px") + '</li>'; return o; }
  // the whole page as grey shapes: shown while the server decides which view to draw. No headings, no copy, no data.
  function skPage() {
    view.setAttribute("aria-busy", "true");
    document.body.classList.toggle("wide", /^#?\/?(live)?$/.test(location.hash));
    view.innerHTML = '<div class="live" aria-hidden="true">' +
      '<div class="live-head">' + sk("min(26rem,70%)", "2.6rem") + sk("min(38rem,90%)", "1rem", ";margin-top:14px") + '</div>' +
      sk("100%", "52px", ";margin:18px 0 24px;border-radius:12px") +
      '<div class="live-body"><section class="lplays">' + sk("8rem", "1.3rem", ";margin-bottom:12px") + skPlays(4) + '</section>' +
      '<section class="lstations">' + sk("7rem", "1.3rem", ";margin-bottom:12px") + '<ul class="tiles">' + skTiles(8) + '</ul></section></div></div>';
  }
  function busy(el, on) { if (!el) return; el.classList.toggle("loading", !!on); if (on) el.setAttribute("aria-busy", "true"); else el.removeAttribute("aria-busy"); }

  function profileHref(artist, station) {
    var p = [];
    if (artist) p.push("artist=" + encodeURIComponent(artist));
    if (station) p.push("station=" + encodeURIComponent(station));
    return location.pathname + (p.length ? "?" + p.join("&") : "") + "#/";
  }
  function openProfile(artist, station) {
    LINK.artist = artist || ""; LINK.station = station || "";
    setQuery(LINK.artist, LINK.station);
    if (/^#?\/?(live)?$/.test(location.hash)) route(); else location.hash = "#/";
  }

  // Small, safe markdown subset for guide replies (input is escaped first).
  function md(src) {
    var lines = esc(src).split("\n"), out = [], list = null, table = [];
    function inline(s) {
      return s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");
    }
    function flushList() { if (list) { out.push("<" + list + ">" + listItems.join("") + "</" + list + ">"); list = null; listItems = []; } }
    function flushTable() {
      if (!table.length) return;
      var rows = table.filter(function (r) { return !/^\|?\s*:?-{2,}/.test(r); });
      out.push("<table>" + rows.map(function (r, i) {
        var cells = r.replace(/^\||\|$/g, "").split("|");
        var tag = i === 0 ? "th" : "td";
        return "<tr>" + cells.map(function (c) { return "<" + tag + ">" + inline(c.trim()) + "</" + tag + ">"; }).join("") + "</tr>";
      }).join("") + "</table>");
      table = [];
    }
    var listItems = [];
    lines.forEach(function (ln) {
      var m;
      if (/^\s*\|.*\|\s*$/.test(ln)) { flushList(); table.push(ln.trim()); return; }
      flushTable();
      if ((m = ln.match(/^\s*[-*•]\s+(.*)/))) { if (list !== "ul") { flushList(); list = "ul"; } listItems.push("<li>" + inline(m[1]) + "</li>"); return; }
      if ((m = ln.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== "ol") { flushList(); list = "ol"; } listItems.push("<li>" + inline(m[1]) + "</li>"); return; }
      flushList();
      if ((m = ln.match(/^#{1,4}\s+(.*)/))) { out.push("<p><strong>" + inline(m[1]) + "</strong></p>"); return; }
      if (ln.trim()) out.push("<p>" + inline(ln) + "</p>");
    });
    flushList(); flushTable();
    return out.join("");
  }

  // ---------- dates and the trail chart (plays over time: rounded bars in trail tints, latest in Signal Orange)
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  // ---------- views
  function home() {
    el('<h1>' + esc(t("find")) + '</h1><p class="lead">' + esc(t("findLead")) + '</p>' +
      '<form class="search" id="sf" role="search"><input type="search" id="q" placeholder="' + esc(t("search")) + '" aria-label="' + esc(t("search")) + '" autocomplete="off"><button>' + esc(t("go")) + '</button></form>' +
      '<h2 id="lh"></h2><ul class="list" id="res"></ul>' +
      '<p class="note">Artists named in the songs we have identified on air. Choose one to see their plays.</p>');
    var q = document.getElementById("q"), res = document.getElementById("res"), debounce, seq = 0;
    document.getElementById("sf").onsubmit = function (e) { e.preventDefault(); load(q.value); };
    q.oninput = function () { clearTimeout(debounce); debounce = setTimeout(function () { load(q.value); }, 300); };
    res.onclick = function (e) {
      var a = e.target.closest && e.target.closest("a[data-artist]");
      if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); openProfile(a.getAttribute("data-artist")); }
    };
    function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
    function load(v) {
      var n = ++seq, s = (v || "").trim(), lh = document.getElementById("lh");
      if (!res.querySelector("a")) { res.innerHTML = skRows(6); lh.textContent = s ? "Searching…" : "Loading artists…"; }
      busy(res, true);
      api("/api/live/artists?q=" + encodeURIComponent(s)).then(function (j) {
        if (n !== seq) return;
        busy(res, false);
        document.getElementById("lh").textContent = j.artists.length ? (s ? "Results" : "Most Played on Air") : (s ? "No Matches" : "No Artists Identified Yet");
        res.innerHTML = j.artists.map(function (a) {
          return '<li><a href="' + esc(profileHref(a.name)) + '" data-artist="' + esc(a.name) + '"><span><strong>' + esc(a.name) + '</strong><br><span class="meta">' +
            plural(a.stations, "station") + ' · ' + plural(a.songs, "song") + ' · last ' + esc(when(a.last, true)) + ' EAT</span></span>' +
            '<span class="count">' + a.plays + ' <span class="meta">' + esc(t("plays")) + '</span></span></a></li>';
        }).join("");
      }).catch(function (e) {
        if (n !== seq) return;
        busy(res, false);
        document.getElementById("lh").textContent = "Could Not Load Artists";
        res.innerHTML = '<li class="note">' + esc(e.message) + ' <button type="button" class="ghost" id="aretry">Try again</button></li>';
        document.getElementById("aretry").onclick = function () { res.innerHTML = ""; load(q.value); };
      });
    }
    load("");
  }

  function guide() {
    el('<h1>Rights Guide <span class="chip">Coming soon</span></h1>' +
      '<p class="lead">An AI guide to your rights as a musician, backed by your own airplay records. We are building it now and will release it once it is accurate enough to rely on.</p>' +
      '<h2>FAQ</h2>' + '<details class="faq"><summary>What is the Rights Guide?</summary><p>A free guide for Kenyan musicians: plain answers about your rights under the Copyright Act, collecting societies and royalty statements, in English, Kiswahili and Sheng, backed by your own airplay records.</p></details><details class="faq"><summary>When will it be available?</summary><p>Coming soon. We will release it only once its answers are accurate enough for artists to rely on, checked against Kenyan law and reviewed by an advocate.</p></details><details class="faq"><summary>What works today?</summary><p>Song recognition across Kenyan radio. See the Airplay page: every station we record and the songs identified on air, with the station, date and time of each play.</p></details><details class="faq"><summary>What will the funding build?</summary><p>Better song recognition, so more of each artist\'s plays are found; the AI integrations that read a royalty statement and compare it with the airplay record; and an advocate-reviewed legal knowledge base, so the guide can be released with confidence.</p></details><details class="faq"><summary>Will it give legal advice?</summary><p>No. It will give legal information. An admitted advocate will review every dispute claim before it is sent, and contested cases go to advocates, legal-aid clinics or KECOBO.</p></details><details class="faq"><summary>Will it cost artists anything?</summary><p>No. The service is free for artists. We never collect royalties, take a share, or sell artists\' data.</p></details>' +
      '<div class="actions"><a class="btn" href="#/">See the airplay</a></div>');
  }

  function statement() { return guide(); }


  // ---------- live radio dashboard (#/): stations being recorded now and songs identified on them
  var LOGO_BASE = (function () { var s = document.querySelector('script[src*="app.js"]'); return s ? s.src.replace(/app\.js.*$/, "logos/") : "/static/logos/"; })();
  var LOGOS = {};
  var ART = {};
  // image fallbacks without inline handlers (CSP-safe): a missing logo becomes initials, a missing cover a note glyph
  document.addEventListener("error", function (ev) {
    var img = ev.target;
    if (!img || img.tagName !== "IMG") return;
    if (img.classList.contains("tlogo")) {
      var e = document.createElement("span"); e.className = "tlogo tini"; e.setAttribute("aria-hidden", "true");
      e.textContent = img.dataset.ini || ""; img.replaceWith(e);
    } else if (img.parentNode && img.parentNode.classList && img.parentNode.classList.contains("wk-c")) {
      var w = document.createElement("span"); w.className = "wk-i"; w.textContent = img.dataset.ini || ""; img.replaceWith(w);
    } else if (img.classList.contains("pcover")) {
      var n = document.createElement("span"); n.className = "pcover pnone"; n.setAttribute("aria-hidden", "true");
      n.textContent = "\u266a"; img.replaceWith(n);
    }
  }, true);
  try { fetch(LOGO_BASE.replace(/logos\/$/, 'art.json')).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { ART = j || {}; if (window.__ptRerender) window.__ptRerender(); }).catch(function () {}); } catch (e) {}
  function initials(n) { var w = String(n).replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(function (x) { return x && !/^(FM|Radio|the)$/i.test(x); }); return ((w[0] || n)[0] + (w[1] ? w[1][0] : (w[0] || '').slice(1, 2))).toUpperCase(); }
  // Never plays audio: "Listen live" links open each station's own official page in a new tab.
  var LANGS = { swh: "Kiswahili", eng: "English", kik: "Kikuyu", kln: "Kalenjin", luo: "Dholuo", luy: "Luhya", kam: "Kamba",
    guz: "Ekegusii", mer: "Meru", ebu: "Embu", som: "Somali", mas: "Maasai", sheng: "Sheng", nyf: "Giryama", multi: "Multilingual",
    "eng/swh": "English, Kiswahili", "kik/swh": "Kikuyu, Kiswahili" };
  var EAT = 3 * 3600e3, DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], POLL = 10000, HOUR = 3600e3;
  var ZOOMS = [{ h: 6, b: 5, label: "6h" }, { h: 12, b: 10, label: "12h" }, { h: 24, b: 15, label: "24h" }, { h: 72, b: 60, label: "3d" }];
  var TL_MIN_PX = 5;  // narrowest bar (px) before the strip scrolls instead
  var liveTimers = [], tlResize = null, tlResizeT;
  function stopLive() { liveTimers.forEach(clearInterval); liveTimers = []; tlResize = null; }
  window.addEventListener("resize", function () { clearTimeout(tlResizeT); tlResizeT = setTimeout(function () { if (tlResize) tlResize(); }, 150); });
  function eat(iso) { var d = new Date(Date.parse(iso) + EAT); return isNaN(d) ? null : d; }
  function hm(d) { return ("0" + d.getUTCHours()).slice(-2) + ":" + ("0" + d.getUTCMinutes()).slice(-2); }
  function when(iso, withDay) {  // EAT clock time, with the day when it is not today
    var d = eat(iso); if (!d) return "";
    var today = eat(new Date().toISOString());
    var sameDay = d.getUTCFullYear() === today.getUTCFullYear() && d.getUTCMonth() === today.getUTCMonth() && d.getUTCDate() === today.getUTCDate();
    return (sameDay && !withDay ? "" : DAYS[d.getUTCDay()] + " " + d.getUTCDate() + " " + MON[d.getUTCMonth()] + ", ") + hm(d);
  }
  function stamp(iso) {  // "14:02" today, "14:02" + "Sat 29 Nov" on another day (EAT)
    var d = eat(iso); if (!d) return "";
    var w = when(iso), day = w.indexOf(",") > 0 ? w.slice(0, w.indexOf(",")) : "";
    return esc(hm(d)) + (day ? "<small>" + esc(day) + "</small>" : "");
  }
  function safeUrl(u) { return typeof u === "string" && /^https?:\/\//i.test(u) ? u : ""; }
  function ext(u, label, cls) {
    u = safeUrl(u);
    return u ? '<a class="ext' + (cls ? " " + cls : "") + '" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(label) +
      ' <span aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>' : "";
  }
  function artistsText(a) { return (a || []).join(", "); }

  // Re-render a polled region without losing keyboard focus: refocus the element with the same key afterwards.
  function keepFocus(box, render) {
    var a = document.activeElement, key = null;
    if (a && box.contains(a)) key = (a.getAttribute("data-id") || "") + "|" + (a.getAttribute("href") || "") + "|" + a.id;
    render();
    if (key === null) return;
    var match = Array.prototype.filter.call(box.querySelectorAll("button,a"), function (e) {
      return (e.getAttribute("data-id") || "") + "|" + (e.getAttribute("href") || "") + "|" + e.id === key;
    })[0];
    if (match) match.focus({ preventScroll: true });
  }

  function live() {
    stopLive();
    var S = { q: "", station: "", artist: "", sum: null, loadingPlays: true, before: "", stations: [], plays: [], range: {}, tl: null, zoom: 2, zoomAuto: true, updated: 0, failed: false, sig: "", more: false };
    el('<div class="live">' +
      '<div class="live-head" id="lhead"></div>' +
      '<form class="search live-search" id="lsf" role="search"><label class="sr" for="lq">Search a station or artist</label>' +
      '<input type="search" id="lq" placeholder="Search a station or artist" autocomplete="off"><span id="lchip"></span></form>' +
      '<div id="ltl"></div>' +
      '<div class="live-body">' +
      '<section class="lplays" id="lplays" aria-labelledby="lph"><div class="lp-head"><h2 id="lph">' + (FULL ? "Now Playing" : "Recent Plays") + '</h2><span class="note" id="lupd" aria-live="off"></span></div>' +
      '<div id="lnow" aria-busy="true">' + skPlays(3) + '</div>' + (FULL ? '<h2 class="lp-sub" id="lrh" hidden>Recent Plays</h2>' : '') +
      '<ol class="plist" id="lrec" aria-labelledby="' + (FULL ? "lrh" : "lph") + '"></ol>' +
      '<p class="sr" id="lann" aria-live="polite" aria-atomic="true"></p>' +
      '<div id="lmore"></div></section>' +
      '<section class="lstations" aria-labelledby="lsh"><div class="lp-head"><h2 id="lsh">Stations</h2><span class="note" id="lscount"></span></div>' +
      '<ul class="tiles" id="ltiles" aria-busy="true">' + skTiles(12) + '</ul><div id="lweek" hidden></div></section>' +
      '</div>' +
      '<p class="note live-foot">Songs are identified by audio fingerprint; names from ACRCloud. Links go to Spotify, YouTube and each station\'s official site.</p>' +
      '</div>');
    var $ = function (id) { return document.getElementById(id); };
    var q = $("lq"), debounce;
    $("lsf").onsubmit = function (e) { e.preventDefault(); setFilter(q.value.trim(), ""); };
    q.oninput = function () { clearTimeout(debounce); debounce = setTimeout(function () { setFilter(q.value.trim(), ""); }, 300); };

    function filtered() { return !!(S.q || S.station || S.artist); }
    function params(extra) {
      var p = [];
      if (S.q) p.push("q=" + encodeURIComponent(S.q));
      if (S.station) p.push("station=" + encodeURIComponent(S.station));
      if (S.artist) p.push("artist=" + encodeURIComponent(S.artist));
      Object.keys(extra || {}).forEach(function (k) { if (extra[k]) p.push(k + "=" + encodeURIComponent(extra[k])); });
      return p.length ? "?" + p.join("&") : "";
    }
    function setFilter(qv, station, artist) {
      artist = artist || "";
      if (qv === S.q && station === S.station && artist === S.artist) return;
      var newPage = station !== S.station || artist !== S.artist;  // a different profile, not just a new search
      S.q = qv; S.station = station; S.artist = artist; S.sum = null; S.before = ""; S.sig = ""; S.seen = null; S.keep = false; S.zoom = 2; S.zoomAuto = true; S.tl = null; S.tlTarget = "end";
      if (station || artist) q.value = "";
      setQuery(artist, station);
      if (newPage) {
        S.plays = []; S.more = false; S.sig = "loading"; S.loadingPlays = true;
        $("lnow").innerHTML = skPlays(3); $("lnow").setAttribute("aria-busy", "true");
        $("lrec").innerHTML = ""; $("lmore").innerHTML = ""; if (FULL) $("lrh").hidden = true;
      } else busy($("lplays"), true);  // typing a search: keep the list, dimmed, until the answer arrives
      renderHead(); renderChip(); renderTiles(); loadPlays(); loadTimeline(); loadSummary(); loadWeek();
    }
    // the artist's name as the plays spell it, not as typed in a link
    function artistName() {
      var want = S.artist.toLowerCase(), shown = S.artist;
      S.plays.some(function (p) { return (p.artists || []).some(function (n) { if (n.toLowerCase() === want) { shown = n; return true; } }); });
      return shown;
    }
    function stationMeta(s) {
      var freq = s.frequency && /^\d+(\.\d+)?$/.test(s.frequency) ? s.frequency + " FM" : s.frequency;
      return [freq, LANGS[s.language] || s.language].filter(Boolean).join(" · ");
    }
    // ---- header: the page title, or a profile when an artist or a station is chosen
    function renderHead() {
      var h = $("lhead"); if (!h) return;
      var total = S.stations.length, html;
      if (!S.artist && !S.station) {
        var rec = S.stations.filter(function (s) { return s.status === "rec"; }).length;
        html = '<div><h1>' + (FULL ? "Live on Kenyan Radio" : "Airplay on Kenyan Radio") + '</h1><p class="lead">' + (total ? "We record " + total + " Kenyan stations around the clock and identify the songs they play." +
          (FULL ? " " + rec + " " + (rec === 1 ? "is" : "are") + " recording right now." : "") : "Connecting to the monitor…") + '</p></div>';
      } else {
        var st = S.station ? S.stations.filter(function (x) { return x.id === S.station; })[0] : null;
        var sname = st ? st.name : S.station, m = S.sum;
        var sub = S.artist ? (S.station ? "Plays on " + esc(sname) : "Artist") :
          ([st ? stationMeta(st) : "", st && FULL ? (st.status === "rec" ? "recording now" : "offline") : ""].filter(Boolean).map(esc).join(" · ") || "Station");
        var shown = artistName();
        var stat = function (n, w) { return '<div class="stat"><b>' + n + '</b><span>' + w + (n === 1 ? "" : "s") + '</span></div>'; };
        html = '<div class="prof"><a href="' + esc(profileHref()) + '" id="lall" class="prof-back">← All stations</a>' +
          '<p class="caption">' + sub + '</p><h1>' + esc(S.artist ? shown : sname) + '</h1>' +
          (m ? '<div class="stats">' + stat(m.plays, "play") + (S.station ? "" : stat(m.stations.length, "station")) + stat(m.songs, "song") + '</div>' +
            '<p class="note">Last ' + m.hours + ' hours, identified on air. Times are East Africa Time.</p>' :
            '<div class="stats" aria-busy="true" aria-label="Counting plays">' + [0, 1, 2].slice(0, S.station ? 2 : 3).map(function () { return '<div class="stat">' + sk("2.2em", "2rem") + sk("4em", ".8rem", ";margin-top:8px") + '</div>'; }).join("") + '</div>') +
          (FULL ? (st && st.status === "rec" && st.listen_url ? '<p>' + ext(st.listen_url, "Listen live") + '</p>' : '') :
            (st && (st.site_url || st.listen_url) ? '<p>' + ext(st.site_url || st.listen_url, "Station website") + '</p>' : '')) + '</div>';
      }
      if (html === S.headHtml) return;
      S.headHtml = html; h.innerHTML = html;
      if ($("lall")) $("lall").onclick = function (e) { e.preventDefault(); q.value = ""; setFilter("", "", ""); };
    }
    // ---- an artist's week: 7 day rows x 24 h (EAT); plays that would collide on screen stack, best-ranked
    // station on top, at most 3 high; 4 or more show the top 2 and "xN".
    function loadWeek() {
      if (!S.artist || S.station) return Promise.resolve();
      var key = S.artist;
      if (!S.week || S.week.artist !== key) { S.week = null; renderWeek(); }
      return api("/api/live/week?artist=" + encodeURIComponent(key)).then(function (j) {
        if (key !== S.artist) return;
        j.artist = key; S.week = j; renderWeek();
      }).catch(function () {});
    }
    function renderWeek() {
      var box = $("lweek"); if (!box || box.hidden) return;
      if (!S.week) {
        box.setAttribute("aria-busy", "true");
        box.innerHTML = '<div class="wk" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6].map(function () { return '<div class="wk-row">' + sk("4.5rem", "14px") + sk("100%", "60px", ";border-radius:10px") + '</div>'; }).join("") + '</div>';
        return;
      }
      box.removeAttribute("aria-busy");
      var rank = {}; S.stations.forEach(function (st, i) { rank[st.id] = i; });
      var DAY = 864e5, today = Math.floor((Date.now() + EAT) / DAY) * DAY - EAT;  // start of today, EAT, as UTC ms
      var days = []; for (var d = 6; d >= 0; d--) days.push({ t0: today - d * DAY, plays: [] });
      S.week.plays.forEach(function (p) {
        var t = Date.parse(p.start), i = Math.floor((t - days[0].t0) / DAY);
        if (i >= 0 && i < 7) days[i].plays.push({ p: p, t: t });
      });
      var track = Math.max(160, (box.clientWidth || 600) - 96), CHIP = 24;
      var win = (CHIP + 3) / track * DAY;  // "reasonable window": plays closer than one chip's width stack
      var total = 0;
      var rows = days.map(function (d) {
        total += d.plays.length;
        var groups = [], g = null;
        d.plays.forEach(function (x) { if (!g || x.t - g.t > win) { g = { t: x.t, items: [] }; groups.push(g); } g.items.push(x); });
        var marks = groups.map(function (g) {
          g.items.sort(function (a, b) { return (rank[a.p.station] === undefined ? 999 : rank[a.p.station]) - (rank[b.p.station] === undefined ? 999 : rank[b.p.station]) || a.t - b.t; });
          var n = g.items.length, show = n > 3 ? g.items.slice(0, 2) : g.items;
          var left = ((g.t - d.t0) / DAY * 100).toFixed(3);
          return '<span class="wk-g" style="left:' + left + '%">' + show.map(function (x) {
            var nm = stationName(x.p.station), tip = x.p.title + " · " + nm + " · " + when(x.p.start, true) + " EAT";
            return '<a class="wk-c" href="' + esc(profileHref(S.artist, x.p.station)) + '" data-station="' + esc(x.p.station) + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' +
              (LOGOS[x.p.station] === false ? '<span class="wk-i">' + esc(initials(nm)) + '</span>' :
                '<img src="' + LOGO_BASE + esc(x.p.station) + '.png" alt="" loading="lazy" data-ini="' + esc(initials(nm)) + '">') + '</a>';
          }).join("") + (n > 3 ? '<span class="wk-n" title="' + n + ' plays around ' + esc(when(new Date(g.t).toISOString(), true)) + ' EAT">×' + n + '</span>' : '') + '</span>';
        }).join("");
        var dt = new Date(d.t0 + EAT), label = DAYS[dt.getUTCDay()] + " " + dt.getUTCDate() + " " + MON[dt.getUTCMonth()];
        return '<div class="wk-row"><div class="wk-day"><b>' + label + '</b><span>' + d.plays.length + (d.plays.length === 1 ? " play" : " plays") + '</span></div>' +
          '<div class="wk-track" role="group" aria-label="' + esc(label + ": " + d.plays.length + " plays") + '">' + marks + '</div></div>';
      }).join("");
      var html = '<div class="wk"><div class="wk-row wk-axis" aria-hidden="true"><div class="wk-day"></div><div class="wk-track">' +
        [0, 6, 12, 18, 24].map(function (h) { return '<span style="left:' + (h / 24 * 100) + '%">' + (h < 10 ? "0" : "") + h + ':00</span>'; }).join("") + '</div></div>' + rows + '</div>' +
        '<p class="note">' + total + ' plays in 7 days, East Africa Time. Plays close together stack, the station with the most matches on top; ×N is the number of plays in a stack.</p>';
      if (html === S.weekHtml) return;
      S.weekHtml = html; box.innerHTML = html;
    }
    function loadSummary() {
      if (!S.artist && !S.station) return Promise.resolve();
      var key = params();
      return api("/api/live/summary" + key).then(function (j) {
        if (key !== params()) return;
        S.sum = j; renderHead(); renderTiles();
      }).catch(function () {});
    }
    // a ?station= link may give the id (radio-citizen) or the name (Radio Citizen)
    function findStation(v) {
      var k = function (x) { return String(x || "").toLowerCase().replace(/[^a-z0-9]+/g, ""); }, want = k(v);
      var s = S.stations.filter(function (x) { return x.id === v || k(x.id) === want || k(x.name) === want; })[0];
      return s ? s.id : "";
    }
    function stationName(id) { var s = S.stations.filter(function (x) { return x.id === id; })[0]; return s ? s.name : id; }
    function renderChip() { $("lchip").innerHTML = ""; }  // the profile header shows the choice and the way back

    // ---- data
    function loadStations() {
      return api("/api/live/stations").then(function (j) {
        S.stations = j; ok("stations"); renderTiles(); renderChip();
        if (LINK.station) { var id = findStation(LINK.station); LINK.station = ""; if (id) setFilter("", id, S.artist); else setQuery(S.artist, ""); }
      }).catch(function (e) { fail(e, "stations"); });
    }
    function loadPlays(older, wait) {
      // wait: a seek or "show older" the reader asked for, so the list dims until the answer arrives
      if (wait) busy($("lplays"), true);
      if (older && $("lold")) { $("lold").disabled = true; $("lold").textContent = "Loading older plays…"; }
      // polling refetches as many plays as are on screen (up to 200), so "Show older plays" survives a refresh
      var bound = older && S.plays.length ? S.plays[S.plays.length - 1].start : S.before;
      var limit = older ? 50 : Math.min(200, Math.max(50, S.plays.length && S.keep ? S.plays.length : 50));
      var key = params() + "@" + S.before;
      return api("/api/live/plays" + params({ before: bound, limit: limit })).then(function (j) {
        if (key !== params() + "@" + S.before) return;  // the filter or seek changed while this was in flight
        if (older) { S.keep = true; j.plays.forEach(function (p) { if (S.seen) S.seen[p.id] = 1; }); }
        S.plays = older ? S.plays.concat(j.plays) : j.plays; S.range = j.range || {}; S.more = j.plays.length === limit && S.plays.length < 1000; ok("plays");
        S.loadingPlays = false; $("lnow").removeAttribute("aria-busy"); busy($("lplays"), false);
        renderPlays(); renderTiles();
      }).catch(function (e) {
        busy($("lplays"), false);
        if (older && $("lold")) { $("lold").disabled = false; $("lold").textContent = "Show older plays"; }
        fail(e, "plays");
      });
    }
    function loadTimeline(done) {
      if (!filtered()) { S.tl = null; renderTimeline(); return Promise.resolve(); }
      var key = params(), z = ZOOMS[S.zoom];
      if (!S.tl) renderTimeline(); else busy($("ltl"), true);
      return api("/api/live/timeline" + params({ bucket: z.b, hours: 72 })).then(function (j) {
        if (key !== params() || z !== ZOOMS[S.zoom]) return;  // the filter or zoom changed while this was in flight
        if (S.zoomAuto && j.first) {  // first load for a filter: 24 h, or the smallest zoom that covers all its plays
          S.zoomAuto = false;
          var span = (Date.parse(j.to) - Date.parse(j.first)) / HOUR, zi = ZOOMS.filter(function (x) { return x.h >= span && x.h <= 24; })[0];
          zi = zi ? ZOOMS.indexOf(zi) : 2;
          if (zi !== S.zoom) { S.zoom = zi; return loadTimeline(done); }
        }
        S.tl = j; busy($("ltl"), false); renderTimeline(); if (done) done();
      }).catch(function (e) { busy($("ltl"), false); fail(e, "timeline"); });
    }
    // each source (stations, plays, timeline) tracks its own failure: one recovering does not hide another still failing
    function ok(key) { if (S.bad) delete S.bad[key]; S.updated = Date.now(); S.failed = !!(S.bad && Object.keys(S.bad).length); if (!S.failed) S.backoff = 0; tick(); }
    // any failed load retries with exponential backoff: 2 s, 4 s, 8 s ... capped at 60 s, with jitter; a success resets it.
    // While a retry is pending, the regular poll stands down. A bug in this page (not the network) also goes to the console.
    var RETRY_MIN = 2000, RETRY_MAX = 60000;
    function fail(e, key) {
      if (!e || !e.net) { if (window.console) console.error("playtrail:", e); }
      (S.bad = S.bad || {})[key || "other"] = 1;
      S.failed = true; S.failNet = !!(e && e.net);
      if (S.retry) { tick(); return; }
      S.backoff = Math.min(RETRY_MAX, S.backoff ? S.backoff * 2 : RETRY_MIN);
      var d = Math.round(S.backoff * (0.8 + Math.random() * 0.4));
      S.retryAt = Date.now() + d; tick();
      S.retry = setTimeout(function () {
        S.retry = 0;
        if (!$("ltiles")) return;
        loadStations(); loadPlays();
        if (filtered() && !S.before) { loadTimeline(); loadSummary(); loadWeek(); }
      }, d);
    }
    function tick() {
      var u = $("lupd"); if (!u) return stopLive();
      if (S.before) { u.textContent = ""; return; }
      if (S.failed) {
        var secs = S.retry ? Math.max(1, Math.ceil((S.retryAt - Date.now()) / 1000)) : 0;
        u.textContent = (S.failNet ? "Connection lost" : "Couldn’t refresh") + (secs ? ", retrying in " + secs + "s" : ", retrying…");
        return;
      }
      u.textContent = S.updated ? "Updated " + Math.max(0, Math.round((Date.now() - S.updated) / 1000)) + "s ago" : "";
    }

    // ---- stations grid
    function renderTiles() {
      var total = S.stations.length;
      renderHead();
      var weekMode = !!(S.artist && !S.station);  // an artist's profile: their week replaces the station tiles
      $("ltiles").hidden = weekMode; $("lweek").hidden = !weekMode;
      $("lsh").textContent = weekMode ? artistName() + "'s Week" : "Stations";
      if (weekMode) { renderWeek(); return; }
      var ql = S.q.toLowerCase(), inPlays = {};
      var newest = {};
      S.plays.forEach(function (p) { inPlays[p.station] = 1; if (!S.before && !newest[p.station]) newest[p.station] = p; });  // newest first
      S.stations.forEach(function (s) {  // the plays list may be fresher than the last stations poll
        var p = newest[s.id], cur = s.now_playing || s.last_play;
        if (p && (!cur || p.start > cur.start)) {
          var song = { title: p.title, artists: p.artists, start: p.start };
          if (p.live) s.now_playing = song; else s.last_play = song;
        }
      });
      var shown = S.stations.filter(function (s) {
        if (S.station) return s.id === S.station;
        if (S.artist) return S.sum ? S.sum.stations.indexOf(s.id) >= 0 : !!inPlays[s.id];
        if (!ql) return true;
        var song = s.now_playing || s.last_play;
        return s.name.toLowerCase().indexOf(ql) >= 0 || inPlays[s.id] ||
          (song && (song.title + " " + artistsText(song.artists)).toLowerCase().indexOf(ql) >= 0);
      });
      var rec = S.stations.filter(function (s) { return s.status === "rec"; }).length;
      $("lscount").textContent = filtered() ? shown.length + " of " + total : FULL ? rec + " of " + total + " recording" : total + " stations";
      $("ltiles").removeAttribute("aria-busy");
      // ranked by matches: all stations by their 72-hour count (server order); an artist's stations by that artist's plays
      if (S.artist && S.sum) shown.sort(function (a, b) { return S.sum.stations.indexOf(a.id) - S.sum.stations.indexOf(b.id); });
      var html = shown.length ? shown.map(function (s) {
        var on = s.status === "rec", song = s.now_playing || s.last_play;
        var meta = stationMeta(s);
        return '<li class="tile' + (FULL && !on ? " off" : "") + (S.station === s.id ? " sel" : "") + '">' +
          '<button type="button" class="tile-btn" data-id="' + esc(s.id) + '" aria-pressed="' + (S.station === s.id) + '">' +
          '<span class="tile-top"><span class="tid">' + (LOGOS[s.id] === false ? '' : '<img class="tlogo" src="' + LOGO_BASE + esc(s.id) + '.png" alt="" height="32" loading="lazy" data-ini="' + esc(initials(s.name)) + '">') + '<span class="tname">' + esc(s.name) + '</span></span>' +
          (FULL ? (on ? '<span class="rec"><i aria-hidden="true"></i>REC</span>' : '<span class="rec down"><i aria-hidden="true"></i>offline</span>') : '') + '</span>' +
          (meta ? '<span class="tmeta">' + esc(meta) + '</span>' : '') +
          '<span class="tcount"><b>' + (s.plays_72h || 0) + '</b> ' + ((s.plays_72h || 0) === 1 ? "match" : "matches") + ' in 72 h</span>' +
          '<span class="tsong">' + (song ? (FULL ? (s.now_playing ? '<b>Now:</b> ' : '<span class="tl">Last:</span> ') : '<span class="tl">Latest:</span> ') + esc(song.title) +
            (song.artists && song.artists.length ? ' · ' + esc(artistsText(song.artists)) : '') : '<span class="tl">No song identified yet</span>') + '</span>' +
          '</button>' + (FULL && on && s.now_playing ? ext(s.listen_url, "Listen live", "tile-listen") : '') + '</li>';
      }).join("") : S.artist && !S.sum ? skTiles(4) : '<li class="note">' + (S.artist ? "No station has played " + esc(S.artist) + " in the last 72 hours." : "No stations match “" + esc(S.q) + "”.") + '</li>';
      if (html === S.tilesHtml) return;
      S.tilesHtml = html;
      keepFocus($("ltiles"), function () { $("ltiles").innerHTML = html; });
      Array.prototype.forEach.call(document.querySelectorAll(".tile-btn"), function (b) {
        b.onclick = function () {
          var id = b.getAttribute("data-id");
          setFilter("", S.station === id ? "" : id, "");
          if (window.matchMedia("(max-width: 899px)").matches) $("lph").scrollIntoView({ behavior: "smooth", block: "start" });
        };
      });
    }

    // ---- plays panel
    function playItem(p) {
      var a = ART[p.spotify_id] || ART["yt:" + p.youtube_id] || null;
      var album = (a && a.album) || p.album;
      var air = FULL && p.live;
      return '<li class="pitem' + (air ? " live" : "") + '"><time datetime="' + esc(p.start) + '">' + stamp(p.start) + '</time>' +
        (a ? '<img class="pcover" src="' + esc(a.art) + '" alt="" width="64" height="64" loading="lazy">' : '<span class="pcover pnone" aria-hidden="true">♪</span>') +
        '<div class="pbody"><div class="ptitle">' + esc(p.title) + '</div>' +
        '<div class="partists">' + (p.artists || []).map(function (n) {
          return '<a class="plink" href="' + esc(profileHref(n)) + '" data-artist="' + esc(n) + '">' + esc(n) + '</a>';
        }).join(", ") + '</div>' +
        (album && album !== p.title ? '<div class="palbum">' + esc(album) + (a && a.label ? ' · ' + esc(a.label) : '') + '</div>' : '') +
        '<div class="pstation">' + (air ? '<span class="rec"><i aria-hidden="true"></i>On air</span> ' : '') +
          '<a class="plink" href="' + esc(profileHref("", p.station)) + '" data-station="' + esc(p.station) + '">' + esc(p.station_name) + '</a></div>' +
        '<div class="plinks">' + ext(p.links && p.links.spotify, "Spotify") + ext(p.links && p.links.youtube, "YouTube") +
 (air ? ext(p.listen_url, "Listen live") : '') + '</div></div></li>';
    }
    function renderPlays() {
      if (S.loadingPlays) return;
      var sig = JSON.stringify([S.before, S.stations.length, S.plays.map(function (p) { return [p.id, p.end, p.live]; })]);
      if (sig === S.sig) return;
      // the plays list's live region: announce only songs that are new since the last refresh, not the whole list
      var fresh = S.seen && !S.before ? S.plays.filter(function (p) { return !S.seen[p.id]; }) : [];
      if (fresh.length) $("lann").textContent = fresh.length > 3 ? fresh.length + " new songs identified." :
        fresh.map(function (p) { return "New: " + p.title + " by " + artistsText(p.artists) + " on " + p.station_name + "."; }).join(" ");
      S.seen = S.before ? null : {}; S.plays.forEach(function (p) { if (S.seen) S.seen[p.id] = 1; });
      S.sig = sig;
      $("lph").textContent = S.before ? "Plays Before " + when(S.before, true) + " EAT" : FULL ? "Now Playing" : "Recent Plays";
      if (FULL) $("lrh").hidden = !!S.before;
      if (!S.plays.length) {
        $("lnow").innerHTML = '<p class="empty">' + (filtered() ? "No identified songs " + (S.artist ? "by " + esc(S.artist) + (S.station ? " on " + esc(stationName(S.station)) : "") : "match " + esc(S.station ? stationName(S.station) : "“" + S.q + "”")) +
          (S.before ? " before that time." : " yet.") : FULL ? "Listening to " + S.stations.length + " stations. Songs appear here as they are identified." : "No songs identified yet.") + '</p>';
        $("lrec").innerHTML = ""; $("lmore").innerHTML = ""; if (FULL) $("lrh").hidden = true;
        return;
      }
      keepFocus($("lplays"), function () { renderPlayLists(); });
    }
    function renderPlayLists() {
      if (!FULL || S.before) { $("lnow").innerHTML = ""; $("lrec").innerHTML = S.plays.map(playItem).join(""); }
      else {
        var now = S.plays.filter(function (p) { return p.live; }), rest = S.plays.filter(function (p) { return !p.live; });
        $("lnow").innerHTML = now.length ? '<ol class="plist now">' + now.map(playItem).join("") + '</ol>' :
          '<p class="note">Nothing identified on air this minute' + (filtered() ? " for this search" : "") + '.</p>';
        $("lrec").innerHTML = rest.map(playItem).join("");
      }
      $("lmore").innerHTML = S.more ? '<button type="button" class="ghost" id="lold">Show older plays</button>' : '';
      if (S.more) $("lold").onclick = function () { loadPlays(true, true); };
    }

    // ---- timeline (seek into the past; only while a filter is active). Modelled on the Wayback Machine's strip:
    // a histogram of plays per bucket you can scroll back through (up to 3 days), zoom (6h / 12h / 24h / 3d per
    // screen), hover for counts and click to see the plays before that bucket's end. All labels in EAT.
    var pick = -1;
    function zoomName(z) { return z.h < 24 ? z.h + " hours" : z.h === 24 ? "24 hours" : z.h / 24 + " days"; }
    function isoZ(t) { return new Date(t).toISOString().replace(/\.\d{3}Z$/, "Z"); }
    function dayLabel(t) { var d = new Date(t + EAT); return DAYS[d.getUTCDay()] + " " + d.getUTCDate() + " " + MON[d.getUTCMonth()]; }
    function bucketText(t, step, last) {
      return dayLabel(t) + ", " + hm(new Date(t + EAT)) + "–" + (last ? "now" : hm(new Date(t + step + EAT))) + " EAT";
    }
    function tlView() {  // the buckets on screen: from the first matching play (or one zoom window back), to now
      var j = S.tl, z = ZOOMS[S.zoom], step = j.bucket * 60e3, t1 = Date.parse(j.to);
      var first = Math.floor(Date.parse(j.first) / step) * step;
      var start = Math.max(Date.parse(j.from), Math.min(first, t1 - z.h * HOUR));
      var b = j.buckets.filter(function (x) { return Date.parse(x.t) >= start; });
      return { z: z, step: step, start: start, end: t1, b: b, n: b.length };
    }
    function renderTimeline() {
      var box = $("ltl");
      if (filtered() && !S.tl) { box.innerHTML = '<div class="tl panel" aria-busy="true">' + sk("45%", "16px") + sk("100%", "86px", ";margin-top:14px") + '</div>'; return; }
      if (!filtered() || !S.tl.first) { box.innerHTML = ""; return; }
      var old = $("ltscroll"), hadFocus = old && document.activeElement === old, keep = null;
      if (old && old.scrollWidth > old.clientWidth) {  // keep the view anchored across re-renders: at now, or on the same time
        var atEnd = old.scrollLeft + old.clientWidth >= old.scrollWidth - 2;
        keep = atEnd ? "end" : S.tlStart + (old.scrollLeft + old.clientWidth / 2) / old.scrollWidth * (S.tlEnd - S.tlStart);
      }
      if (S.tlTarget !== undefined) { keep = S.tlTarget; delete S.tlTarget; }
      var V = tlView(), n = V.n, span = V.end - V.start;
      S.tlStart = V.start; S.tlEnd = V.end;
      function pct(t) { return ((t - V.start) / span * 100).toFixed(3) + "%"; }
      var before = S.before ? Date.parse(S.before) : 0;
      var sel = before ? Math.max(0, Math.min(n - 1, Math.ceil((before - V.start) / V.step) - 1)) : -1;
      var max = Math.max.apply(null, V.b.map(function (x) { return x.n; }).concat([1]));
      var total = V.b.reduce(function (a, x) { return a + x.n; }, 0);
      pick = sel >= 0 ? sel : n - 1;
      var bars = V.b.map(function (x, i) {
        var cls = x.n ? (before && Date.parse(x.t) >= before ? " fut" : "") + (i === sel ? " sel" : "") : " z";
        return '<span class="bk' + cls + (i === pick ? " pick" : "") + '"><i' + (x.n ? ' style="height:' + Math.max(8, x.n / max * 100).toFixed(1) + '%"' : '') + '></i></span>';
      }).join("");
      var label = S.artist ? "by " + esc(S.artist) + (S.station ? " on " + esc(stationName(S.station)) : "") :
        S.station ? "on " + esc(stationName(S.station)) : "matching “" + esc(S.q) + "”";
      box.innerHTML = '<div class="tl panel">' +
        '<div class="tl-head"><span class="tl-sum"><b>' + total + '</b> ' + (total === 1 ? 'play' : 'plays') + ' ' + label +
        ' since ' + esc(dayLabel(V.start) + ", " + hm(new Date(V.start + EAT))) + '</span>' +
        '<span class="tl-ctl"><span class="tl-zoom" role="group" aria-label="Timeline zoom (time per screen)">' + ZOOMS.map(function (z, i) {
          return '<button type="button" data-z="' + i + '" aria-pressed="' + (i === S.zoom) + '" aria-label="' + zoomName(z) + ' per screen, ' + z.b + '-minute bars">' + z.label + '</button>';
        }).join("") + '</span>' +
        (S.before ? '<button type="button" id="lback" class="tl-back">' + (FULL ? "Back to live" : "Back to latest") + '</button>' : FULL ? '<span class="livepill"><span class="rec"><i aria-hidden="true"></i>Live</span></span>' : '') + '</span></div>' +
        '<div class="tl-row"><button type="button" class="tl-nav" id="ltprev" aria-label="Earlier (scroll back one screen)"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '<div class="tl-stage" id="ltstage"><div class="tl-scroll" id="ltscroll" tabindex="0" role="slider" aria-label="Seek: show plays before the end of a ' + V.z.b +
        '-minute bar (East Africa Time). Arrow keys move, Enter goes there." aria-valuemin="0" aria-valuemax="' + (n - 1) + '" aria-valuenow="' + pick + '">' +
        '<div class="tl-content" id="ltcontent"><div class="tl-bars" id="ltbars">' + bars + '</div><div class="tl-ticks" id="ltticks" aria-hidden="true"></div>' +
        '<span class="tl-now" style="left:100%" aria-hidden="true"></span>' +
        (before ? '<span class="tl-sel" style="left:' + pct(before) + '" aria-hidden="true"></span>' : '') + '</div></div>' +
        '<span class="tl-tip" id="ltip" hidden></span></div>' +
        '<button type="button" class="tl-nav" id="ltnext" aria-label="Later (scroll forward one screen)"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>' +
        '<div class="tl-foot"><span>Each bar is ' + (V.z.b === 60 ? "1 hour" : V.z.b + " minutes") + ' · EAT · click a bar to see the plays before it</span>' +
        (S.before ? '<span class="tl-at">Showing plays before <b>' + esc(when(S.before, true)) + '</b></span>' : '') + '</div></div>';

      var sc = $("ltscroll"), ct = $("ltcontent"), stage = $("ltstage"), tip = $("ltip");
      // width: the zoom says how much time fits on one screen; bars never get thinner than TL_MIN_PX
      var vw = sc.clientWidth, cw = Math.max(vw, Math.round(vw * span / (V.z.h * HOUR)), n * TL_MIN_PX);
      ct.style.width = cw + "px";
      // ticks: day names at EAT midnight (like Wayback's year row), hours at a step that leaves room for the labels
      var pxh = cw / (span / HOUR), hstep = [1, 2, 3, 6, 12, 24].filter(function (s) { return s * pxh >= 46; })[0] || 24, ticks = "";
      for (var t = Math.ceil((V.start + EAT) / HOUR) * HOUR - EAT; t <= V.end; t += HOUR) {
        var hr = new Date(t + EAT).getUTCHours();
        if (hr === 0) ticks += '<span class="tl-grid" style="left:' + pct(t) + '"></span>' + ((V.end - t) / span * cw < 84 ?  // too close to now: hang it from the right edge
          '<span class="tl-day tail">' : '<span class="tl-day" style="left:' + pct(t) + '">') + esc(dayLabel(t)) + '</span>';
        if (hr % hstep === 0 && (V.end - t) / span * cw > 34) ticks += '<span class="tl-hr' + (hr === 0 ? ' mid' : '') + '" style="left:' + pct(t) + '">' + ("0" + hr).slice(-2) + ':00</span>';
      }
      var firstMid = Math.ceil((V.start + EAT) / (24 * HOUR)) * 24 * HOUR - EAT;
      if ((firstMid - V.start) / span * cw > 90) ticks += '<span class="tl-day start" style="left:0">' + esc(dayLabel(V.start)) + '</span>';
      $("ltticks").innerHTML = ticks + '<span class="tl-hr now">Now</span>';

      var target = keep === null || keep === "end" ? null : keep;
      if (target === null) sc.scrollLeft = sc.scrollWidth;
      else sc.scrollLeft = (target - V.start) / span * cw - vw / 2;
      if (hadFocus) sc.focus({ preventScroll: true });

      function navState() {
        $("ltprev").disabled = sc.scrollLeft <= 1;
        $("ltnext").disabled = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 1;
      }
      navState();
      sc.onscroll = function () { navState(); tip.hidden = true; };
      $("ltprev").onclick = function () { sc.scrollBy({ left: -sc.clientWidth, behavior: "smooth" }); };
      $("ltnext").onclick = function () { sc.scrollBy({ left: sc.clientWidth, behavior: "smooth" }); };
      Array.prototype.forEach.call(box.querySelectorAll(".tl-zoom button"), function (b) {
        b.onclick = function () {
          var i = +b.getAttribute("data-z"); if (i === S.zoom) return;
          var atEnd = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 2;
          S.zoom = i; S.zoomAuto = false;
          S.tlTarget = before || (atEnd ? "end" : V.start + (sc.scrollLeft + sc.clientWidth / 2) / cw * span);
          loadTimeline(function () { var z = box.querySelector('.tl-zoom button[data-z="' + i + '"]'); if (z) z.focus(); });
        };
      });
      if (S.before) $("lback").onclick = function () { backToLive(); };

      var els = $("ltbars").children;
      function idxAt(x) { var r = ct.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, Math.floor((x - r.left) / r.width * n))); }
      function showTip(i) {
        var x = V.b[i], r = ct.getBoundingClientRect(), s = stage.getBoundingClientRect();
        var cx = r.left + (i + 0.5) / n * r.width - s.left;
        if (cx < 0 || cx > s.width) { tip.hidden = true; return; }
        tip.innerHTML = esc(bucketText(Date.parse(x.t), V.step, i === n - 1)) + '<b>' + x.n + ' ' + (x.n === 1 ? 'play' : 'plays') + '</b>';
        tip.hidden = false;
        var w = tip.offsetWidth;
        tip.style.left = Math.max(w / 2, Math.min(s.width - w / 2, cx)) + "px";
      }
      function setPick(i, scroll) {
        if (els[pick]) els[pick].classList.remove("pick");
        pick = i; els[i].classList.add("pick");
        var x = V.b[i];
        sc.setAttribute("aria-valuenow", i);
        sc.setAttribute("aria-valuetext", bucketText(Date.parse(x.t), V.step, i === n - 1) + ", " + x.n + " " + (x.n === 1 ? "play" : "plays"));
        if (scroll) {
          var bx = (i + 0.5) / n * cw;
          if (bx < sc.scrollLeft + 12 || bx > sc.scrollLeft + sc.clientWidth - 12) sc.scrollLeft = bx - sc.clientWidth / 2;
        }
        showTip(i);
      }
      setPick(pick, false); tip.hidden = true;
      // hover shows the bucket; a mouse drag scrolls the strip (touch scrolls natively); a click seeks
      var drag = null, moved = false;
      sc.onpointermove = function (e) {
        if (drag) {
          var dx = e.clientX - drag.x;
          if (Math.abs(dx) > 4) moved = true;
          if (moved) { sc.scrollLeft = drag.sl - dx; tip.hidden = true; return; }
        }
        if (e.pointerType === "mouse") showTip(idxAt(e.clientX));
      };
      sc.onpointerleave = function () { if (!drag && document.activeElement !== sc) tip.hidden = true; };
      sc.onpointerdown = function (e) {
        moved = false;
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        drag = { x: e.clientX, sl: sc.scrollLeft }; sc.classList.add("drag");
        try { sc.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      };
      sc.onpointerup = sc.onpointercancel = function () { drag = null; sc.classList.remove("drag"); };
      sc.onclick = function (e) { if (moved) { moved = false; return; } seek(idxAt(e.clientX)); };
      sc.onfocus = function () { setPick(pick, true); };
      sc.onblur = function () { tip.hidden = true; };
      sc.onkeydown = function (e) {
        var win = V.z.h * 60 / V.z.b, d = { ArrowLeft: -1, ArrowRight: 1, PageUp: -win, PageDown: win }[e.key], i = pick;
        if (e.key === "Home") i = 0; else if (e.key === "End") i = n - 1; else if (d) i = Math.max(0, Math.min(n - 1, pick + d));
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); return seek(pick, true); } else return;
        e.preventDefault(); setPick(i, true);
      };
    }
    function seek(i, refocus) {
      var V = tlView();
      if (i >= V.n - 1) return backToLive(refocus);
      S.before = isoZ(Date.parse(V.b[i].t) + V.step); S.sig = "";
      loadPlays(false, true).then(function () { renderTimeline(); tick(); if (refocus && $("ltscroll")) $("ltscroll").focus({ preventScroll: true }); });
    }
    function backToLive(refocus) {
      S.before = ""; S.sig = ""; S.seen = null; S.tlTarget = "end";
      Promise.all([loadStations(), loadPlays(false, true), loadTimeline()]).then(function () { if (refocus && $("ltscroll")) $("ltscroll").focus({ preventScroll: true }); });
    }
    tlResize = function () { if (S.tl && $("ltscroll")) renderTimeline(); S.weekHtml = ""; renderWeek(); };

    if (LINK.artist) { S.artist = LINK.artist; LINK.artist = ""; }
    renderHead();
    $("lweek").addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a.wk-c");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); setFilter("", a.getAttribute("data-station"), S.artist); window.scrollTo({ top: 0, behavior: "smooth" });
    });
    $("lplays").addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a.plink");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      setFilter("", a.getAttribute("data-station") || "", a.getAttribute("data-artist") || "");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    loadStations().then(function () { return loadPlays(); }).then(function () { if (filtered()) { loadTimeline(); loadSummary(); loadWeek(); } });
    liveTimers.push(setInterval(function () {
      if (!$("ltiles")) return stopLive();
      if (S.before || S.retry) return;  // seeking: a fixed point in the past; or a backoff retry is pending
      loadStations(); loadPlays(); loadSummary();
    }, POLL));
    liveTimers.push(setInterval(function () { if (filtered() && !S.before) { loadTimeline(); loadWeek(); } }, 60000));
    liveTimers.push(setInterval(tick, 1000));
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, "").split("/");
    var name = h[1] ? decodeURIComponent(h.slice(1).join("/")) : null;
    var section = h[0] === "" || h[0] === "live" ? "live" : h[0] === "guide" ? "guide" : "artists";
    stopLive();
    document.body.classList.toggle("wide", section === "live");
    view.setAttribute("aria-live", section === "live" ? "off" : "polite");  // the live view announces new plays only
    Array.prototype.forEach.call(document.querySelectorAll(".top nav a[data-nav]"), function (a) {
      if (a.getAttribute("data-nav") === section) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (h[0] === "artist" && name) return openProfile(name);
    if (h[0] === "guide") return guide(name);
    if (h[0] === "statement" && name) return statement(name);
    if (h[0] === "artists") return home();
    live();
  }
  window.addEventListener("hashchange", route);
  // ask the server which source the code belongs to, then draw; if it does not answer quickly, draw the default view
  var started = false;
  function start() {
    if (started) return; started = true;
    view.removeAttribute("aria-busy");
    document.querySelectorAll('.top nav a[data-nav="live"]').forEach(function (a) { a.textContent = FULL ? "Live" : "Airplay"; a.classList.remove("pending"); });
    route();
  }
  if (CODE) {
    skPage(); api("/api/access").then(function (j) { FULL = j.source && j.source !== "default"; start(); }, start); setTimeout(start, 2000); }
  else start();
})();
