/* The moving hero scene: waves, lights, birds and cars on ONE canvas over the city picture.
   Positions are in picture pixels (city.webp is 2400 x 1350), so they match the artwork.
   If the computer struggles, the scene lowers its own quality (see "Keeping it smooth"). */

const art = $(".hero-art");
const sceneBox = $(".scene");
const canvas = $("#sceneCanvas");
const ctx = canvas.getContext("2d");
const PICTURE = { w: 2400, h: 1350, road: 1224 }; // road = lowest point the cars reach

const city = new Image();
city.src = "assets/city.webp";

let quality = 0; // 0 = full, 1 = lighter, 2 = lightest
let pixels = 1; // canvas pixels per screen pixel
let zoom = 1; // screen pixels per picture pixel
let view = { x: 0, y: 0, w: 0, h: 0 };

/* ---------- Placing the picture ---------- */
function placeScene() {
  const w = art.clientWidth;
  const h = art.clientHeight;
  const small = innerWidth <= 860;
  // The road sits just above the cards, so the cars are never hidden behind them
  const roadAt = $(".dock").offsetTop + 8;
  const tall = small ? 440 : Math.max((w * 9) / 16, (roadAt * PICTURE.h) / PICTURE.road);
  const wide = (tall * 16) / 9;
  const left = (w - wide) * 0.8;
  // ...unless that would push the top of the RSCOE sign out of view
  const top = small ? 0 : Math.max(roadAt - (tall * PICTURE.road) / PICTURE.h, -0.2 * tall);

  Object.assign(sceneBox.style, { width: wide + "px", height: tall + "px", left: left + "px", top: top + "px" });
  zoom = tall / PICTURE.h;
  view = { x: -left, y: -top, w, h: Math.min(h, tall + top) };
  pixels = [Math.min(devicePixelRatio, 1.25), 0.75, 0.55][quality];
  canvas.width = Math.round(view.w * pixels);
  canvas.height = Math.round(view.h * pixels);
  Object.assign(canvas.style, { width: view.w + "px", height: view.h + "px", left: view.x + "px", top: view.y + "px" });
  makeSprites();
  if (calmMode) drawScene(4);
}

/* ---------- Sprites: drawn once, then stamped every frame ---------- */
const sprites = {};

function sprite(name, w, h, paint) {
  const scale = zoom * pixels;
  const image = document.createElement("canvas");
  image.width = Math.max(1, Math.ceil(w * scale));
  image.height = Math.max(1, Math.ceil(h * scale));
  const c = image.getContext("2d");
  c.scale(scale, scale);
  paint(c);
  sprites[name] = { image, w, h };
}
const stamp = (name, x, y, w = sprites[name].w, h = sprites[name].h) => ctx.drawImage(sprites[name].image, x, y, w, h);

