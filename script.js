(function () {
  "use strict";

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- mobile nav toggle ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- hero waveform: generated + audio-reactive on pointer ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wf = document.getElementById("heroWaveform");
  if (wf) {
    var BAR_COUNT = 90;
    var bars = [];
    // deterministic-ish pseudo-random heights so the shape reads as a real waveform
    var seed = 7;
    function rand() {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    }
    for (var i = 0; i < BAR_COUNT; i++) {
      var bar = document.createElement("div");
      bar.className = "wf-bar";
      var envelope = Math.sin((i / BAR_COUNT) * Math.PI); // taller near center
      var height = 10 + envelope * 70 * (0.4 + rand() * 0.6);
      bar.style.height = height.toFixed(1) + "%";
      bar.dataset.base = height.toFixed(1);
      if (!reduceMotion) {
        bar.style.animationDelay = (rand() * 2.6).toFixed(2) + "s";
      } else {
        bar.style.animation = "none";
      }
      if (rand() > 0.93) bar.classList.add("is-peri");
      else if (rand() > 0.75) bar.classList.add("is-teal");
      wf.appendChild(bar);
      bars.push(bar);
    }

    if (!reduceMotion) {
      var heroSection = wf.closest(".hero");
      var pointerX = null;
      heroSection.addEventListener("pointermove", function (e) {
        var rect = heroSection.getBoundingClientRect();
        pointerX = (e.clientX - rect.left) / rect.width; // 0..1
      });
      heroSection.addEventListener("pointerleave", function () {
        pointerX = null;
      });

      var raf = null;
      function tick() {
        if (pointerX !== null) {
          for (var j = 0; j < bars.length; j++) {
            var pos = j / bars.length;
            var dist = Math.abs(pos - pointerX);
            var boost = Math.max(0, 1 - dist * 6); // narrow influence
            var base = parseFloat(bars[j].dataset.base);
            var target = base + boost * 45;
            bars[j].style.height = Math.min(96, target).toFixed(1) + "%";
          }
        }
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    }
  }

  /* ---------- signal readout: count up when scrolled into view ---------- */
  var readoutValues = document.querySelectorAll(".readout-value[data-count-to]");
  if (readoutValues.length && "IntersectionObserver" in window) {
    var counted = new WeakSet();
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting || counted.has(entry.target)) return;
          counted.add(entry.target);
          animateCount(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    readoutValues.forEach(function (el) { obs.observe(el); });
  } else {
    readoutValues.forEach(function (el) { animateCount(el); });
  }

  function animateCount(el) {
    var to = parseFloat(el.getAttribute("data-count-to"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var prefix = el.getAttribute("data-prefix") || "";
    var duration = reduceMotion ? 0 : 900;
    var start = null;

    function frame(ts) {
      if (start === null) start = ts;
      var progress = duration === 0 ? 1 : Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = to * eased;
      el.textContent = prefix + value.toFixed(decimals);
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = prefix + to.toFixed(decimals);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- channel strip: switch the live showcase iframe ---------- */
  var CHANNELS = {
    web: {
      src: "showcase/web/index.html",
      open: "showcase/web/index.html",
      url: "yourbrand.com",
      frame: "browser",
      desc: "The customer-facing storefront your listeners will use — home, artists, genres, search, and playback. Ready to carry your brand, your catalog, your domain."
    },
    admin: {
      src: "showcase/admin/index.html",
      open: "showcase/admin/index.html",
      url: "admin.yourbrand.com",
      frame: "browser",
      desc: "The console your catalog and operations team will run day to day — content management, moderation, and user administration, without a developer on call."
    },
    native: {
      src: "showcase/native/index.html",
      open: "showcase/native/index.html",
      url: "yourbrand://app",
      frame: "phone",
      desc: "Your dedicated iOS and Android app, built on the same catalog and account system as the web platform — one codebase, consistent brand across every surface."
    },
    analytics: {
      src: "showcase/analytics/Rassik Analytics Dashboard.html",
      open: "showcase/analytics/Rassik Analytics Dashboard.html",
      url: "analytics.yourbrand.com",
      frame: "browser",
      desc: "The reporting your business decisions will run on — plays, audience makeup, and top content, ready to plug into your existing BI tools."
    }
  };

  var channelButtons = document.querySelectorAll(".channel[data-channel]");
  var channelFrame = document.getElementById("channelFrame");
  var channelViewport = document.getElementById("channelViewport");
  var channelPlateUrl = document.getElementById("channelPlateUrl");
  var channelOpenFull = document.getElementById("channelOpenFull");
  var channelDesc = document.getElementById("channelDesc");

  if (channelButtons.length && channelFrame) {
    channelButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-channel");
        var cfg = CHANNELS[key];
        if (!cfg) return;

        channelButtons.forEach(function (b) {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        channelViewport.setAttribute("data-frame", cfg.frame);
        channelFrame.src = cfg.src;
        channelPlateUrl.textContent = cfg.url;
        channelOpenFull.href = cfg.open;
        channelDesc.innerHTML = cfg.desc;
      });
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealTargets = document.querySelectorAll(
    ".showcase-head, .architecture-head, .customization h2, .customization .grid, " +
    ".feature-grid h2, .feature-grid .grid, .security-inner, .deploy h2, .env-grid, " +
    ".process, .about-inner, .faq-list, .cta-content"
  );
  revealTargets.forEach(function (el) { el.classList.add("reveal"); });
  if (revealTargets.length && "IntersectionObserver" in window) {
    var revealObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealTargets.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-visible"); });
  }
})();
