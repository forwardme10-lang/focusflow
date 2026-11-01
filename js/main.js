(function () {
  const site = window.SITE || {};
  const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), site);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  /* ── Fill company details from site-config.js ── */
  $$("[data-optional]").forEach((row) => {
    if (!get(row.dataset.optional)) row.remove();
  });

  $$("[data-field]").forEach((el) => {
    const value = get(el.dataset.field);
    if (value == null || value === "") return;

    if (el.hasAttribute("data-html")) el.innerHTML = value;
    else el.textContent = value;

    if (el.dataset.href === "mailto") el.href = "mailto:" + value;
    if (el.dataset.href === "tel") el.href = "tel:" + String(value).replace(/[^\d+]/g, "");
  });

  if (site.name) document.title = `${site.name} | DIT & Data Management`;
  $("#year").textContent = new Date().getFullYear();

  /* ── Projects grid ── */
  const grid = $("#projects-grid");
  (site.projects || []).forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "project-card reveal";
    card.style.setProperty("--h", (i * 47 + 12) % 360);
    card.style.setProperty("--d", (i % 4) * 90);

    const media = p.poster
      ? `<img src="${p.poster}" alt="${p.title} poster" loading="lazy">`
      : `<div class="poster-fallback" data-idx="${String(i + 1).padStart(2, "0")}" aria-hidden="true"></div>`;

    card.innerHTML = `
      ${media}
      <span class="corner" aria-hidden="true">→</span>
      <div class="project-meta">
        <h3></h3>
        <p></p>
        <p class="credit"></p>
      </div>`;
    card.querySelector("h3").textContent = p.title;
    card.querySelector("p").textContent = [p.type, p.year].filter(Boolean).join(" · ");
    const credit = [p.director && `Dir. ${p.director}`, p.production].filter(Boolean).join(" · ");
    if (credit) card.querySelector(".credit").textContent = credit;
    else card.querySelector(".credit").remove();
    grid.appendChild(card);
  });

  /* ── Clients ── */
  const clients = $("#clients");
  if (clients) {
    (site.clients || []).forEach((name) => {
      const li = document.createElement("li");
      li.textContent = name;
      clients.appendChild(li);
    });
    if (!clients.children.length) clients.closest(".clients").remove();
  }

  /* ── Social links ── */
  const icons = {
    instagram: '<path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM12 3.6c2.7 0 3 0 4.1.1 2.7.1 4 1.4 4.1 4.1.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c-.1 2.7-1.4 4-4.1 4.1-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-2.7-.1-4-1.4-4.1-4.1-.1-1.1-.1-1.4-.1-4.1s0-3 .1-4.1C3.9 5.1 5.2 3.8 7.9 3.7c1.1-.1 1.4-.1 4.1-.1ZM12 2C9.3 2 8.9 2 7.8 2.1 4.2 2.2 2.2 4.2 2.1 7.8 2 8.9 2 9.3 2 12s0 3.1.1 4.2c.2 3.6 2.1 5.6 5.7 5.7 1.1.1 1.5.1 4.2.1s3.1 0 4.2-.1c3.6-.2 5.6-2.1 5.7-5.7.1-1.1.1-1.5.1-4.2s0-3.1-.1-4.2c-.2-3.6-2.1-5.6-5.7-5.7C15.1 2 14.7 2 12 2Z"/>',
    facebook: '<path d="M13.5 21.9v-8h2.7l.4-3.2h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.6v3.2h2.7v8h3.2Z"/>',
    x: '<path d="M17.8 3h3l-6.6 7.6L22 21h-6.1l-4.8-6.2L5.6 21h-3l7-8.1L2.2 3h6.2l4.3 5.7L17.8 3Zm-1 16.2h1.7L7.3 4.7H5.5l11.3 14.5Z"/>',
    linkedin: '<path d="M6.9 8.8H3.6V20h3.3V8.8ZM5.3 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM20.4 13.6c0-3-.6-5.1-4.1-5.1-1.7 0-2.8.9-3.2 1.8V8.8H9.9V20h3.3v-5.5c0-1.5.3-2.9 2.1-2.9 1.8 0 1.8 1.7 1.8 3V20h3.3v-6.4Z"/>',
    imdb: '<path d="M3 6h2.3v12H3V6Zm4 0h3l.7 5 .8-5h3v12h-2V9.8L11.4 18H9.9l-1-8.2V18H7V6Zm9 0h2.9c1.6 0 2.3.7 2.3 2.2v7.6c0 1.5-.7 2.2-2.3 2.2H16V6Zm2.2 2v8c.5 0 .7-.2.7-.7V8.7c0-.5-.2-.7-.7-.7Z"/>',
  };
  const labels = { instagram: "Instagram", facebook: "Facebook", x: "X", linkedin: "LinkedIn", imdb: "IMDb" };
  const social = $("#social");
  Object.entries(site.social || {}).forEach(([key, url]) => {
    if (!url || !icons[key]) return;
    const li = document.createElement("li");
    li.innerHTML = `<a href="${url}" target="_blank" rel="noopener" aria-label="${labels[key]}"><svg viewBox="0 0 24 24">${icons[key]}</svg></a>`;
    social.appendChild(li);
  });

  /* ── Split text into words for staggered reveal ── */
  const splitWords = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((piece) => {
            if (!piece) return;
            if (/^\s+$/.test(piece)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "w";
            w.innerHTML = `<span>${piece}</span>`;
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && !child.classList.contains("w")) {
          walk(child);
        }
      });
    };
    walk(el);
    $$(".w > span", el).forEach((s, i) => s.style.setProperty("--i", i));
  };
  $$("[data-split]").forEach(splitWords);

  /* ── Preloader → hero entrance ── */
  const loader = $("#loader");
  const heroTitle = $(".hero-title");
  let heroStarted = false;
  const startHero = () => {
    if (heroStarted) return;
    heroStarted = true;
    document.body.classList.remove("loading");
    document.body.classList.add("ready");
    heroTitle.classList.add("in");
    loader.classList.add("done");
  };

  if (reduceMotion) {
    loader.remove();
    startHero();
  } else {
    document.body.classList.add("loading");
    const bar = $("#loader-bar");
    const ltc = $("#loader-tc");
    const pad = (n) => String(n).padStart(2, "0");
    const t0 = performance.now();
    const duration = 1500;
    const loop = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      bar.style.width = eased * 100 + "%";
      const frames = Math.floor(eased * 24 * 4);
      ltc.textContent = `00:00:${pad(Math.floor(frames / 24))}:${pad(frames % 24)}`;
      if (p < 1) requestAnimationFrame(loop);
      else setTimeout(startHero, 180);
    };
    requestAnimationFrame(loop);
    // safety net: rAF is throttled in background tabs, never leave the loader stuck
    setTimeout(startHero, duration + 1200);
  }

  /* ── Scroll progress & header state ── */
  const header = $(".site-header");
  const progress = $("#progress");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 20);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── Mobile nav ── */
  const toggle = $(".nav-toggle");
  const setNav = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
  $$(".nav a").forEach((a) => a.addEventListener("click", () => setNav(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setNav(false));

  /* ── Active nav link while scrolling ── */
  const navLinks = $$("[data-nav]");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach((s) => navIO.observe(s));

  /* ── Workflow tabs with sliding indicator ── */
  const tabList = $(".tabs");
  const tabs = $$('[role="tab"]', tabList);
  const indicator = $(".tab-indicator", tabList);
  const moveIndicator = (tab) => {
    indicator.style.left = tab.offsetLeft + "px";
    indicator.style.width = tab.offsetWidth + "px";
  };
  const selectTab = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      const panel = $("#" + t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) {
        // replay the draw-in animation each time a pipeline is shown
        panel.classList.remove("in");
        void panel.offsetWidth;
        panel.classList.add("in");
      }
    });
    moveIndicator(tab);
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      selectTab(next);
      next.focus();
    });
  });
  $$(".flow").forEach((f) => $$("li", f).forEach((li, i) => li.style.setProperty("--i", i)));
  moveIndicator(tabs[0]);
  window.addEventListener("resize", () => moveIndicator(tabs.find((t) => t.getAttribute("aria-selected") === "true")));
  document.fonts?.ready.then(() => moveIndicator(tabs.find((t) => t.getAttribute("aria-selected") === "true")));

  /* ── Running timecode in the monitor (24 fps) ── */
  const tc = $("#timecode");
  const pad2 = (n) => String(n).padStart(2, "0");
  const tcStart = performance.now();
  const tickTC = (now) => {
    const frames = Math.floor(((now - tcStart) / 1000) * 24);
    const s = Math.floor(frames / 24);
    tc.textContent = `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}:${pad2(frames % 24)}`;
    if (!reduceMotion) requestAnimationFrame(tickTC);
  };
  requestAnimationFrame(tickTC);

  /* ── Luma waveform on the monitor canvas ── */
  const canvas = $("#scope");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  const sizeCanvas = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.floor(r.width));
    H = Math.max(1, Math.floor(r.height));
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  sizeCanvas();
  new ResizeObserver(sizeCanvas).observe(canvas);

  // a smooth pseudo-noise so the trace drifts like a real exposure changing
  const noise = (x, t) =>
    Math.sin(x * 2.1 + t * 0.6) * 0.5 +
    Math.sin(x * 5.3 - t * 0.9) * 0.25 +
    Math.sin(x * 11.7 + t * 1.7) * 0.125;

  const drawScope = (now) => {
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    // graticule
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = 8 + ((H - 16) * i) / 4;
      ctx.beginPath(); ctx.moveTo(28, y + 0.5); ctx.lineTo(W - 8, y + 0.5); ctx.stroke();
    }

    // trace: for each column plot a vertical spread of luma samples
    const cols = Math.floor(W / 2);
    const top = 8, bottom = H - 8, span = bottom - top;
    for (let c = 0; c < cols; c++) {
      const x = 28 + ((W - 36) * c) / cols;
      const u = c / cols;
      // image "content": a bright window in the middle, darker edges, moving highlight
      const base = 0.42 + 0.22 * Math.sin(u * Math.PI) + 0.12 * noise(u * 4, t);
      const spread = 0.12 + 0.08 * Math.abs(noise(u * 7 + 3, t * 0.7));
      const hl = Math.exp(-Math.pow((u - (0.5 + 0.3 * Math.sin(t * 0.35))) * 6, 2)) * 0.35;
      const n = 10;
      for (let k = 0; k < n; k++) {
        const r = (k / n) * 2 - 1;
        const luma = Math.min(1, Math.max(0, base + hl + r * spread * (1 - Math.abs(r)) * 2));
        const y = bottom - luma * span;
        const a = 0.12 + 0.5 * (1 - Math.abs(r));
        ctx.fillStyle = `rgba(232,179,90,${a.toFixed(3)})`;
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }

    // clip warning line at 100 IRE
    ctx.strokeStyle = "rgba(255,59,59,0.35)";
    ctx.beginPath(); ctx.moveTo(28, top + 0.5); ctx.lineTo(W - 8, top + 0.5); ctx.stroke();

    if (!reduceMotion) requestAnimationFrame(drawScope);
  };
  requestAnimationFrame(drawScope);

  /* ── Monitor tilt follows the pointer ── */
  const monitor = $("#monitor");
  if (finePointer && !reduceMotion) {
    const wrap = $(".monitor-wrap");
    wrap.addEventListener("mousemove", (e) => {
      const r = wrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      monitor.style.transform = `rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateZ(0)`;
    });
    wrap.addEventListener("mouseleave", () => { monitor.style.transform = ""; });
  }

  /* ── Reveal on scroll (generic + split headings + flows) ── */
  $$(".section-sub, .compat, .about-body > p:not(.fill-text), .pillars, .contact-form, .contact-list, .social, .formats, .tabs, .stack-card")
    .forEach((el) => el.classList.add("reveal"));
  $$(".pillars li, .chips li").forEach((el, i) => el.style.setProperty("--d", (i % 8) * 60));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  $$(".reveal, [data-split]:not(.hero-title), .flow:not([hidden])").forEach((el) => io.observe(el));

  /* ── Count-up stats ── */
  const easeOut = (p) => 1 - Math.pow(1 - p, 4);
  const countUp = (el) => {
    const raw = el.textContent.trim();
    const m = raw.match(/^([^\d]*)(\d[\d,.]*)(.*)$/);
    if (!m) return;
    const target = parseFloat(m[2].replace(/,/g, ""));
    const decimals = (m[2].split(".")[1] || "").length;
    const t0 = performance.now();
    const dur = 1600;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const v = target * easeOut(p);
      el.textContent = m[1] + v.toFixed(decimals) + m[3];
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = raw;
    };
    requestAnimationFrame(step);
  };
  if (!reduceMotion) {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        countUp(e.target);
        countIO.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    $$("[data-count]").forEach((el) => countIO.observe(el));
  }

  /* ── Sticky stack: scale cards down as the next one covers them ── */
  const stackCards = $$(".stack-card");
  stackCards.forEach((c, i) => c.style.setProperty("--i", i));
  const updateStack = () => {
    if (window.innerWidth <= 760) return;
    stackCards.forEach((card, i) => {
      const next = stackCards[i + 1];
      if (!next) { card.style.setProperty("--s", 1); return; }
      const r = card.getBoundingClientRect();
      const nr = next.getBoundingClientRect();
      // 0 when the next card is far below, 1 when it fully overlaps this one
      const p = Math.min(1, Math.max(0, (r.bottom - nr.top) / r.height));
      card.style.setProperty("--s", (1 - p * 0.06).toFixed(4));
    });
  };

  /* ── Scroll-fill paragraph (about) ── */
  const fill = $("[data-fill]");
  let fillWords = [];
  if (fill) {
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((piece) => {
            if (!piece) return;
            if (/^\s+$/.test(piece)) { frag.appendChild(document.createTextNode(" ")); return; }
            const s = document.createElement("span");
            s.className = "fw";
            s.textContent = piece;
            frag.appendChild(s);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          child.classList.add("fw");
        }
      });
    };
    walk(fill);
    fillWords = $$(".fw", fill);
  }
  const updateFill = () => {
    if (!fillWords.length) return;
    const r = fill.getBoundingClientRect();
    const vh = window.innerHeight;
    // progress from when the block enters the lower third to when it reaches the upper third
    const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (vh * 0.5 + r.height * 0.6)));
    const n = Math.round(p * fillWords.length);
    fillWords.forEach((w, i) => w.classList.toggle("on", i < n));
  };

  let rafPending = false;
  const onFrame = () => {
    rafPending = false;
    updateStack();
    updateFill();
  };
  const requestFrame = () => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(onFrame);
  };
  if (!reduceMotion) {
    window.addEventListener("scroll", requestFrame, { passive: true });
    window.addEventListener("resize", requestFrame);
    requestFrame();
  } else {
    fillWords.forEach((w) => w.classList.add("on"));
  }

  /* ── Custom cursor & magnetic buttons (fine pointers only) ── */
  if (finePointer && !reduceMotion) {
    const dot = $("#cursor");
    const ring = $("#cursor-ring");
    let mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      document.body.classList.add("cursor-on");
    });
    document.addEventListener("mouseleave", () => document.body.classList.remove("cursor-on"));
    const cursorLoop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(cursorLoop);
    };
    requestAnimationFrame(cursorLoop);
    const hoverables = "a, button, [role='tab'], .project-card, .chips li";
    document.addEventListener("mouseover", (e) => document.body.classList.toggle("cursor-hover", !!e.target.closest(hoverables)));

    $$(".magnetic").forEach((btn) => {
      const strength = 0.35;
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
        const inner = btn.querySelector("span");
        if (inner) inner.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
        const inner = btn.querySelector("span");
        if (inner) inner.style.transform = "";
      });
    });
  }

  /* ── Contact form ──
   * No backend yet: on submit this opens the visitor's email app with the
   * enquiry pre-filled. To send directly instead, point the form at a form
   * service (e.g. Formspree) or your own endpoint and POST the FormData.
   */
  const form = $("#contact-form");
  const status = $("#form-status");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;
    $$("[required]", form).forEach((input) => {
      const ok = input.checkValidity() && input.value.trim() !== "";
      input.closest(".field").classList.toggle("invalid", !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      status.className = "form-status err";
      status.textContent = "Please fill in your name, a valid email and a message.";
      return;
    }

    const d = Object.fromEntries(new FormData(form));
    const body = `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone || "-"}\nProject type: ${d.type}\n\n${d.message}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Enquiry: ${d.type}`)}&body=${encodeURIComponent(body)}`;

    status.className = "form-status ok";
    status.textContent = "Opening your email app — thanks, we'll get back to you shortly.";
    form.reset();
  });
  form.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("invalid"));
})();
