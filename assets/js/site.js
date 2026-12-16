/* Resort de Fiel — interactions (no dependencies) */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.add("js");
  var FB_PAGE = "casadefielboljoonbh";
  var M_ME = "https://m.me/" + FB_PAGE;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function peso(n) { return "₱" + n.toLocaleString("en-PH"); }

  /* Toast */
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = d.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); d.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }

  /* Mobile nav */
  var menuBtn = $(".menu-btn"), nav = $("#nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.focus(); } });
  }

  /* Sticky action bar appears after the first screen */
  var actbar = $(".actbar");
  if (actbar) {
    var onScroll = function () { actbar.classList.toggle("show", window.scrollY > window.innerHeight * 0.6); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* Reveal on scroll */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else { $$(".reveal").forEach(function (el) { el.classList.add("in"); }); }

  /* Carousels */
  $$(".carousel").forEach(function (c) {
    var track = $(".track", c), slides = $$(".track > *", c), prev = $(".c-prev", c), next = $(".c-next", c), dotsWrap = $(".dots", c);
    if (!track || slides.length < 2) { if (prev) prev.hidden = true; if (next) next.hidden = true; return; }
    var dots = slides.map(function (_, i) {
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Show photo " + (i + 1) + " of " + slides.length);
      b.addEventListener("click", function () { go(i); }); dotsWrap.appendChild(b); return b;
    });
    function idx() { return Math.round(track.scrollLeft / track.clientWidth); }
    function go(i) { i = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? "auto" : "smooth" }); }
    function sync() { var i = idx(); dots.forEach(function (b, j) { b.setAttribute("aria-current", j === i ? "true" : "false"); }); prev.disabled = i === 0; next.disabled = i === slides.length - 1; }
    prev.addEventListener("click", function () { go(idx() - 1); });
    next.addEventListener("click", function () { go(idx() + 1); });
    track.addEventListener("scroll", function () { cancelAnimationFrame(track._r); track._r = requestAnimationFrame(sync); }, { passive: true });
    track.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); go(idx() + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(idx() - 1); } });
    sync();
  });

  /* Lightbox: any element with [data-lb] opens the full-size photo. Group = data-lb value. */
  var lb, lbImg, lbCap, lbCount, lbList = [], lbI = 0, lastFocus;
  function buildLB() {
    lb = d.createElement("div"); lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML = '<div class="lb-bar"><span class="lb-count" aria-live="polite"></span><button type="button" class="lb-close" aria-label="Close photo viewer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="lb-stage"><button type="button" class="lb-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><img alt=""><button type="button" class="lb-next" aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button></div>' +
      '<p class="lb-cap"></p>';
    d.body.appendChild(lb);
    lbImg = $("img", lb); lbCap = $(".lb-cap", lb); lbCount = $(".lb-count", lb);
    $(".lb-close", lb).addEventListener("click", closeLB);
    $(".lb-prev", lb).addEventListener("click", function () { showLB(lbI - 1); });
    $(".lb-next", lb).addEventListener("click", function () { showLB(lbI + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-stage")) closeLB(); });
    d.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLB();
      else if (e.key === "ArrowRight") showLB(lbI + 1);
      else if (e.key === "ArrowLeft") showLB(lbI - 1);
      else if (e.key === "Tab") { var f = $$("button", lb); var i = f.indexOf(d.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) showLB(lbI + (dx < 0 ? 1 : -1)); sx = null; });
  }
  function showLB(i) {
    if (!lbList.length) return;
    lbI = (i + lbList.length) % lbList.length;
    var el = lbList[lbI], img = el.tagName === "IMG" ? el : $("img", el);
    lbImg.src = el.getAttribute("data-full") || (img && img.currentSrc) || "";
    lbImg.alt = img ? img.alt : "";
    lbCap.textContent = img ? img.alt : "";
    lbCount.textContent = (lbI + 1) + " / " + lbList.length;
    var n = lbList[(lbI + 1) % lbList.length]; if (n && n.getAttribute("data-full")) { var pre = new Image(); pre.src = n.getAttribute("data-full"); }
  }
  function openLB(el) {
    if (!lb) buildLB();
    var g = el.getAttribute("data-lb");
    lbList = $$('[data-lb="' + g + '"]').filter(function (x) { var f = x.closest("figure"); return !(f && f.hidden); });
    lastFocus = d.activeElement; lb.classList.add("open"); d.body.style.overflow = "hidden";
    showLB(lbList.indexOf(el)); $(".lb-close", lb).focus();
  }
  function closeLB() { lb.classList.remove("open"); d.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  d.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-lb]");
    if (t) { e.preventDefault(); openLB(t); }
  });
  d.addEventListener("keydown", function (e) {
    var t = e.target; if ((e.key === "Enter" || e.key === " ") && t && t.matches && t.matches("img[data-lb]")) { e.preventDefault(); openLB(t); }
  });

  /* Gallery filters + progressive "show more" */
  var gal = $("#gallery-grid");
  if (gal) {
    var figs = $$("figure", gal), btns = $$(".filters button"), moreBtn = $("#gal-more"), cur = "all", limit = parseInt(gal.getAttribute("data-limit") || "999", 10), shown = limit;
    function apply() {
      var n = 0;
      figs.forEach(function (f) { var ok = cur === "all" || f.getAttribute("data-cat") === cur; if (ok) n++; f.hidden = !ok || n > shown; });
      var total = figs.filter(function (f) { return cur === "all" || f.getAttribute("data-cat") === cur; }).length;
      if (moreBtn) moreBtn.hidden = total <= shown;
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        cur = b.getAttribute("data-filter"); shown = limit;
        btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        apply();
      });
    });
    if (moreBtn) moreBtn.addEventListener("click", function () { shown += limit; apply(); });
    var h = (location.hash || "").replace("#", ""); var hb = btns.filter(function (b) { return b.getAttribute("data-filter") === h; })[0];
    if (hb) hb.click(); else apply();
  }

  /* Lazy Google Map */
  $$(".map[data-src]").forEach(function (m) {
    function load() { if (m._l) return; m._l = 1; var f = d.createElement("iframe"); f.src = m.getAttribute("data-src"); f.title = m.getAttribute("data-title") || "Map"; f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade"; f.allowFullscreen = true; m.innerHTML = ""; m.appendChild(f); }
    var b = $(".load button", m); if (b) b.addEventListener("click", load);
    if ("IntersectionObserver" in window) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: "200px" }); o.observe(m); }
  });

  /* Live Boljoon conditions (Open-Meteo, free, no key) */
  var live = $("#live");
  if (live && window.fetch) {
    var codes = { 0: "Clear sky", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Foggy", 48: "Foggy", 51: "Light drizzle", 53: "Drizzle", 55: "Drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain", 80: "Rain showers", 81: "Rain showers", 82: "Heavy showers", 95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm" };
    fetch("https://api.open-meteo.com/v1/forecast?latitude=9.6002&longitude=123.4746&current=temperature_2m,weather_code&daily=sunrise&timezone=Asia%2FManila&forecast_days=2")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var w = $("#live-weather"), s = $("#live-sun");
        if (j.current && w) { w.querySelector("span").textContent = "Boljoon now " + Math.round(j.current.temperature_2m) + "°C, " + (codes[j.current.weather_code] || "fair").toLowerCase(); w.hidden = false; }
        if (j.daily && s) {
          var now = new Date(), t0 = new Date(j.daily.sunrise[0] + ":00+08:00"), pick = now < t0 ? 0 : 1, t = new Date(j.daily.sunrise[pick] + ":00+08:00");
          var hh = t.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });
          s.querySelector("span").textContent = "Sunrise over the sea " + (pick ? "tomorrow " : "today ") + hh; s.hidden = false;
        }
      }).catch(function () {});
  }

  /* Stay planner */
  var pl = $("#planner");
  if (pl) {
    var OPTS = {
      summer: { n: "Summer Room", p: 2500, cap: 4, unit: "day" },
      amber: { n: "Amber Room", p: 3000, cap: 6, unit: "day" },
      main: { n: "Main House (barkada room)", p: 3500, cap: 8, unit: "day" },
      whole: { n: "Whole place, exclusive", p: 8000, cap: 18, unit: "day" },
      hall: { n: "Function hall", p: 8000, cap: 70, unit: "event" }
    };
    var inEl = $("#pl-in"), outEl = $("#pl-out"), gOut = $("#pl-guests"), lines = $("#pl-lines"), tot = $("#pl-total"), warn = $("#pl-warn"), send = $("#pl-send"), copyB = $("#pl-copy");
    var guests = parseInt(gOut.value || "4", 10);
    function iso(dt) { return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"); }
    var today = new Date(); var t1 = new Date(today); t1.setDate(t1.getDate() + 7); var t2 = new Date(t1); t2.setDate(t2.getDate() + 1);
    inEl.min = iso(today); outEl.min = iso(t1);
    if (!inEl.value) inEl.value = iso(t1); if (!outEl.value) outEl.value = iso(t2);
    var preset = new URLSearchParams(location.search).get("stay");
    if (preset && OPTS[preset]) { $$('input[name="stay"]', pl).forEach(function (i) { i.checked = i.value === preset; }); }
    function days() { var a = new Date(inEl.value), b = new Date(outEl.value); var n = Math.round((b - a) / 864e5); return isNaN(n) || n < 1 ? 1 : n; }
    function fmt(v) { var x = new Date(v + "T00:00:00"); return x.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" }); }
    function selected() { return $$('input[name="stay"]:checked', pl).map(function (i) { return i.value; }); }
    function state() {
      var sel = selected(), n = days(), items = [], total = 0, cap = 0, w = [];
      sel.forEach(function (k) {
        var o = OPTS[k], qty = o.unit === "event" ? 1 : n, sub = o.p * qty; total += sub; if (k !== "hall") cap += o.cap;
        items.push({ k: k, label: o.n + (o.unit === "event" ? " (1 event day)" : " × " + qty + " day" + (qty > 1 ? "s" : "")), sub: sub });
      });
      var stayCap = sel.indexOf("whole") > -1 ? Infinity : cap;
      if (sel.length && sel.filter(function (k) { return k !== "hall"; }).length && guests > stayCap) w.push("That's more guests than the rooms you picked usually sleep (about " + cap + "). Add a room or book the whole place. Extra beds and pillows are free.");
      if (["summer", "amber", "main"].every(function (k) { return sel.indexOf(k) > -1; })) w.push("All three rooms cost " + peso(9000) + " a day. The whole place is " + peso(8000) + " a day, so you save " + peso(1000) + " a day.");
      if (sel.indexOf("hall") > -1 && guests > 70) w.push("The function hall fits up to 70 guests. Message us about bigger setups.");
      return { sel: sel, n: n, items: items, total: total, warn: w };
    }
    function message(s) {
      var L = ["Hi Resort de Fiel! I'd like to check availability:", "", "Dates: " + fmt(inEl.value) + " to " + fmt(outEl.value) + " (" + s.n + " day" + (s.n > 1 ? "s" : "") + ")", "Guests: " + guests];
      s.items.forEach(function (it) { L.push("- " + it.label + ": " + peso(it.sub)); });
      if (s.items.length) L.push("Estimated total: " + peso(s.total));
      L.push("", "Is this available? Thank you!");
      return L.join("\n");
    }
    function render() {
      var s = state();
      // whole place excludes individual rooms
      lines.innerHTML = "";
      if (!s.items.length) { var li = d.createElement("li"); li.className = "empty"; li.textContent = "Pick a room, the whole place or the function hall."; lines.appendChild(li); }
      s.items.forEach(function (it) { var li = d.createElement("li"); var a = d.createElement("span"), b = d.createElement("span"); a.textContent = it.label; b.textContent = peso(it.sub); li.appendChild(a); li.appendChild(b); lines.appendChild(li); });
      tot.textContent = peso(s.total);
      warn.hidden = !s.warn.length; warn.textContent = s.warn.join(" ");
      var msg = message(s);
      send.href = M_ME + "?text=" + encodeURIComponent(msg);
      send._msg = msg;
    }
    pl.addEventListener("change", function (e) {
      var t = e.target;
      if (t.name === "stay" && t.checked) {
        if (t.value === "whole") $$('input[name="stay"]', pl).forEach(function (i) { if (["summer", "amber", "main"].indexOf(i.value) > -1) i.checked = false; });
        if (["summer", "amber", "main"].indexOf(t.value) > -1) { var w = $('input[value="whole"]', pl); if (w) w.checked = false; }
      }
      if (t === inEl) { var a = new Date(inEl.value); a.setDate(a.getDate() + 1); outEl.min = iso(a); if (new Date(outEl.value) <= new Date(inEl.value)) outEl.value = iso(a); }
      render();
    });
    $$(".stepper button", pl).forEach(function (b) {
      b.addEventListener("click", function () { guests = Math.max(1, Math.min(120, guests + parseInt(b.getAttribute("data-step"), 10))); gOut.value = guests; gOut.textContent = guests; render(); });
    });
    function copy(text) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise(function (res) { var ta = d.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; d.body.appendChild(ta); ta.select(); try { d.execCommand("copy"); } catch (e) {} d.body.removeChild(ta); res(); });
    }
    send.addEventListener("click", function () { copy(send._msg || "").then(function () { toast("Message copied. Paste it in Messenger if it doesn't appear."); }); });
    if (copyB) copyB.addEventListener("click", function () { copy(send._msg || "").then(function () { toast("Copied. Paste it in Messenger, SMS or email."); }); });
    render();
  }

  /* Any link with data-msg copies a ready message before opening Messenger */
  $$("a[data-msg]").forEach(function (a) {
    a.addEventListener("click", function () {
      var t = a.getAttribute("data-msg");
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { toast("Opening Messenger. If the message box is empty, paste. We copied it for you."); }).catch(function () {});
    });
  });

  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