function glow(name, size, colour) {
  sprite(name, size, size, (c) => {
    const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, `rgba(${colour}, 1)`);
    g.addColorStop(0.35, `rgba(${colour}, .38)`);
    g.addColorStop(1, `rgba(${colour}, 0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
  });
}

// Cars face left; the ground is at y = 190
const BODY = {
  coupe: "M8 162C6 138 20 132 60 126L132 118C166 90 192 72 242 70H296C344 72 372 94 402 114L440 120C456 124 460 134 460 156L456 168H8Z",
  sport: "M6 164C6 146 24 138 66 132L150 124C184 102 214 90 258 89H300C346 91 384 108 420 120L452 118 458 140 454 168H8Z",
  van: "M8 164V128C10 118 22 114 40 110L78 58C84 48 92 44 106 44H428C446 44 454 52 456 68L460 164Z"
};
const GLASS = {
  coupe: "M154 117C182 92 204 82 236 81V117ZM248 81H294C332 83 352 98 374 115L248 117Z",
  sport: "M174 123C200 106 224 99 252 99V122ZM264 99H298C332 101 356 110 378 120L264 122Z",
  van: "M62 104L92 62C95 58 99 56 106 56H150V104ZM164 56H250V100H164ZM264 56H350V100H264ZM364 56H436V100H364Z"
};
const PAINT = {
  teal: ["#6fe3dc", "#1b7f95", "#123a5c"],
  gold: ["#ffe08a", "#ffab3d", "#a3492f"],
  violet: ["#d6a4ff", "#8246c9", "#3b1c6b"],
  rose: ["#ffc0d6", "#ff5a94", "#8f2160"],
  cream: ["#fff6ea", "#e6b6b4", "#7a4a74"]
};
const CARS = [["coupe", "teal"], ["van", "gold"], ["sport", "rose"], ["coupe", "cream"], ["sport", "violet"], ["van", "teal"], ["coupe", "gold"]];

function makeSprites() {
  CARS.forEach(([shape, paint], i) =>
    sprite("car" + i, 470, 200, (c) => {
      const body = new Path2D(BODY[shape]);
      const [light, main, dark] = PAINT[paint];
      const g = c.createLinearGradient(0, 45, 0, 170);
      g.addColorStop(0, light);
      g.addColorStop(0.45, main);
      g.addColorStop(1, dark);
      c.fillStyle = g;
      c.fill(body);
      c.save();
      c.clip(body);
      c.fillStyle = "rgba(20, 8, 34, .55)";
      c.fillRect(0, 154, 470, 20); // lower trim
      c.strokeStyle = "rgba(255, 255, 255, .75)";
      c.lineWidth = 5;
      c.stroke(body); // light along the edge, cut to the inside
      c.restore();
      c.fillStyle = shape === "van" ? "#ffd78c" : "#26103c";
      c.fill(new Path2D(GLASS[shape]));
      c.fillStyle = "rgba(255, 170, 200, .35)";
      c.fillRect(20, 138, 420, 3);
      c.fillStyle = "#fff3cf";
      c.fillRect(9, 136, 24, 11);
      c.fillStyle = "#ff2f55";
      c.fillRect(444, 130, 14, 16);
      c.fillStyle = "#0d0616"; // wheel arches
      for (const x of [98, 366]) { c.beginPath(); c.arc(x, 164, 33, 0, 7); c.fill(); }
    })
  );
  sprite("wheel", 56, 56, (c) => {
    c.translate(28, 28);
    c.fillStyle = "#0a0411";
    c.beginPath(); c.arc(0, 0, 28, 0, 7); c.fill();
    c.fillStyle = "#e3b3d8";
    c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
    c.strokeStyle = "#4a2458";
    c.lineWidth = 4;
    for (let i = 0; i < 5; i++) { c.rotate((Math.PI * 2) / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -16); c.stroke(); }
  });
  sprite("headlight", 520, 90, (c) => { // brightest at its right end, next to the lamp
    const g = c.createRadialGradient(520, 40, 0, 520, 40, 520);
    g.addColorStop(0, "rgba(255, 236, 180, .75)");
    g.addColorStop(0.4, "rgba(255, 214, 150, .24)");
    g.addColorStop(1, "rgba(255, 200, 140, 0)");
    c.fillStyle = g;
    c.beginPath(); c.moveTo(520, 30); c.lineTo(0, 34); c.lineTo(0, 90); c.lineTo(520, 52); c.fill();
  });
  sprite("beam", 150, 900, (c) => { // searchlight, starts at the bottom centre
    const g = c.createLinearGradient(0, 900, 0, 0);
    g.addColorStop(0, "rgba(255, 226, 190, .5)");
    g.addColorStop(1, "rgba(255, 190, 220, 0)");
    c.fillStyle = g;
    c.beginPath(); c.moveTo(71, 900); c.lineTo(0, 0); c.lineTo(150, 0); c.lineTo(79, 900); c.fill();
  });
  sprite("reflection", 170, 230, (c) => {
    for (let i = 0; i < 12; i++) {
      c.fillStyle = `rgba(255, 90, 155, ${0.3 * (1 - i / 12)})`;
      c.beginPath(); c.ellipse(85, 12 + i * 18, 78 - i * 3 - (i % 2) * 16, 6, 0, 0, 7); c.fill();
    }
  });
  glow("pink", 420, "255, 90, 155");
  glow("red", 110, "255, 70, 95");
  glow("gold", 460, "255, 208, 125");
  glow("cloud", 400, "255, 176, 205");
}

/* ---------- Cars ---------- */
// The far lane drives left, the near lane drives right
const lanes = [
  { ground: 1172, way: -1, speed: 300, size: 1.06, cars: [], next: 0 },
  { ground: PICTURE.road, way: 1, speed: 380, size: 1.18, cars: [], next: 1.6 }
];
let nextCar = 0;

function moveCars(dt) {
  for (const lane of lanes) {
    lane.next -= dt;
    if (lane.next <= 0) {
      lane.cars.push({ look: nextCar++ % CARS.length, x: lane.way < 0 ? 2500 : -620, speed: lane.speed * (0.9 + Math.random() * 0.2) });
      lane.next = 3.6 + Math.random() * 3.2;
    }
    lane.cars.forEach((car, i) => {
      // Never drive into the car in front
      const ahead = lane.cars[i - 1];
      if (ahead && Math.abs(ahead.x - car.x) < 760) car.speed = Math.min(car.speed, ahead.speed);
      car.x += lane.way * car.speed * dt;
    });
    lane.cars = lane.cars.filter((car) => car.x > -1200 && car.x < 3000);
  }
}

function drawCars(t) {
  for (const lane of lanes) {
    for (const car of lane.cars) {
      ctx.save();
      ctx.translate(car.x + 235, lane.ground);
      ctx.scale(lane.size * -lane.way, lane.size); // flips cars that drive right
      ctx.translate(-235, -190 + Math.sin(t * 9 + car.look) * 0.9);
      ctx.fillStyle = "rgba(6, 2, 12, .5)";
      ctx.beginPath(); ctx.ellipse(235, 190, 238, 13, 0, 0, 7); ctx.fill();
      stamp("headlight", -508, 118);
      stamp("red", 398, 84);
      stamp("car" + car.look, 0, 0);
      for (const x of [98, 366]) {
        ctx.save();
        ctx.translate(x, 163);
        ctx.rotate(-Math.abs(car.x * lane.way) / 28 * Math.sign(car.x * lane.way));
        stamp("wheel", -28, -28);
        ctx.restore();
      }
      ctx.restore();
    }
  }
}

/* ---------- Water ---------- */
const water = new Path2D("M0 892H1402V994L0 1066Z"); // sea above the railing
function drawWater(t) {
  ctx.save();
  ctx.clip(water);
  // Redraw the sea in thin rows, each pushed sideways by a sine wave
  const row = quality ? 8 : 5;
  if (city.complete && city.naturalWidth) {
    for (let y = 892; y < 1066; y += row) {
      const near = (y - 892) / 174;
      const push = Math.sin(t * 1.7 + y * 0.13) * (2 + near * 11) + Math.sin(t * 0.8 - y * 0.05) * near * 7;
      ctx.drawImage(city, 0, y, 1420, row, push, y, 1420, row + 0.6);
    }
  }
  // Swells roll from the horizon towards the shore
  for (let i = 0; i < 9; i++) {
    const p = (i / 9 + t * 0.035) % 1;
    const base = 892 + p * p * 178;
    ctx.beginPath();
    for (let x = -20; x <= 1420; x += 48) {
      const y = base + Math.sin(x * 0.011 + t * 1.5 + i * 2.1) * (1 + p * 7) + Math.sin(x * 0.027 - t * 1.1 + i) * p * 3;
      x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(255, ${190 - p * 40}, ${205 - p * 10}, ${Math.sin(Math.PI * p) * 0.55})`;
    ctx.lineWidth = 1.5 + p * 4;
    ctx.stroke();
  }
  // Sunlight glittering on the water
  for (let i = 0; i < 15; i++) {
    const p = i / 15;
    const on = Math.sin(t * (2 + (i % 4) * 0.6) + i * 1.9);
    if (on < 0) continue;
    const w = (40 + p * 110) * (0.5 + on * 0.6);
    ctx.fillStyle = `rgba(255, 234, 170, ${on * 0.75})`;
    ctx.fillRect(990 + Math.sin(i * 7.3 + t * 0.6) * (18 + p * 40) - w / 2, 896 + p * 160, w, 2.5 + p * 3);
  }
  ctx.restore();
}

/* ---------- Sky and lights ---------- */
const starAt = Array.from({ length: 34 }, (_, i) => [(i * 397) % 1720, 20 + ((i * 211) % 330), 0.8 + (i % 4) * 0.7]);
const darkWindows = [[2000, 643, 78], [2300, 783, 78], [1700, 503, 58], [2100, 503, 78], [1600, 783, 78], [2200, 643, 78]];
const signFrame = new Path2D();
signFrame.roundRect(1790, 300, 112, 540, 24);

function drawSky(t) {
  for (const [i, [x, y, speed]] of starAt.entries()) {
    const size = 3 + (i % 3);
    ctx.fillStyle = `rgba(255, 246, 250, ${0.15 + 0.85 * Math.sin(t * speed + i) ** 2})`;
    ctx.fillRect(x, y, size, size);
  }
  if (quality < 2) {
    // Two searchlights sweep over the city
    [[1052, 640, -0.62, 0.3, 0.23], [520, 736, -0.05, 0.42, 0.17]].forEach(([x, y, lean, swing, speed]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lean + Math.sin(t * speed * 2) * swing);
      ctx.globalAlpha = 0.6;
      stamp("beam", -75, -900);
      ctx.restore();
    });
    [[90, 190, 26], [420, 330, 34], [760, 120, 20]].forEach(([x, y, speed], i) => {
      const along = (x + t * speed) % 1200;
      ctx.globalAlpha = Math.sin((along / 1200) * Math.PI) * 0.34;
      stamp("cloud", along - 380, y, 760, 120 + i * 20);
    });
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 0.45 + Math.sin(t * 0.9) * 0.25;
  stamp("gold", 760, 580);
  ctx.globalAlpha = 1;

  // Birds
  const bx = ((t * 62) % 2500) - 200;
  ctx.strokeStyle = "#24103a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  [[0, 0, 24], [70, 34, 19], [118, -22, 17], [-52, 48, 16]].forEach(([x, y, size], i) => {
    const flap = Math.sin(t * (9 + i) + i) * size * 0.55;
    const cx = bx + x;
    const cy = 330 + y - bx * 0.07;
    ctx.moveTo(cx - size, cy - flap);
    ctx.quadraticCurveTo(cx - size / 2, cy - flap * 0.6 - 5, cx, cy);
    ctx.quadraticCurveTo(cx + size / 2, cy - flap * 0.6 - 5, cx + size, cy - flap);
  });
  ctx.stroke();
}

