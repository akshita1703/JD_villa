/* =========================================================
   JD Villa Vea — Motion layer
   Uses GSAP + ScrollTrigger (animation) and Lenis (smooth scroll).
   If the libraries fail to load or the visitor prefers reduced
   motion, the site falls back to its normal behaviour.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Split text into masked words ---------- */
  const splitWords = el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.className = "w__i";
            inner.style.setProperty("--i", i++);
            inner.textContent = part;
            w.appendChild(inner); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          walk(child);
        }
      });
    };
    walk(el);
    el.classList.add("is-split");
    return $$(".w__i", el);
  };

  // Hero titles animate word-by-word via CSS on every slide change
  $$(".hero__title").forEach(splitWords);

  if (reduced || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("has-motion");

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    window.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    // Pause smooth scroll while the menu / lightbox lock the page
    new MutationObserver(() => {
      document.body.classList.contains("no-scroll") ? lenis.stop() : lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

    // Anchor links glide instead of jumping
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -90, duration: 1.6, force: true });
    });
  }

  /* ---------- Scroll progress bar ---------- */
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  /* ---------- Hero: parallax + fade on scroll ---------- */
  gsap.to(".hero__slides", {
    yPercent: 22, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero__content, .hero__ui", {
    y: -120, opacity: 0, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "70% top", scrub: true },
  });

  /* ---------- Section titles: masked word rise ---------- */
  $$(".title").forEach(title => {
    const words = splitWords(title);
    gsap.from(words, {
      yPercent: 110, rotate: 4, duration: 1.1, ease: "power4.out", stagger: 0.06,
      scrollTrigger: { trigger: title, start: "top 85%" },
    });
  });

  /* ---------- Intro lead: words light up as you scroll ---------- */
  $$(".intro .lead").forEach(lead => {
    const words = splitWords(lead);
    gsap.fromTo(words, { opacity: 0.15 }, {
      opacity: 1, ease: "none", stagger: 0.05,
      scrollTrigger: { trigger: lead, start: "top 80%", end: "bottom 45%", scrub: true },
    });
  });

  /* ---------- Images: curtain reveal + zoom settle ---------- */
  const revealImgs = ".space-card, .feature__media, .exp-card__img, .g-item, .insta__grid a";
  $$(revealImgs).forEach((box, i) => {
    const img = $("img", box);
    const tl = gsap.timeline({ scrollTrigger: { trigger: box, start: "top 88%" } });
    tl.fromTo(box,
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power4.inOut", delay: (i % 3) * 0.08 });
    if (img) tl.fromTo(img, { "--s": 1.35 }, { "--s": 1, duration: 1.8, ease: "power3.out" }, "<");
  });

  /* ---------- Feature images: scroll parallax ---------- */
  $$(".feature__media img").forEach(img => {
    gsap.fromTo(img, { "--py": "-7%" }, {
      "--py": "7%", ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  /* ---------- Staggered grids ---------- */
  const staggerIn = (items, trigger, vars = {}) => gsap.from(items, {
    y: 50, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.08,
    scrollTrigger: { trigger, start: "top 85%" }, ...vars,
  });
  if ($(".stats")) staggerIn(".stat", ".stats");
  if ($(".amen__grid")) staggerIn(".amen", ".amen__grid", { y: 30, scale: 0.94, stagger: { each: 0.06, from: "start" } });
  $$(".ticks li").forEach((li, i) => gsap.from(li, {
    x: -24, opacity: 0, duration: 0.8, delay: i * 0.08, ease: "power3.out",
    scrollTrigger: { trigger: li.parentElement, start: "top 85%" },
  }));

  /* ---------- Marquee reacts to scroll speed & direction ---------- */
  const track = $(".marquee__track");
  const anim = track?.getAnimations?.()[0];
  if (anim) {
    let speed = 1, target = 1, dir = 1;
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: self => {
        dir = self.direction;
        target = dir * Math.min(1 + Math.abs(self.getVelocity()) / 250, 8);
      },
    });
    gsap.ticker.add(() => {
      speed += (target - speed) * 0.08;
      target += (dir - target) * 0.05;   // settle back to normal speed
      anim.playbackRate = speed;
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer) {
    $$(".btn, .wa-float, .reviews__nav button").forEach(el => {
      const xTo = gsap.quickTo(el, "--mx", { duration: 0.5, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "--my", { duration: 0.5, ease: "power3.out" });
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      el.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- Custom cursor ---------- */
  if (finePointer) {
    const cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.innerHTML = '<span class="cursor__label">View</span>';
    const dot = document.createElement("div");
    dot.className = "cursor-dot";
    document.body.append(cursor, dot);

    const cx = gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3.out" });
    const cy = gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3.out" });
    const dx = gsap.quickTo(dot, "x", { duration: 0.1 });
    const dy = gsap.quickTo(dot, "y", { duration: 0.1 });
    window.addEventListener("mousemove", e => {
      cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY);
      document.body.classList.add("cursor-on");
    });
    document.addEventListener("mouseleave", () => document.body.classList.remove("cursor-on"));

    // Label matches what a click does: photos open the lightbox, cards follow their link
    const label = $(".cursor__label", cursor);
    const zoomTargets = ".g-item, .space-card, .feature__media";
    const linkCards = ".exp-card, .insta__grid a";
    document.addEventListener("mouseover", e => {
      const zoom = e.target.closest(zoomTargets);
      const card = !zoom && e.target.closest(linkCards);
      const link = e.target.closest("a, button, select, input, textarea, label");
      if (zoom) label.textContent = "View";
      else if (card) label.textContent = card.closest(".insta__grid") ? "Follow" : "Explore";
      cursor.classList.toggle("is-view", !!(zoom || card));
      cursor.classList.toggle("is-link", !zoom && !card && !!link);
    });
  }

  /* ---------- Keep triggers accurate once images load ---------- */
  window.addEventListener("load", () => ScrollTrigger.refresh());
});
