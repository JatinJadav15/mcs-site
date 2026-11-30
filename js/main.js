/* Muscat Commercial Services: landing page logic.
   1. Renders from window.MCS_DEFAULTS straight away (fast first paint).
   2. If Supabase is configured, fetches editable content and re-renders.
   3. Quote requests are saved to the `leads` table; WhatsApp is always offered. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  var cfg = window.MCS_CONFIG || {};
  var hasBackend = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  var C = JSON.parse(JSON.stringify(window.MCS_DEFAULTS));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- helpers ---------- */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) { u = String(u || "").trim(); return /^(https?:\/\/|\/|\.\/|assets\/)/i.test(u) ? u : ""; }
  function get(obj, path) { return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, obj); }
  function money(n) { return Number(n).toLocaleString("en-US"); }

  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("is-visible");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("is-visible"); }, 2600);
  }

  /* ---------- simple bindings ---------- */
  function bindText() {
    $$("[data-bind]").forEach(function (el) {
      var v = get(C, el.getAttribute("data-bind"));
      if (typeof v === "string") el.textContent = v;
    });
    document.title = C.site.name + " | " + C.site.tagline;
    var md = $('meta[name="description"]'); if (md && C.site.seoDescription) md.setAttribute("content", C.site.seoDescription);
    $("#year").textContent = new Date().getFullYear();
  }

  /* ---------- hero drawing ---------- */
  var FLOORS = 9, FH = 54, GROUND = 590, BX0 = 220, BX1 = 460;
  function buildHero() {
    var svg = $("#heroSvg"), d = 0, out = "";
    function p(dAttr, cls, delay) {
      return '<path class="ln ' + cls + ' draw" pathLength="1" style="--d:' + delay.toFixed(2) + 's" d="' + dAttr + '"/>';
    }
    // ground + hatching
    out += p("M0 " + GROUND + "H560", "ln--ground", 0);
    var h = ""; for (var x = 6; x < 560; x += 14) h += "M" + x + " " + GROUND + "l-9 12";
    out += p(h, "ln--thin", 0.1);
    // outline
    out += p("M" + BX0 + " " + GROUND + "V104H" + BX1 + "V" + GROUND, "", 0.2);
    out += p("M" + (BX0 - 6) + " 104H" + (BX1 + 6) + "M" + (BX0 - 6) + " 98H" + (BX1 + 6) + "V104", "", 0.9);
    // floors, bottom to top
    var floorsEl = "";
    for (var i = 0; i < FLOORS; i++) {
      var yTop = GROUND - FH * (i + 1), delay = 0.5 + i * 0.12, wins = "";
      if (i > 0) out += p("M" + BX0 + " " + (yTop + FH) + "H" + BX1, "ln--thin", delay);
      for (var k = 0; k < 4; k++) {
        if (i === 0 && (k === 1 || k === 2)) continue;
        var wx = 240 + k * 54;
        wins += '<rect class="win ln ln--thin" x="' + wx + '" y="' + (yTop + 14) + '" width="38" height="26"/>';
      }
      if (i === 0) wins += '<path class="ln" d="M322 ' + GROUND + 'V548H358V' + GROUND + 'M312 544H368"/>';
      floorsEl += '<g class="floor fade" style="--d:' + (delay + 0.5).toFixed(2) + 's" data-floor="' + i + '">' + wins +
        '<text class="fl-label" x="' + (BX1 + 8) + '" y="' + (yTop + FH / 2 + 3) + '">' + (i === 0 ? "G" : i) + "</text></g>";
    }
    out += floorsEl;
    // dimension line
    var dim = "M190 " + GROUND + "V104M182 " + GROUND + "H198M182 104H198";
    for (var j = 1; j < FLOORS; j++) dim += "M186 " + (GROUND - FH * j) + "H194";
    out += p(dim, "ln--signal", 1.2);
    out += '<text class="dim-text fade" style="--d:1.9s" x="190" y="90" text-anchor="middle">9 floors</text>';
    // crane
    var lat = "M498 " + GROUND + "V30M512 " + GROUND + "V30", cx = [498, 512], n = 0;
    for (var y = GROUND; y > 40; y -= 22) { lat += "M" + cx[n % 2] + " " + y + "L" + cx[(n + 1) % 2] + " " + (y - 22); n++; }
    lat += "M486 30H556M340 52H556M498 30L340 52M512 30L556 52M505 16L486 30M505 16L556 52M505 16V30";
    out += p(lat, "ln--signal", 0.4);
    out += p("M392 52V98M392 98a5 5 0 1 0 5 5", "ln--signal", 1.6);
    // leader lines
    var ly = [200, 340, 480], lead = "";
    ly.forEach(function (y) { lead += "M4 " + y + "H186"; });
    out += p(lead, "ln--thin", 1.4);
    ly.forEach(function (y) { out += '<circle class="fade" style="--d:1.9s" cx="190" cy="' + y + '" r="3.5" fill="#F4C21B"/>'; });

    svg.innerHTML = out;

    var ul = $("#heroStats");
    ul.innerHTML = (C.hero.stats || []).slice(0, 3).map(function (s, idx) {
      var y = ly[idx];
      return '<li class="callout" style="left:0;bottom:calc(' + ((640 - y) / 640 * 100).toFixed(2) + '% + 6px)"><span class="callout__value">' +
        esc(s.value) + '</span><span class="callout__label">' + esc(s.label) + "</span></li>";
    }).join("");
  }

  function animateHero() {
    var fig = $(".hero__drawing");
    requestAnimationFrame(function () { fig.classList.add("is-drawn"); });
    if (reduceMotion) return;
    // one orchestrated moment: lights come on floor by floor, bottom to top
    var floors = $$(".floor", fig);
    floors.forEach(function (f, i) {
      setTimeout(function () {
        f.classList.add("is-lit");
        setTimeout(function () { if (i % 3 !== 1) f.classList.remove("is-lit"); }, 520);
      }, 2300 + i * 150);
    });
  }

  /* ---------- opening hours ---------- */
  function updateStatus() {
    var c = C.contact, el = $("#openStatus"), tx = $(".status__text", el);
    var parts;
    try {
      parts = new Intl.DateTimeFormat("en-US", { timeZone: c.timezone || "Asia/Muscat", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    } catch (e) { el.hidden = true; return; }
    var map = {}; parts.forEach(function (p) { map[p.type] = p.value; });
    var dayIdx = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[map.weekday];
    var mins = (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10);
    var open = c.openDays.indexOf(dayIdx) > -1 && mins >= c.openHour * 60 && mins < c.closeHour * 60;
    var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    function t12(h) { return (h % 12 || 12) + (h < 12 ? " am" : " pm"); }
    el.classList.toggle("is-open", open); el.classList.toggle("is-closed", !open);
    if (open) tx.textContent = "Open now, until " + t12(c.closeHour);
    else {
      var next = dayIdx, laterToday = c.openDays.indexOf(dayIdx) > -1 && mins < c.openHour * 60;
      if (!laterToday) { do { next = (next + 1) % 7; } while (c.openDays.indexOf(next) < 0); }
      tx.textContent = "Closed, opens " + (laterToday ? "today" : names[next]) + " " + t12(c.openHour);
    }
  }

  /* ---------- services ---------- */
  function renderServices() {
    $("#servicesList").innerHTML = C.services.map(function (s, i) {
      return '<li class="svc' + (i === 0 ? " is-open" : "") + '">' +
        '<button class="svc__btn" aria-expanded="' + (i === 0) + '" aria-controls="svc-p' + i + '" id="svc-b' + i + '">' +
        '<span class="svc__title">' + esc(s.title) + '</span><span class="svc__summary">' + esc(s.summary) + '</span><span class="svc__icon" aria-hidden="true"></span></button>' +
        '<div class="svc__panel" id="svc-p' + i + '" role="region" aria-labelledby="svc-b' + i + '"><div><ul>' +
        (s.details || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        (s.covers && s.covers.length ? '<p class="svc__more"><button type="button" class="btn btn--ink btn--sm" data-open-service="' + i + '">See full details</button></p>' : "") +
        "</div></div></li>";
    }).join("");
  }

  /* ---------- projects ---------- */
  var selectedProject = 0;
  function renderProjects() {
    var items = C.projects.items || [];
    $("#skyline").innerHTML = items.map(function (p, i) {
      var bars = Math.min(Math.max(+p.units || 1, 1), 4), w = bars > 1 ? 15 : 30, b = "";
      for (var k = 0; k < bars; k++) b += '<span class="tower__b" style="--s:' + (+p.storeys || 1) + ";--w:" + w + 'px"></span>';
      return '<button type="button" class="tower" data-i="' + i + '" aria-pressed="' + (i === selectedProject) + '" aria-label="' + esc(p.name + ", " + p.storeys + " floors") + '">' +
        '<span class="tower__group">' + b + '</span><span class="tower__name">' + esc(p.name) + "</span></button>";
    }).join("");
    showProject(selectedProject);

    $("#worksList").innerHTML = (C.works || []).map(function (w) {
      var img = safeUrl(w.image);
      return '<li class="work"><div class="work__fig">' + esc(w.figure) + '</div><div class="work__figlabel">' + esc(w.figureLabel) +
        '</div><div class="work__title">' + esc(w.title) + '</div><div class="work__place">' + esc(w.place) + "</div>" +
        (img ? '<img class="work__img" loading="lazy" alt="' + esc(w.title + ", " + w.place) + '" src="' + esc(img) + '">' : "") + "</li>";
    }).join("");
  }
  function showProject(i) {
    var p = (C.projects.items || [])[i]; if (!p) return;
    selectedProject = i;
    $$("#skyline .tower").forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === i)); });
    var img = safeUrl(p.image);
    var unitsLabel = p.units > 1 ? (p.type === "Fit-out" ? "units" : "buildings") : "building";
    $("#projectDetail").innerHTML =
      '<p class="pd__type">' + esc(p.type) + '</p><h3 class="pd__name">' + esc(p.name) + "</h3>" +
      '<dl class="pd__facts"><div><dt>Floors</dt><dd>' + esc(p.storeys) + '</dd></div><div><dt>' + esc(unitsLabel[0].toUpperCase() + unitsLabel.slice(1)) + "</dt><dd>" + esc(p.units) + "</dd></div></dl>" +
      "<p>" + esc(p.scope) + "</p>" +
      (img ? '<img class="pd__img" loading="lazy" alt="' + esc(p.name) + '" src="' + esc(img) + '">' : "");
  }


  /* ---------- service detail drawer ---------- */
  var dlg = $("#svcDialog"), lastOpener = null;
  function openService(i, opener) {
    var sv = C.services[i]; if (!sv || !dlg || typeof dlg.showModal !== "function") return;
    lastOpener = opener || null;
    $("#drTitle").textContent = sv.title; $("#drSummary").textContent = sv.summary;
    $("#drFigs").innerHTML = (sv.figures || []).map(function (f) { return '<li><b>' + esc(f.value) + "</b><span>" + esc(f.label) + "</span></li>"; }).join("");
    $("#drFigs").hidden = !(sv.figures && sv.figures.length);
    $("#drCovers").innerHTML = (sv.covers || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    $("#drWhy").innerHTML = (sv.why || []).map(function (w) { return "<li><b>" + esc(w.title) + "</b><span>" + esc(w.text) + "</span></li>"; }).join("");
    $("#drQuote").setAttribute("data-service", sv.title); $("#drQuote").textContent = "Request a quote";
    var tel = $("#drCall"); tel.href = "tel:" + C.contact.phone.replace(/[^+\d]/g, ""); tel.textContent = "Call " + C.contact.phone;
    $(".drawer__scroll", dlg).scrollTop = 0;
    dlg.classList.remove("is-closing"); dlg.showModal(); root.classList.add("dialog-open");
  }
  function closeService() {
    if (!dlg.open) return;
    if (reduceMotion) { dlg.close(); return; }
    dlg.classList.add("is-closing");
    setTimeout(function () { dlg.close(); dlg.classList.remove("is-closing"); }, 260);
  }

  /* ---------- engineer, clients ---------- */
  function renderEngineer() {
    var e = C.engineer;
    $("#engineerQuote").textContent = "“" + e.quote + "”";
    $("#engineerName").textContent = e.name; $("#engineerRole").textContent = e.role;
    $("#engineerBody").textContent = e.body;
    $("#clientsList").innerHTML = (e.clients || []).map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("");
    var mt = $("#marqueeTrack");
    if (mt) {
      var half = (e.clients || []).map(function (c) { return "<span>" + esc(c) + "</span><i></i>"; }).join("");
      mt.innerHTML = half + half + half + half;
    }
  }

  /* ---------- plans + finder ---------- */
  var matchedPlan = 1;
  function renderPlans() {
    var P = C.plans;
    $("#plansTable").innerHTML = P.items.map(function (p, i) {
      return '<article class="plan" data-i="' + i + '">' + (p.popular ? '<span class="plan__tag">Most popular</span>' : "") +
        '<h3 class="plan__name">' + esc(p.name) + '</h3><p class="plan__price"><b>' + esc(money(p.price)) + "</b><span>" + esc(P.currency) + " a year</span></p>" +
        '<p class="plan__meta"><span>' + esc(p.visits) + "</span><span>" + esc(p.response) + "</span></p><ul>" +
        (p.features || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
        '<a class="btn btn--ink plan__cta" href="#quote" data-plan="' + i + '">Choose ' + esc(p.name) + "</a></article>";
    }).join("");
    runFinder();
  }
  function runFinder() {
    var f = $("#finder"), items = C.plans.items;
    var urgency = +f.elements.urgency.value, prop = f.elements.property.value;
    var idx = -1;
    items.forEach(function (p, i) { if (idx < 0 && p.responseHours <= urgency) idx = i; });
    if (idx < 0) idx = items.length - 1;
    // bigger buildings need the extra visits, so step up one tier
    if (prop !== "villa" && idx < items.length - 1) idx++;
    matchedPlan = idx;
    $$(".plan").forEach(function (el, i) { el.classList.toggle("is-match", i === idx); });
    var p = items[idx];
    $("#finderResult").innerHTML = "We suggest<strong>" + esc(p.name) + "</strong>" + esc(p.visits + ", " + C.plans.currency + " " + money(p.price) + " a year");
  }

  /* ---------- process, credentials, reviews, faq ---------- */
  function renderMisc() {
    $("#stepsList").innerHTML = C.steps.map(function (s) {
      return '<li class="step"><h3>' + esc(s.title) + "</h3><p>" + esc(s.text) + "</p></li>";
    }).join("");
    $("#credList").innerHTML = C.credentials.map(function (c) {
      return '<div class="cred"><dt>' + esc(c.label) + (c.note ? "<small>" + esc(c.note) + "</small>" : "") +
        '</dt><dd><button type="button" data-copy="' + esc(c.number) + '" title="Copy number">' + esc(c.number) + "</button></dd></div>";
    }).join("");
    $("#reviewsList").innerHTML = C.testimonials.map(function (t) {
      return '<figure class="review"><blockquote style="margin:0"><p>“' + esc(t.quote) + '”</p></blockquote><footer><b>' + esc(t.name) + "</b><span>" + esc(t.role) + "</span></footer></figure>";
    }).join("");
    $("#faqList").innerHTML = C.faq.map(function (f, i) {
      return "<details" + (i === 0 ? " open" : "") + "><summary>" + esc(f.q) + "</summary><p>" + esc(f.a) + "</p></details>";
    }).join("");
  }

  /* ---------- contact ---------- */
  function waLink(text) {
    return "https://wa.me/" + String(C.contact.whatsapp).replace(/\D/g, "") + (text ? "?text=" + encodeURIComponent(text) : "");
  }
  function renderContact() {
    var c = C.contact;
    $("#contactList").innerHTML =
      '<div><dt>Phone and WhatsApp</dt><dd><a href="tel:' + esc(c.phone.replace(/[^+\d]/g, "")) + '">' + esc(c.phone) + "</a></dd></div>" +
      '<div><dt>Email</dt><dd><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a></dd></div>" +
      '<div><dt>Office</dt><dd><a href="' + esc(safeUrl(c.mapUrl) || "#") + '" target="_blank" rel="noopener">' + esc(c.address) + "</a></dd></div>" +
      "<div><dt>Hours</dt><dd>" + esc(c.hoursText) + "</dd></div>";
    $("#faqWhatsapp").href = waLink("Hello, I have a question about your services.");
  }

  /* ---------- quote form ---------- */
  var form = $("#quoteForm"), step = 1;
  function renderServiceChips() {
    var list = C.services.map(function (s) { return s.title; }).concat(["Not sure yet"]);
    $("#serviceChips").innerHTML = list.map(function (t, i) {
      return '<label><input type="radio" name="service" value="' + esc(t) + '"' + (i === 0 && false ? " checked" : "") + "><span>" + esc(t) + "</span></label>";
    }).join("");
  }
  function setError(name, msg) {
    var el = $('[data-error="' + name + '"]', form); if (!el) return;
    el.textContent = msg || "";
    var field = el.closest(".field"); if (field) field.classList.toggle("has-error", !!msg);
  }
  function goStep(n) {
    step = n;
    $$(".qstep", form).forEach(function (s) { s.classList.toggle("is-active", +s.getAttribute("data-step") === n); });
    $("#qProgress").style.width = (n === 1 ? 50 : 100) + "%";
    var target = $('.qstep[data-step="' + n + '"]', form);
    var focusEl = n === 3 ? target : $("input:not(.hp):not([type=radio]), textarea", target);
    if (focusEl) focusEl.focus({ preventScroll: true });
    if (window.innerWidth < 900) form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  }
  function validateStep1() {
    var ok = true, v = form.elements;
    var service = $('input[name="service"]:checked', form);
    setError("service", ""); setError("details", ""); setError("link", "");
    if (!service) { setError("service", "Choose the service you need."); ok = false; }
    if (v.details.value.trim().length < 10) { setError("details", "Add a short description, at least 10 characters."); ok = false; }
    if (v.link.value.trim() && !/^https?:\/\/\S+\.\S+/i.test(v.link.value.trim())) { setError("link", "Enter a full link starting with https://"); ok = false; }
    return ok;
  }
  function validateStep2() {
    var ok = true, v = form.elements;
    ["name", "phone", "email"].forEach(function (n) { setError(n, ""); });
    if (v.name.value.trim().length < 2) { setError("name", "Enter your name."); ok = false; }
    var digits = v.phone.value.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) { setError("phone", "Enter a phone number with 7 to 15 digits."); ok = false; }
    if (v.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.value.trim())) { setError("email", "Enter a valid email address, or leave it empty."); ok = false; }
    return ok;
  }
  function payload() {
    var v = form.elements;
    return {
      service: $('input[name="service"]:checked', form).value,
      details: v.details.value.trim(), link: v.link.value.trim() || null,
      name: v.name.value.trim(), phone: v.phone.value.trim(), email: v.email.value.trim() || null,
      source: "website"
    };
  }
  function waMessage(d) {
    return "Hello, I would like a site assessment.\nService: " + d.service + "\nJob: " + d.details +
      (d.link ? "\nPhotos: " + d.link : "") + "\nName: " + d.name + "\nPhone: " + d.phone;
  }
  function submitQuote(e) {
    e.preventDefault();
    if (!validateStep2()) return;
    var d = payload(), btn = $("#quoteSubmit");
    if (form.elements.company_website.value) { goStep(3); return; } // honeypot
    btn.disabled = true; btn.textContent = "Sending";
    $("#doneWhatsapp").href = waLink(waMessage(d));

    function done(saved) {
      if (saved) {
        $("#doneTitle").textContent = "Request sent";
        $("#doneText").textContent = "Thank you, " + d.name.split(" ")[0] + ". We will call you within one working day to arrange the site visit.";
      } else {
        $("#doneTitle").textContent = "Send it on WhatsApp to finish";
        $("#doneText").textContent = "We could not save your request online. Tap the button to send the same details to us on WhatsApp.";
      }
      btn.disabled = false; btn.textContent = "Send request";
      goStep(3);
    }
    if (!hasBackend) { done(false); return; }
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 10000);
    fetch(cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/leads", {
      method: "POST",
      headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + cfg.supabaseAnonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(d), signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { clearTimeout(to); done(r.ok); }).catch(function () { clearTimeout(to); done(false); });
  }

  /* ---------- events ---------- */
  function bindEvents() {
    // service details drawer
    $("#servicesList").addEventListener("click", function (e) {
      var b = e.target.closest("[data-open-service]"); if (b) openService(+b.getAttribute("data-open-service"), b);
    });
    if (dlg) {
      $("#drClose").addEventListener("click", closeService);
      dlg.addEventListener("click", function (e) { if (e.target === dlg) closeService(); });   // click on the dimmed backdrop
      dlg.addEventListener("cancel", function (e) { e.preventDefault(); closeService(); });     // Esc key
      dlg.addEventListener("close", function () { root.classList.remove("dialog-open"); if (lastOpener) lastOpener.focus({ preventScroll: true }); });
      $("#drQuote").addEventListener("click", function (e) {
        var t = e.currentTarget.getAttribute("data-service"), r = $('input[name="service"][value="' + t.replace(/"/g, '\\"') + '"]', form);
        if (r) { r.checked = true; setError("service", ""); }
        dlg.close(); root.classList.remove("dialog-open");
      });
    }
    // services accordion
    $("#servicesList").addEventListener("click", function (e) {
      var b = e.target.closest(".svc__btn"); if (!b) return;
      var li = b.parentElement, open = !li.classList.contains("is-open");
      li.classList.toggle("is-open", open); b.setAttribute("aria-expanded", String(open));
    });
    // skyline
    $("#skyline").addEventListener("click", function (e) {
      var t = e.target.closest(".tower"); if (t) showProject(+t.getAttribute("data-i"));
    });
    $("#skyline").addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var n = C.projects.items.length, i = (selectedProject + (e.key === "ArrowRight" ? 1 : n - 1)) % n;
      showProject(i); $$("#skyline .tower")[i].focus(); e.preventDefault();
    });
    // finder and plan CTA
    $("#finder").addEventListener("change", runFinder);
    $("#finder").addEventListener("submit", function (e) { e.preventDefault(); });
    $("#plansTable").addEventListener("click", function (e) {
      var a = e.target.closest("[data-plan]"); if (!a) return;
      var p = C.plans.items[+a.getAttribute("data-plan")];
      var maint = $('input[name="service"][value="' + C.services[1].title.replace(/"/g, '\\"') + '"]', form);
      if (maint) maint.checked = true;
      if (!form.elements.details.value.trim()) form.elements.details.value = "I am interested in the " + p.name + " plan (" + C.plans.currency + " " + money(p.price) + " a year). Property: ";
    });
    // credentials copy
    $("#credList").addEventListener("click", function (e) {
      var b = e.target.closest("[data-copy]"); if (!b) return;
      var val = b.getAttribute("data-copy");
      function ok() { toast("Copied " + val); }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(val).then(ok, ok);
      else { var ta = document.createElement("textarea"); ta.value = val; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (x) { } ta.remove(); ok(); }
    });
    // form
    form.addEventListener("click", function (e) {
      if (e.target.closest("[data-next]")) { if (validateStep1()) goStep(2); }
      else if (e.target.closest("[data-back]")) goStep(1);
    });
    form.addEventListener("submit", submitQuote);
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && step === 1 && e.target.tagName === "INPUT" && e.target.type !== "radio") { e.preventDefault(); if (validateStep1()) goStep(2); }
    });
    form.addEventListener("input", function (e) { if (e.target.name) setError(e.target.name, ""); });
    form.addEventListener("change", function (e) { if (e.target.name === "service") setError("service", ""); });

    // nav
    var nav = $("#nav"), toggle = $("#navToggle"), links = $("#navLinks");
    function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 24); }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    function closeMenu() { links.classList.remove("is-open"); nav.classList.remove("menu-open"); toggle.setAttribute("aria-expanded", "false"); }
    toggle.addEventListener("click", function () {
      var open = !links.classList.contains("is-open");
      links.classList.toggle("is-open", open); nav.classList.toggle("menu-open", open); toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

    // current section highlight
    if ("IntersectionObserver" in window) {
      var map = {}; $$(".nav__links a").forEach(function (a) { map[a.getAttribute("href")] = a; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          $$(".nav__links a").forEach(function (a) { a.classList.remove("is-current"); });
          var a = map["#" + en.target.id]; if (a) a.classList.add("is-current");
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      ["services", "projects", "plans", "faq"].forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* ---------- render all ---------- */
  function renderAll(first) {
    bindText(); renderServices(); renderProjects(); renderEngineer(); renderPlans(); renderMisc(); renderContact(); renderServiceChips();
    updateStatus();
    if (first) { buildHero(); animateHero(); }
    else {
      // re-bind hero stats text only, keep the drawing
      var ul = $("#heroStats"), ly = [200, 340, 480];
      ul.innerHTML = (C.hero.stats || []).slice(0, 3).map(function (s, idx) {
        return '<li class="callout" style="left:0;bottom:calc(' + ((640 - ly[idx]) / 640 * 100).toFixed(2) + '% + 6px)"><span class="callout__value">' + esc(s.value) + '</span><span class="callout__label">' + esc(s.label) + "</span></li>";
      }).join("");
    }
  }

  renderAll(true);
  bindEvents();
  setInterval(updateStatus, 60000);

  /* ---------- CMS content (Supabase) ---------- */
  if (hasBackend) {
    var ctrl2 = "AbortController" in window ? new AbortController() : null;
    var t2 = setTimeout(function () { if (ctrl2) ctrl2.abort(); }, 5000);
    fetch(cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/site_content?select=key,data", {
      headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + cfg.supabaseAnonKey },
      signal: ctrl2 ? ctrl2.signal : undefined
    }).then(function (r) { clearTimeout(t2); return r.ok ? r.json() : []; }).then(function (rows) {
      if (!rows || !rows.length) return;
      var changed = false;
      rows.forEach(function (row) { if (row && row.key in C && row.data != null) { C[row.key] = row.data; changed = true; } });
      if (changed) { renderAll(false); if (window.MCS_motion) window.MCS_motion.init(); }
    }).catch(function () { /* keep built-in content */ });
  }
})();