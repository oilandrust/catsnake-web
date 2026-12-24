const localDownloads = {
  "android-link": "downloads/CatSnake-Android.apk",
  "windows-link": "downloads/CatSnake-Windows.zip",
};

async function preferLocalDownload(id, localHref) {
  const link = document.getElementById(id);
  if (!link) return;

  try {
    const response = await fetch(localHref, { method: "HEAD" });
    if (response.ok) link.href = localHref;
  } catch {
    // Keep the GitHub Releases URL when the local file is absent.
  }
}

for (const [id, href] of Object.entries(localDownloads)) {
  preferLocalDownload(id, href);
}

const player = document.getElementById("player");
const fullscreenBtn = document.getElementById("fullscreen-btn");
const stopBtn = document.getElementById("stop-btn");
const startPanel = document.getElementById("play-start");
const startBtn = document.getElementById("start-btn");
const gameFrame = player ? player.querySelector("iframe") : null;

function isMobilePlay() {
  return window.matchMedia("(max-width: 800px)").matches;
}

function setExpandedPlay(active) {
  if (!player) return;
  player.classList.toggle("is-expanded", active);
  document.body.classList.toggle("is-playing-expanded", active);
}

function isPortraitPlay() {
  return window.matchMedia("(orientation: portrait)").matches;
}

function isPlayerExpanded() {
  return !!(player && (isPlayerFullscreen() || player.classList.contains("is-expanded")));
}

function notifyGameResize() {
  if (!gameFrame || !gameFrame.contentWindow) return;
  try {
    gameFrame.contentWindow.dispatchEvent(new Event("resize"));
  } catch {
    // The iframe may not be ready yet.
  }
}

function updateLandscapeFallback() {
  if (!player) return;
  const forceLandscape = isMobilePlay() && isPlayerExpanded() && isPortraitPlay();
  player.classList.toggle("is-force-landscape", forceLandscape);
  notifyGameResize();
}

async function lockLandscape() {
  if (!isMobilePlay()) return;

  try {
    if (screen.orientation && screen.orientation.lock) {
      await screen.orientation.lock("landscape");
    }
  } catch {
    // Orientation lock needs fullscreen on many phones, and some browsers block it.
  }

  if (isPortraitPlay()) {
    setExpandedPlay(true);
    if (isPlayerFullscreen()) {
      try {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } catch {
        // Keep the expanded landscape fallback even if fullscreen cannot exit cleanly.
      }
    }
  }

  updateLandscapeFallback();
}

function unlockLandscape() {
  try {
    if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
  } catch {
    // Ignore unlock failures when leaving play.
  }

  if (player) player.classList.remove("is-force-landscape");
}

async function enterPlayerFullscreen() {
  if (!player || isPlayerFullscreen()) return;

  try {
    if (player.requestFullscreen) await player.requestFullscreen();
    else if (player.webkitRequestFullscreen) player.webkitRequestFullscreen();
  } catch {
    // Fullscreen can be blocked by the browser; mobile play can still fill the screen.
  }
}

async function startGame() {
  if (!gameFrame || gameFrame.getAttribute("src")) return;

  if (isMobilePlay()) {
    await enterPlayerFullscreen();
    if (!isPlayerFullscreen()) setExpandedPlay(true);
    await lockLandscape();
  }

  gameFrame.hidden = false;
  gameFrame.src = "play/";
  if (startPanel) startPanel.hidden = true;
  if (fullscreenBtn) fullscreenBtn.hidden = false;
  if (stopBtn) stopBtn.hidden = false;
  gameFrame.focus();
}

async function stopGame() {
  if (!gameFrame) return;

  if (isPlayerFullscreen()) {
    try {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch {
      // Keep going and unload the game even if fullscreen cannot exit cleanly.
    }
  }

  gameFrame.removeAttribute("src");
  gameFrame.hidden = true;
  setExpandedPlay(false);
  unlockLandscape();
  if (startPanel) startPanel.hidden = false;
  if (fullscreenBtn) fullscreenBtn.hidden = true;
  if (stopBtn) stopBtn.hidden = true;
}

if (startBtn) {
  startBtn.addEventListener("click", startGame);
}

if (stopBtn) {
  stopBtn.addEventListener("click", stopGame);
}

function fullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement;
}

