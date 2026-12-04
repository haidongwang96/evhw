/* ==========================================================================
   EVHW Project Page — Lightweight Vanilla JS Interactions
   ========================================================================== */

(function () {
  "use strict";

  /* 1. Teaser Video Switcher */
  const teaserVideo = document.getElementById("teaser-video");
  const teaserCaption = document.getElementById("teaser-caption");
  const teaserMeta = {
    night_lit: {
      src: "static/videos/teaser_night_lit.mp4",
      caption:
        "Longda Highway (Heavy Night-Lit): synchronized RGB (YOLOv11-L), Event (RVT-Base), and RGB+Event (FAOD-Base) predictions under dense nighttime traffic with street lighting and headlight glare.",
    },
    night_dark: {
      src: "static/videos/teaser_night_dark.mp4",
      caption:
        "Shaohui Highway (Sparse Night-Dark): completely unlit mountainous highway where vehicle chassis submerge into darkness while event streams preserve crisp motion cues.",
    },
  };

  document.querySelectorAll("[data-teaser]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-teaser");
      const item = teaserMeta[key];
      if (!item || !teaserVideo) return;
      document
        .querySelectorAll("[data-teaser]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      teaserVideo.src = item.src;
      teaserVideo.load();
      teaserVideo.play().catch(() => {});
      if (teaserCaption) teaserCaption.textContent = item.caption;
    });
  });

  /* 2. Interactive RGB vs. Event Before/After Slider */
  const showcaseData = {
    heavy_night_lit: {
      rgb: "static/images/showcase/heavy_night_lit_rgb.jpg",
      event: "static/images/showcase/heavy_night_lit_event.jpg",
      leftLabel: "RGB Frame (Ground Truth)",
      rightLabel: "Event Stream (Ground Truth)",
      desc: "Longda Highway · Heavy Night-Lit — Dense urban expressway with street lighting, strong headlight glare, and road reflections.",
    },
    sparse_night_dark: {
      rgb: "static/images/showcase/sparse_night_dark_rgb.jpg",
      event: "static/images/showcase/sparse_night_dark_event.jpg",
      leftLabel: "RGB Frame (Ground Truth)",
      rightLabel: "Event Stream (Ground Truth)",
      desc: "Shaohui Highway · Sparse Night-Dark — Zero road lighting; vehicle bodies vanish in RGB while event polarity bursts remain sharp.",
    },
    heavy_day: {
      rgb: "static/images/showcase/heavy_day_rgb.jpg",
      event: "static/images/showcase/heavy_day_event.jpg",
      leftLabel: "RGB Frame (Ground Truth)",
      rightLabel: "Event Stream (Ground Truth)",
      desc: "Longda Highway · Heavy Daytime — High-density multi-lane traffic with rich visual texture and clean motion-focused event contours.",
    },
    heavy_dusk: {
      rgb: "static/images/showcase/heavy_dusk_rgb.jpg",
      event: "static/images/showcase/heavy_dusk_event.jpg",
      leftLabel: "RGB (YOLOv11-L)",
      rightLabel: "Event (RVT-Base)",
      desc: "Longda Highway · Heavy Dusk — Illumination transition from daylight to twilight with emerging headlights and diminishing ambient contrast.",
    },
    sparse_day: {
      rgb: "static/images/showcase/sparse_day_rgb.jpg",
      event: "static/images/showcase/sparse_day_event.jpg",
      leftLabel: "RGB Frame (Ground Truth)",
      rightLabel: "Event Stream (Ground Truth)",
      desc: "Shaohui Highway · Sparse Daytime — Mountainous highway with sparse, high-speed traffic and minimal background event noise.",
    },
  };

  const cmpTop = document.getElementById("compare-top");
  const cmpDivider = document.getElementById("compare-divider");
  const cmpRange = document.getElementById("compare-range");
  const cmpImgRgb = document.getElementById("compare-img-rgb");
  const cmpImgEvent = document.getElementById("compare-img-event");
  const cmpBadgeLeft = document.getElementById("compare-badge-left");
  const cmpBadgeRight = document.getElementById("compare-badge-right");
  const cmpDesc = document.getElementById("showcase-desc");

  function setSliderPercent(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct)));
    if (cmpTop) cmpTop.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    if (cmpDivider) cmpDivider.style.left = `${clamped}%`;
  }

  if (cmpRange) {
    cmpRange.addEventListener("input", (e) => setSliderPercent(e.target.value));
    setSliderPercent(cmpRange.value);
  }

  document.querySelectorAll("[data-showcase]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-showcase");
      const item = showcaseData[key];
      if (!item) return;
      document
        .querySelectorAll("[data-showcase]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      if (cmpImgRgb) cmpImgRgb.src = item.rgb;
      if (cmpImgEvent) cmpImgEvent.src = item.event;
      if (cmpBadgeLeft) cmpBadgeLeft.textContent = item.leftLabel;
      if (cmpBadgeRight) cmpBadgeRight.textContent = item.rightLabel;
      if (cmpDesc) cmpDesc.textContent = item.desc;
    });
  });

  /* 3. Benchmark Table Tabs & Modality Filter */
  document.querySelectorAll("[data-bench-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-bench-tab");
      document
        .querySelectorAll("[data-bench-tab]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll(".bench-panel").forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === target);
      });
    });
  });

  document.querySelectorAll("[data-mod-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mod = btn.getAttribute("data-mod-filter");
      document
        .querySelectorAll("[data-mod-filter]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll("tr[data-modality]").forEach((row) => {
        const show = mod === "all" || row.getAttribute("data-modality") === mod;
        row.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* 4. Qualitative Detection Comparison: All 13 Models, Grouped, Dynamic Scrubbing */
  const QUAL_COLS = 5;
  const QUAL_FRAMES = 25;
  const qualModels = [
    "yolo11m",
    "yolo26m",
    "rvt_base",
    "sast",
    "evrt_detr",
    "fpn",
    "renet",
    "sodformer",
    "dagr",
    "faod",
  ];

  const qualMeta = {
    heavy_night_lit: {
      start: 20,
      step: 3,
      defaultIdx: 10,
      note: "Longda Highway · Heavy Night-Lit (ld_night_08 / clip_0003, 25 synchronized frames) — Event-based RVT & SAST maintain tight localization under headlight glare.",
    },
    sparse_night_dark: {
      start: 55,
      step: 3,
      defaultIdx: 11,
      note: "Shaohui Highway · Sparse Night-Dark (sh_night_13 / clip_0003, 25 synchronized frames) — Pitch-dark highway without street lighting; FAOD-Base & event detectors localize distant headlights.",
    },
    heavy_day: {
      start: 250,
      step: 3,
      defaultIdx: 16,
      note: "Longda Highway · Heavy Daytime (ld_day_02 / clip_0003, 25 synchronized frames) — Dense multi-lane daytime traffic with cars and heavy trucks.",
    },
    heavy_dusk: {
      start: 50,
      step: 3,
      defaultIdx: 10,
      note: "Longda Highway · Heavy Dusk (ld_dusk_07 / clip_0002, 25 synchronized frames) — Transitional twilight illumination where RVT leads with 0.826–0.838 AP.",
    },
    sparse_day: {
      start: 25,
      step: 3,
      defaultIdx: 12,
      note: "Shaohui Highway · Sparse Daytime (sh_day_01 / clip_0008, 25 synchronized frames) — Sparse mountainous highway; RVT-Base achieves 0.889 AP / 0.995 AP50.",
    },
  };

  let currentScenario = "heavy_night_lit";
  let currentFrame = qualMeta[currentScenario].defaultIdx;
  let playTimer = null;
  let speedMultiplier = 1; // 1x = 6fps (~165ms), 2x = 12fps (~83ms)

  const qualTimeline = document.getElementById("qual-timeline");
  const qualReadout = document.getElementById("qual-frame-readout");
  const qualPlayBtn = document.getElementById("qual-play");
  const qualPrevBtn = document.getElementById("qual-prev");
  const qualNextBtn = document.getElementById("qual-next");
  const qualSpeedBtn = document.getElementById("qual-speed");
  const qualNote = document.getElementById("qual-note");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxClose = document.getElementById("lightbox-close");
  const lbTimeline = document.getElementById("lb-timeline");
  const lbReadout = document.getElementById("lb-frame-readout");
  const lbPlayBtn = document.getElementById("lb-play");
  const lbPrevBtn = document.getElementById("lb-prev");
  const lbNextBtn = document.getElementById("lb-next");

  const allSpriteImgs = Array.from(document.querySelectorAll(".qual-item .sprite-sheet"));

  function applySpriteFrame(idx) {
    currentFrame = ((idx % QUAL_FRAMES) + QUAL_FRAMES) % QUAL_FRAMES;
    const row = Math.floor(currentFrame / QUAL_COLS);
    const col = currentFrame % QUAL_COLS;
    const transformVal = `translate(${-col * 20}%, ${-row * 20}%)`;

    allSpriteImgs.forEach((img) => {
      img.style.transform = transformVal;
    });
    if (lightboxImg) {
      lightboxImg.style.transform = transformVal;
    }

    const meta = qualMeta[currentScenario];
    const origFrameNum = meta.start + currentFrame * meta.step;
    const readoutText = `${String(currentFrame + 1).padStart(2, "0")} / ${QUAL_FRAMES} · #${String(origFrameNum).padStart(3, "0")}`;

    if (qualTimeline) qualTimeline.value = String(currentFrame);
    if (qualReadout) qualReadout.textContent = readoutText;
    if (lbTimeline) lbTimeline.value = String(currentFrame);
    if (lbReadout) lbReadout.textContent = readoutText;
  }

  function updatePlayButtons(playing) {
    [qualPlayBtn, lbPlayBtn].forEach((btn) => {
      if (!btn) return;
      btn.textContent = playing ? "⏸ Pause" : "▶ Play";
      btn.classList.toggle("is-playing", playing);
    });
  }

  function stopPlayback() {
    if (playTimer !== null) {
      clearInterval(playTimer);
      playTimer = null;
    }
    updatePlayButtons(false);
  }

  function startPlayback() {
    stopPlayback();
    const intervalMs = speedMultiplier === 2 ? 85 : 170;
    playTimer = setInterval(() => {
      applySpriteFrame(currentFrame + 1);
    }, intervalMs);
    updatePlayButtons(true);
  }

  function togglePlayback() {
    if (playTimer !== null) {
      stopPlayback();
    } else {
      startPlayback();
    }
  }

  // Initialize default frame position
  applySpriteFrame(currentFrame);

  // Timeline scrubbing & transport controls
  if (qualTimeline) {
    qualTimeline.addEventListener("input", (e) => {
      stopPlayback();
      applySpriteFrame(Number(e.target.value));
    });
  }
  if (lbTimeline) {
    lbTimeline.addEventListener("input", (e) => {
      stopPlayback();
      applySpriteFrame(Number(e.target.value));
    });
  }
  if (qualPlayBtn) qualPlayBtn.addEventListener("click", togglePlayback);
  if (lbPlayBtn) lbPlayBtn.addEventListener("click", togglePlayback);
  if (qualPrevBtn) {
    qualPrevBtn.addEventListener("click", () => {
      stopPlayback();
      applySpriteFrame(currentFrame - 1);
    });
  }
  if (qualNextBtn) {
    qualNextBtn.addEventListener("click", () => {
      stopPlayback();
      applySpriteFrame(currentFrame + 1);
    });
  }
  if (lbPrevBtn) {
    lbPrevBtn.addEventListener("click", () => {
      stopPlayback();
      applySpriteFrame(currentFrame - 1);
    });
  }
  if (lbNextBtn) {
    lbNextBtn.addEventListener("click", () => {
      stopPlayback();
      applySpriteFrame(currentFrame + 1);
    });
  }
  if (qualSpeedBtn) {
    qualSpeedBtn.addEventListener("click", () => {
      speedMultiplier = speedMultiplier === 1 ? 2 : 1;
      qualSpeedBtn.textContent = `${speedMultiplier}×`;
      if (playTimer !== null) startPlayback();
    });
  }

  // Scenario switching
  document.querySelectorAll("[data-qual]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-qual");
      if (!qualMeta[key]) return;
      currentScenario = key;
      document
        .querySelectorAll("[data-qual]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      qualModels.forEach((m) => {
        const img = document.getElementById(`qual-img-${m}`);
        if (img) img.src = `static/images/qualitative/${key}_${m}.webp`;
      });
      if (qualNote) qualNote.textContent = qualMeta[key].note;
      applySpriteFrame(qualMeta[key].defaultIdx);
    });
  });

  // Modality category filter for Qualitative groups
  document.querySelectorAll("[data-qual-group]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-qual-group");
      document
        .querySelectorAll("[data-qual-group]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll(".qual-group[data-group-modality]").forEach((grp) => {
        const show = target === "all" || grp.getAttribute("data-group-modality") === target;
        grp.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* Lightbox */
  function closeLightbox() {
    if (lightbox) lightbox.classList.remove("is-open");
  }

  document.querySelectorAll(".qual-item").forEach((card) => {
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      const title = card.getAttribute("data-title") || "";
      if (!img || !lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      if (lightboxTitle) lightboxTitle.textContent = title;
      applySpriteFrame(currentFrame);
      lightbox.classList.add("is-open");
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
    } else if (lightbox && lightbox.classList.contains("is-open")) {
      if (e.key === "ArrowLeft") {
        stopPlayback();
        applySpriteFrame(currentFrame - 1);
      } else if (e.key === "ArrowRight") {
        stopPlayback();
        applySpriteFrame(currentFrame + 1);
      } else if (e.key === " ") {
        e.preventDefault();
        togglePlayback();
      }
    }
  });

  /* 5. Copy BibTeX */
  const copyBtn = document.getElementById("copy-bibtex");
  const bibtexCode = document.getElementById("bibtex-code");
  if (copyBtn && bibtexCode) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(bibtexCode.textContent.trim());
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1800);
      } catch {
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(bibtexCode);
        sel.removeAllRanges();
        sel.addRange(range);
        copyBtn.textContent = "Selected";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1800);
      }
    });
  }
})();
