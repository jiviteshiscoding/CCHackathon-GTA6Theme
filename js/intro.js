/* The opening: a night drive to the city, drawn live on a canvas (no video file).
   0 to 5.4 s   the drive, with two lines of text
   5.4 s        the event name slams in
   9.6 s        the website opens through a growing star */

const root = document.documentElement;
const site = document.getElementById("site");
const introCanvas = document.getElementById("introCanvas");
const pen = introCanvas.getContext("2d");
const soundButton = document.getElementById("introSound");
const skipButton = document.getElementById("introSkip");
const replayButtons = document.querySelectorAll("[data-replay]");
const calmMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const TITLE_AT = 5.4;
const INTRO_LENGTH = 9.6;
const skyline = new Image();
skyline.src = "assets/sky.webp";

let W, H, HORIZON; // size of the drawing, and the height where road meets sky
let introFrame;
let leaving = false;
let detail = 1; // lowered on slow computers, so the intro stays smooth
let slowFrames = 0;

const ease = (t) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3; // fast, then settles
const fade = (t, from, to, soft = 0.45) => Math.min(Math.max((t - from) / soft, 0), 1) * Math.min(Math.max((to - t) / soft, 0), 1);

/* ---------- Palm tree and lamp, drawn once ---------- */
function makeProp(w, h, paint) {
  const image = document.createElement("canvas");
  image.width = w;
  image.height = h;
  paint(image.getContext("2d"));
  return image;
}

const palm = makeProp(420, 640, (c) => {
  const trunk = c.createLinearGradient(190, 0, 235, 0);
  trunk.addColorStop(0, "#e0458c");
  trunk.addColorStop(0.35, "#2a1038");
  trunk.addColorStop(1, "#12071d");
  c.fillStyle = trunk;
  c.beginPath();
  c.moveTo(190, 640);
  c.quadraticCurveTo(222, 380, 204, 168);
  c.lineTo(220, 168);
  c.quadraticCurveTo(244, 380, 226, 640);
  c.fill();
  // Each frond is a curve with leaves hanging from it
  [[-190, 60], [-168, -40], [-110, -108], [-20, -135], [80, -122], [150, -62], [186, 40], [140, 130], [-140, 140]].forEach(([dx, dy], f) => {
    for (let i = 0; i <= 46; i++) {
      const t = i / 46;
      const x = 212 + dx * t;
      const y = 172 + dy * t * (2 - t) + 95 * t * t;
      const leaf = (14 + 52 * Math.sin(Math.PI * Math.min(t * 0.9 + 0.12, 1))) * (f % 2 ? 1 : 0.86);
      c.strokeStyle = i % 5 === 0 ? "#b23a7c" : "#170a24";
      c.lineWidth = 4.5 - t * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.sign(dx) * leaf * 0.35, y + leaf);
      c.moveTo(x, y);
      c.lineTo(x + Math.sign(dx) * leaf * 0.7, y - leaf * 0.25);
      c.stroke();
    }
  });
});

const lamp = makeProp(300, 640, (c) => {
  c.strokeStyle = "#2b1540";
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(60, 640);
  c.lineTo(60, 130);
  c.quadraticCurveTo(62, 70, 150, 72);
  c.stroke();
  const light = c.createRadialGradient(160, 80, 0, 160, 80, 78);
  light.addColorStop(0, "rgba(255, 236, 190, 1)");
  light.addColorStop(0.2, "rgba(255, 190, 110, .6)");
  light.addColorStop(1, "rgba(255, 150, 110, 0)");
  c.fillStyle = light;
  c.fillRect(80, 0, 160, 160);
});

/* ---------- The drive ---------- */
// "depth" is distance ahead: 1 is right in front of us, bigger is further away
const roadY = (depth) => HORIZON + (H - HORIZON) / depth;
const bend = (depth, t) => Math.sin(t * 0.55) * W * 0.05 * (1 - 1 / depth) ** 2 * Math.min(depth, 9) * 0.35;
const roadX = (side, depth, t) => W / 2 + bend(depth, t) + (side * roadHalf()) / depth;
const roadHalf = () => Math.max(W * 0.44, H * 0.5);

function strip(left, right, near, far, t, colour) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.moveTo(roadX(left, near, t), roadY(near));
  pen.lineTo(roadX(right, near, t), roadY(near));
  pen.lineTo(roadX(right, far, t), roadY(far));
  pen.lineTo(roadX(left, far, t), roadY(far));
  pen.fill();
}

