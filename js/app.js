/* ==========================================================
   Romantic Birthday Gift Web App - Shared JavaScript
   ----------------------------------------------------------
   CUSTOMIZE HERE:
   1) HER_NAME: shown in page titles/messages where JS injects it.
   2) SECRET_PASSCODE: manual unlock passcode for index.html.
   3) UNLOCK_KEY / UNLOCK_VALUE: query param that unlocks the site.
      Example unlock link: index.html?unlock=birthday2026
   4) MEMORIES: captions + longer stories for the 4 photos.
   5) Music path is set by the <audio> element in each HTML page.
   ========================================================== */

const CONFIG = {
  // CUSTOMIZE: Her name
  HER_NAME: "[Her Name]",

  // CUSTOMIZE: Secret passcode (used on index.html)
  SECRET_PASSCODE: "birthday2026",

  // CUSTOMIZE: QR/unlock query parameter
  UNLOCK_KEY: "unlock",
  UNLOCK_VALUE: "birthday2026",

  // Storage keys
  STORAGE_UNLOCKED: "birthdayUnlocked",
  STORAGE_MUSIC_PLAYING: "birthdayMusicPlaying",
  STORAGE_MUSIC_TIME: "birthdayMusicTime",

  // CUSTOMIZE: Memory captions and longer stories for memories.html
  MEMORIES: {
    photo1: {
      caption: "Our first little adventure",
      story:
        "Replace this with a sweet memory about photo 1.\n\nMaybe where you were, what made that day special, and one little detail you never want to forget."
    },
    photo2: {
      caption: "A smile I adore",
      story:
        "Replace this with a sweet memory about photo 2.\n\nWrite about the moment, how she made you feel, and why this photo means so much to you."
    },
    photo3: {
      caption: "A moment I keep close",
      story:
        "Replace this with a sweet memory about photo 3.\n\nIt can be funny, tender, or simple — the best memories usually are."
    },
    photo4: {
      caption: "One of my favorite us moments",
      story:
        "Replace this with a sweet memory about photo 4.\n\nTell her what you love about this moment and why it makes your heart feel at home."
    }
  }
};

/* --------------------------
   UTILITIES
   -------------------------- */
function qs(sel, root = document) { return root.querySelector(sel); }
function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function isUnlocked() {
  return sessionStorage.getItem(CONFIG.STORAGE_UNLOCKED) === "true";
}

function setUnlocked() {
  sessionStorage.setItem(CONFIG.STORAGE_UNLOCKED, "true");
}

function getUnlockUrl() {
  const url = new URL(window.location.href);
  // Point QR to the index page with unlock param.
  const basePath = url.pathname.replace(/[^/]*$/, "");
  url.pathname = basePath + "index.html";
  url.search = "";
  url.hash = "";
  url.searchParams.set(CONFIG.UNLOCK_KEY, CONFIG.UNLOCK_VALUE);
  return url.toString();
}

function safeText(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value : fallback;
}

/* --------------------------
   AUTH / GATE
   -------------------------- */
function handleAuth() {
  const page = document.body.dataset.page;
  const hasUnlockParam = getQueryParam(CONFIG.UNLOCK_KEY) === CONFIG.UNLOCK_VALUE;

  if (hasUnlockParam) {
    setUnlocked();
    // Clean the URL so the secret isn't sitting in the address bar after unlock.
    if (page === "index") {
      const clean = new URL(window.location.href);
      clean.searchParams.delete(CONFIG.UNLOCK_KEY);
      window.history.replaceState({}, document.title, clean.toString());
    }
  }

  // Protect inner pages: redirect to index if not unlocked.
  if (page !== "index" && !isUnlocked()) {
    window.location.replace("index.html");
    return false;
  }

  return true;
}

function initIndexGate() {
  const gate = qs("#gateSection");
  const welcome = qs("#welcomeSection");
  if (!gate || !welcome) return;

  const unlocked = isUnlocked();
  gate.hidden = unlocked;
  welcome.hidden = !unlocked;

  if (unlocked) {
    showWelcomeCelebration();
  }

  // Manual passcode unlock
  const form = qs("#passcodeForm");
  const input = qs("#passcodeInput");
  const message = qs("#gateMessage");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const value = (input?.value || "").trim();
      if (!value) {
        showGateMessage("Please enter the secret passcode.", false);
        input?.focus();
        return;
      }
      if (value === CONFIG.SECRET_PASSCODE) {
        setUnlocked();
        showGateMessage("Unlocked! Welcome in...", true);
        gate.hidden = true;
        welcome.hidden = false;
        welcome.scrollIntoView({ behavior: "smooth", block: "start" });
        showWelcomeCelebration();
      } else {
        showGateMessage("That passcode doesn't match. Try again, beautiful.", false);
        input?.focus();
        input?.select();
      }
    });
  }

  function showGateMessage(text, ok) {
    if (!message) return;
    message.textContent = text;
    message.className = "form-message" + (ok ? " success" : "");
  }
}

