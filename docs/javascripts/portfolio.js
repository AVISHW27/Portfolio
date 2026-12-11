/* Portfolio page interactions: typing roles, count-up stats, reveal on scroll,
   project filter and active section in the menu.
   Runs on every page load, including Material's instant navigation. */
(function () {
  function initPortfolio() {
    var root = document.querySelector("[data-pf]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---- Typing roles ---- */
    var typing = root.querySelector(".pf-typing");
    if (typing) {
      var roles = [];
      try { roles = JSON.parse(typing.dataset.roles || "[]"); } catch (e) { roles = []; }
      var out = typing.querySelector(".pf-typing__text");
      if (roles.length > 1 && !reduceMotion) {
        var r = 0, c = roles[0].length, deleting = true;
        (function tick() {
          if (!document.body.contains(out)) return;          // page changed
          var word = roles[r];
          out.textContent = word.slice(0, c);
          var delay = deleting ? 45 : 90;
          if (!deleting && c === word.length) { deleting = true; delay = 1800; }
          else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
          else { c += deleting ? -1 : 1; }
          setTimeout(tick, delay);
        })();
      }
    }

    /* ---- Count-up numbers ---- */
    function countUp(el) {
      var target = parseFloat(el.dataset.count) || 0;
      var suffix = el.dataset.suffix || "";
      if (reduceMotion) { el.textContent = target + suffix; return; }
      var start = null, dur = 1200;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    /* ---- Reveal on scroll + count-up trigger ---- */
    var revealEls = root.querySelectorAll(".pf-reveal");
    var counters = root.querySelectorAll("[data-count]");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
        });
      }, { threshold: 0.12 });
      revealEls.forEach(function (el) { io.observe(el); });

      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          countUp(en.target);
          co.unobserve(en.target);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { co.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    }

    /* ---- Project filter ---- */
    var buttons = root.querySelectorAll(".pf-filter__btn");
    var projects = root.querySelectorAll(".pf-project");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.dataset.filter;
        buttons.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        projects.forEach(function (p) {
          var show = f === "all" || p.dataset.type === f;
          p.classList.toggle("is-hidden", !show);
          if (show) p.classList.add("is-visible");
        });
      });
    });

    /* ---- Smooth scroll for in-page links ---- */
    root.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (ev) {
        var target = document.getElementById(a.getAttribute("href").slice(1));
        if (!target) return;
        ev.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", "#" + target.id);
      });
    });

    /* ---- Highlight current section in the menu ---- */
    var menuLinks = root.querySelectorAll(".pf-menu a");
    var sections = Array.prototype.map.call(menuLinks, function (a) {
      return document.getElementById(a.getAttribute("href").slice(1));
    });
    function onScroll() {
      var line = window.innerHeight * 0.3, current = -1;
      sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) current = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = sections.length - 1;                       // bottom of page: last section
      }
      menuLinks.forEach(function (a, i) { a.classList.toggle("is-active", i === current); });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (typeof document$ !== "undefined") {
    document$.subscribe(initPortfolio);   // Material instant navigation
  } else {
    document.addEventListener("DOMContentLoaded", initPortfolio);
  }
})();
