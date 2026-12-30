/* Background music with a mute button, used on both pages.
   The song is assets/music.mp3. If that file is missing, the button is hidden. */

const track = new Audio();
const musicButtons = [...document.querySelectorAll("[data-music]")];
const LOUDNESS = 0.35;
let musicWanted = localStorage.getItem("music") !== "off"; // remembers a mute
let introPlaying = false;
let waitingForClick = false;
let fadeTimer;

track.loop = true;
track.preload = "metadata";
track.volume = 0;

function showMusicState() {
  const on = !track.paused && musicWanted;
  musicButtons.forEach((button) => {
    button.classList.toggle("playing", on);
    button.setAttribute("aria-label", on ? "Mute music" : "Play music");
    button.querySelector("span").textContent = on ? "Music" : "Muted";
  });
}

// Change the volume in small steps so the music never starts or stops with a jolt
function fadeTo(volume, done) {
  clearInterval(fadeTimer);
  fadeTimer = setInterval(() => {
    const gap = volume - track.volume;
    track.volume = Math.abs(gap) < 0.02 ? volume : track.volume + Math.sign(gap) * 0.02;
    if (track.volume === volume) {
      clearInterval(fadeTimer);
      done?.();
    }
  }, 40);
}

async function startMusic() {
  if (!musicWanted || introPlaying || document.hidden) return;
  try {
    await track.play();
    fadeTo(LOUDNESS);
  } catch {
    // Browsers block sound until the visitor clicks or presses a key
    waitingForClick = true;
  }
  showMusicState();
}

function stopMusic() {
  fadeTo(0, () => {
    track.pause();
    showMusicState();
  });
}

function firstClick(event) {
  if (!waitingForClick || introPlaying || event.target.closest?.("[data-music]")) return;
  waitingForClick = false;
  startMusic();
}
addEventListener("click", firstClick);
addEventListener("keydown", firstClick);

musicButtons.forEach((button) =>
  button.addEventListener("click", () => {
    waitingForClick = false;
    musicWanted = track.paused || !musicWanted;
    localStorage.setItem("music", musicWanted ? "on" : "off");
    musicWanted ? startMusic() : stopMusic();
    showMusicState();
  })
);

// The intro has its own sound, so the music waits for it (events come from intro.js)
addEventListener("intro-start", () => { introPlaying = true; stopMusic(); });
addEventListener("site-open", () => { introPlaying = false; startMusic(); });
document.addEventListener("visibilitychange", () => (document.hidden ? stopMusic() : startMusic()));

// Carry on from the same moment on the next page
addEventListener("pagehide", () => sessionStorage.setItem("musicTime", track.currentTime));
track.addEventListener("loadedmetadata", () => {
  track.currentTime = Number(sessionStorage.getItem("musicTime")) || 0;
});
track.addEventListener("error", () => musicButtons.forEach((button) => (button.hidden = true)));

track.src = "assets/music.mp3";
showMusicState();
if (!document.getElementById("intro")) startMusic(); // the registration page has no intro