function isPlayerFullscreen() {
  return fullscreenElement() === player;
}

function syncFullscreenButton() {
  if (!fullscreenBtn) return;
  const active = isPlayerFullscreen();
  fullscreenBtn.setAttribute("aria-label", active ? "Exit fullscreen" : "Open fullscreen");
}

async function toggleFullscreen() {
  if (!player) return;

  try {
    if (isPlayerFullscreen()) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else if (player.classList.contains("is-expanded")) {
      setExpandedPlay(false);
      unlockLandscape();
    } else {
      await enterPlayerFullscreen();
      if (!isPlayerFullscreen() && isMobilePlay()) setExpandedPlay(true);
      if (isPlayerExpanded()) await lockLandscape();
      else unlockLandscape();
    }
  } catch {
    // Fullscreen can be blocked by the browser; leave the embedded player as-is.
  }

  if (gameFrame) gameFrame.focus();
}

if (fullscreenBtn) {
  fullscreenBtn.addEventListener("click", toggleFullscreen);
}

function syncPlayOrientation() {
  syncFullscreenButton();
  if (isPlayerFullscreen()) lockLandscape();
  else if (!player || !player.classList.contains("is-expanded")) unlockLandscape();
  else updateLandscapeFallback();
}

document.addEventListener("fullscreenchange", syncPlayOrientation);
document.addEventListener("webkitfullscreenchange", syncPlayOrientation);
window.addEventListener("orientationchange", updateLandscapeFallback);
window.addEventListener("resize", updateLandscapeFallback);

const nav = document.querySelector(".top");
let lastScrollY = window.scrollY;
let navTicking = false;

function updateNavVisibility() {
  if (!nav) return;

  const y = window.scrollY;
  if (y <= 8) {
    nav.classList.remove("is-hidden");
  } else if (y > lastScrollY + 4) {
    nav.classList.add("is-hidden");
  } else if (y < lastScrollY - 4) {
    nav.classList.remove("is-hidden");
  }

  lastScrollY = y;
  navTicking = false;
}

window.addEventListener("scroll", () => {
  if (navTicking) return;
  navTicking = true;
  requestAnimationFrame(updateNavVisibility);
}, { passive: true });

const heroSlides = [
  { src: "assets/gifs/01-this-is-catsnake.gif", alt: "This is CatSnake", duration: 10340 },
  { src: "assets/gifs/02-push-boxes.gif", alt: "Push boxes", duration: 3270 },
  { src: "assets/gifs/03-solve-puzzles.gif", alt: "Solve puzzles", duration: 6940 },
  { src: "assets/gifs/04-team-up.gif", alt: "Team up", duration: 4940 },
  { src: "assets/gifs/05-explore.gif", alt: "Explore", duration: 4140 },
  { src: "assets/gifs/06-and-grooooow.gif", alt: "And grooooow", duration: 5870 },
  { src: "assets/gifs/07-puzzle-work.gif", alt: "Does this puzzle work", duration: 12340 },
];

const heroGallery = document.getElementById("hero-gallery");
const heroGif = heroGallery ? heroGallery.querySelector(".hero-gif") : null;
const heroFade = heroGallery ? heroGallery.querySelector(".hero-fade") : null;
const heroThumbs = heroGallery ? [...heroGallery.querySelectorAll(".hero-thumb")] : [];
const heroThumbsRow = heroGallery ? heroGallery.querySelector(".hero-thumbs") : null;
const heroFadeMs = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280;

let heroIndex = 0;
let heroTimer = null;
let heroHovering = false;
let heroTransitioning = false;
let heroPending = null;
let heroSlideStartedAt = 0;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setHeroThumb(index) {
  heroThumbs.forEach((thumb, i) => {
    thumb.classList.toggle("is-active", i === index);
  });
}

function scheduleHeroAdvance() {
  clearTimeout(heroTimer);
  if (heroHovering || !heroSlides[heroIndex]) return;
  const elapsed = heroSlideStartedAt ? performance.now() - heroSlideStartedAt : 0;
  const waitMs = Math.max(0, heroSlides[heroIndex].duration - elapsed - heroFadeMs);
  heroTimer = setTimeout(() => {
    requestHeroSlide((heroIndex + 1) % heroSlides.length);
  }, waitMs);
}