function drawLights(t) {
  darkWindows.forEach(([x, y, w], i) => {
    if (Math.sin(t * 0.33 + i * 1.7) < 0.35) return;
    ctx.fillStyle = "rgba(64, 32, 79, .82)";
    ctx.fillRect(x, y, w, 76);
  });
  // Light running along the building's ledges
  [[497, 0], [637, 0.33], [777, 0.66], [915, 0.15]].forEach(([y, offset]) => {
    const x = 1545 + ((t * 0.16 + offset) % 1) * 1000;
    const g = ctx.createLinearGradient(x - 220, 0, x, 0);
    g.addColorStop(0, "rgba(150, 240, 255, 0)");
    g.addColorStop(1, "rgba(225, 252, 255, .95)");
    ctx.fillStyle = g;
    for (const [from, to] of [[1545, 1757], [1934, 2400]]) { // skip the tower
      const a = Math.max(x - 220, from);
      const b = Math.min(x, to);
      if (b > a) ctx.fillRect(a, y - 3, b - a, 6);
    }
  });
  // Neon sign: steady, with a quick flicker every few seconds
  const beat = t % 6.5;
  const neon = beat > 5.6 && beat < 6.1 && Math.sin(beat * 70) > 0 ? 0.08 : 0.4 + Math.sin(t * 2.1) * 0.12;
  ctx.globalAlpha = neon;
  stamp("pink", 1636, 220, 420, 700);
  stamp("reflection", 1762, 1060);
  ctx.globalAlpha = 1;
  ctx.lineCap = "round";
  ctx.lineWidth = 6;
  ctx.setLineDash([150, 480]);
  ctx.lineDashOffset = -t * 330;
  ctx.strokeStyle = "rgba(255, 238, 190, .95)";
  ctx.stroke(signFrame);
  ctx.setLineDash([]);
  ctx.globalAlpha = Math.sin(t * 2.6) * 0.5 + 0.5;
  stamp("red", 1788, 61);
  ctx.globalAlpha = 1;
}

