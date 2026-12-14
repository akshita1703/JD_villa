/* =========================================================
   JD Villa Vea, Goa — Site scripts
   ========================================================= */

/* ---- EDIT THESE: your contact details ---- */
const CONFIG = {
  whatsapp: "919431172063",          // Country code + number, digits only (e.g. 919876543210)
  phoneDisplay: "+91 94311 72063",   // How the number is shown on the site
};

document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Preloader ---------- */
  const hidePreloader = () => {
    $("#preloader")?.classList.add("is-done");
    document.body.classList.add("is-loaded"); // starts the hero intro animation
  };
  window.addEventListener("load", () => setTimeout(hidePreloader, 900));
  setTimeout(hidePreloader, 3500); // safety

  /* ---------- Year ---------- */
  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Contact links ---------- */
  const waLink = (text = "Hello JD Villa! I'd like to know more about staying at the villa.") =>
    `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  $$(".js-wa").forEach(a => { a.href = waLink(); a.target = "_blank"; a.rel = "noopener"; });
  $$(".js-phone").forEach(a => { a.href = `tel:+${CONFIG.whatsapp}`; a.textContent = CONFIG.phoneDisplay; });

  /* ---------- Header + active nav ---------- */
  const header = $("#header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  const navLinks = $$(".nav a[href^='#']");
  const sections = navLinks.map(a => $(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(s => spy.observe(s));

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger"), nav = $("#nav");
  const toggleMenu = open => {
    const isOpen = open ?? !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", isOpen);
    burger.classList.toggle("is-open", isOpen);
    burger.setAttribute("aria-expanded", isOpen);
    document.body.classList.toggle("no-scroll", isOpen);
  };
  burger.addEventListener("click", () => toggleMenu());
  navLinks.forEach(a => a.addEventListener("click", () => toggleMenu(false)));

  /* ---------- Hero slider ---------- */
  const slides = $$(".hero__slide"), dots = $$(".hero__dots button");
  let current = 0, timer;
  const goTo = i => {
    slides[current].classList.remove("is-active"); dots[current].classList.remove("is-active");
    current = (i + slides.length) % slides.length;
    slides[current].classList.add("is-active");
    // restart progress animation
    dots[current].classList.remove("is-active"); void dots[current].offsetWidth; dots[current].classList.add("is-active");
  };
  const play = () => { clearInterval(timer); timer = setInterval(() => goTo(current + 1), 6000); };
  dots.forEach((d, i) => d.addEventListener("click", () => { goTo(i); play(); }));
  if (slides.length > 1) play();

  /* ---------- Reveal on scroll ---------- */
  const revealer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); revealer.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
    revealer.observe(el);
  });

  /* ---------- Counters ---------- */
  const counter = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, suffix = el.dataset.suffix || "";
      const start = performance.now(), dur = 1400;
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        const val = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = String(val).padStart(2, "0") + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counter.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach(el => counter.observe(el));

  /* ---------- Reviews slider ---------- */
  const reviews = $$(".review"), rvNow = $("#rvNow");
  let rv = 0, rvTimer;
  const showReview = i => {
    reviews[rv].classList.remove("is-active");
    rv = (i + reviews.length) % reviews.length;
    reviews[rv].classList.add("is-active");
    rvNow.textContent = String(rv + 1).padStart(2, "0");
  };
  const rvPlay = () => { clearInterval(rvTimer); rvTimer = setInterval(() => showReview(rv + 1), 7000); };
  $(".rv-prev")?.addEventListener("click", () => { showReview(rv - 1); rvPlay(); });
  $(".rv-next")?.addEventListener("click", () => { showReview(rv + 1); rvPlay(); });
  rvPlay();

  /* ---------- Gallery lightbox ---------- */
  // Each group opens in the lightbox; arrows browse within that group
  const lb = $("#lightbox"), lbImg = $("img", lb);
  const lbGroups = [$$(".g-item"), $$(".space-card"), $$(".feature__media")];
  let items = lbGroups[0], lbIndex = 0;
  const openLb = i => {
    lbIndex = (i + items.length) % items.length;
    const img = $("img", items[lbIndex]);
    lbImg.src = items[lbIndex].dataset.src || img.getAttribute("src"); lbImg.alt = img.alt;
    lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  };
  const closeLb = () => {
    lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  };
  lbGroups.forEach(group => group.forEach((it, i) => it.addEventListener("click", () => { items = group; openLb(i); })));
  $(".lightbox__close", lb).addEventListener("click", closeLb);
  $(".lightbox__prev", lb).addEventListener("click", () => openLb(lbIndex - 1));
  $(".lightbox__next", lb).addEventListener("click", () => openLb(lbIndex + 1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") openLb(lbIndex - 1);
    if (e.key === "ArrowRight") openLb(lbIndex + 1);
  });

  /* ---------- Parallax (location) ---------- */
  const locBg = $(".location__bg"), loc = $(".location");
  if (locBg && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener("scroll", () => {
      const r = loc.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      locBg.style.transform = `translateY(${(r.top - innerHeight / 2) * -0.08}px)`;
    }, { passive: true });
  }

  /* ---------- Dates: min today, check-out after check-in ---------- */
  const today = new Date().toISOString().split("T")[0];
  const pairDates = (inEl, outEl) => {
    if (!inEl || !outEl) return;
    inEl.min = today; outEl.min = today;
    inEl.addEventListener("change", () => {
      outEl.min = inEl.value;
      if (outEl.value && outEl.value <= inEl.value) outEl.value = "";
    });
  };
  pairDates($("#bbIn"), $("#bbOut"));
  pairDates($("#fIn"), $("#fOut"));

  const fmt = d => d ? new Date(d + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";

  /* ---------- Booking bar → prefill enquiry form ---------- */
  $("#bookingBar").addEventListener("submit", e => {
    e.preventDefault();
    $("#fIn").value = $("#bbIn").value;
    $("#fOut").value = $("#bbOut").value;
    const g = $("#bbGuests").value.replace(/\D+$/, "").replace(" Guests", "").trim();
    const opt = [...$("#fGuests").options].find(o => g.startsWith(o.value.replace("+", "")));
    if (opt) $("#fGuests").value = opt.value;
    if (window.lenis) window.lenis.scrollTo($("#enquire"), { offset: -90, duration: 1.6 });
    else $("#enquire").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => $("#fName").focus({ preventScroll: true }), 700);
  });

  /* ---------- Enquiry form → WhatsApp ---------- */
  $("#enquireForm").addEventListener("submit", e => {
    e.preventDefault();
    const note = $("#formNote");
    const required = ["#fName", "#fPhone", "#fIn", "#fOut"];
    let ok = true;
    required.forEach(s => {
      const field = $(s), wrap = field.closest(".f-field");
      const bad = !field.value.trim();
      wrap.classList.toggle("has-error", bad);
      if (bad) ok = false;
    });
    if (!ok) { note.textContent = "Please fill in your name, phone and stay dates."; return; }

    const msg =
`Hello JD Villa! I'd like to enquire about a stay.

Name: ${$("#fName").value.trim()}
Phone: ${$("#fPhone").value.trim()}
Check-in: ${fmt($("#fIn").value)}
Check-out: ${fmt($("#fOut").value)}
Guests: ${$("#fGuests").value}
Occasion: ${$("#fOcc").value}
${$("#fMsg").value.trim() ? "Message: " + $("#fMsg").value.trim() : ""}`;

    note.style.color = "var(--black)";
    note.textContent = "Opening WhatsApp…";
    window.open(waLink(msg), "_blank", "noopener");
  });

  /* ---------- Newsletter ---------- */
  $("#newsletter").addEventListener("submit", e => {
    e.preventDefault();
    const input = $("input", e.target);
    input.value = ""; input.placeholder = "Thank you for subscribing!";
  });
});