function loadHeroSlide(index) {
  const slide = heroSlides[index];
  return new Promise((resolve) => {
    const next = new Image();
    next.onload = () => resolve();
    next.onerror = () => resolve();
    next.src = slide.src;
  }).then(() => {
    heroGif.src = `${slide.src}?play=${Date.now()}`;
    heroGif.alt = slide.alt;
    heroIndex = index;
    heroSlideStartedAt = performance.now();
    setHeroThumb(index);
  });
}

async function fadeHeroTo(index) {
  heroTransitioning = true;
  if (heroFadeMs) {
    heroFade.classList.add("is-on");
    await wait(heroFadeMs);
  }
  await loadHeroSlide(index);
  if (heroFadeMs) {
    heroFade.classList.remove("is-on");
    await wait(heroFadeMs);
  }
  heroTransitioning = false;
}

async function requestHeroSlide(index) {
  heroPending = index;
  if (heroTransitioning) return;

  while (heroPending !== null) {
    const next = heroPending;
    heroPending = null;
    if (next !== heroIndex) await fadeHeroTo(next);
  }

  scheduleHeroAdvance();
}

if (heroGallery && heroGif && heroFade) {
  heroThumbs.forEach((thumb) => {
    const index = Number(thumb.dataset.index);
    thumb.addEventListener("mouseenter", () => {
      heroHovering = true;
      clearTimeout(heroTimer);
      requestHeroSlide(index);
    });
    thumb.addEventListener("focus", () => {
      heroHovering = true;
      clearTimeout(heroTimer);
      requestHeroSlide(index);
    });
    thumb.addEventListener("click", () => {
      requestHeroSlide(index);
    });
  });

  if (heroThumbsRow) {
    heroThumbsRow.addEventListener("mouseleave", () => {
      heroHovering = false;
      scheduleHeroAdvance();
    });
  }

  heroGallery.addEventListener("focusout", (event) => {
    if (!heroGallery.contains(event.relatedTarget)) {
      heroHovering = false;
      scheduleHeroAdvance();
    }
  });

  heroSlideStartedAt = performance.now();
  scheduleHeroAdvance();
}

const heroCopy = document.querySelector(".hero-copy");
const heroStage = heroGallery ? heroGallery.querySelector(".hero-stage") : null;

function syncHeroGallerySize() {
  if (!heroCopy || !heroGallery || !heroStage || !heroThumbsRow) return;

  if (window.matchMedia("(max-width: 800px)").matches) {
    heroGallery.style.width = "";
    heroStage.style.width = "";
    heroStage.style.height = "";
    return;
  }

  const copyHeight = heroCopy.getBoundingClientRect().height;
  if (copyHeight < 1) return;

  const thumbsGap = parseFloat(getComputedStyle(heroThumbsRow).marginTop) || 0;
  let stageSize = copyHeight;

  for (let i = 0; i < 4; i += 1) {
    heroGallery.style.width = `${stageSize}px`;
    heroStage.style.width = `${stageSize}px`;
    heroStage.style.height = `${stageSize}px`;

    const thumbsHeight = heroThumbsRow.getBoundingClientRect().height;
    if (thumbsHeight < 1) return;
    stageSize = copyHeight - thumbsHeight - thumbsGap;
    if (stageSize < 1) return;
  }

  heroStage.style.width = `${stageSize}px`;
  heroStage.style.height = `${stageSize}px`;
  heroGallery.style.width = `${stageSize}px`;
}

syncHeroGallerySize();
window.addEventListener("resize", syncHeroGallerySize);
window.addEventListener("load", syncHeroGallerySize);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(syncHeroGallerySize);
}
if (heroThumbsRow) {
  heroThumbsRow.querySelectorAll("img").forEach((thumb) => {
    if (!thumb.complete) thumb.addEventListener("load", syncHeroGallerySize);
  });
}
if (heroCopy && typeof ResizeObserver === "function") {
  new ResizeObserver(syncHeroGallerySize).observe(heroCopy);
}