function drawSkyline(t) {
  pen.fillStyle = "#1a0d2e";
  pen.fillRect(0, 0, W, HORIZON + 2);
  if (!skyline.complete || !skyline.naturalWidth) return;
  // The city grows as we get closer; the sun (990 px across the picture) stays in the middle
  const size = Math.max(HORIZON / 890, W / 1980) * (1.02 + t * 0.022);
  pen.drawImage(skyline, W / 2 - 990 * size + bend(6, t) * 0.4, HORIZON - 888 * size, 2400 * size, 890 * size);
}

function drawRoad(t, travelled) {
  const ground = pen.createLinearGradient(0, HORIZON, 0, H);
  ground.addColorStop(0, "#5c2258");
  ground.addColorStop(0.25, "#2c1240");
  ground.addColorStop(1, "#12081e");
  pen.fillStyle = ground;
  pen.fillRect(0, HORIZON, W, H - HORIZON);

  // Pink bars rushing past on both sides of the road
  for (let i = 14; i >= 0; i--) {
    const depth = 0.8 + i * 0.9 + (0.9 - (travelled % 0.9));
    pen.globalAlpha = Math.min(1.6 / depth, 0.5);
    strip(-9, 9, depth, depth + 0.05, t, "#ff4f93");
  }
  pen.globalAlpha = 1;
  strip(-1, 1, 0.9, 60, t, "#170b26");
  strip(-1.05, -1, 0.9, 60, t, "#ff4f93");
  strip(1, 1.05, 0.9, 60, t, "#ff4f93");
  for (let i = 16; i >= 0; i--) {
    const depth = 0.7 + i * 1.1 + (1.1 - (travelled % 1.1));
    strip(-0.018, 0.018, depth, depth + 0.5, t, "#ffd9a0");
  }
  // Sunlight lying on the road
  const shine = pen.createLinearGradient(0, HORIZON, 0, H * 0.86);
  shine.addColorStop(0, "rgba(255, 190, 130, .32)");
  shine.addColorStop(1, "rgba(255, 120, 150, 0)");
  strip(-0.4, 0.4, 1.1, 60, t, shine);
}

function drawRoadside(t, travelled) {
  for (let i = 11; i >= 0; i--) {
    const number = i + Math.floor(travelled / 1.5);
    const depth = 0.75 + i * 1.5 + (1.5 - (travelled % 1.5));
    const image = number % 2 ? palm : lamp;
    const tall = (H * 1.05) / depth;
    const wide = (tall * image.width) / image.height;
    pen.globalAlpha = Math.min(1, (17 - depth) / 4);
    for (const side of [-1, 1]) {
      pen.save();
      pen.translate(roadX(side * 1.32, depth, t), roadY(depth));
      pen.scale(-side, 1); // lamps reach over the road
      pen.drawImage(image, -wide * (image === palm ? 0.5 : 0.2), -tall, wide, tall);
      pen.restore();
    }
  }
  pen.globalAlpha = 1;
  // Headlights coming the other way
  for (let i = 0; i < 2; i++) {
    const depth = 9 - ((t * 5.2 + i * 6.5) % 13);
    if (depth < 0.9) continue;
    for (const side of [-0.66, -0.4]) glowDot(roadX(side, depth, t), roadY(depth) - (H * 0.05) / depth, (H * 0.11) / depth, "255, 240, 205");
  }
}

function glowDot(x, y, size, colour) {
  const g = pen.createRadialGradient(x, y, 0, x, y, size);
  g.addColorStop(0, `rgba(${colour}, 1)`);
  g.addColorStop(0.25, `rgba(${colour}, .5)`);
  g.addColorStop(1, `rgba(${colour}, 0)`);
  pen.fillStyle = g;
  pen.fillRect(x - size, y - size, size * 2, size * 2);
}

