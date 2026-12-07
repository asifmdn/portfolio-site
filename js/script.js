/* =========================================================
   YOUR LINKS: paste your URLs between the quotes.
   Any link left empty ("") is hidden automatically,
   so the site never shows a broken button.
   ========================================================= */
const LINKS = {
  github:        "https://github.com/asifmdn",   // e.g. "https://github.com/your-username"
  linkedin:      "https://www.linkedin.com/in/asifmdn/",   // e.g. "https://www.linkedin.com/in/your-profile"
  repoLms:       "",   // Automated Answer Assessment System repo
  repoBookstore: "",   // Online Book Store repo
  repoAws:       ""    // AWS VPC lab repo / write-up
};

(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Links from config ---------- */
  $$("[data-link]").forEach(a => {
    const url = LINKS[a.dataset.link];
    if (url) {
      a.href = url;
      if (a.hasAttribute("data-link-text")) a.textContent = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    } else {
      a.remove();
    }
  });
  $$("[data-link-item]").forEach(li => { if (!LINKS[li.dataset.linkItem]) li.remove(); });

  /* ---------- Year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header + back-to-top ---------- */
  const header = $(".site-header");
  const toTop = $(".to-top");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 8);
    toTop.classList.toggle("show", y > 700);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Mobile nav ---------- */
  const toggle = $(".nav-toggle");
  const links = $("#nav-links");
  const setMenu = open => {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-menu");
  };
  toggle.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  $$("a", links).forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", e => {
    if (links.classList.contains("open") && !links.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  /* ---------- Active nav link ---------- */
  const navMap = new Map($$(".nav-links a[href^='#']").map(a => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const secObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        const a = navMap.get(en.target.id);
        if (a && en.isIntersecting) {
          navMap.forEach(l => l.classList.remove("active"));
          if (!a.classList.contains("btn")) a.classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navMap.forEach((_, id) => { const s = document.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("in"); obs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 4) * 60}ms`;
      obs.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add("in"));
  }

  /* ---------- Marquee: duplicate content for seamless loop ---------- */
  const track = $(".marquee-track");
  if (track) {
    const group = $(".marquee-group", track);
    const clone = group.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.appendChild(clone);
  }

  /* ---------- Terminal typing ---------- */
  const term = $("#terminal");
  const script = [
    { cmd: "whoami", out: [['k', "mohamed-asif"], ['m', "  # MCA · developer · Linux & systems"]] },
    { cmd: "cat skills.txt", out: [['c', "Python · PHP · SQL · Linux · Networking · AWS · Git"]] },
    { cmd: "ls projects/", out: [['y', "aws-vpc-lab/  answer-assessment-lms/  online-bookstore/"]] },
    { cmd: "systemctl status asif", out: [['g', "● active (running)"], ['m', " ready to learn, build & support"]] }
  ];

  const span = (cls, text) => { const s = document.createElement("span"); s.className = cls; s.textContent = text; return s; };

  function renderStatic() {
    term.textContent = "";
    script.forEach(step => {
      term.append(span("p", "$ "), span("c", step.cmd + "\n"));
      step.out.forEach(([c, t]) => term.append(span(c, t)));
      term.append("\n\n");
    });
    term.append(span("p", "$ "), span("cursor", ""));
  }

  async function typeTerminal() {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    term.textContent = "";
    const cursor = span("cursor", "");
    for (const step of script) {
      term.append(span("p", "$ "));
      const cmdEl = span("c", "");
      term.append(cmdEl, cursor);
      for (const ch of step.cmd) { cmdEl.textContent += ch; await wait(55 + Math.random() * 45); }
      await wait(300);
      cursor.remove();
      term.append("\n");
      step.out.forEach(([c, t]) => term.append(span(c, t)));
      term.append("\n\n");
      await wait(450);
    }
    term.append(span("p", "$ "), cursor);
  }

  if (term) {
    if (reduceMotion) renderStatic();
    else typeTerminal();
  }

  /* ---------- Diagram carousels ---------- */
  $$("[data-carousel]").forEach(car => {
    const slides = $$(".viz-slide", car);
    const dotsWrap = $(".viz-dots", car);
    let idx = 0;
    const dots = slides.map((s, i) => {
      const d = document.createElement("button");
      d.className = "viz-dot";
      d.setAttribute("role", "tab");
      d.setAttribute("aria-label", s.getAttribute("aria-label"));
      d.addEventListener("click", () => go(i));
      dotsWrap.appendChild(d);
      return d;
    });
    const go = i => {
      idx = (i + slides.length) % slides.length;
      slides.forEach((s, j) => {
        const on = j === idx;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-hidden", String(!on));
        s.inert = !on;
      });
      dots.forEach((d, j) => d.setAttribute("aria-selected", String(j === idx)));
    };
    $$(".viz-btn", car).forEach(b => b.addEventListener("click", () => go(idx + Number(b.dataset.dir))));
    car.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") go(idx - 1);
      else if (e.key === "ArrowRight") go(idx + 1);
    });
    go(0);
  });

  /* ---------- Certificate filter ---------- */
  const filters = $$(".filter");
  const certs = $$(".cert");
  filters.forEach(btn => btn.addEventListener("click", () => {
    filters.forEach(b => { b.classList.toggle("active", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
    const f = btn.dataset.filter;
    certs.forEach(c => c.classList.toggle("hide", f !== "all" && !c.dataset.cat.split(" ").includes(f)));
  }));

  /* ---------- Copy email ---------- */
  const toast = $(".toast");
  let toastTimer;
  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  $$("[data-copy]").forEach(btn => btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); showToast("Email copied to clipboard"); }
    catch { showToast(btn.dataset.copy); }
  }));
})();
