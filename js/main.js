/**
 * Portfolio Controller
 * --------------------
 * Fast, responsive architectural motion:
 * - Anti-flash doorway curtain transitions between pages
 * - GPU-composited elevation ruler & scroll reveals
 * - Instant tab/filter feedback with smooth incoming animation
 * - Lerped floating preview in Works Index mode
 */

(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  document.documentElement.classList.add("js-ready");

  const state = {
    filter: "all",
    viewMode: "gallery",
    activeProjectIndex: -1,
    activePerspective: "spatial",
    activeStageIndex: 0,
    lastFocused: null
  };

  function getByPath(obj, dotPath) {
    return dotPath.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);
  }

  function hexToRgbCmyk(hex) {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return { rgb: "", cmyk: "" };
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const k = 1 - Math.max(rn, gn, bn);
    const c = k === 1 ? 0 : Math.round(((1 - rn - k) / (1 - k)) * 100);
    const m = k === 1 ? 0 : Math.round(((1 - gn - k) / (1 - k)) * 100);
    const y = k === 1 ? 0 : Math.round(((1 - bn - k) / (1 - k)) * 100);
    const kp = Math.round(k * 100);
    return {
      rgb: `RGB: ${r}, ${g}, ${b}`,
      cmyk: `CMYK: ${c}, ${m}, ${y}, ${kp}`
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function replayEntrance(el) {
    if (!el || prefersReducedMotion()) return;
    el.classList.remove("panel-enter");
    void el.offsetWidth;
    el.classList.add("panel-enter");
  }

  /* ------------------------------------------------------------------------
     Static Content Binding
     ------------------------------------------------------------------------ */
  function bindStaticContent() {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const val = getByPath(data, el.dataset.bind);
      if (typeof val === "string") el.textContent = val;
    });

    const heroImg = document.getElementById("hero-img");
    if (heroImg && data.designer.heroPlate) {
      heroImg.src = data.designer.heroPlate.image;
      heroImg.alt = data.designer.heroPlate.alt;
    }

    const practiceImg = document.getElementById("practice-img");
    if (practiceImg && data.practice) {
      practiceImg.src = data.practice.studioImage;
      practiceImg.alt = data.practice.studioImageAlt;
    }

    const emailLink = document.querySelector(".email-link");
    if (emailLink && data.designer.email) {
      emailLink.href = `mailto:${data.designer.email}`;
    }

    const phoneLink = document.querySelector(".phone-link");
    if (phoneLink && data.designer.phone) {
      phoneLink.href = `tel:${data.designer.phone}`;
    }
  }

  /* ------------------------------------------------------------------------
     Snappy Anti-Flash Doorway Curtain
     ------------------------------------------------------------------------ */
  function initDoorwayTransitions() {
    const curtain = document.getElementById("room-curtain");
    const curtainKicker = document.getElementById("curtain-kicker");
    const curtainTitle = document.getElementById("curtain-title");

    const triggerEnter = () => {
      document.documentElement.classList.remove("curtain-wait");
      document.documentElement.classList.add("is-entered");
    };

    if (!curtain || prefersReducedMotion()) {
      triggerEnter();
      return;
    }

    let arrivingRoom = null;
    try {
      arrivingRoom = window.sessionStorage?.getItem("arriving-room");
      if (arrivingRoom) window.sessionStorage.removeItem("arriving-room");
    } catch {}

    if (arrivingRoom) {
      const [kicker, title] = arrivingRoom.split(" / ");
      if (curtainKicker) curtainKicker.textContent = kicker ? `ROOM ${kicker}` : "ENTERING";
      if (curtainTitle) curtainTitle.textContent = title || arrivingRoom;

      requestAnimationFrame(() => {
        document.documentElement.classList.remove("curtain-wait");
        curtain.classList.add("is-parting");
        document.documentElement.classList.add("is-entered");
        setTimeout(() => {
          curtain.classList.remove("is-parting");
        }, 360);
      });
    } else {
      requestAnimationFrame(triggerEnter);
    }

    window.addEventListener("pageshow", () => {
      curtain.classList.remove("is-covering", "is-parting");
      triggerEnter();
    });

    document.addEventListener("click", (event) => {
      const anchor = event.target?.closest ? event.target.closest("a[href]") : null;
      if (!anchor) return;
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (anchor.target === "_blank") return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http")) return;

      event.preventDefault();
      const roomLabel = anchor.dataset.room || "01 / Selected Works";
      const [kicker, title] = roomLabel.split(" / ");
      if (curtainKicker) curtainKicker.textContent = kicker ? `ENTERING ${kicker}` : "ENTERING";
      if (curtainTitle) curtainTitle.textContent = title || roomLabel;

      try {
        window.sessionStorage?.setItem("arriving-room", roomLabel);
      } catch {}

      curtain.classList.remove("is-parting");
      curtain.classList.add("is-covering");
      setTimeout(() => {
        window.location.href = href;
      }, 280);
    });
  }

  /* ------------------------------------------------------------------------
     Margin Elevation Ruler & Scroll Reveals (rAF-throttled)
     ------------------------------------------------------------------------ */
  function initScrollChoreography() {
    const header = document.getElementById("site-header");
    const needle = document.getElementById("ruler-needle");
    const readout = document.getElementById("ruler-readout");
    let rafPending = false;

    const syncScroll = () => {
      rafPending = false;
      const y = window.scrollY || 0;
      if (header) header.classList.toggle("is-scrolled", y > 20);

      const docHeight =
        (document.documentElement?.scrollHeight || 0) - (window.innerHeight || 0);
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

      if (needle) needle.style.setProperty("--scroll-progress", progress.toFixed(4));
      if (readout) readout.textContent = `EL. ${(progress * 12).toFixed(2)}M`;
    };

    syncScroll();
    window.addEventListener(
      "scroll",
      () => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(syncScroll);
      },
      { passive: true }
    );

    const reveals = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
      reveals.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  function initMobileNav() {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("site-nav");
    if (!nav) return;

    // Morphing navigation pill
    const links = Array.from(nav.querySelectorAll("a"));
    if (links.length) {
      const pill = document.createElement("span");
      pill.className = "nav-morph-pill";
      pill.setAttribute("aria-hidden", "true");
      nav.prepend(pill);

      const activeLink = nav.querySelector('a[aria-current="page"]');
      const movePill = (target) => {
        // hide only when the nav has collapsed into the mobile menu (matches the CSS breakpoint)
        const collapsed = toggle && getComputedStyle(toggle).display !== "none";
        if (!target || collapsed) {
          pill.style.opacity = "0";
          return;
        }
        pill.style.width = `${target.offsetWidth}px`;
        pill.style.transform = `translateX(${target.offsetLeft}px)`;
        pill.style.opacity = "1";
      };

      requestAnimationFrame(() => movePill(activeLink));
      window.addEventListener("resize", () => movePill(activeLink));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => movePill(activeLink));
      if (window.ResizeObserver) new ResizeObserver(() => { if (!nav.classList.contains("has-hover-target")) movePill(activeLink); }).observe(nav);

      links.forEach((link) => {
        link.addEventListener("mouseenter", () => {
          nav.classList.add("has-hover-target");
          links.forEach((l) => l.classList.toggle("is-pill-target", l === link));
          movePill(link);
        });
        link.addEventListener("focus", () => {
          nav.classList.add("has-hover-target");
          links.forEach((l) => l.classList.toggle("is-pill-target", l === link));
          movePill(link);
        });
      });

      nav.addEventListener("mouseleave", () => {
        nav.classList.remove("has-hover-target");
        links.forEach((l) => l.classList.remove("is-pill-target"));
        movePill(activeLink);
      });
    }

    if (!toggle) return;

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------------
     HOME PAGE: Story Through Work
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const container = document.getElementById("home-story-beats");
    if (!container || !data.homeStoryBeats) return;

    container.innerHTML = data.homeStoryBeats
      .map(
        (beat, idx) => `
          <a
            class="story-beat reveal ${idx % 2 === 1 ? "is-reversed" : ""}"
            href="works.html?project=${escapeHtml(beat.projectId)}"
            data-room="01 / ${escapeHtml(beat.title)}"
          >
            <figure class="story-plate">
              <img src="${escapeHtml(beat.image)}" alt="${escapeHtml(beat.imageAlt)}" loading="lazy">
            </figure>
            <div class="story-copy">
              <span class="story-meta">${escapeHtml(beat.index)} · ${escapeHtml(beat.meta)}</span>
              <h3 class="story-title">${escapeHtml(beat.title)}</h3>
              <p class="story-text">${escapeHtml(beat.story)}</p>
              <span class="story-link">Open Case Study <span aria-hidden="true">→</span></span>
            </div>
          </a>
        `
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     WORKS PAGE: Gallery <-> Index Mode + Instant Folio Drawer
     ------------------------------------------------------------------------ */
  function initWorksPage() {
    const grid = document.getElementById("works-grid");
    const backdrop = document.getElementById("folio-backdrop");
    const drawer = document.getElementById("folio-drawer");
    const closeBtn = document.getElementById("folio-close");
    const prevBtn = document.getElementById("folio-prev");
    const nextBtn = document.getElementById("folio-next");
    const panelEl = document.getElementById("folio-panel");
    const floatPreview = document.getElementById("index-float-preview");
    const floatImg = document.getElementById("index-float-img");

    // Smooth lerped floating preview for Index Mode
    let floatTargetX = -400;
    let floatTargetY = -400;
    let floatX = -400;
    let floatY = -400;
    let floatRaf = null;

    function tickFloat() {
      if (!floatPreview || !floatPreview.classList.contains("is-active")) {
        floatRaf = null;
        return;
      }
      floatX += (floatTargetX - floatX) * 0.22;
      floatY += (floatTargetY - floatY) * 0.22;
      floatPreview.style.setProperty("--fx", `${floatX.toFixed(1)}px`);
      floatPreview.style.setProperty("--fy", `${floatY.toFixed(1)}px`);
      floatRaf = requestAnimationFrame(tickFloat);
    }

    function updateFilterCounts() {
      const counts = {
        all: data.projects.length,
        spatial: data.projects.filter((p) => p.filterGroup === "spatial").length,
        communication: data.projects.filter((p) => p.filterGroup === "communication").length
      };
      Object.entries(counts).forEach(([k, val]) => {
        const el = document.getElementById(`count-${k}`);
        if (el) el.textContent = String(val).padStart(2, "0");
      });
    }

    function positionFilterIndicator() {
      const activeTab = document.querySelector(".filter-tab.is-active");
      const indicator = document.getElementById("filter-indicator");
      if (!activeTab || !indicator) return;
      indicator.style.width = `${activeTab.offsetWidth || 48}px`;
      indicator.style.transform = `translateX(${activeTab.offsetLeft || 0}px)`;
    }

    function syncPerspectiveTabs() {
      document.querySelectorAll(".persp-tab").forEach((t) => {
        const active = t.dataset.view === state.activePerspective;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
    }

    // Round 74 · shared palette markup (spatial tab + branding-only communication tab)
    function paletteHtml(materials) {
      if (!materials || !materials.length) return "";
      return `<div class="folio-comm-palette"><span class="mono-label">Colour Palette</span><div class="material-row" style="--mc:${Math.min(materials.length, 4)}">` +
        materials.map((m) => { const codes = hexToRgbCmyk(m.hex); return `<span class="material-chip"><span class="material-swatch" style="background:${escapeHtml(m.hex)}"></span><span class="material-info"><span class="material-name">${escapeHtml(m.name)}</span><span class="material-codes"><span>${escapeHtml(codes.rgb)}</span><span>${escapeHtml(codes.cmyk)}</span></span></span></span>`; }).join("") +
        `</div></div>`;
    }

    function renderFolioPanel(project) {
      if (!panelEl) return;
      // Round 72 · projects can drop the Communication tab (communication: null)
      const commTab = document.querySelector('.persp-tab[data-view="communication"]');
      if (commTab) commTab.hidden = !project.communication;
      if (!project.communication && state.activePerspective === "communication") { state.activePerspective = "spatial"; syncPerspectiveTabs(); }

      if (state.activePerspective === "spatial") {
        const s = project.spatial;
        panelEl.innerHTML = `
          <p class="folio-summary">${escapeHtml(s.summary)}</p>
          <div class="folio-specs"${s.specs.length ? "" : " hidden"}>
            ${s.specs
              .map(
                (item) => `
                  <div class="folio-spec-item">
                    <span>${escapeHtml(item.label)}</span>
                    <span>${escapeHtml(item.value)}</span>
                  </div>
                `
              )
              .join("")}
          </div>
          <div>
            <span class="mono-label">Material Palette</span>
            <div class="material-row" style="--mc:${Math.min(s.materials.length, 4)}">
              ${s.materials
                .map((m) => {
                  const codes = hexToRgbCmyk(m.hex);
                  return `
                    <span class="material-chip">
                      <span class="material-swatch" style="background:${escapeHtml(m.hex)}"></span>
                      <span class="material-info">
                        <span class="material-name">${escapeHtml(m.name)}</span>
                        <span class="material-codes"><span>${escapeHtml(codes.rgb)}</span><span>${escapeHtml(codes.cmyk)}</span></span>
                      </span>
                    </span>
                  `;
                })
                .join("")}
            </div>
          </div>
        `;
      } else if (state.activePerspective === "communication") {
        const c = project.communication;
        if (c.logo) {
          panelEl.innerHTML = `<figure class="folio-comm-logo"><img src="${escapeHtml(c.logo)}" alt="${escapeHtml(c.logoAlt || project.title + " logo")}"></figure>${c.summary ? `<p class="folio-summary folio-comm-note">${escapeHtml(c.summary)}</p>` : ""}${paletteHtml(project.spatial && project.spatial.materials)}`;
          replayEntrance(panelEl);
          return;
        }
        const pat = c.patterns;
        const patHtml = pat ? `<div class="folio-patterns"><span class="mono-label">Pattern System</span><img src="${escapeHtml(pat.src)}" alt="Botanical string-art patterns derived from a plant leaflet"><div class="folio-pattern-names" style="--pn:${(pat.names || []).length}">${(pat.names || []).map((n) => `<span>${escapeHtml(n)}</span>`).join("")}</div>${pat.note ? `<p class="folio-pattern-note">${escapeHtml(pat.note)}</p>` : ""}</div>` : "";
        panelEl.innerHTML = `
          <p class="folio-summary">${escapeHtml(c.summary)}</p>
          ${patHtml}
          <div class="folio-specs"${c.specs.length ? "" : " hidden"}>
            ${c.specs
              .map(
                (item) => `
                  <div class="folio-spec-item">
                    <span>${escapeHtml(item.label)}</span>
                    <span>${escapeHtml(item.value)}</span>
                  </div>
                `
              )
              .join("")}
          </div>
          <div>
            <span class="mono-label">Communication Artifacts</span>
            <ul class="artifacts-list">
              ${c.artifacts.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}
            </ul>
          </div>
        `;
      } else {
        panelEl.innerHTML = `
          <span class="mono-label">Where Space and Communication Meet</span>
          <p class="synthesis-quote">${escapeHtml(project.synthesis)}</p>
        `;
      }

      replayEntrance(panelEl);
    }

    function renderFolioProject(project) {
      document.getElementById("folio-meta").textContent = `${project.index} · ${project.location} · ${project.year}`;
      document.getElementById("folio-title").textContent = project.title;
      document.getElementById("folio-discipline").textContent = project.discipline;

      const img = document.getElementById("folio-img");
      const figureEl =
        img && typeof img.closest === "function"
          ? img.closest(".folio-figure")
          : img
            ? img.parentElement
            : null;
      if (figureEl) {
        figureEl.classList.toggle("is-comm-stage", project.filterGroup === "communication");
        const oldVideo = figureEl.querySelector(".folio-video");
        if (oldVideo) {
          oldVideo.pause();
          oldVideo.removeAttribute("src");
          oldVideo.remove();
        }
        const oldDiptych = figureEl.querySelector(".folio-diptych");
        if (oldDiptych) oldDiptych.remove();
        const oldManual = figureEl.querySelector(".folio-manual");
        if (oldManual) oldManual.remove();
        const oldStage = figureEl.querySelector(".folio-stage");
        if (oldStage) oldStage.remove();
      }
      img.src = project.image;
      img.alt = project.imageAlt;

      const thumbsWrap = document.getElementById("folio-thumbs");
      if (thumbsWrap) {
        const allItems = Array.isArray(project.gallery) && project.gallery.length
          ? project.gallery
          : [{ src: project.image, alt: project.imageAlt }];
        // Round 55 · floorplans, sections and diagrams sit in their own block below the photos
        const photoItems = allItems.filter((g) => g.kind !== "drawing");
        const items = photoItems.length ? photoItems : allItems;
        const drawingItems = allItems.filter((g) => g.kind === "drawing");
        const oldDrawings = document.getElementById("folio-drawings");
        if (oldDrawings) oldDrawings.remove();
        if (drawingItems.length && figureEl && figureEl.parentElement) {
          const block = document.createElement("section");
          block.id = "folio-drawings";
          block.className = "folio-drawings";
          // Round 64 · drawing set viewer: one featured sheet on a quiet stage, an index strip of equal tiles below
          const pad = (n) => String(n).padStart(2, "0");
          block.innerHTML = `<div class="dset-head"><span class="mono-label">${escapeHtml(project.drawingsLabel || "Floorplans & Drawings")}</span><span class="dset-count"><b>01</b> / ${pad(drawingItems.length)}</span></div>` +
            `<div class="dset-stage"><img class="dset-main" src="${escapeHtml(drawingItems[0].src)}" alt="${escapeHtml(drawingItems[0].alt || "")}"></div>` +
            `<div class="dset-index" style="--n:${Math.max(2, Math.min(drawingItems.length, 6))}">` +
            drawingItems.map((d, i) => `<button type="button" class="dset-tile${i === 0 ? " is-active" : ""}" data-i="${i}" aria-label="Show drawing ${i + 1}"><img src="${escapeHtml(d.src)}" alt=""><span>${pad(i + 1)}${d.label ? ` · ${escapeHtml(d.label)}` : ""}</span></button>`).join("") +
            `</div>`;
          figureEl.parentElement.insertBefore(block, figureEl.nextSibling);
          const mainImg = block.querySelector(".dset-main");
          const countEl = block.querySelector(".dset-count b");
          block.querySelectorAll(".dset-tile").forEach((btn) => {
            btn.addEventListener("click", () => {
              const i = Number(btn.dataset.i); const d = drawingItems[i];
              block.querySelectorAll(".dset-tile").forEach((t) => t.classList.toggle("is-active", t === btn));
              mainImg.classList.add("is-swapping");
              setTimeout(() => { mainImg.src = d.src; mainImg.alt = d.alt || ""; countEl.textContent = pad(i + 1); }, 180);
              mainImg.onload = () => mainImg.classList.remove("is-swapping");
            });
          });
          // Round 71 · wide presentation sheets: widen the stage to the sheets so they read large
          Promise.all(drawingItems.map((d) => new Promise((res) => { const im = new Image(); im.onload = () => res(im.naturalWidth / im.naturalHeight); im.onerror = () => res(0); im.src = d.src; })))
            .then((rs) => {
              if (!rs.some((r) => r >= 2.2)) return;
              const stage = block.querySelector(".dset-stage");
              const fit = (i) => { stage.style.aspectRatio = String(Math.min(Math.max(rs[i] || 1.6, 1.6), 3.4)); };
              fit(0);
              block.querySelectorAll(".dset-tile").forEach((btn) => btn.addEventListener("click", () => setTimeout(() => fit(Number(btn.dataset.i)), 180)));
            });
        }

        // Round 77 · a project's design document sits in its own section, separate from the image slider
        // Round 81 · a project can carry several documents; each gets its own page-turning section, in order
        document.querySelectorAll(".folio-doc").forEach((x) => x.remove());
        const docList = project.documents || (project.document ? [project.document] : []);
        let docAnchor = null;
        if (figureEl && figureEl.parentElement) docList.forEach((d, docIdx) => {
          const sec = document.createElement("section");
          if (docIdx === 0) sec.id = "folio-doc";
          sec.className = "folio-doc";
          const tot = d.pageCount || 1;
          const pad2 = (n) => String(n).padStart(2, "0");
          const pageSrc = (i) => `${d.pagePrefix}${pad2(i + 1)}.jpg`;
          let busy = false;
          // Round 83 · paper leaf: a strip-built page that curls as it turns, two-sided, lit by its angle
          const N_STRIPS = 14;
          const stripPos = (x0, x1, i) => { const r = N_STRIPS / (x1 - x0); return `${((x0 * r + i) / (r - 1)) * 100}% 0`; };
          const stripSize = (x0, x1) => `${(N_STRIPS / (x1 - x0)) * 100}% 100%`;
          const buildLeaf = () => {
            const leaf = document.createElement("div"); leaf.className = "pl-leaf";
            let parent = leaf; const strips = [];
            for (let i = 0; i < N_STRIPS; i++) {
              const st = document.createElement("div"); st.className = "pl-strip" + (i === 0 ? " pl-root" : "");
              st.innerHTML = `<i class="pl-face pl-front"><b class="pl-ink"></b><b class="pl-lit"></b></i><i class="pl-face pl-back"><b class="pl-ink"></b><b class="pl-lit"></b></i>`;
              parent.appendChild(st); strips.push(st); parent = st;
            }
            leaf.strips = strips; return leaf;
          };
          // face = {src, x0, x1, paper}: x0..x1 = which horizontal slice of the page image the face shows
          const paintLeaf = (leaf, front, back) => {
            leaf.strips.forEach((st, i) => {
              const f = st.children[0].firstChild, bk = st.children[1].firstChild;
              f.style.backgroundImage = `url("${front.src}")`; f.style.backgroundSize = stripSize(front.x0, front.x1); f.style.backgroundPosition = stripPos(front.x0, front.x1, i);
              const j = back.paper ? i : N_STRIPS - 1 - i;
              bk.style.backgroundImage = `url("${back.src}")`; bk.style.backgroundSize = stripSize(back.x0, back.x1); bk.style.backgroundPosition = stripPos(back.x0, back.x1, j);
              st.children[1].classList.toggle("pl-paper", !!back.paper);
            });
          };
          const turnLeaf = (leaf, from, to, shadows, onEnd) => {
            const dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 10 : 1050;
            const sign = to < from ? 1 : -1;
            const t0 = performance.now();
            const frame = (now) => {
              const t = Math.min(1, (now - t0) / dur);
              const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
              const A = from + (to - from) * e;
              const lift = Math.sin(Math.PI * t);
              const bend = sign * lift * 5.2;
              leaf.strips.forEach((st, i) => {
                const ang = i === 0 ? A : bend;
                st.style.transform = `rotateY(${ang}deg)`;
                const c = (A + i * bend) * Math.PI / 180;
                const k = Math.abs(Math.cos(c));
                st.children[0].lastChild.style.opacity = String((1 - k) * .55);
                st.children[1].lastChild.style.opacity = String((1 - k) * .45);
                st.children[0].lastChild.style.setProperty("--sheen", String(lift * k * .22));
              });
              shadows.forEach((sh) => { sh.style.opacity = String(lift * .55); });
              if (t < 1) requestAnimationFrame(frame); else onEnd();
            };
            // pose the leaf before it shows, so it never flashes its previous position
            frame(t0); leaf.style.visibility = "visible";
          };
          const decoded = new Map();
          const pre = (srcs) => Promise.all(srcs.map((u) => { if (!decoded.has(u)) { const im = new Image(); im.src = u; decoded.set(u, (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => im)); } return decoded.get(u); }));
          const head = `<div class="dset-head"><span class="mono-label">${escapeHtml(d.title || "Design Document")}</span><span class="dset-count"><b>01</b> / ${pad2(tot)}</span></div>`;
          const ctrls = `<div class="doc-controls"><button type="button" class="doc-btn" data-doc-prev>‹ Prev</button><span class="doc-label">${escapeHtml(d.label || "")}</span>${d.pdfUrl ? `<a class="doc-btn doc-pdf" href="${escapeHtml(d.pdfUrl)}" target="_blank" rel="noopener noreferrer">Open PDF ↗</a>` : ""}<button type="button" class="doc-btn" data-doc-next>Next ›</button></div>`;
          let go;
          if (d.booklet) {
            // Round 83 · a saddle-stitched booklet: each PDF page is a spread; page 1 holds the front cover (right) and back cover (left)
            const last = tot; // states 0 (closed, front) .. tot-1 spreads .. tot (closed, back)
            sec.classList.add("is-booklet");
            sec.innerHTML = head + `<div class="bk-stage"><div class="bk-book"><div class="bk-half bk-l"><i class="pl-shadow"></i></div><div class="bk-half bk-r"><i class="pl-shadow"></i></div><i class="bk-spine"></i></div></div>` + ctrls;
            const book = sec.querySelector(".bk-book"), L = sec.querySelector(".bk-l"), R = sec.querySelector(".bk-r");
            const leaf = buildLeaf(); leaf.classList.add("bk-leaf"); book.appendChild(leaf);
            const countEl = sec.querySelector(".dset-count");
            const half = (st, side) => {
              if (st <= 0) return side === "r" ? { src: pageSrc(0), x0: .5, x1: 1 } : null;
              if (st >= last) return side === "l" ? { src: pageSrc(0), x0: 0, x1: .5 } : null;
              return { src: pageSrc(st), x0: side === "l" ? 0 : .5, x1: side === "l" ? .5 : 1 };
            };
            const setHalf = (el, f) => {
              el.classList.toggle("is-empty", !f);
              el.style.backgroundImage = f ? `url("${f.src}")` : "none";
              el.style.backgroundPosition = f && f.x0 ? "100% 0" : "0 0";
            };
            const shift = (st) => { book.style.transform = st <= 0 ? "translateX(-25%)" : st >= last ? "translateX(25%)" : "translateX(0)"; };
            const label = (st) => { countEl.innerHTML = st <= 0 ? "<b>Front cover</b>" : st >= last ? "<b>Back cover</b>" : `<b>${pad2(st * 2)}–${pad2(st * 2 + 1)}</b> / ${pad2(tot * 2)}`; };
            let s = 0;
            setHalf(L, half(0, "l")); setHalf(R, half(0, "r")); shift(0); label(0);
            go = (dir) => {
              if (busy) return;
              const n = s + dir;
              if (n < 0 || n > last) { // wrap: jump without a turn
                s = dir > 0 ? 0 : last; setHalf(L, half(s, "l")); setHalf(R, half(s, "r")); shift(s); label(s); return;
              }
              busy = true;
              const fR = half(dir > 0 ? s : n, "r"), bL = half(dir > 0 ? n : s, "l");
              pre([pageSrc(0), pageSrc(Math.min(Math.max(n, 1), tot - 1))]).then(() => {
                paintLeaf(leaf, fR, bL);
                if (dir > 0) { setHalf(R, half(n, "r")); } else { setHalf(L, half(n, "l")); }
                shift(n);
                const shadowEl = (dir > 0 ? R : L).querySelector(".pl-shadow");
                turnLeaf(leaf, dir > 0 ? 0 : -180, dir > 0 ? -180 : 0, [shadowEl], () => {
                  if (dir > 0) setHalf(L, half(n, "l")); else setHalf(R, half(n, "r"));
                  leaf.style.visibility = "hidden"; shadowEl.style.opacity = "0";
                  s = n; label(s); busy = false;
                  pre([pageSrc(Math.min(s + 1, tot - 1)), pageSrc(Math.max(s - 1, 1))]);
                });
              });
            };
          } else {
            let di = 0;
            sec.innerHTML = head + `<div class="doc-book"><div class="doc-page doc-under"><img alt="" src="${escapeHtml(pageSrc(0))}"><i class="pl-shadow"></i></div><div class="doc-page doc-top"><img alt="Page 01 of ${pad2(tot)}" src="${escapeHtml(pageSrc(0))}"></div></div>` + ctrls;
            const bookEl = sec.querySelector(".doc-book");
            const under = sec.querySelector(".doc-under img"), top = sec.querySelector(".doc-top"), topImg = top.querySelector("img");
            const shadowEl = sec.querySelector(".doc-under .pl-shadow");
            const leaf = buildLeaf(); bookEl.appendChild(leaf);
            const countB = sec.querySelector(".dset-count b");
            go = (dir) => {
              if (busy) return;
              const ni = (di + dir + tot) % tot;
              busy = true;
              pre([pageSrc(ni)]).then(() => {
                const turning = dir > 0 ? pageSrc(di) : pageSrc(ni);
                paintLeaf(leaf, { src: turning, x0: 0, x1: 1 }, { src: turning, x0: 0, x1: 1, paper: true });
                under.src = dir > 0 ? pageSrc(ni) : pageSrc(di);
                top.style.visibility = "hidden";
                turnLeaf(leaf, dir > 0 ? 0 : -180, dir > 0 ? -180 : 0, [shadowEl], () => {
                  topImg.src = pageSrc(ni); topImg.alt = `Page ${pad2(ni + 1)} of ${pad2(tot)}`;
                  top.style.visibility = ""; leaf.style.visibility = "hidden"; shadowEl.style.opacity = "0";
                  di = ni; countB.textContent = pad2(di + 1); busy = false;
                });
              });
            };
          }
          sec.querySelector("[data-doc-prev]").onclick = () => go(-1);
          sec.querySelector("[data-doc-next]").onclick = () => go(1);
          const drawingsEl2 = figureEl.parentElement.querySelector(".folio-drawings");
          const after2 = docAnchor || drawingsEl2 || figureEl;
          figureEl.parentElement.insertBefore(sec, after2.nextSibling);
          docAnchor = sec;
        });

        // Round 68 · interactive 3D mesh screen for The Library of Hidden Arts
        const oldModel = document.getElementById("folio-screen3d");
        if (oldModel) oldModel.remove();
        if (project.id === "library-of-hidden-arts" && figureEl && figureEl.parentElement) {
          const sec = document.createElement("section");
          sec.id = "folio-screen3d";
          sec.className = "folio-screen3d";
          // Round 75 · floorplans first, then the 3D model
          const drawingsEl = figureEl.parentElement.querySelector(".folio-drawings");
          const after = drawingsEl || figureEl;
          figureEl.parentElement.insertBefore(sec, after.nextSibling);
          import("./screen3d.js?v=12").then((m) => { if (sec.isConnected) m.mountScreen3D(sec); })
            .catch(() => { sec.remove(); });
        }

        // Round 80 · interactive 3D Compose panel for Makers Avenue
        const oldCompose = document.getElementById("folio-compose3d");
        if (oldCompose) oldCompose.remove();
        if (project.id === "makers-avenue" && figureEl && figureEl.parentElement) {
          const sec = document.createElement("section");
          sec.id = "folio-compose3d";
          sec.className = "folio-screen3d folio-compose3d";
          const drawingsEl = figureEl.parentElement.querySelector(".folio-drawings");
          const after = drawingsEl || figureEl;
          figureEl.parentElement.insertBefore(sec, after.nextSibling);
          import("./compose3d.js?v=11").then((m) => { if (sec.isConnected) m.mountCompose3D(sec); })
            .catch(() => { sec.remove(); });
        }

        let captionEl = document.getElementById("folio-caption");
        if (!captionEl && thumbsWrap.parentElement) {
          captionEl = document.createElement("figcaption");
          captionEl.id = "folio-caption";
          captionEl.className = "folio-caption";
          thumbsWrap.parentElement.insertBefore(captionEl, thumbsWrap);
        }

        let currentSlide = 0;
        let reelTimer = null;
        const stopReel = () => {
          if (reelTimer) {
            clearInterval(reelTimer);
            reelTimer = null;
          }
          if (figureEl) {
            figureEl.classList.remove("is-reel-playing");
            const badge = figureEl.querySelector(".folio-reel-badge");
            if (badge) badge.hidden = true;
          }
        };

        // Round 67 · tall or square images show whole: contained in the 3:2 frame over a soft blurred fill of themselves
        if (img && !img.dataset.fitBound) {
          img.dataset.fitBound = "1";
          const fit = () => {
            if (!figureEl || !img.naturalWidth) return;
            const tall = img.naturalWidth / img.naturalHeight < 1.3;
            figureEl.classList.toggle("is-fit", tall);
            figureEl.style.setProperty("--fit-bg", tall ? `url("${img.currentSrc || img.src}")` : "none");
          };
          img.addEventListener("load", fit);
          if (img.complete) fit();
        }
        const showSlide = (idx) => {
          stopReel();
          currentSlide = (idx + items.length) % items.length;
          const item = items[currentSlide];

          let videoEl = figureEl ? figureEl.querySelector(".folio-video") : null;
          let diptychEl = figureEl ? figureEl.querySelector(".folio-diptych") : null;
          let manualEl = figureEl ? figureEl.querySelector(".folio-manual") : null;
          let stageEl = figureEl ? figureEl.querySelector(".folio-stage") : null;
          if (stageEl) { stageEl.hidden = true; stageEl.style.display = "none"; }
          if (videoEl) {
            videoEl.pause();
            videoEl.hidden = true;
            videoEl.style.display = "none";
          }
          if (diptychEl) {
            diptychEl.hidden = true;
            diptychEl.style.display = "none";
          }
          if (manualEl) {
            manualEl.hidden = true;
            manualEl.style.display = "none";
          }
          img.hidden = false;
          img.style.display = "block";

          if (item.type === "mp4" && figureEl) {
            img.hidden = true;
            img.style.display = "none";
            if (!videoEl) {
              videoEl = document.createElement("video");
              videoEl.className = "folio-video";
              videoEl.controls = true;
              videoEl.loop = true;
              videoEl.muted = true;
              videoEl.playsInline = true;
              figureEl.insertBefore(videoEl, img);
            }
            videoEl.controls = !item.ambient;
            if (videoEl.getAttribute("src") !== item.src) videoEl.src = item.src;
            videoEl.hidden = false;
            videoEl.style.display = "block";
            videoEl.play().catch(() => {});
          } else if (item.type === "brand-manual" && figureEl) {
            img.hidden = true;
            img.style.display = "none";
            if (!manualEl) {
              manualEl = document.createElement("div");
              manualEl.className = "folio-manual";
              figureEl.insertBefore(manualEl, img);
            }
            const pages = [
              {
                num: "01",
                label: "COVER",
                html: `<div class="bm-cover"><div class="bm-cover-top"><span>DOC // AUT-FSAE-BG-2026</span><span>AUCKLAND UNIVERSITY OF TECHNOLOGY</span><span>REV 01 // STUDIO EDITION</span></div><div class="bm-cover-mid"><img src="assets/images/aut-fsae/autfsae-logo-wordmark.png" alt="AUT FSAE Crest"><h3>AUT FSAE</h3><p>BRAND IDENTITY &amp; DESIGN MANUAL</p></div><div class="bm-cover-bot"><span>FORMULA SAE AUSTRALASIA</span><span>DESIGN &amp; MEDIA DIVISION</span><span>A3 LANDSCAPE // 420×297MM</span></div></div>`
              },
              {
                num: "02",
                label: "TABLE OF CONTENT",
                html: `<div class="bm-spread"><div class="bm-side-light"><span class="bm-tag">00 // DIRECTORY</span><h4>Table of<br><span>Content</span></h4><p>A unified visual and technical standard governing AUT’s Formula SAE race programme across chassis livery, digital media, apparel, and partner communications.</p><small>GOVERNANCE: 2026 Formula SAE Australasia · AUT FSAE Media &amp; Design Division</small></div><div class="bm-main-list"><div><b>01</b><span>Brand Overview</span><em>01–08</em></div><div><b>02</b><span>Mark &amp; Signatures</span><em>10–22</em></div><div><b>03</b><span>Colour System</span><em>24–25</em></div><div><b>04</b><span>Typography</span><em>27–33</em></div><div><b>05</b><span>Graphic Elements</span><em>35–36</em></div><div><b>06</b><span>Tone of Voice</span><em>38</em></div><div><b>07</b><span>Photography</span><em>40–41</em></div><div><b>08</b><span>Visual Summary</span><em>43–48</em></div></div></div>`
              },
              {
                num: "03",
                label: "01 // BRAND OVERVIEW",
                html: `<div class="bm-spread"><div class="bm-side-dark"><span class="bm-num">01</span><h4>Brand Overview</h4><p>AUT’s student-led Formula SAE race team, engineering, manufacturing, and racing single-seat formula cars in Tāmaki Makaurau.</p><strong>ENGINEERED <span>TO PERFORM.</span> BUILT AS ONE.</strong></div><div class="bm-main-table"><h5>IDENTITY ORIGIN &amp; PILLARS</h5><p><b>Mission:</b> Engineer high-performance formula race cars through student-led innovation, hands-on fabrication, and disciplined teamwork.</p><p><b>Core Values:</b> Precision Engineering · Collective Drive · Relentless Innovation · Manaakitanga &amp; Respect</p><p><b>Crest Evolution:</b> 01 Spur Gear (Torque &amp; Drivetrain) · 02 Velocity Arcs (Downforce &amp; Speed) · 03 Circuit Nodes (Powertrain &amp; Telemetry) · 04 Teardrop Apex (Aerodynamic Profile)</p></div></div>`
              },
              {
                num: "04",
                label: "02 // MARK & SIGNATURES",
                html: `<div class="bm-spread"><div class="bm-side-red"><span class="bm-num">02</span><h4>Mark &amp; Signatures</h4><p>The AUT FSAE crest and stacked wordmark form our primary signature. Always preserve the 20mm exclusion zone and 5×3 modular proportions.</p></div><div class="bm-main-table"><h5>APPROVED LOCKUPS &amp; CLEARANCE</h5><div class="bm-lockups"><div class="is-dark"><img src="assets/images/aut-fsae/autfsae-logo-wordmark.png" alt=""><span>CARBON</span></div><div class="is-light"><img src="assets/images/aut-fsae/autfsae-logo-emblem.jpg" alt=""><span>EMBLEM</span></div></div><p><b>Clearance:</b> 20mm exclusion buffer (175mm × 135mm) · Minimum crest height 12mm.</p><p><b>Prohibited:</b> Never crop gear teeth, stretch aspect ratios, detach teardrop core, or apply unapproved gradients.</p></div></div>`
              },
              {
                num: "05",
                label: "03 // COLOUR SYSTEM",
                html: `<div class="bm-spread"><div class="bm-side-dark"><span class="bm-num">03</span><h4>Colour System</h4><p>High-contrast motorsport palette anchored by Carbon Black and Warm Titanium Cream, sharpened by AUT Racing Crimson.</p><small>45% Carbon Black · 30% Cream · 15% Crimson · 10% Slate</small></div><div class="bm-main-table"><h5>PRIMARY &amp; SUPPORTING PALETTE</h5><div class="bm-swatches"><div><i style="background:#181817"></i><b>Carbon Black</b><span>#181817 · R24 G24 B23<br>C72 M66 Y65 K80</span></div><div><i style="background:#B41E1D"></i><b>Racing Crimson</b><span>#B41E1D · R180 G30 B29<br>C18 M98 Y96 K8</span></div><div><i style="background:#E6E3C6"></i><b>Titanium Cream</b><span>#E6E3C6 · R230 G227 B198<br>C10 M9 Y24 K0</span></div><div><i style="background:#4A4D50"></i><b>Chassis Slate</b><span>#4A4D50 · R74 G77 B80<br>C68 M59 Y55 K38</span></div></div></div></div>`
              },
              {
                num: "06",
                label: "04 // TYPOGRAPHY",
                html: `<div class="bm-spread"><div class="bm-side-dark"><span class="bm-num">04</span><h4>Typeface &amp; Hierarchy</h4><p>Editorial grotesque display type paired with technical monospace telemetry labels for instant legibility in the workshop and on the track.</p><div class="bm-aa">Aa <span>Bb</span></div></div><div class="bm-main-table"><h5>PRIMARY TYPE SPECIMENS</h5><p><b>Display Heading:</b> Helvetica Neue Black (24–50pt | Tracking +140) · <em>AUT FSAE RACING</em></p><p><b>Editorial Subhead:</b> Helvetica Neue Light / Bold (14–20pt) · <em>Formula SAE Australasia</em></p><p><b>Telemetry Metadata:</b> Courier New Bold (8.5–11pt) · <code>CHASSIS // REV-2026 // SPEC-04</code></p><p><b>Grid:</b> A3 Landscape 420×297mm across a 27% / 73% asymmetric split.</p></div></div>`
              },
              {
                num: "07",
                label: "05 // GRAPHIC ELEMENTS",
                html: `<div class="bm-spread"><div class="bm-side-red"><span class="bm-num">05</span><h4>Graphic Elements</h4><p>Our graphic system deconstructs the AUT FSAE logo into four isolated engineering components, each representing a core discipline of the team.</p></div><div class="bm-main-table"><h5>ISOLATED LOGO COMPONENTS</h5><div class="bm-components"><div><img src="assets/images/aut-fsae/autfsae-gear.png" alt=""><b>01 // Mechanical</b><span>Outer Gear &amp; Helmet: drivetrain &amp; chassis precision.</span></div><div><img src="assets/images/aut-fsae/autfsae-circuit.png" alt=""><b>02 // Electrical</b><span>Inner Circuit &amp; Nodes: HV powertrain &amp; telemetry.</span></div><div><img src="assets/images/aut-fsae/autfsae-trace.png" alt=""><b>03 // Formula</b><span>Crimson Trace: mathematical precision &amp; speed.</span></div></div></div></div>`
              },
              {
                num: "08",
                label: "06 // TONE OF VOICE",
                html: `<div class="bm-spread"><div class="bm-side-dark"><span class="bm-num">06</span><h4>Tone of Voice</h4><p>Direct, technically credible, and energetic, speaking with pride in student engineering while welcoming sponsors and recruits onto the track.</p></div><div class="bm-main-table"><h5>FIVE VOICE PILLARS</h5><p><b>01. DRIVEN:</b> Active verbs celebrating track milestones &amp; testing breakthroughs.</p><p><b>02. TECHNICAL:</b> Accurate engineering terminology explained clearly without fluff.</p><p><b>03. INCLUSIVE:</b> Welcoming students across all AUT faculties.</p><p><b>04. AUTHENTIC:</b> Honest documentation of late-night workshop builds &amp; testing.</p><p><b>05. GROUNDED:</b> Proudly representing AUT and Aotearoa New Zealand.</p></div></div>`
              },
              {
                num: "09",
                label: "07 // PHOTOGRAPHY",
                html: `<div class="bm-spread"><div class="bm-side-dark"><span class="bm-num">07</span><h4>Photo &amp; Image Style</h4><p>Sharp, authentic, high-contrast imagery capturing both high-speed track dynamics and precision workshop craftsmanship.</p><small>SHARP · AUTHENTIC · HIGH-CONTRAST</small></div><div class="bm-main-table"><h5>FRAMING &amp; QUALITY STANDARDS</h5><p>✓ <b>Track Motion Panning:</b> Crisp subject lock on helmet &amp; chassis with controlled wheel blur.</p><p>✓ <b>Engineering Macro Craft:</b> Well-lit close-ups of carbon fibre layups, TIG welds, and custom PCBs.</p><p>✓ <b>Candid Pit &amp; Workshop:</b> Natural lighting, authentic student collaboration.</p><p>✕ <b>Avoid:</b> Out-of-focus shots, harsh flash glare, or messy workshop backgrounds.</p></div></div>`
              },
              {
                num: "10",
                label: "08 // VISUAL SUMMARY",
                html: `<div class="bm-spread"><div class="bm-side-red"><span class="bm-num">08</span><h4>Visual Summary</h4><p>Real-world brand deployment across the New Member Welcome Pack, Formula SAE chassis livery, apparel, and @autfsae digital media.</p></div><div class="bm-main-table"><h5>SYSTEM DEPLOYMENT</h5><p><b>Welcome Pack:</b> 85.6×54mm PVC Member ID Pass · 4-Card Spec Set · Workshop Z-Card · Matte Carbon A4 Folder.</p><p><b>Vehicle Livery:</b> Matte Carbon Black (#181817) nose &amp; wing, sweeping crimson sidepod velocity arcs, bold Cream FSAE numbers.</p><p><b>Digital &amp; Apparel:</b> @autfsae 1080×1350px race countdowns &amp; embroidered Carbon Black pit shirts.</p></div></div>`
              }
            ];
            let pIdx = 0;
            const renderManualPage = () => {
              const pg = pages[pIdx];
              manualEl.innerHTML = `<div class="bm-topbar"><span>AUT FSAE // BRAND GUIDELINES</span><span>PAGE ${pg.num} / 10 · ${pg.label}</span><div class="bm-nav"><button type="button" data-bm-prev>‹ Prev</button><button type="button" data-bm-next>Next ›</button></div></div>${pg.html}`;
              manualEl.querySelector("[data-bm-prev]").onclick = () => { pIdx = (pIdx - 1 + pages.length) % pages.length; renderManualPage(); };
              manualEl.querySelector("[data-bm-next]").onclick = () => { pIdx = (pIdx + 1) % pages.length; renderManualPage(); };
            };
            renderManualPage();
            manualEl.hidden = false;
            manualEl.style.display = "block";
          } else if (item.type === "pdf-booklet" && figureEl) {
            img.hidden = true;
            img.style.display = "none";
            if (!manualEl) {
              manualEl = document.createElement("div");
              manualEl.className = "folio-manual";
              figureEl.insertBefore(manualEl, img);
            }
            const totalPages = item.pageCount || 1;
            let pIdx = 0;
            const renderPdfPage = () => {
              const num = String(pIdx + 1).padStart(2, "0");
              const tot = String(totalPages).padStart(2, "0");
              const pageSrc = `${item.pagePrefix}${num}.jpg`;
              manualEl.innerHTML = `<div class="bm-topbar"><span>INTEGRATED DESIGN DOCUMENT</span><span>PAGE ${num} / ${tot}</span><div class="bm-nav">${item.pdfUrl ? `<a class="bm-pdf-link" href="${item.pdfUrl}" target="_blank" rel="noopener noreferrer">PDF ↗</a>` : ""}<button type="button" data-bm-prev>‹ Prev</button><button type="button" data-bm-next>Next ›</button></div></div><div class="bm-pdf-stage"><img src="${pageSrc}" alt="Page ${num} of ${tot}"></div>`;
              manualEl.querySelector("[data-bm-prev]").onclick = () => { pIdx = (pIdx - 1 + totalPages) % totalPages; renderPdfPage(); };
              manualEl.querySelector("[data-bm-next]").onclick = () => { pIdx = (pIdx + 1) % totalPages; renderPdfPage(); };
            };
            renderPdfPage();
            manualEl.hidden = false;
            manualEl.style.display = "block";
          } else if (item.type === "stage" && figureEl) {
            // Round 89 · staged slides: Babylon's construction lines draw in; Compose drawings sway on hover
            img.hidden = true;
            img.style.display = "none";
            if (!stageEl) {
              stageEl = document.createElement("div");
              stageEl.className = "folio-stage";
              figureEl.insertBefore(stageEl, img);
            }
            stageEl.className = `folio-stage is-${item.stage}`;
            if (item.stage === "grid") {
              const [vw, vh] = item.vb;
              const ln = [
                ...item.h.map((l, i) => `<line x1="${l[1]}" y1="${l[0]}" x2="${l[2]}" y2="${l[0]}" style="--d:${(0.25 + i * 0.12).toFixed(2)}s;--len:${l[2] - l[1]}"/>`),
                ...item.v.map((l, i) => `<line x1="${l[0]}" y1="${l[1]}" x2="${l[0]}" y2="${l[2]}" style="--d:${(0.55 + i * 0.12).toFixed(2)}s;--len:${l[2] - l[1]}"/>`)
              ].join("");
              stageEl.innerHTML = `<svg viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${item.alt || ""}"><image href="${item.base}" width="${vw}" height="${vh}"/><g class="gr-lines">${ln}</g></svg>`;
              // restart the draw-in every time the slide is shown
              stageEl.classList.remove("is-drawn");
              void stageEl.offsetWidth;
              requestAnimationFrame(() => stageEl.classList.add("is-drawn"));
            } else {
              stageEl.innerHTML = item.parts.map((pt, i) => `<img class="st-part" src="${pt.src}" alt="" style="left:${pt.x}%;top:${pt.y}%;width:${pt.w}%;--i:${i}">`).join("");
              stageEl.setAttribute("aria-label", item.alt || "");
            }
            stageEl.hidden = false;
            stageEl.style.display = "block";
          } else if (item.type === "diptych" && item.src2 && figureEl) {
            img.hidden = true;
            img.style.display = "none";
            if (!diptychEl) {
              diptychEl = document.createElement("div");
              diptychEl.className = "folio-diptych";
              diptychEl.innerHTML = `<img alt=""><img alt="">`;
              figureEl.insertBefore(diptychEl, img);
            }
            const dImgs = diptychEl.querySelectorAll("img");
            dImgs[0].src = item.src;
            dImgs[0].alt = item.alt || "";
            dImgs[1].src = item.src2;
            dImgs[1].alt = item.alt || "";
            diptychEl.hidden = false;
            diptychEl.style.display = "grid";
          } else {
            img.style.opacity = "0.35";
            requestAnimationFrame(() => {
              img.src = item.src;
              img.alt = item.alt || project.imageAlt;
              img.style.opacity = "1";
            });
          }

          if (captionEl) {
            const num = String(currentSlide + 1).padStart(2, "0");
            const tot = String(items.length).padStart(2, "0");
            captionEl.textContent = `Plate ${num} / ${tot} · ${item.alt || project.imageAlt}`;
          }
          thumbsWrap.querySelectorAll(".folio-thumb").forEach((b, i) => {
            b.classList.toggle("is-active", i === currentSlide);
          });
        };

        if (figureEl && items.length > 1) {
          let prevBtn = figureEl.querySelector(".folio-slide-btn.is-prev");
          let nextBtn = figureEl.querySelector(".folio-slide-btn.is-next");
          if (!prevBtn) {
            prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "folio-slide-btn is-prev";
            prevBtn.setAttribute("aria-label", "Previous image");
            prevBtn.textContent = "‹";
            figureEl.insertBefore(prevBtn, img);
          }
          if (!nextBtn) {
            nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "folio-slide-btn is-next";
            nextBtn.setAttribute("aria-label", "Next image");
            nextBtn.textContent = "›";
            figureEl.insertBefore(nextBtn, img.nextSibling);
          }
          prevBtn.hidden = false;
          nextBtn.hidden = false;
          prevBtn.onclick = () => showSlide(currentSlide - 1);
          nextBtn.onclick = () => showSlide(currentSlide + 1);
        } else if (figureEl) {
          figureEl.querySelectorAll(".folio-slide-btn").forEach((b) => {
            b.hidden = true;
          });
        }

        thumbsWrap.innerHTML = items
          .map(
            (item, i) => `
              <button
                type="button"
                class="folio-thumb ${i === 0 ? "is-active" : ""}"
                data-thumb-src="${escapeHtml(item.src)}"
                data-thumb-alt="${escapeHtml(item.alt)}"
                data-thumb-idx="${i}"
                aria-label="View image ${i + 1} of ${items.length}"
              >
                <img src="${escapeHtml(item.thumb || item.src)}" alt="" loading="lazy">
              </button>
            `
          )
          .join("");

        thumbsWrap.querySelectorAll(".folio-thumb").forEach((btn) => {
          btn.addEventListener("click", () => {
            showSlide(Number(btn.dataset.thumbIdx || 0));
          });
        });

        showSlide(0);
      }

      document.getElementById("folio-facts").innerHTML = `
        <div><dt>Client</dt><dd>${escapeHtml(project.client)}</dd></div>
        <div><dt>Location</dt><dd>${escapeHtml(project.location)}</dd></div>
        <div><dt>Scale</dt><dd>${escapeHtml(project.scale)}</dd></div>
        <div><dt>Year</dt><dd>${escapeHtml(project.year)}</dd></div>
        ${project.externalUrl ? `<div class="folio-fact-link"><dt>Link</dt><dd><a href="${escapeHtml(project.externalUrl)}" target="_blank" rel="noopener noreferrer" class="inline-action" style="margin-left:0;">${escapeHtml(project.externalLabel || "View Project →")}</a></dd></div>` : ""}
      `;

      syncPerspectiveTabs();
      renderFolioPanel(project);
      const body = document.getElementById("folio-body");
      if (body) body.scrollTop = 0;
    }

    function openFolioById(projectId, triggerEl) {
      const idx = data.projects.findIndex((p) => p.id === projectId);
      if (idx === -1 || !backdrop) return;

      if (floatPreview) floatPreview.classList.remove("is-active");
      state.activeProjectIndex = idx;
      state.activePerspective = "spatial";
      state.lastFocused = triggerEl || document.activeElement;
      renderFolioProject(data.projects[idx]);

      backdrop.hidden = false;
      document.body.classList.add("drawer-open");

      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(() => backdrop.classList.add("is-open"));
      } else {
        backdrop.classList.add("is-open");
      }

      closeBtn?.focus();
    }

    function closeFolio() {
      if (!backdrop || backdrop.hidden) return;
      backdrop.classList.remove("is-open");
      document.body.classList.remove("drawer-open");

      const done = () => {
        backdrop.hidden = true;
        if (state.lastFocused && typeof state.lastFocused.focus === "function") {
          state.lastFocused.focus();
        }
      };

      if (prefersReducedMotion()) done();
      else setTimeout(done, 340);
    }

    function stepFolio(delta) {
      if (state.activeProjectIndex < 0) return;
      const total = data.projects.length;
      state.activeProjectIndex = (state.activeProjectIndex + delta + total) % total;
      state.activePerspective = "spatial";
      renderFolioProject(data.projects[state.activeProjectIndex]);
    }

    function runWorksIntro(grid, cards) {
      // Opening sequence: the first four frames form a square 3D box that spins,
      // then each face swings out and settles into its place in the gallery.
      if (!cards[0].animate) return;
      const rects = cards.map((c) => c.getBoundingClientRect());
      const g = grid.getBoundingClientRect();
      const minX = Math.min(...rects.map((r) => r.left)), maxX = Math.max(...rects.map((r) => r.right));
      const minY = Math.min(...rects.map((r) => r.top)), maxY = Math.max(...rects.map((r) => r.bottom));
      const introEl = document.querySelector(".page-intro");
      const introBottom = introEl ? introEl.getBoundingClientRect().bottom : 0;
      const hh = rects[0].height;
      const sx = (minX + maxX) / 2, sy = introBottom + 48 + hh * 0.36;
      const w = rects[0].width;
      const R = w / 2;
      grid.style.perspective = "2200px";
      grid.style.perspectiveOrigin = `${sx - g.left}px ${sy - g.top}px`;
      const T = (dx, dy, ang, z, sc) => `translate3d(${dx}px, ${dy}px, 0px) rotateY(${ang}deg) translateZ(${z}px) scale(${sc})`;
      let done = 0;
      cards.forEach((card, i) => {
        const r = rects[i];
        const dx = sx - (r.left + r.width / 2), dy = sy - (r.top + r.height / 2);
        const base = i * 90;
        const A = 450;                                   // the box turns 1¼ times
        const end = base + A;
        const fix = Math.round(end / 360) * 360 - end;   // last bit of turn so each face lands upright
        const sine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);
        const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        const frames = [];
        const N = 72;
        // easeInOutBack with a gentle back: a small wind-up, then the box glides to a stop with a soft overshoot
        const c1 = 0.7, c2 = c1 * 1.525;
        const back = (x) => (x < 0.5
          ? (Math.pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2
          : (Math.pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2);
        const SPIN_END = 0.5, HOLD_END = 0.63;
        for (let k = 0; k <= N; k++) {
          const t = k / N;
          const spin = t < SPIN_END ? back(t / SPIN_END) : 1;                        // spin, then stop
          const hold = t < SPIN_END ? 0 : Math.min(1, (t - SPIN_END) / (HOLD_END - SPIN_END));
          const fly = t < HOLD_END ? 0 : inOut((t - HOLD_END) / (1 - HOLD_END));    // then swing out
          const grow = Math.min(1, t / 0.18);
          const ang = base - 40 + (A + 40) * spin + fix * fly;
          const breathe = 0.012 * Math.sin(Math.PI * hold);                          // tiny float during the pause
          const sc = (0.6 + 0.1 * sine(grow) + breathe) * (1 - fly) + fly;
          const lift = -8 * Math.sin(Math.PI * hold) * (1 - fly);
          frames.push({
            transform: T(dx * (1 - fly), dy * (1 - fly) + lift, ang, R * (1 - fly), sc),
            opacity: Math.min(1, t / 0.1),
            offset: t
          });
        }
        card.style.pointerEvents = "none";
        card.style.backfaceVisibility = "hidden";
        card.style.transformStyle = "flat";
        const anim = card.animate(frames, { duration: 4200, delay: 250, easing: "linear", fill: "backwards" });
        anim.onfinish = anim.oncancel = () => {
          card.style.pointerEvents = "";
          card.style.backfaceVisibility = "";
          card.style.transformStyle = "";
          if (++done === cards.length) { grid.style.perspective = ""; grid.style.perspectiveOrigin = ""; }
        };
      });
    }

    function setupWorksMotion(grid) {
      // Image parallax inside each frame: images drift a few px against the scroll
      const plates = () => grid.querySelectorAll(".work-card .work-plate img");
      if (!grid.__parallaxBound) {
        grid.__parallaxBound = true;
        let ticking = false;
        const update = () => {
          ticking = false;
          if (grid.classList.contains("is-index-mode") || grid.classList.contains("is-list-mode")) return;
          const vh = window.innerHeight;
          plates().forEach((img) => {
            const r = img.parentElement.getBoundingClientRect();
            if (r.bottom < -100 || r.top > vh + 100) return;
            const p = ((r.top + r.height / 2) - vh / 2) / vh; // -1..1
            img.style.setProperty("--par", (p * -10).toFixed(2) + "px");
          });
        };
        window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
        window.addEventListener("resize", update);
        grid.__parallaxUpdate = update;
      }
      grid.__parallaxUpdate && grid.__parallaxUpdate();

      // "View" cursor badge that follows the pointer over gallery frames
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || document.getElementById("view-cursor")) return;
      const badge = document.createElement("div");
      badge.id = "view-cursor";
      badge.className = "view-cursor";
      badge.setAttribute("aria-hidden", "true");
      badge.innerHTML = "<span>View</span>";
      document.body.appendChild(badge);
      let tx = -100, ty = -100, x = -100, y = -100, raf = 0;
      const loop = () => {
        x += (tx - x) * 0.2; y += (ty - y) * 0.2;
        badge.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
      };
      document.addEventListener("pointermove", (e) => {
        tx = e.clientX; ty = e.clientY;
        const over = e.target.closest && e.target.closest(".works-gallery-section .works-grid:not(.is-index-mode):not(.is-list-mode) .work-card");
        badge.classList.toggle("is-active", !!over);
        document.body.classList.toggle("has-view-cursor", !!over);
        if (!raf) raf = requestAnimationFrame(loop);
      }, { passive: true });
      document.addEventListener("pointerleave", () => { badge.classList.remove("is-active"); document.body.classList.remove("has-view-cursor"); });
    }

    function renderWorks() {
      if (!grid) return;
      const items =
        state.filter === "all"
          ? data.projects
          : data.projects.filter((p) => p.filterGroup === state.filter);

      const isIndex = state.viewMode === "index";
      grid.classList.toggle("is-index-mode", isIndex);
      grid.classList.toggle(
        "is-list-mode",
        !isIndex && (state.activeFilter === "spatial" || state.activeFilter === "communication")
      );

      if (isIndex) {
        grid.innerHTML = items
          .map(
            (project, idx) => `
              <article
                class="index-row"
                style="--enter-delay: ${idx * 30}ms;"
                data-project-id="${escapeHtml(project.id)}"
                data-preview-img="${escapeHtml(project.image)}"
                tabindex="0"
                role="button"
                aria-label="Open ${escapeHtml(project.title)} dossier"
              >
                <span class="mono-label" style="margin:0;">${escapeHtml(project.index)}</span>
                <span class="index-row-title">${escapeHtml(project.title)}</span>
                <span class="index-row-meta index-row-hide-sm">${escapeHtml(project.location)} · ${escapeHtml(project.year)}</span>
                <span class="mono-label index-row-hide-sm" style="margin:0;">${escapeHtml(project.scale)}</span>
                <span class="index-row-meta index-row-hide-sm">${escapeHtml(project.discipline)}</span>
                <span class="work-arrow" aria-hidden="true">→</span>
              </article>
            `
          )
          .join("");

        grid.querySelectorAll(".index-row").forEach((row) => {
          const open = () => openFolioById(row.dataset.projectId, row);
          row.addEventListener("click", open);
          row.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              open();
            }
          });

          if (floatPreview && floatImg && !prefersReducedMotion()) {
            row.addEventListener("mouseenter", (event) => {
              floatImg.src = row.dataset.previewImg;
              floatTargetX = event.clientX + 24;
              floatTargetY = event.clientY - 105;
              if (!floatPreview.classList.contains("is-active")) {
                floatX = floatTargetX;
                floatY = floatTargetY;
                floatPreview.classList.add("is-active");
                if (!floatRaf) floatRaf = requestAnimationFrame(tickFloat);
              }
            });
            row.addEventListener("mousemove", (event) => {
              floatTargetX = event.clientX + 24;
              floatTargetY = event.clientY - 105;
            });
            row.addEventListener("mouseleave", () => {
              floatPreview.classList.remove("is-active");
            });
          }
        });
        return;
      }

      grid.innerHTML = items
        .map(
          (project, idx) => `
            <article
              class="work-card work-card--v${((idx + Math.floor(idx / 4)) % 4) + 1}"
              style="--enter-delay: ${idx * 40}ms;"
              data-project-id="${escapeHtml(project.id)}"
              data-filter="${escapeHtml(project.filterGroup)}"
              tabindex="0"
              role="button"
              aria-label="Open ${escapeHtml(project.title)} dossier"
            >
              <div class="work-bar" aria-hidden="true">
                <span class="work-bar-index">${String(idx + 1).padStart(2, "0")}</span>
                <span class="work-bar-label">${escapeHtml((project.discipline || "").split("·")[0].trim())}</span>
                <span class="work-bar-year">${escapeHtml(project.year)}</span>
              </div>
              <figure class="work-plate">
                <img src="${escapeHtml(project.cardImage || project.image)}" alt="${escapeHtml(project.imageAlt)}" loading="lazy">
              </figure>
              <div class="work-meta">
                <span class="work-kicker">${escapeHtml((project.discipline || "").split("·")[0].trim())}</span>
                <h2 class="work-title">${escapeHtml(project.title)}</h2>
                <span class="work-place">${escapeHtml(project.location || "")}</span>
                <p class="work-blurb">${escapeHtml(project.storyLine || "")}</p>
                <dl class="work-facts">
                  <div><dt>Location</dt><dd>${escapeHtml(project.location || "")}</dd></div>
                  <div><dt>Year</dt><dd>${escapeHtml(project.year)}</dd></div>
                  <div><dt>Scope</dt><dd>${escapeHtml(project.scale || "")}</dd></div>
                </dl>
                <div class="work-story-row" style="margin:0; gap:10px;">
                  <span class="work-cta">View project</span>
                  <span class="work-year">${escapeHtml(project.year)}</span>
                  <span class="work-arrow" aria-hidden="true">→</span>
                </div>
              </div>
            </article>
          `
        )
        .join("");

      if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const cards = Array.from(grid.querySelectorAll(".work-card"));
        const revealObs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const card = entry.target;
            const col = cards.indexOf(card) % 4;
            card.style.setProperty("--rd", `${col * 110}ms`);
            card.classList.add("is-revealing", "is-seen");
            card.classList.remove("is-pending");
            setTimeout(() => { card.classList.remove("is-revealing"); card.style.removeProperty("--rd"); }, 2000 + col * 110);
            revealObs.unobserve(card);
          });
        }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
        const introCards = !grid.__introDone ? cards.slice(0, 4) : [];
        grid.__introDone = true;
        cards.forEach((card) => {
          if (introCards.includes(card)) { card.classList.add("is-seen"); return; }
          card.classList.add("is-pending"); revealObs.observe(card);
        });
        if (introCards.length === 4) runWorksIntro(grid, introCards);
        setupWorksMotion(grid);
      }

      const canTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      grid.querySelectorAll(".work-card").forEach((card) => {
        if (canTilt) {
          let raf = 0;
          card.addEventListener("pointermove", (event) => {
            if (grid.classList.contains("is-index-mode") || grid.classList.contains("is-list-mode")) return;
            const r = card.getBoundingClientRect();
            const x = (event.clientX - r.left) / r.width;
            const y = (event.clientY - r.top) / r.height;
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
              card.style.setProperty("--tilt-x", ((0.5 - y) * 2.4).toFixed(2) + "deg");
              card.style.setProperty("--tilt-y", ((x - 0.5) * 3.2).toFixed(2) + "deg");
              card.style.setProperty("--glare-x", (x * 100).toFixed(1) + "%");
              card.style.setProperty("--glare-y", (y * 100).toFixed(1) + "%");
              card.style.setProperty("--shift-x", ((x - 0.5) * -6).toFixed(1) + "px");
              card.style.setProperty("--shift-y", ((y - 0.5) * -6).toFixed(1) + "px");
              card.classList.add("is-tilting");
            });
          });
          card.addEventListener("pointerleave", () => {
            cancelAnimationFrame(raf);
            card.classList.remove("is-tilting");
            ["--tilt-x", "--tilt-y", "--shift-x", "--shift-y"].forEach((v) => card.style.removeProperty(v));
          });
        }
        const open = () => openFolioById(card.dataset.projectId, card);
        card.addEventListener("click", open);
        card.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            open();
          }
        });
      });
    }

    updateFilterCounts();
    renderWorks();
    positionFilterIndicator();

    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        if (state.filter === tab.dataset.filter) return;
        state.filter = tab.dataset.filter;

        document.querySelectorAll(".filter-tab").forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        positionFilterIndicator();
        renderWorks();
      });
    });

    document.querySelectorAll("[data-view-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.viewMode === btn.dataset.viewMode) return;
        state.viewMode = btn.dataset.viewMode;
        if (floatPreview) floatPreview.classList.remove("is-active");
        document.querySelectorAll("[data-view-mode]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        renderWorks();
      });
    });

    window.addEventListener("resize", positionFilterIndicator);

    closeBtn?.addEventListener("click", closeFolio);
    prevBtn?.addEventListener("click", () => stepFolio(-1));
    nextBtn?.addEventListener("click", () => stepFolio(1));
    backdrop?.addEventListener("click", (event) => {
      if (event.target === backdrop) closeFolio();
    });

    document.querySelectorAll(".persp-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        if (state.activePerspective === tab.dataset.view) return;
        state.activePerspective = tab.dataset.view;
        syncPerspectiveTabs();

        const project = data.projects[state.activeProjectIndex];
        if (project) renderFolioPanel(project);
      });
    });

    document.addEventListener("keydown", (event) => {
      if (!backdrop || backdrop.hidden) return;
      if (event.key === "Escape") {
        closeFolio();
      } else if (event.key === "ArrowLeft") {
        stepFolio(-1);
      } else if (event.key === "ArrowRight") {
        stepFolio(1);
      } else if (event.key === "Tab" && drawer) {
        const focusables = drawer.querySelectorAll("button:not([disabled]), a[href]");
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    if (typeof window.URLSearchParams === "function") {
      const requested = new window.URLSearchParams(window.location.search).get("project");
      if (requested) {
        openFolioById(requested);
      }
    }
  }

  /* ------------------------------------------------------------------------
     PRACTICE PAGE: Instant Kinetic Contrast Split Stage
     ------------------------------------------------------------------------ */
  function initPracticePage() {
    const tabsWrap = document.getElementById("process-tabs");
    const stageEl = document.getElementById("process-stage");
    const stages = data.practice.stages;

    function renderStage(idx) {
      const item = stages[idx];
      if (!item || !stageEl) return;
      state.activeStageIndex = idx;

      document.querySelectorAll(".process-tab").forEach((btn, i) => {
        const active = i === idx;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      stageEl.innerHTML = `
        <div class="split-stage">
          <span class="split-beam" aria-hidden="true"></span>
          <div class="track-panel">
            <span class="mono-label">SPATIAL &amp; INTERIOR TRACK</span>
            <p>${escapeHtml(item.spatialTrack)}</p>
          </div>
          <div class="track-panel is-comm">
            <span class="mono-label">COMMUNICATION DESIGN TRACK</span>
            <p>${escapeHtml(item.commTrack)}</p>
          </div>
        </div>
        <div class="process-outcome">
          <span class="mono-label">UNIFIED OUTCOME</span>
          <p>${escapeHtml(item.outcome)}</p>
        </div>
      `;
      replayEntrance(stageEl);
    }

    if (tabsWrap && stages) {
      tabsWrap.innerHTML = stages
        .map(
          (st, idx) => `
            <button
              type="button"
              class="process-tab ${idx === 0 ? "is-active" : ""}"
              role="tab"
              aria-selected="${String(idx === 0)}"
              data-stage-index="${idx}"
            >
              ${escapeHtml(st.step)} · ${escapeHtml(st.phase)}
            </button>
          `
        )
        .join("");

      tabsWrap.querySelectorAll(".process-tab").forEach((btn, idx) => {
        btn.addEventListener("click", () => renderStage(idx));
      });
      renderStage(0);
    }

    const spatialSkills = document.getElementById("spatial-skills");
    if (spatialSkills) {
      spatialSkills.innerHTML = data.practice.spatialSkills
        .map((s) => `<li>${escapeHtml(s)}</li>`)
        .join("");
    }
    const commSkills = document.getElementById("comm-skills");
    if (commSkills) {
      commSkills.innerHTML = data.practice.commSkills
        .map((s) => `<li>${escapeHtml(s)}</li>`)
        .join("");
    }
    const achievementsEl = document.getElementById("practice-achievements");
    if (achievementsEl && Array.isArray(data.practice.achievements)) {
      achievementsEl.innerHTML = data.practice.achievements
        .map((item) => {
          if (typeof item === "string") return `<li>${escapeHtml(item)}</li>`;
          return `<li>${escapeHtml(item.text)} <a href="${escapeHtml(item.href)}" target="_blank" rel="noopener noreferrer" class="inline-action">${escapeHtml(item.linkLabel || "View →")}</a></li>`;
        })
        .join("");
    }
    const involvementEl = document.getElementById("practice-involvement");
    if (involvementEl && Array.isArray(data.practice.involvement)) {
      involvementEl.innerHTML = data.practice.involvement
        .map((s) => `<li>${escapeHtml(s)}</li>`)
        .join("");
    }
  }

  /* ------------------------------------------------------------------------
     CONTACT PAGE: Interactive Collaboration Scope & Email Copy
     ------------------------------------------------------------------------ */
  function initContactPage() {
    const scopeTabs = document.getElementById("scope-tabs");
    const scopeNote = document.getElementById("scope-note");
    const mailtoEl = document.getElementById("tailored-mailto");
    const mailtoLabel = document.getElementById("tailored-mailto-label");
    const customInput = document.getElementById("scope-custom-note");
    const draftStatus = document.getElementById("draft-status");
    let currentScope = data.contactScopes[0];

    function syncMailto() {
      if (!mailtoEl || !currentScope) return;
      const custom = customInput ? customInput.value.trim() : "";
      const bodyText = custom
        ? `${currentScope.draftBody}\n\nProject context: ${custom}`
        : currentScope.draftBody;
      const subject = encodeURIComponent(currentScope.subject);
      const body = encodeURIComponent(bodyText);
      mailtoEl.href = `mailto:${data.designer.email}?subject=${subject}&body=${body}`;
      if (mailtoLabel) {
        mailtoLabel.textContent = `Draft Email for ${currentScope.label}`;
      }
      if (draftStatus) {
        draftStatus.textContent = custom ? "Brief appended to draft" : "";
      }
    }

    function selectScope(scopeId) {
      const scope =
        data.contactScopes.find((s) => s.id === scopeId) || data.contactScopes[0];
      if (!scope) return;
      currentScope = scope;

      document.querySelectorAll(".scope-tab").forEach((tab) => {
        const active = tab.dataset.scope === scope.id;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });

      document.querySelectorAll(".receipt-disc").forEach((item) => {
        const d = item.dataset.disc;
        const on =
          scope.id === "combined" ||
          (scope.id === "spatial" && d === "spatial") ||
          (scope.id === "communication" && (d === "graphics" || d === "communication"));
        item.classList.toggle("is-highlighted", on);
      });

      if (scopeNote) {
        scopeNote.textContent = scope.note;
        replayEntrance(scopeNote);
      }
      syncMailto();
    }

    if (customInput) {
      customInput.addEventListener("input", syncMailto);
    }

    if (mailtoEl) {
      mailtoEl.addEventListener("click", async () => {
        if (!currentScope) return;
        const custom = customInput ? customInput.value.trim() : "";
        const bodyText = custom
          ? `${currentScope.draftBody}\n\nProject context: ${custom}`
          : currentScope.draftBody;
        const fullDraft = `To: ${data.designer.email}\nSubject: ${currentScope.subject}\n\n${bodyText}`;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(fullDraft);
          }
        } catch (_) {}
        if (draftStatus) {
          draftStatus.textContent = "Email draft opened & copied to clipboard ✓";
        }
      });
    }

    if (scopeTabs) {
      scopeTabs.innerHTML = data.contactScopes
        .map(
          (s, i) => `
            <button
              type="button"
              class="scope-tab ${i === 0 ? "is-active" : ""}"
              role="tab"
              aria-selected="${String(i === 0)}"
              data-scope="${escapeHtml(s.id)}"
            >
              ${escapeHtml(s.label)}
            </button>
          `
        )
        .join("");

      scopeTabs.querySelectorAll(".scope-tab").forEach((tab) => {
        tab.addEventListener("click", () => selectScope(tab.dataset.scope));
      });
      selectScope(data.contactScopes[0].id);
    }

    const linksList = document.getElementById("contact-links");
    if (linksList) {
      linksList.innerHTML = data.designer.links
        .map(
          (l) => `
            <li>
              <a href="${escapeHtml(l.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>
            </li>
          `
        )
        .join("");
    }

    const copyBtn = document.getElementById("copy-email-btn");
    const copyStatus = document.getElementById("copy-status");
    if (copyBtn && copyStatus) {
      copyBtn.addEventListener("click", async () => {
        const email = data.designer.email;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const temp = document.createElement("textarea");
            temp.value = email;
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }
          copyStatus.textContent = "Copied to clipboard";
          setTimeout(() => {
            copyStatus.textContent = "";
          }, 2400);
        } catch {
          copyStatus.textContent = email;
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Boot per Page
     ------------------------------------------------------------------------ */
  bindStaticContent();
  initDoorwayTransitions();
  initMobileNav();

  const page = document.body?.dataset?.page;
  if (page === "home") initHomePage();
  else if (page === "works") initWorksPage();
  else if (page === "practice") initPracticePage();
  else if (page === "contact") initContactPage();

  initScrollChoreography();
})();

/* Round 33 · quick-add chips drop a starter line into the brief */
(function () {
  const ta = document.getElementById("scope-custom-note");
  if (!ta) return;
  document.querySelectorAll(".brief-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const add = chip.dataset.add || "";
      const v = ta.value.replace(/\s+$/, "");
      ta.value = (v ? v + "\n" : "") + add;
      chip.classList.add("is-used");
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });
})();

/* Round 34 · start the receipt printing when its column comes into view */
(function () {
  const pr = document.getElementById("receipt-printer");
  if (!pr) return;
  const card = pr.querySelector(".receipt-card");
  const feed = pr.querySelector(".receipt-feed");
  if (feed && !feed.querySelector(".receipt-roll")) { const r = document.createElement("span"); r.className = "receipt-roll"; r.setAttribute("aria-hidden", "true"); feed.appendChild(r); }
  const roll = () => pr.querySelector(".receipt-roll");
  const go = () => {
    if (pr.classList.contains("is-printing")) return;
    pr.classList.add("is-printing");
    const r = roll(); if (!card || !r) return;
    const DUR = 2400, DELAY = 600, R0 = 58, R1 = 28;
    const ease = (t) => 1 - Math.pow(1 - t, 3) * (1 - 0.35 * t);
    let t0 = null;
    const frame = (now) => {
      if (t0 === null) t0 = now + DELAY;
      const t = Math.min(1, Math.max(0, (now - t0) / DUR));
      const e = ease(t);
      const H = card.offsetHeight;
      const y = e * H;                        // where the paper currently ends
      const rh = R0 + (R1 - R0) * e;          // roll gets thinner as paper comes off it
      card.style.clipPath = `inset(-20px -80px ${Math.max(0, H - y)}px -80px)`;
      r.style.height = rh + "px";
      r.style.transform = `translateY(${y - rh / 2}px)`;
      if (t < 1) requestAnimationFrame(frame);
      else { card.style.clipPath = ""; pr.classList.add("is-unrolled"); }
    };
    requestAnimationFrame(frame);
  };
  if (!("IntersectionObserver" in window)) return go();
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { go(); io.disconnect(); } }, { threshold: 0.1 });
  io.observe(pr);
})();

/* Round 49 · Works intro states the live project total */
(function () {
  const el = document.getElementById("works-project-count");
  const data = window.PORTFOLIO_DATA || window.portfolioData;
  if (!el || !data || !Array.isArray(data.projects)) return;
  const words = ["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen","Twenty"];
  const n = data.projects.length;
  el.textContent = words[n] || String(n);
})();
