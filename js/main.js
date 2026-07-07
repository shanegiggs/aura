/* ============================================================
   AURA — Chase the View.
   Scroll-scrub hero · parallax · sticky subnav · theatre modal
   ============================================================ */
(function () {
  "use strict";

  if (!window.gsap || !window.ScrollTrigger) {
    document.body.classList.add("no-js");
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  // A pinned scroll-scrub hero and browser scroll restoration fight each
  // other on reload; start every visit from a clean, measured state.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  ScrollTrigger.config({ ignoreMobileResize: true });

  var mm = gsap.matchMedia();

  /* ----------------------------------------------------------
     HERO — scroll-scrubbed unfold & launch film
     The clip is fetched as a blob first so seeking never waits
     on range requests, then currentTime is driven by scroll.
     ---------------------------------------------------------- */
  var heroVideo = document.getElementById("heroVideo");
  var HERO_SRC = "assets/video/hero-scrub.mp4";

  function attachHeroSrc() {
    return fetch(HERO_SRC)
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.blob();
      })
      .then(function (blob) {
        heroVideo.src = URL.createObjectURL(blob);
      })
      .catch(function () {
        heroVideo.src = HERO_SRC; // fall back to streaming
      });
  }

  function buildHeroTimeline() {
    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "+=280%",
        scrub: 0.75,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    tl.to(heroVideo, {
      currentTime: function () { return heroVideo.duration || 8; },
      duration: 1
    }, 0)

      .to("#scrollCue", { autoAlpha: 0, duration: 0.04 }, 0.01)

      .fromTo(".hero__title",
        { autoAlpha: 0, y: 46, scale: 0.955 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.13, ease: "power2.out" }, 0.02)
      .fromTo(".hero__tagline",
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 0.11, ease: "power2.out" }, 0.07)

      .to("#heroContent",
        { autoAlpha: 0, y: -70, scale: 1.05, duration: 0.15, ease: "power1.in" }, 0.42)

      .fromTo("#heroEnd",
        { autoAlpha: 0, y: 70 },
        { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out" }, 0.8)

      .to("#topbar", { autoAlpha: 0, duration: 0.08 }, 0.86);

    return tl;
  }

  /* ----------------------------------------------------------
     Parallax stage — schematic drifts slowly behind the
     faster-moving drone cutout.
     ---------------------------------------------------------- */
  function buildParallax() {
    gsap.utils.toArray("[data-plx]").forEach(function (el) {
      var amount = parseFloat(el.getAttribute("data-plx")) || 0;
      gsap.fromTo(el,
        { yPercent: -amount },
        {
          yPercent: amount,
          ease: "none",
          scrollTrigger: {
            trigger: "#parallaxStage",
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });
    });

    gsap.to(".parallax__drone", {
      rotate: 3.5,
      ease: "none",
      scrollTrigger: {
        trigger: "#parallaxStage",
        start: "top bottom",
        end: "bottom top",
        scrub: 1
      }
    });
  }

  /* ----------------------------------------------------------
     Reveal-on-scroll
     ---------------------------------------------------------- */
  function buildReveals() {
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 86%",
      once: true,
      onEnter: function (els) {
        gsap.to(els, {
          opacity: 1, y: 0,
          duration: 1.05,
          ease: "power3.out",
          stagger: 0.09,
          overwrite: true
        });
      }
    });
  }

  /* ----------------------------------------------------------
     Compare — metric bars slide in
     ---------------------------------------------------------- */
  function buildCompareBars() {
    gsap.to(".compare__table .bar i", {
      scaleX: 1,
      duration: 1.1,
      ease: "power3.out",
      stagger: 0.06,
      scrollTrigger: {
        trigger: ".compare__table",
        start: "top 78%",
        once: true
      }
    });
  }

  /* ----------------------------------------------------------
     Night reel — only spins while on screen
     ---------------------------------------------------------- */
  function buildNightReel() {
    var night = document.getElementById("nightVideo");
    if (!night) return;
    ScrollTrigger.create({
      trigger: ".night",
      start: "top 80%",
      end: "bottom 20%",
      onToggle: function (self) {
        if (self.isActive) { night.play().catch(function () {}); }
        else { night.pause(); }
      }
    });
  }

  /* ----------------------------------------------------------
     Scroll-driven set-up (skipped for reduced motion)
     ---------------------------------------------------------- */
  mm.add("(prefers-reduced-motion: no-preference)", function () {
    buildHeroTimeline();
    buildParallax();
    buildReveals();
    buildCompareBars();
    buildNightReel();
  });

  mm.add("(prefers-reduced-motion: reduce)", function () {
    document.body.classList.add("reduced-motion");
    gsap.set("[data-reveal]", { opacity: 1, y: 0 });
    gsap.set(".compare__table .bar i", { scaleX: 1 });
    gsap.set("#heroEnd", { autoAlpha: 1 });
    gsap.set("#scrollCue", { autoAlpha: 0 });
  });

  attachHeroSrc().then(function () {
    heroVideo.addEventListener("loadedmetadata", function () {
      heroVideo.currentTime = 0.001; // prime the decoder
      ScrollTrigger.refresh();
    }, { once: true });
    heroVideo.load();
  });

  /* ----------------------------------------------------------
     Sticky subnav — stuck shadow + active section tracking
     ---------------------------------------------------------- */
  var subnav = document.getElementById("subnav");
  var linksWrap = document.getElementById("subnavLinks");

  ScrollTrigger.create({
    trigger: subnav,
    start: "top top",
    end: "max",
    onToggle: function (self) {
      subnav.classList.toggle("is-stuck", self.isActive);
    }
  });

  function setActiveLink(id) {
    var links = linksWrap.querySelectorAll(".subnav__link");
    links.forEach(function (a) {
      var active = a.getAttribute("data-section") === id;
      a.classList.toggle("is-active", active);
      if (active) {
        // keep the active pill in view on the mobile tap bar
        var target = a.offsetLeft - (linksWrap.clientWidth - a.offsetWidth) / 2;
        linksWrap.scrollTo({ left: target, behavior: "smooth" });
      }
    });
  }

  ["overview", "accessories", "compare", "specs", "video", "downloads", "faq"].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: "top center",
      end: "bottom center",
      onToggle: function (self) {
        if (self.isActive) setActiveLink(id);
      }
    });
  });

  /* ----------------------------------------------------------
     Cinematic reels — hover preview + theatre modal
     ---------------------------------------------------------- */
  var theater = document.getElementById("theater");
  var theaterVideo = document.getElementById("theaterVideo");
  var lastFocus = null;

  document.querySelectorAll(".reel").forEach(function (reel) {
    var vid = reel.querySelector("video");
    reel.addEventListener("mouseenter", function () { vid.play().catch(function () {}); });
    reel.addEventListener("mouseleave", function () { vid.pause(); });
    reel.addEventListener("click", function () { openTheater(reel.getAttribute("data-video"), reel); });
  });

  function openTheater(src, origin) {
    lastFocus = origin;
    theaterVideo.src = src;
    theater.hidden = false;
    document.body.style.overflow = "hidden";
    gsap.fromTo(".theater__backdrop", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
    gsap.fromTo(".theater__stage",
      { opacity: 0, scale: 0.94, y: 24 },
      { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power3.out" });
    theaterVideo.play().catch(function () {});
    theater.querySelector(".theater__close").focus();
  }

  function closeTheater() {
    theaterVideo.pause();
    gsap.to(".theater__stage", { opacity: 0, scale: 0.96, y: 16, duration: 0.28, ease: "power2.in" });
    gsap.to(".theater__backdrop", {
      opacity: 0, duration: 0.3, ease: "power2.in",
      onComplete: function () {
        theater.hidden = true;
        theaterVideo.removeAttribute("src");
        theaterVideo.load();
        document.body.style.overflow = "";
        if (lastFocus) lastFocus.focus();
      }
    });
  }

  theater.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close")) closeTheater();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !theater.hidden) closeTheater();
  });

  /* ----------------------------------------------------------
     FAQ accordion
     ---------------------------------------------------------- */
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    var q = item.querySelector(".faq-item__q");
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      faqItems.forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector(".faq-item__q").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ----------------------------------------------------------
     Buy — tier selection drives the CTA
     ---------------------------------------------------------- */
  var tiers = document.querySelectorAll(".tier");
  var buyBtn = document.getElementById("buyBtn");
  var prices = { standard: "€879", combo: "€1,159" };

  tiers.forEach(function (tier) {
    var input = tier.querySelector("input");
    input.addEventListener("change", function () {
      tiers.forEach(function (t) { t.classList.remove("is-selected"); });
      tier.classList.add("is-selected");
      buyBtn.textContent = "Buy Now — " + prices[input.value];
      gsap.fromTo(buyBtn, { scale: 0.97 }, { scale: 1, duration: 0.45, ease: "back.out(2.5)" });
    });
  });

  buyBtn.addEventListener("click", function () {
    var chosen = document.querySelector(".tier input:checked").value;
    buyBtn.textContent = chosen === "combo" ? "Added — Fly More Combo ✓" : "Added — Aura Standard ✓";
    gsap.fromTo(buyBtn, { scale: 0.95 }, { scale: 1, duration: 0.5, ease: "back.out(2)" });
    setTimeout(function () {
      buyBtn.textContent = "Buy Now — " + prices[chosen];
    }, 2200);
  });
})();