// Our car from behind, drawn in a 400 x 210 box with the wheels at the bottom
const carBody = new Path2D("M22 178V116C22 98 34 88 58 84L98 78C112 42 128 22 156 18H244C272 22 288 42 302 78L342 84C366 88 378 98 378 116V178Z");
const carGlass = new Path2D("M116 78C126 50 138 34 160 32H240C262 34 274 50 284 78Z");
function drawCar(t) {
  const size = Math.min(W * 0.62, H * 0.5, 430) / 400;
  pen.save();
  pen.translate(W / 2 + Math.sin(t * 0.9) * W * 0.022, H * 0.93 + Math.sin(t * 17) * 1.2);
  pen.rotate(Math.cos(t * 0.9) * 0.012);
  pen.scale(size, size);
  pen.translate(-200, -200);
  pen.fillStyle = "rgba(6, 2, 12, .65)";
  pen.beginPath(); pen.ellipse(200, 200, 205, 17, 0, 0, 7); pen.fill();
  pen.fillStyle = "#08030f";
  pen.fillRect(40, 150, 58, 52);
  pen.fillRect(302, 150, 58, 52);
  const paint = pen.createLinearGradient(0, 18, 0, 178);
  paint.addColorStop(0, "#ffb0a0");
  paint.addColorStop(0.35, "#ff4f93");
  paint.addColorStop(1, "#5b1c5c");
  pen.fillStyle = paint;
  pen.fill(carBody);
  pen.fillStyle = "#2a1040";
  pen.fill(carGlass);
  pen.fillStyle = "rgba(255, 190, 140, .5)";
  pen.fillRect(150, 34, 100, 5);
  pen.fillStyle = "#1a0a28";
  pen.fillRect(34, 100, 332, 32); // dark band holding the lights
  pen.fillRect(30, 158, 340, 20);
  pen.fillStyle = "#ff2f55";
  pen.fillRect(42, 106, 104, 18);
  pen.fillRect(254, 106, 104, 18);
  pen.fillStyle = "#ffb9b0";
  pen.fillRect(48, 112, 92, 4);
  pen.fillRect(260, 112, 92, 4);
  pen.fillStyle = "#fbeef2";
  pen.fillRect(166, 138, 68, 20);
  pen.fillStyle = "#2a0718";
  pen.font = "800 14px Anybody, sans-serif";
  pen.textAlign = "center";
  pen.fillText("RSCOE", 200, 153);
  pen.globalAlpha = 0.6;
  glowDot(94, 116, 92, "255, 60, 95");
  glowDot(306, 116, 92, "255, 60, 95");
  pen.restore();
}

/* ---------- Words ---------- */
function drawLine(text, t, from, to) {
  const alpha = fade(t, from, to);
  if (!alpha) return;
  pen.globalAlpha = alpha;
  pen.fillStyle = "#fbeef2";
  pen.textAlign = "center";
  pen.font = `700 ${Math.max(20, Math.min(W * 0.034, 44))}px "Instrument Sans", sans-serif`;
  pen.fillText(text, W / 2, H * 0.27 - (t - from) * 5);
  pen.globalAlpha = 1;
}

function drawTitle(t) {
  const words = EVENT.name.split(" ");
  const longest = Math.max(...words.map((word) => word.length));
  const size = Math.min((W * 0.86) / (longest * 0.82), (H * 0.5) / words.length);
  pen.textAlign = "center";
  words.forEach((word, i) => {
    const since = t - TITLE_AT - i * 0.42;
    if (since < 0) return;
    pen.save();
    pen.translate(W / 2, H * 0.44 + (i - (words.length - 1) / 2) * size * 0.92);
    pen.scale(3.2 - 2.2 * ease(since / 0.32), 3.2 - 2.2 * ease(since / 0.32));
    pen.globalAlpha = Math.min(since / 0.12, 1);
    pen.font = `900 ${size}px Anybody, "Arial Black", sans-serif`;
    pen.textBaseline = "middle";
    // A stack of copies behind the word makes it look solid
    for (let d = 9; d > 0; d--) {
      pen.fillStyle = d > 5 ? "#5b1c5c" : "#c42c76";
      pen.fillText(word, d * size * 0.008, d * size * 0.01);
    }
    // A band of light sweeps across the letters
    const sweep = -size * 3 + ((t - TITLE_AT - 1.1) / 1.3) * size * 6;
    const face = pen.createLinearGradient(sweep - size, 0, sweep + size, size * 0.4);
    face.addColorStop(0, "#fbeef2");
    face.addColorStop(0.5, "#ffb25e");
    face.addColorStop(1, "#fbeef2");
    pen.fillStyle = face;
    pen.fillText(word, 0, 0);
    pen.restore();
  });
  pen.globalAlpha = ease((t - TITLE_AT - 1.2) / 0.5);
  pen.fillStyle = "#fbeef2";
  pen.font = `700 ${Math.max(17, Math.min(W * 0.026, 32))}px "Instrument Sans", sans-serif`;
  pen.fillText(dateText, W / 2, H * 0.44 + words.length * size * 0.46 + H * 0.07);
  pen.globalAlpha = 1;
}

