/* Plays the intro video, then opens the website through a growing star. */

const root = document.documentElement;
const intro = document.getElementById("intro");
const site = document.getElementById("site");
const video = document.getElementById("introVideo");
const soundButton = document.getElementById("introSound");
const skipButton = document.getElementById("introSkip");
const calmMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let leaving = false;
let watchdog;

async function startIntro() {
  leaving = false;
  root.classList.add("intro-on");
  dispatchEvent(new Event("intro-start")); // music.js listens for these two events
  site.inert = true; // keyboard focus stays on the intro
  window.scrollTo({ top: 0, behavior: "instant" });

  // The video may already have failed before this script ran
  if (video.error) {
    openSite();
    return;
  }

  video.currentTime = 0;
  video.muted = false;
  soundButton.hidden = true;

  // If the video cannot load, don't trap the visitor here
  clearTimeout(watchdog);
  watchdog = setTimeout(() => { if (video.currentTime === 0) openSite(); }, 8000);

  try {
    await video.play();
  } catch {
    if (leaving) return;
    // Browsers block sound until the visitor clicks, so play muted
    video.muted = true;
    soundButton.hidden = false;
    video.play().catch(() => {});
  }
}

// Points of a five-pointed star, centred on the screen
function star(radius, turn) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? radius * 0.45 : radius;
    const angle = turn - Math.PI / 2 + (i * Math.PI) / 5;
    points.push(`${innerWidth / 2 + r * Math.cos(angle)}px ${innerHeight / 2 + r * Math.sin(angle)}px`);
  }
  return `polygon(${points.join(",")})`;
}

async function openSite() {
  if (leaving) return;
  leaving = true;
  clearTimeout(watchdog);
  video.pause();
  root.classList.add("revealing");
  dispatchEvent(new Event("site-open")); // starts the entrance and the music

  if (!calmMotion) {
    const full = Math.hypot(innerWidth, innerHeight) * 1.5;
    const reveal = site.animate(
      [
        { clipPath: star(0, -0.6), easing: "cubic-bezier(.2,1.4,.4,1)" },
        { clipPath: star(90, 0), offset: 0.35, easing: "linear" },
        { clipPath: star(84, 0), offset: 0.5, easing: "cubic-bezier(.7,0,.6,1)" },
        { clipPath: star(full, 0.3) }
      ],
      { duration: 1500 }
    );
    await reveal.finished.catch(() => {});
  }

  root.classList.remove("intro-on", "revealing");
  site.inert = false;
}

soundButton.addEventListener("click", () => {
  video.muted = false;
  soundButton.hidden = true;
});
skipButton.addEventListener("click", openSite);
video.addEventListener("ended", openSite);
video.addEventListener("error", openSite);

// Without a video there is nothing to replay, so hide those buttons
const replayButtons = document.querySelectorAll("[data-replay]");
const hideReplay = () => replayButtons.forEach((button) => (button.hidden = true));
video.error ? hideReplay() : video.addEventListener("error", hideReplay);
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && root.classList.contains("intro-on")) openSite();
});
replayButtons.forEach((b) => b.addEventListener("click", startIntro));

// A link to one section (index.html#rounds) goes straight there
if (location.hash && location.hash !== "#home") {
  root.classList.remove("intro-on");
  dispatchEvent(new Event("site-open"));
} else {
  startIntro();
}
