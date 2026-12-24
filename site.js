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

function startGame() {
  if (!gameFrame || gameFrame.getAttribute("src")) return;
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
    } else if (player.requestFullscreen) {
      await player.requestFullscreen();
    } else if (player.webkitRequestFullscreen) {
      player.webkitRequestFullscreen();
    }
  } catch {
    // Fullscreen can be blocked by the browser; leave the embedded player as-is.
  }

  if (gameFrame) gameFrame.focus();
}

if (fullscreenBtn) {
  fullscreenBtn.addEventListener("click", toggleFullscreen);
}

document.addEventListener("fullscreenchange", syncFullscreenButton);
document.addEventListener("webkitfullscreenchange", syncFullscreenButton);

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