/* --------------------------
   QR MODAL (Index page)
   -------------------------- */
function initQrModal() {
  const openBtn = qs("#openQrBtn");
  const modal = qs("#qrModal");
  const closeBtn = qs("#closeQrBtn");
  const qrImage = qs("#qrImage");
  const qrUrlText = qs("#qrUrlText");
  const copyBtn = qs("#copyUnlockLinkBtn");
  const downloadLink = qs("#downloadQrBtn");

  if (!openBtn || !modal) return;

  function renderQr() {
    const url = getUnlockUrl();
    if (qrUrlText) qrUrlText.textContent = url;

    // QR image generated via a public QR image endpoint (no JS library needed).
    // This requires an internet connection when viewing the QR modal.
    const qrSrc =
      "https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=10&data=" +
      encodeURIComponent(url);

    if (qrImage) {
      qrImage.src = qrSrc;
      qrImage.alt = "QR code linking to the unlocked birthday page";
    }
    if (downloadLink) {
      downloadLink.href = qrSrc;
      downloadLink.target = "_blank";
      downloadLink.rel = "noopener";
    }
  }

  function openModal() {
    renderQr();
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    closeBtn?.focus();
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    openBtn.focus();
  }

  openBtn.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  copyBtn?.addEventListener("click", async () => {
    const url = getUnlockUrl();
    try {
      await navigator.clipboard.writeText(url);
      copyBtn.textContent = "Link copied!";
      setTimeout(() => { copyBtn.textContent = "Copy unlock link"; }, 1800);
    } catch {
      // Fallback for older browsers / file:// restrictions
      const temp = document.createElement("textarea");
      temp.value = url;
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand("copy");
        copyBtn.textContent = "Link copied!";
      } catch {
        copyBtn.textContent = "Copy failed";
      }
      document.body.removeChild(temp);
      setTimeout(() => { copyBtn.textContent = "Copy unlock link"; }, 1800);
    }
  });
}

/* --------------------------
   MUSIC (persistent across pages)
   -------------------------- */
function initMusic() {
  const audio = qs("#bgMusic");
  const btn = qs("#musicToggle");
  if (!audio || !btn) return;

  const label = qs("#musicLabel");
  const icon = qs("#musicIcon");

  function setUI(playing) {
    btn.classList.toggle("playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    if (label) label.textContent = playing ? "Pause Our Song" : "Play Our Song";
    if (icon) icon.textContent = playing ? "❚❚" : "♪";
  }

  // Restore previous state
  const wasPlaying = sessionStorage.getItem(CONFIG.STORAGE_MUSIC_PLAYING) === "true";
  const savedTime = parseFloat(sessionStorage.getItem(CONFIG.STORAGE_MUSIC_TIME) || "0");

  function restoreTime() {
    if (!Number.isNaN(savedTime) && savedTime > 0) {
      try {
        // Avoid seeking past the end.
        const dur = Number.isFinite(audio.duration) ? audio.duration : null;
        audio.currentTime = dur ? Math.min(savedTime, Math.max(0, dur - 0.5)) : savedTime;
      } catch { /* ignore */ }
    }
  }

  if (audio.readyState >= 1) {
    restoreTime();
  } else {
    audio.addEventListener("loadedmetadata", restoreTime, { once: true });
  }

  setUI(false);

  if (wasPlaying) {
    // Attempt to resume. This works after a user gesture in the same session;
    // browsers may block it otherwise, so we fail gracefully.
    const tryPlay = () => {
      audio.play().then(() => {
        setUI(true);
      }).catch(() => {
        // Autoplay blocked; keep UI paused until user clicks.
        sessionStorage.setItem(CONFIG.STORAGE_MUSIC_PLAYING, "false");
        setUI(false);
      });
    };
    // If metadata isn't ready yet, wait so the restored time sticks.
    if (audio.readyState >= 2) {
      tryPlay();
    } else {
      audio.addEventListener("canplay", tryPlay, { once: true });
      // Fallback: try anyway.
      setTimeout(() => { if (audio.paused && sessionStorage.getItem(CONFIG.STORAGE_MUSIC_PLAYING) === "true") tryPlay(); }, 600);
    }
  }

  btn.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
        sessionStorage.setItem(CONFIG.STORAGE_MUSIC_PLAYING, "true");
        setUI(true);
      } catch {
        setUI(false);
        // Most common reason: missing file or browser policy.
        alert("Couldn't play the song right now. Make sure 'assets/music/our-song.mp3' exists, then try again.");
      }
    } else {
      audio.pause();
      sessionStorage.setItem(CONFIG.STORAGE_MUSIC_PLAYING, "false");
      setUI(false);
    }
  });

  audio.addEventListener("pause", () => {
    // Only mark paused if it wasn't ended (ended handled below)
    if (audio.ended) return;
    sessionStorage.setItem(CONFIG.STORAGE_MUSIC_PLAYING, "false");
    setUI(false);
  });

  audio.addEventListener("play", () => {
    sessionStorage.setItem(CONFIG.STORAGE_MUSIC_PLAYING, "true");
    setUI(true);
  });

  audio.addEventListener("ended", () => {
    sessionStorage.setItem(CONFIG.STORAGE_MUSIC_PLAYING, "false");
    sessionStorage.setItem(CONFIG.STORAGE_MUSIC_TIME, "0");
    setUI(false);
  });

  // Save playback position periodically and before leaving page.
  let lastSave = 0;
  audio.addEventListener("timeupdate", () => {
    const now = Date.now();
    if (now - lastSave > 800) {
      sessionStorage.setItem(CONFIG.STORAGE_MUSIC_TIME, String(audio.currentTime || 0));
      lastSave = now;
    }
  });

  window.addEventListener("beforeunload", () => {
    sessionStorage.setItem(CONFIG.STORAGE_MUSIC_TIME, String(audio.currentTime || 0));
    sessionStorage.setItem(CONFIG.STORAGE_MUSIC_PLAYING, audio.paused ? "false" : "true");
  });

  // Also save on internal navigation clicks.
  qsa('a[href]').forEach((a) => {
    a.addEventListener("click", () => {
      sessionStorage.setItem(CONFIG.STORAGE_MUSIC_TIME, String(audio.currentTime || 0));
      sessionStorage.setItem(CONFIG.STORAGE_MUSIC_PLAYING, audio.paused ? "false" : "true");
    });
  });
}