/* ---------- One frame ---------- */
function drawScene(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const scale = zoom * pixels;
  ctx.setTransform(scale, 0, 0, scale, -view.x * pixels, -view.y * pixels);
  drawSky(t);
  drawWater(t);
  drawLights(t);
  drawCars(t);
}

/* ---------- Keeping it smooth ---------- */
// Measures the time between frames. If most of them are slow, use a lighter version.
let gaps = [];
function watchSpeed(gap) {
  if (gap > 250) return; // the tab was in the background
  gaps.push(gap);
  if (gaps.length < 70) return;
  const typical = gaps.sort((a, b) => a - b)[45];
  gaps = [];
  if (typical > 21 && quality < 2) {
    quality++;
    document.documentElement.classList.add("lite"); // style.css also drops its costly effects
    placeScene();
  }
}

let clock = 0;
let lastFrame = 0;
let lastDraw = 0;
let heroVisible = true;
let warmUp = 40; // frames to ignore while the page is still opening
const pointer = { x: 0, y: 0, nowX: 0, nowY: 0 };

function sceneLoop(now) {
  requestAnimationFrame(sceneLoop);
  const gap = now - lastFrame;
  lastFrame = now;
  const introShowing = document.documentElement.classList.contains("intro-on");
  if (!heroVisible || introShowing || document.hidden) return;
  if (warmUp > 0) warmUp--;
  else watchSpeed(gap);

  if (now - lastDraw < (quality ? 30 : 13)) return;
  const dt = Math.min((now - lastDraw) / 1000, 0.06);
  lastDraw = now;
  clock += dt;
  moveCars(dt);
  drawScene(clock);

  // The city shifts slightly with the mouse
  pointer.nowX += (pointer.x - pointer.nowX) * 0.08;
  pointer.nowY += (pointer.y - pointer.nowY) * 0.08;
  art.style.transform = `translate3d(${pointer.nowX.toFixed(1)}px, ${pointer.nowY.toFixed(1)}px, 0)`;
}

placeScene();
new ResizeObserver(placeScene).observe($(".hero"));
new IntersectionObserver(([entry]) => (heroVisible = entry.isIntersecting)).observe($(".hero"));
if (calmMode) {
  city.addEventListener("load", () => drawScene(4)); // a still picture
} else {
  if (matchMedia("(hover: hover)").matches) {
    addEventListener("pointermove", (e) => {
      pointer.x = (0.5 - e.clientX / innerWidth) * 22;
      pointer.y = (0.5 - e.clientY / innerHeight) * 14;
    }, { passive: true });
  }
  requestAnimationFrame(sceneLoop);
}
