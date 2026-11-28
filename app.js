(function () {
  const $ = (s, ctx) => (ctx || document).querySelector(s);
  const $$ = (s, ctx) => Array.prototype.slice.call((ctx || document).querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Nav + scroll progress */
  const nav = $("#nav");
  const progressBar = $("#progressBar");
  function onScroll() {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 24);
    if (progressBar) {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? (h.scrollTop / max) * 100 : 0;
      progressBar.style.width = p + "%";
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* Mobile menu */
  const menuBtn = $("#menuBtn");
  const navLinks = $("#navLinks");
  function closeMenu() {
    if (!menuBtn || !navLinks) return;
    navLinks.classList.remove("is-open");
    menuBtn.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
  }
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      const open = !navLinks.classList.contains("is-open");
      navLinks.classList.toggle("is-open", open);
      menuBtn.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("menu-open", open);
    });
    $$("a", navLinks).forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 860) closeMenu();
    });
  }

  /* Custom cursor */
  if (fine && !reduce) {
    const ring = $("#cursor");
    const dot = $("#cursorDot");
    if (ring && dot) {
      document.documentElement.classList.add("has-cursor");
      let tx = window.innerWidth / 2;
      let ty = window.innerHeight / 2;
      let rx = tx;
      let ry = ty;
      window.addEventListener("pointermove", function (e) {
        tx = e.clientX;
        ty = e.clientY;
        dot.style.transform = "translate(" + tx + "px," + ty + "px)";
      });
      (function loop() {
        rx += (tx - rx) * 0.18;
        ry += (ty - ry) * 0.18;
        ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
        requestAnimationFrame(loop);
      })();
      document.addEventListener("pointerover", function (e) {
        if (e.target.closest && e.target.closest("a, button, [role='button']")) ring.classList.add("is-hover");
      });
      document.addEventListener("pointerout", function (e) {
        if (e.target.closest && e.target.closest("a, button, [role='button']")) ring.classList.remove("is-hover");
      });
    }
  }

  /* Hero pointer parallax */
  const hero = $("#hero");
  const heroBg = $("#heroBg");
  if (hero && heroBg && fine && !reduce) {
    hero.addEventListener("pointermove", function (e) {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width;
      const y = (e.clientY - r.top - r.height / 2) / r.height;
      heroBg.style.setProperty("--mx", (x * 40).toFixed(1) + "px");
      heroBg.style.setProperty("--my", (y * 40).toFixed(1) + "px");
    });
  }

  /* Camera timecode */
  const heroTc = $("#heroTc");
  if (heroTc) {
    let frame = 12 * 24;
    setInterval(function () {
      if (document.hidden) return;
      frame = (frame + 1) % (24 * 60 * 60 * 24);
      const ff = frame % 24;
      const s = Math.floor(frame / 24);
      const ss = s % 60;
      const mm = Math.floor(s / 60) % 60;
      const hh = Math.floor(s / 3600) % 24;
      heroTc.textContent = [hh, mm, ss, ff]
        .map(function (n) { return String(n).padStart(2, "0"); })
        .join(":");
    }, 1000 / 24);
  }

  /* Showreel player */
  const player = $("#player");
  const playBtn = $("#reelPlay");
  const timeEl = $("#reelTime");
  const progressEl = $("#reelProgress");
  const timeline = $("#timeline");
  const TOTAL = 84;
  let playing = false;
  let seconds = 0;
  let timer = null;

  function fmt(s) {
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  }
  function paintTime() {
    if (timeEl) timeEl.textContent = fmt(seconds);
    if (progressEl) progressEl.style.width = (seconds / TOTAL) * 100 + "%";
  }
  function stopReel() {
    playing = false;
    clearInterval(timer);
    if (player) player.classList.remove("is-playing");
    if (playBtn) playBtn.setAttribute("aria-label", "Play showreel");
  }
  function playReel() {
    if (playing || !player) return;
    playing = true;
    player.classList.add("is-playing");
    if (playBtn) playBtn.setAttribute("aria-label", "Pause showreel");
    timer = setInterval(function () {
      seconds = (seconds + 1) % TOTAL;
      paintTime();
    }, 1000);
  }
  if (playBtn) {
    playBtn.addEventListener("click", function () {
      if (playing) stopReel();
      else playReel();
    });
  }
  if (timeline) {
    timeline.addEventListener("click", function (e) {
      const r = timeline.getBoundingClientRect();
      seconds = Math.max(0, Math.min(TOTAL, Math.round(((e.clientX - r.left) / r.width) * TOTAL)));
      paintTime();
    });
  }
  const heroPlay = $("#heroPlay");
  if (heroPlay) {
    heroPlay.addEventListener("click", function () {
      const target = $("#showreel");
      if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      setTimeout(function () {
        if (!playing) playReel();
      }, 700);
    });
  }
  paintTime();

  /* Work filters */
  const filterBtns = $$(".filter-btn");
  const cards = $$(".work-card");
  const workGrid = $("#workGrid");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      const cat = btn.getAttribute("data-filter");
      if (workGrid) workGrid.classList.toggle("is-all", cat === "all");
      cards.forEach(function (card) {
        const show = cat === "all" || card.getAttribute("data-cat") === cat;
        if (card.getAnimations) {
          card.getAnimations().forEach(function (a) { a.cancel(); });
        }
        if (show) {
          card.hidden = false;
          card.classList.add("is-in");
          Framer.animate(
            card,
            [
              { opacity: 0, transform: "translateY(16px) scale(.985)" },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ],
            { duration: 520 }
          );
        } else {
          const anim = Framer.animate(card, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
          if (anim) {
            anim.onfinish = function () { card.hidden = true; };
          } else {
            card.hidden = true;
          }
        }
      });
    });
  });

  /* Poster pointer glow */
  if (fine && !reduce) {
    cards.forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }

  /* Projects modal */
  const projects = {
    "neon-drift": {
      kicker: "Music video — 2026",
      title: "Neon Drift",
      desc: "A late-night drive through a city that never quite exists. Shot on 16mm, cut to a heartbeat, and graded in teal and sodium orange. The whole edit was built around one rule: never hold a frame longer than the bass does.",
      role: "Director / Editor / Colorist",
      client: "Nightform Records",
      year: "2026",
      poster: "p1",
      tags: ["Direction", "Edit", "Color", "16mm"],
    },
    aether: {
      kicker: "Web experience — 2025",
      title: "Aether",
      desc: "An immersive launch site for a spatial audio startup. A WebGL orb reacts to scroll and sound, the product configurator feels like a film, and the whole thing still loads in under two seconds on a phone.",
      role: "Vibe coder / Motion",
      client: "Aether Audio",
      year: "2025",
      poster: "p2",
      tags: ["React", "Three.js", "GSAP", "WebGL"],
    },
    "midnight-run": {
      kicker: "Short film — 2025",
      title: "Midnight Run",
      desc: "A seven-minute neo-noir about a courier with one last delivery. Selected for three festivals and cut entirely in a weekend. Every sound in the film was recorded on location, including the rain.",
      role: "Editor / Sound design",
      client: "Independent",
      year: "2025",
      poster: "p3",
      tags: ["Narrative", "Edit", "Sound design"],
    },
    solstice: {
      kicker: "Brand film — 2025",
      title: "Solstice",
      desc: "A 60-second anthem for a slow-fashion label. Golden hour, grain, and a voiceover recorded on a phone in a kitchen. The brief was one word: warm. We shot it in a single afternoon.",
      role: "Director / Editor",
      client: "Solstice Atelier",
      year: "2025",
      poster: "p4",
      tags: ["Brand film", "Color", "Direction"],
    },
    pulse: {
      kicker: "Product launch — 2024",
      title: "Pulse",
      desc: "Launch film and motion system for a wearable that tracks your focus. Kinetic type, macro textures and a lot of bass. The same motion language carried from the film into the site and the app store assets.",
      role: "Editor / Motion designer",
      client: "Pulse Labs",
      year: "2024",
      poster: "p5",
      tags: ["Motion", "VFX", "Launch"],
    },
    echoes: {
      kicker: "Documentary — 2024",
      title: "Echoes",
      desc: "A short doc about sound artists in the city. Quiet, patient, and edited from 40 hours of footage into 12 minutes. The hardest part was knowing what to leave out.",
      role: "Editor / Colorist",
      client: "Field Notes",
      year: "2024",
      poster: "p6",
      tags: ["Documentary", "Edit", "Color"],
    },
  };

  const modal = $("#modal");
  const modalPoster = $("#modalPoster");
  const modalClose = $("#modalClose");
  let lastFocus = null;

  function openProject(id, trigger) {
    const p = projects[id];
    if (!p || !modal) return;
    lastFocus = trigger || document.activeElement;
    if (modalPoster) modalPoster.className = "modal-poster " + p.poster;
    $("#modalKicker").textContent = p.kicker;
    $("#modalTitle").textContent = p.title;
    $("#modalDesc").textContent = p.desc;
    $("#mRole").textContent = p.role;
    $("#mClient").textContent = p.client;
    $("#mYear").textContent = p.year;
    $("#modalTags").innerHTML = p.tags.map(function (t) { return "<span>" + t + "</span>"; }).join("");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    setTimeout(function () { if (modalClose) modalClose.focus(); }, 80);
  }

  function closeProject() {
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    modal.setAttribute("aria-hidden", "true");
  }

  cards.forEach(function (card) {
    function open() { openProject(card.getAttribute("data-project"), card); }
    card.addEventListener("click", open);
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        open();
      }
    });
  });

  if (modal) {
    $$("[data-close]", modal).forEach(function (el) {
      el.addEventListener("click", closeProject);
    });
    modal.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      const focusables = $$("button, [href], [tabindex]:not([tabindex='-1'])", modal).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeMenu();
      if (modal && modal.classList.contains("is-open")) closeProject();
    }
  });

  /* Copy email */
  const copyBtn = $("#copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const email = copyBtn.getAttribute("data-email") || "";
      function done() {
        const original = "Copy";
        copyBtn.textContent = "Copied ✓";
        copyBtn.classList.add("is-copied");
        setTimeout(function () {
          copyBtn.textContent = original;
          copyBtn.classList.remove("is-copied");
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(fallback);
      } else {
        fallback();
      }
      function fallback() {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (err) {}
        ta.remove();
        done();
      }
    });
  }

  /* Berlin clock */
  const clock = $("#clock");
  if (clock) {
    function tickClock() {
      try {
        const t = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Europe/Berlin",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        clock.textContent = "Berlin " + t;
      } catch (err) {
        clock.textContent = "Berlin";
      }
    }
    tickClock();
    setInterval(tickClock, 30000);
  }

  /* Motion init */
  Framer.reveal(".reveal");
  Framer.tilt("[data-tilt]", { max: 6 });
  Framer.magnetic(".magnetic", { strength: 0.22 });
  Framer.countUp("[data-count]");
})();