/* --------------------------
   CONFETTI / HEARTS
   -------------------------- */
function launchConfetti(options = {}) {
  const {
    count = 90,
    duration = 4200,
    container = document.body
  } = options;

  let layer = qs(".confetti-layer");
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "confetti-layer";
    container.appendChild(layer);
  }

  const colors = ["#D47A84", "#EBC7CC", "#F6D9A8", "#F3B7C0", "#FFF2CC", "#D9A3AB"];
  const shapes = ["square", "circle", "strip"];

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    const size = 6 + Math.random() * 10;
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    const left = Math.random() * 100;
    const delay = Math.random() * 600;
    const fall = duration * (0.65 + Math.random() * 0.6);
    const drift = (Math.random() - 0.5) * 120;

    piece.style.left = left + "vw";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = (shape === "strip" ? size * 0.45 : size) + "px";
    piece.style.height = (shape === "strip" ? size * 1.6 : size * 0.75) + "px";
    piece.style.borderRadius = shape === "circle" ? "50%" : "2px";
    piece.style.animationDuration = fall + "ms";
    piece.style.animationDelay = delay + "ms";
    piece.style.transform = `translateX(${drift}px)`;

    layer.appendChild(piece);
    setTimeout(() => piece.remove(), fall + delay + 100);
  }

  // Clean layer if empty later
  setTimeout(() => {
    if (layer && layer.children.length === 0) layer.remove();
  }, duration + 1500);
}

function launchFloatingHearts(container, count = 18) {
  const host = container || document.body;
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "burst-heart";
    heart.textContent = Math.random() > 0.3 ? "❤" : "♡";
    heart.style.left = (10 + Math.random() * 80) + "%";
    heart.style.bottom = (5 + Math.random() * 20) + "%";
    heart.style.fontSize = (14 + Math.random() * 22) + "px";
    heart.style.animationDelay = (Math.random() * 0.6) + "s";
    heart.style.animationDuration = (2.8 + Math.random() * 1.8) + "s";
    host.appendChild(heart);
    setTimeout(() => heart.remove(), 5000);
  }
}

function showWelcomeCelebration() {
  // Gentle confetti on welcome reveal
  launchConfetti({ count: 70, duration: 3600 });
  // A couple of soft bursts
  setTimeout(() => launchConfetti({ count: 40, duration: 3000 }), 450);
}

/* --------------------------
   MEMORIES PAGE
   -------------------------- */
