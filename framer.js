(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const EASE = "cubic-bezier(.16,1,.3,1)";

  function animate(el, frames, opts) {
    if (!el) return null;
    const options = opts || {};
    if (reduce || typeof el.animate !== "function") {
      const last = frames[frames.length - 1];
      if (last && typeof last === "object") Object.assign(el.style, last);
      return null;
    }
    return el.animate(frames, {
      duration: options.duration == null ? 700 : options.duration,
      delay: options.delay || 0,
      easing: options.easing || EASE,
      fill: options.fill || "both",
    });
  }

  function reveal(selector) {
    const els = Array.prototype.slice.call(document.querySelectorAll(selector || ".reveal"));
    if (!els.length) return;
    if (!("IntersectionObserver" in window) || reduce) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const parent = el.parentElement;
        const siblings = parent
          ? Array.prototype.filter.call(parent.children, function (c) {
              return c.classList && c.classList.contains("reveal");
            })
          : [];
        const index = Math.max(0, siblings.indexOf(el));
        el.style.setProperty("--delay", Math.min(index * 80, 400) + "ms");
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  function tilt(selector, opts) {
    if (reduce || !finePointer) return;
    const max = (opts && opts.max) || 7;
    document.querySelectorAll(selector).forEach(function (el) {
      let raf = null;
      el.style.transition = "transform .5s " + EASE;
      el.addEventListener("pointermove", function (e) {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          el.style.transform =
            "perspective(900px) rotateX(" + (-py * max).toFixed(2) + "deg) rotateY(" +
            (px * max).toFixed(2) + "deg)";
        });
      });
      el.addEventListener("pointerleave", function () {
        if (raf) cancelAnimationFrame(raf);
        el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
      });
    });
  }

  function magnetic(selector, opts) {
    if (reduce || !finePointer) return;
    const strength = (opts && opts.strength) || 0.28;
    document.querySelectorAll(selector).forEach(function (el) {
      el.style.transition = "transform .45s " + EASE;
      el.addEventListener("pointermove", function (e) {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "translate(0,0)";
      });
    });
  }

  function countUp(selector) {
    const els = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!els.length) return;
    function run(el) {
      const target = parseFloat(el.getAttribute("data-count") || "0");
      if (reduce) { el.textContent = String(target); return; }
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  }

  window.Framer = {
    reduce: reduce,
    finePointer: finePointer,
    ease: EASE,
    animate: animate,
    reveal: reveal,
    tilt: tilt,
    magnetic: magnetic,
    countUp: countUp,
  };
})();
