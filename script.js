/* ============================================================
   EduSport — interações
   ============================================================ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- ano no rodapé ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (window.Lenis && !prefersReduced) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, lerp: 0.09 });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }

  /* ---------- âncoras suaves ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target, { offset: -70 });
      else target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    });
  });

  /* ---------- header ao rolar ---------- */
  var header = document.querySelector(".site-header");
  function onScroll(y) { header.classList.toggle("scrolled", y > 20); }
  if (lenis) lenis.on("scroll", function (e) { onScroll(e.scroll); });
  window.addEventListener("scroll", function () { onScroll(window.scrollY); }, { passive: true });
  onScroll(window.scrollY);

  /* ---------- menu mobile ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".mobile-menu");
  function closeMenu() {
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", "false");
    menu.hidden = true;
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      menu.hidden = open;
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Atletas Revelados: marquee infinito ---------- */
  var TOTAL_ATHLETES = 21; // carrossel-1.png ... carrossel-21.png
  var track = document.querySelector("[data-marquee] .marquee-track");
  if (track) {
    function buildCard(i) {
      var card = document.createElement("figure");
      card.className = "athlete-card";
      var img = document.createElement("img");
      img.src = "Recursos%20Site/carrossel-" + i + ".png";
      img.alt = "Atleta de futebol negociado pela EduSport — transferência intermediada nº " + i;
      img.loading = "lazy";
      img.width = 230; img.height = 230;
      card.appendChild(img);
      return card;
    }
    // primeira leva
    for (var i = 1; i <= TOTAL_ATHLETES; i++) track.appendChild(buildCard(i));
    // segunda leva (duplicata) para loop contínuo — a animação desloca -50%
    for (var j = 1; j <= TOTAL_ATHLETES; j++) track.appendChild(buildCard(j));

    // aria: descreve a região sem poluir o loop
    track.parentElement.setAttribute("role", "list");
    track.parentElement.setAttribute("aria-label", "Atletas negociados e transferidos pela EduSport");

    // velocidade proporcional à quantidade de cards (ritmo constante)
    track.style.animationDuration = (TOTAL_ATHLETES * 3.2) + "s";
  }
})();