function initMemories() {
  const cards = qsa(".polaroid-card[data-memory]");
  if (!cards.length) return;

  const modal = qs("#lightboxModal");
  const modalImg = qs("#lightboxImage");
  const modalTitle = qs("#lightboxTitle");
  const modalStory = qs("#lightboxStory");
  const closeBtn = qs("#lightboxClose");

  function openMemory(card) {
    const key = card.dataset.memory;
    const img = card.querySelector("img");
    const captionEl = card.querySelector(".polaroid-caption");
    const memory = CONFIG.MEMORIES[key] || {};
    const caption = safeText(memory.caption, captionEl?.textContent?.trim() || "A special memory");
    const story = safeText(memory.story, "Add your memory story in js/app.js (CONFIG.MEMORIES)." );

    if (modalImg) {
      modalImg.src = img?.getAttribute("src") || "";
      modalImg.alt = img?.getAttribute("alt") || caption;
    }
    if (modalTitle) modalTitle.textContent = caption;
    if (modalStory) modalStory.textContent = story;

    modal?.classList.add("open");
    modal?.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  }

  function closeMemory() {
    modal?.classList.remove("open");
    modal?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => openMemory(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMemory(card);
      }
    });
  });

  closeBtn?.addEventListener("click", closeMemory);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeMemory();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("open")) closeMemory();
  });
}

/* --------------------------
   LETTER PAGE
   -------------------------- */
function initLetter() {
  const envelope = qs("#envelope");
  const openBtn = qs("#openLetterBtn");
  const letterPanel = qs("#letterPanel");
  if (!envelope || !letterPanel) return;

  let opened = false;

  function openLetter() {
    if (opened) {
      // Allow re-focus/scroll if already open
      letterPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    opened = true;
    envelope.classList.add("open");
    envelope.setAttribute("aria-expanded", "true");
    if (openBtn) {
      openBtn.textContent = "Letter opened";
      openBtn.disabled = true;
    }

    // Reveal paragraphs with a stagger
    const paragraphs = qsa(".letter-paragraph", letterPanel);
    paragraphs.forEach((p, i) => {
      p.style.animationDelay = (0.15 + i * 0.18) + "s";
      p.classList.add("reveal");
    });

    // Gentle hearts
    const heartsHost = qs(".letter-scene");
    if (heartsHost) launchFloatingHearts(heartsHost, 10);
  }

  envelope.addEventListener("click", openLetter);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLetter();
    }
  });
  openBtn?.addEventListener("click", openLetter);
}

/* --------------------------
   SURPRISE / CAKE PAGE
   -------------------------- */
function initSurprise() {
  const blowBtn = qs("#blowCandlesBtn");
  const flames = qsa(".flame");
  const cakeArea = qs(".cake-stage");
  const finalBanner = qs("#finalBanner");
  if (!blowBtn || !flames.length) return;

  let blown = false;

  function blowCandles() {
    if (blown) {
      // Replay a small celebration if she clicks again
      launchConfetti({ count: 40, duration: 2600 });
      launchFloatingHearts(qs(".surprise-scene") || document.body, 10);
      return;
    }
    blown = true;

    flames.forEach((flame, i) => {
      setTimeout(() => {
        flame.classList.add("out");
      }, i * 120);
    });

    blowBtn.textContent = "Wish made! ✨";
    blowBtn.classList.add("done");

    // Smoke puffs
    qsa(".smoke").forEach((s, i) => {
      setTimeout(() => s.classList.add("puff"), 200 + i * 120);
    });

    // Celebration
    setTimeout(() => {
      launchConfetti({ count: 120, duration: 4500 });
      launchFloatingHearts(qs(".surprise-scene") || document.body, 22);
    }, 450);

    setTimeout(() => {
      finalBanner?.classList.add("show");
      finalBanner?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 900);
  }

  blowBtn.addEventListener("click", blowCandles);

  // Allow clicking the cake/candles too
  cakeArea?.addEventListener("click", (e) => {
    // avoid double-firing when button itself clicked
    if (e.target.closest("#blowCandlesBtn")) return;
    blowCandles();
  });
  cakeArea?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      blowCandles();
    }
  });
}

/* --------------------------
   SMALL HELPERS
   -------------------------- */
function initDynamicNames() {
  // Replace any element marked with data-her-name with configured name.
  qsa("[data-her-name]").forEach((el) => {
    el.textContent = CONFIG.HER_NAME;
  });
  // Also update title if it contains the placeholder.
  if (document.title.includes("[Her Name]")) {
    document.title = document.title.replace("[Her Name]", CONFIG.HER_NAME);
  }
}

function initSmoothAnchorFallback() {
  // No-op placeholder: native smooth scroll is enabled via CSS.
}

/* --------------------------
   INIT
   -------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  const allowed = handleAuth();
  if (!allowed) return;

  initDynamicNames();
  initMusic();
  initQrModal();
  initIndexGate();
  initMemories();
  initLetter();
  initSurprise();
  initSmoothAnchorFallback();
});
