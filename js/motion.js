/* Motion layer: GSAP + ScrollTrigger + Lenis smooth scroll.
   Everything here is progressive enhancement. If the libraries fail to load,
   or the visitor prefers reduced motion, the page is fully usable without it. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!window.gsap || !window.ScrollTrigger || reduce) { window.MCS_motion = { init: function () { } }; return; }

  gsap.registerPlugin(ScrollTrigger);
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var ctx = null, firstRun = true, lenis = null;
  var canHover = window.matchMedia("(hover: hover)").matches;

  /* ---------- helpers ---------- */
  function split(el) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.innerHTML = text.split(/\s+/).map(function (w) { return '<span class="w" aria-hidden="true"><span class="wi">' + esc(w) + "</span></span>"; }).join(" ");
    return $$(".wi", el);
  }
  function countUp(el, delay, onScroll) {
    var m = (el.textContent || "").trim().match(/^(\d+)(\D*)$/);
    if (!m) return;
    var end = +m[1], suffix = m[2], o = { v: 0 };
    el.textContent = "0" + suffix;
    var vars = { v: end, duration: 1.6, ease: "power2.out", delay: delay || 0, onUpdate: function () { el.textContent = Math.round(o.v) + suffix; } };
    if (onScroll) vars.scrollTrigger = { trigger: el, start: "top 92%", once: true };
    gsap.to(o, vars);
  }
  function once(trigger, start) { return { trigger: trigger, start: start || "top 82%", once: true }; }

  /* ---------- smooth scroll (once) ---------- */
  function startLenis() {
    if (!window.Lenis || lenis) return;
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a) return;
      var id = a.getAttribute("href"); if (id.length < 2) return;
      var t = id === "#top" ? 0 : document.querySelector(id); if (t === null) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: -64, duration: 1.3 });
    });
  }

  /* ---------- once-only behaviours (survive content re-render) ---------- */
  function setupOnce() {
    startLenis();

    // magnetic buttons
    if (canHover) {
      $$(".hero__actions .btn, .split__aside .btn, .nav__right .btn").forEach(function (b) {
        var xTo = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }), yTo = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
        b.addEventListener("mousemove", function (e) {
          var r = b.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.25); yTo((e.clientY - r.top - r.height / 2) * 0.35);
        });
        b.addEventListener("mouseleave", function () { xTo(0); yTo(0); });
      });
    }

    // project detail card swaps with a short slide
    var pd = $("#projectDetail");
    if (pd) new MutationObserver(function () {
      gsap.fromTo(pd.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power2.out", overwrite: true });
    }).observe(pd, { childList: true });

    // hero entrance: runs once on load
    var words = split($(".hero__title"));
    gsap.set(words, { yPercent: 118 });
    gsap.timeline({ delay: 0.15 })
      .from(".nav__inner > *", { y: -24, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity" }, 0)
      .to(words, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.1 }, 0.1)
      .from(".hero__kicker, .hero__intro, .hero__actions", { y: 26, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity" }, 0.7);
    $$(".callout__value").forEach(function (el) { countUp(el, 2.0, false); });
    gsap.from(".callout", { opacity: 0, x: -20, duration: 0.7, stagger: 0.15, delay: 1.9, ease: "power3.out" });
  }

  /* ---------- scroll behaviours (rebuilt when content changes) ---------- */
  function build() {
    // progress bar
    gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });

    // hero parallax away
    gsap.to(".hero__drawing", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__copy", { y: 70, opacity: 0.15, ease: "none", scrollTrigger: { trigger: ".hero", start: "20% top", end: "bottom top", scrub: true } });

    // marquee: constant drift that speeds up with scroll velocity
    var track = $("#marqueeTrack");
    if (track && track.children.length) {
      var drift = gsap.to(track, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
      ScrollTrigger.create({
        onUpdate: function (self) {
          var v = Math.min(Math.abs(self.getVelocity()) / 260, 6);
          gsap.to(drift, { timeScale: 1 + v, duration: 0.25, overwrite: true, onComplete: function () { gsap.to(drift, { timeScale: 1, duration: 1.2 }); } });
        }
      });
    }

    // headline word reveals
    $$("main h2").forEach(function (h) {
      var w = split(h);
      gsap.from(w, { yPercent: 118, duration: 1, ease: "expo.out", stagger: 0.06, scrollTrigger: once(h, "top 88%") });
    });

    // services rows
    gsap.from(".svc", { y: 36, opacity: 0, duration: 0.8, stagger: 0.07, ease: "power3.out", scrollTrigger: once("#servicesList", "top 82%") });

    // skyline: towers grow from the ground
    gsap.from(".tower__b", { scaleY: 0, transformOrigin: "50% 100%", duration: 1.2, ease: "power3.out", stagger: 0.07, scrollTrigger: once("#skyline", "top 80%") });
    gsap.from(".tower__name", { opacity: 0, y: 10, duration: 0.6, stagger: 0.07, delay: 0.3, scrollTrigger: once("#skyline", "top 80%") });
    gsap.from(".skyline__detail", { x: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: once("#skyline", "top 80%") });

    // recent jobs
    gsap.from(".work", { y: 40, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: once("#worksList", "top 88%") });
    $$(".work__fig").forEach(function (el) { countUp(el, 0.2, true); });

    // engineer quote: words light up as you read
    var q = $("#engineerQuote");
    if (q) {
      var qw = split(q);
      gsap.from(qw, { opacity: 0.14, ease: "none", stagger: 0.12, scrollTrigger: { trigger: q, start: "top 78%", end: "bottom 50%", scrub: true } });
    }
    gsap.from(".engineer__body > *", { y: 28, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", scrollTrigger: once(".engineer__body", "top 82%") });

    // plans
    gsap.from(".finder", { y: 30, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: once(".finder", "top 90%") });
    gsap.from(".plan", { y: 70, opacity: 0, duration: 0.9, stagger: 0.14, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: once("#plansTable", "top 85%") });

    // process: dashed line is drawn by scrolling
    var steps = $("#stepsList");
    if (steps) {
      steps.insertAdjacentHTML("afterbegin", '<li class="steps__line" role="presentation" aria-hidden="true"></li>');
      var tl = gsap.timeline({ scrollTrigger: { trigger: steps, start: "top 75%", end: "bottom 62%", scrub: 0.6 } });
      tl.from(".steps__line", { scaleX: 0, duration: 4, ease: "none" }, 0);
      $$(".step", steps).forEach(function (s, i) { tl.from(s, { opacity: 0.15, y: 26, duration: 0.8, ease: "power2.out" }, i); });
    }

    // credentials: rows file in, then the stamp lands
    gsap.from(".cred", { x: -30, opacity: 0, duration: 0.6, stagger: 0.07, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: once(".register", "top 78%") });
    gsap.from(".stamp", { scale: 2.6, rotation: 28, opacity: 0, duration: 0.7, delay: 0.7, ease: "back.out(2.2)", scrollTrigger: once(".register", "top 78%") });

    // reviews, faq, form
    gsap.from(".review", { y: 50, opacity: 0, duration: 0.9, stagger: 0.15, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: once("#reviewsList", "top 85%") });
    gsap.from(".faq details", { y: 24, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", scrollTrigger: once("#faqList", "top 85%") });
    gsap.from(".qform", { y: 60, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: once(".qform", "top 88%") });
    gsap.from(".contact > div", { y: 20, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", scrollTrigger: once(".contact", "top 90%") });
  }

  function init() {
    if (ctx) ctx.revert();
    ctx = gsap.context(build);
    ScrollTrigger.refresh();
  }

  window.MCS_motion = { init: init };
  setupOnce();
  init();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();