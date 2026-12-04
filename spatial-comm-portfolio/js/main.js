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
      rgb: `RGB(${r}, ${g}, ${b})`,
      cmyk: `CMYK(${c}, ${m}, ${y}, ${kp})`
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
        if (!target || window.innerWidth <= 760) {
          pill.style.opacity = "0";
          return;
        }
        pill.style.width = `${target.offsetWidth}px`;
        pill.style.transform = `translateX(${target.offsetLeft}px)`;
        pill.style.opacity = "1";
      };

      requestAnimationFrame(() => movePill(activeLink));
      window.addEventListener("resize", () => movePill(activeLink));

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

    function renderFolioPanel(project) {
      if (!panelEl) return;

      if (state.activePerspective === "spatial") {
        const s = project.spatial;
        panelEl.innerHTML = `
          <p class="folio-summary">${escapeHtml(s.summary)}</p>
          <div class="folio-specs">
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
            <div class="material-row">
              ${s.materials
                .map((m) => {
                  const codes = hexToRgbCmyk(m.hex);
                  return `
                    <span class="material-chip">
                      <span class="material-swatch" style="background:${escapeHtml(m.hex)}"></span>
                      <span class="material-info">
                        <span class="material-name">${escapeHtml(m.name)}</span>
                        <span class="material-codes">${escapeHtml(codes.rgb)} · ${escapeHtml(codes.cmyk)}</span>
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
        panelEl.innerHTML = `
          <p class="folio-summary">${escapeHtml(c.summary)}</p>
          <div class="folio-specs">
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
          <span class="mono-label">Where Both Majors Converge</span>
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
      }
      img.src = project.image;
      img.alt = project.imageAlt;

      const thumbsWrap = document.getElementById("folio-thumbs");
      if (thumbsWrap) {
        const items = Array.isArray(project.gallery) && project.gallery.length
          ? project.gallery
          : [{ src: project.image, alt: project.imageAlt }];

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

        const showSlide = (idx) => {
          stopReel();
          currentSlide = (idx + items.length) % items.length;
          const item = items[currentSlide];

          let videoEl = figureEl ? figureEl.querySelector(".folio-video") : null;
          let diptychEl = figureEl ? figureEl.querySelector(".folio-diptych") : null;
          let manualEl = figureEl ? figureEl.querySelector(".folio-manual") : null;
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
            videoEl.src = item.src;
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
        ${project.externalUrl ? `<div><dt>Link</dt><dd><a href="${escapeHtml(project.externalUrl)}" target="_blank" rel="noopener noreferrer" class="inline-action" style="margin-left:0;">${escapeHtml(project.externalLabel || "View Project →")}</a></dd></div>` : ""}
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
              class="work-card"
              style="--enter-delay: ${idx * 40}ms;"
              data-project-id="${escapeHtml(project.id)}"
              data-filter="${escapeHtml(project.filterGroup)}"
              tabindex="0"
              role="button"
              aria-label="Open ${escapeHtml(project.title)} dossier"
            >
              <figure class="work-plate">
                <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt)}" loading="lazy">
              </figure>
              <div class="work-meta">
                <h2 class="work-title">${escapeHtml(project.title)}</h2>
                <div class="work-story-row" style="margin:0; gap:10px;">
                  <span class="work-year">${escapeHtml(project.year)}</span>
                  <span class="work-arrow" aria-hidden="true">→</span>
                </div>
              </div>
            </article>
          `
        )
        .join("");

      grid.querySelectorAll(".work-card").forEach((card) => {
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