/* ---------- One frame ---------- */
function drawIntro(t) {
  const travelled = t * 3.1 + t * t * 0.16; // speeds up on the way
  // The picture jolts when each word lands
  const landed = Math.min(...EVENT.name.split(" ").map((_, i) => { const s = t - TITLE_AT - 0.22 - i * 0.42; return s < 0 ? 9 : s; }));
  const jolt = Math.max(0, 1 - landed / 0.35);
  pen.save();
  pen.translate(Math.sin(t * 90) * jolt * 9, Math.cos(t * 77) * jolt * 7);
  drawSkyline(t);
  drawRoad(t, travelled);
  drawRoadside(t, travelled);
  drawCar(t);
  pen.restore();

  const dim = ease((t - TITLE_AT + 0.3) / 0.7) * 0.6;
  if (dim) {
    pen.fillStyle = `rgba(20, 9, 36, ${dim})`;
    pen.fillRect(0, 0, W, H);
  }
  drawLine("Coding Club RSCOE presents", t, 0.7, 2.7);
  drawLine("Three rounds. One crew. One day.", t, 3, 5.1);
  if (t > TITLE_AT) drawTitle(t);
  if (jolt) {
    pen.fillStyle = `rgba(255, 205, 220, ${jolt * 0.28})`;
    pen.fillRect(0, 0, W, H);
  }
  // Cinema bars slide away for the title; the picture fades up from black
  const bar = H * 0.085 * (1 - ease((t - TITLE_AT) / 0.6));
  pen.fillStyle = "#07030c";
  pen.fillRect(0, 0, W, bar);
  pen.fillRect(0, H - bar, W, bar);
  if (t < 0.8) {
    pen.fillStyle = `rgba(7, 3, 12, ${1 - t / 0.8})`;
    pen.fillRect(0, 0, W, H);
  }
}

function sizeIntro() {
  const sharp = Math.min(devicePixelRatio, 1.5) * detail;
  W = innerWidth;
  H = innerHeight;
  HORIZON = H * 0.56;
  introCanvas.width = W * sharp;
  introCanvas.height = H * sharp;
  pen.setTransform(sharp, 0, 0, sharp, 0, 0);
}
addEventListener("resize", () => root.classList.contains("intro-on") && sizeIntro());

/* ---------- Playing, skipping and opening the site ---------- */
function startIntro() {
  if (calmMotion) return openSite();
  leaving = false;
  root.classList.add("intro-on");
  site.inert = true; // keyboard focus stays on the intro
  window.scrollTo({ top: 0, behavior: "instant" });
  sizeIntro();
  let t = 0;
  let last;
  cancelAnimationFrame(introFrame);
  introFrame = requestAnimationFrame(function play(now) {
    // Loading hiccups at the start do not count, and good frames cancel slow ones
    if (t > 0.7) slowFrames = Math.max(0, slowFrames + (now - last > 26 ? 1 : -1));
    if (slowFrames > 10 && detail > 0.4) {
      detail *= 0.62;
      slowFrames = 0;
      sizeIntro();
    }
    t += Math.min((now - (last ?? now)) / 1000, 0.1); // a slow moment never skips the story
    last = now;
    // Browsers may block sound until the first click, so offer a button
    soundButton.hidden = !waitingForClick;
    drawIntro(t);
    if (t >= INTRO_LENGTH) openSite();
    if (root.classList.contains("intro-on")) introFrame = requestAnimationFrame(play);
  });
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
  root.classList.add("revealing");
  dispatchEvent(new Event("site-open")); // effects.js starts the entrance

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

skipButton.addEventListener("click", openSite);
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && root.classList.contains("intro-on")) openSite();
});
replayButtons.forEach((button) => {
  button.hidden = calmMotion;
  button.addEventListener("click", startIntro);
});

// A link to one section (index.html#rounds) goes straight there
if (location.hash && location.hash !== "#home") {
  root.classList.remove("intro-on");
  dispatchEvent(new Event("site-open"));
} else {
  startIntro();
}
