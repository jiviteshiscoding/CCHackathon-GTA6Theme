/* Fills the page from event.js and runs the interactive parts. */

const rupees = (amount) => "₹" + amount.toLocaleString("en-IN");
const icon = (name, extra = "") => `<svg class="${extra}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}"/></svg>`;

// Difficulty stars, out of 5
function stars(level) {
  let html = `<span class="stars" role="img" aria-label="Difficulty ${level} out of 5">`;
  for (let i = 1; i <= 5; i++) html += icon("star", i <= level ? "on" : "");
  return html + "</span>";
}

/* ---------- 1. Put event details on the page ---------- */
const total = EVENT.prizes.reduce((sum, prize) => sum + prize.amount, 0);

document.title = `${EVENT.name} | Coding Club RSCOE`;
$$("[data-prize-total]").forEach((el) => (el.textContent = rupees(total)));
$("#factDate").textContent = dateText;
$("#factCrew").textContent = `Crews of ${EVENT.crewSize}`;
$("#statRounds").textContent = EVENT.rounds.length;

$("#highlights").innerHTML = EVENT.highlights
  .map((h) => `<div><dt>${h.title}</dt><dd>${h.text}</dd></div>`).join("");

$("#prizes").innerHTML = EVENT.prizes
  .map((p) => `<li style="--share:${Math.round((p.amount / total) * 100)}"><strong>${rupees(p.amount)}</strong><b>${p.place}</b><span>${p.extra}</span></li>`).join("");

$("#scheduleList").innerHTML = EVENT.schedule
  .map((s) => `<li><time>${s.time}</time><div><b>${s.title}</b><span>${s.text}</span></div></li>`).join("");

$("#faqs").innerHTML = EVENT.faqs
  .map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join("");

/* ---------- 2. Rounds: hero card and city map share one state ---------- */
let current = 0;

$("#routes").innerHTML =
  EVENT.rounds.map((r) => `<path pathLength="1" d="${r.route}"/>`).join("") + `<circle cx="260" cy="760" r="15"/>`;

EVENT.rounds.forEach((round, i) => {
  const marker = document.createElement("button");
  marker.type = "button";
  marker.className = "marker";
  marker.textContent = i + 1;
  marker.setAttribute("aria-label", `Round ${i + 1}: ${round.name}`);
  marker.style.left = (round.x / 1600) * 100 + "%";
  marker.style.top = (round.y / 1000) * 100 + "%";
  marker.addEventListener("click", () => showRound(i));
  $("#map").append(marker);

  const tab = document.createElement("button");
  tab.type = "button";
  tab.textContent = `Round ${i + 1}`;
  tab.addEventListener("click", () => showRound(i));
  $("#roundTabs").append(tab);
});

// Mini map: the camera follows an arrow along the road between rounds.
// All routes are joined into one road, so a position is just a distance along it.
const calmMode = matchMedia("(prefers-reduced-motion: reduce)").matches;
const thumb = $("#missionThumb");
const road = $("#miniRoad");
const trail = $("#miniTrail");
const stopAt = []; // distance along the road of each round
EVENT.rounds.forEach((round) => {
  const soFar = road.getAttribute("d") || "";
  road.setAttribute("d", soFar ? soFar + round.route.replace(/^M\S+ \S+/, "") : round.route);
  stopAt.push(road.getTotalLength());
  $("#miniStops").insertAdjacentHTML("beforeend", `<circle cx="${round.x}" cy="${round.y}" r="13"/>`);
});
trail.setAttribute("d", road.getAttribute("d"));
const roadLength = road.getTotalLength();
trail.style.strokeDasharray = roadLength;

let travelled = stopAt[0];
let heading = 90;
let trip;

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

function drawMiniMap(zoom = 1) {
  const w = thumb.clientWidth;
  const h = thumb.clientHeight;
  const scale = ((w * 4.8) / 1600) * zoom;
  const here = road.getPointAtLength(travelled);
  // Follow the arrow, but never look past the edge of the map
  const x = clamp(here.x, w / 2 / scale, 1600 - w / 2 / scale);
  const y = clamp(here.y, h / 2 / scale, 1000 - h / 2 / scale);
  $("#miniWorld").style.transform = `translate(${w / 2 - x * scale}px, ${h / 2 - y * scale}px) scale(${scale})`;
  $("#miniArrow").setAttribute("transform", `translate(${here.x} ${here.y}) rotate(${heading}) scale(${1.05 / scale})`);
  trail.style.strokeDashoffset = roadLength - travelled;
}

function travelTo(index) {
  cancelAnimationFrame(trip);
  const from = travelled;
  const distance = stopAt[index] - from;
  if (calmMode || !distance) {
    travelled = stopAt[index];
    return drawMiniMap();
  }
  const duration = clamp(Math.abs(distance) * 2.2, 1100, 2400);
  let began;
  let last;
  trip = requestAnimationFrame(function step(now) {
    began ??= now;
    const turn = 1 - Math.exp(-(now - (last ?? now)) / 70); // same speed on any screen
    last = now;
    const t = Math.min((now - began) / duration, 1);
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; // slow, fast, slow
    travelled = from + distance * eased;

    // Point the arrow along the road, turning smoothly at corners
    const a = road.getPointAtLength(travelled - 2);
    const b = road.getPointAtLength(travelled + 2);
    const aim = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + (distance > 0 ? 90 : 270);
    heading += (((aim - heading) % 360 + 540) % 360 - 180) * (t < 1 ? turn : 1);

    drawMiniMap(1 - 0.35 * Math.sin(Math.PI * t)); // pull back mid-trip
    if (t < 1) trip = requestAnimationFrame(step);
  });
}
new ResizeObserver(() => drawMiniMap()).observe(thumb);

function showRound(index) {
  const count = EVENT.rounds.length;
  current = (index + count) % count; // wraps around at both ends
  const round = EVENT.rounds[current];

  // Hero card
  $("#missionCount").textContent = `Round ${current + 1} of ${count}`;
  $("#missionName").textContent = round.name;
  $("#missionText").textContent = `${round.type}, ${round.length}. ${round.advance}.`;
  $("#missionStars").innerHTML = stars(round.difficulty);
  travelTo(current);

  // Map: draw the route up to this round
  $$("#routes path").forEach((path, i) => path.classList.toggle("on", i <= current));
  $$(".marker").forEach((m, i) => m.setAttribute("aria-pressed", i === current));
  $$("#roundTabs button").forEach((t, i) => t.setAttribute("aria-pressed", i === current));

  $("#roundDetail").innerHTML = `
    <h3>${round.name}</h3>
    ${stars(round.difficulty)}
    <p>${round.text}</p>
    <dl class="round-meta">
      <div><dt>Format</dt><dd>${round.type}</dd></div>
      <div><dt>Time</dt><dd>${round.time}</dd></div>
      <div><dt>Result</dt><dd>${round.advance}</dd></div>
    </dl>`;
}
$("#missionPrev").addEventListener("click", () => showRound(current - 1));
$("#missionNext").addEventListener("click", () => showRound(current + 1));
showRound(0);

/* ---------- 3. Announcements ---------- */
const newsLink = (item) => (item.link ? `<a class="btn btn-night" href="${item.link.href}">${item.link.text}</a>` : "");
const newsDate = new Date(EVENT.announcementsUpdated + "T00:00:00+05:30");
$("#newsUpdated").textContent =
  "Updated " + newsDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
$("#newsGrid").innerHTML = EVENT.announcements
  .map((n, i) => `<article class="${i ? "news-item" : "news-lead"}"><p class="kind">${n.kind}</p><h3>${n.title}</h3><p>${n.text}</p>${newsLink(n)}</article>`)
  .join("");

/* ---------- 4. Countdown to the end of registration ---------- */
const closeDate = new Date(EVENT.registerBy || EVENT.start);

// Each digit sits in its own window; a changed digit rolls up into place
function rollTo(id, text) {
  const box = $("#" + id);
  if (box.childElementCount !== text.length) box.innerHTML = "<i><span></span></i>".repeat(text.length);
  [...text].forEach((digit, i) => {
    const cell = box.children[i];
    const old = cell.lastElementChild;
    if (old.textContent === digit) return;
    if (calmMode || !old.textContent) return (old.textContent = digit);
    const fresh = document.createElement("span");
    fresh.textContent = digit;
    cell.replaceChildren(old, fresh);
    const move = { type: "spring", stiffness: 260, damping: 26 };
    Motion.animate(old, { y: ["0%", "-105%"] }, move);
    Motion.animate(fresh, { y: ["105%", "0%"] }, move).then(() => old.remove());
  });
}

function updateCountdown() {
  const now = Date.now();
  const left = closeDate - now;
  if (left <= 0) {
    $("#countClock").hidden = true;
    $("#countText").textContent = "";
    $("#countLabel").textContent =
      now > endDate ? "This event has ended" : now >= startDate ? "Happening right now" : "Registration has closed";
    return;
  }
  const seconds = Math.floor(left / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  const two = (n) => String(n).padStart(2, "0");
  rollTo("days", String(days));
  rollTo("hours", two(hours));
  rollTo("minutes", two(minutes));
  rollTo("seconds", two(seconds % 60));
  $("#countText").textContent = `${days} days, ${hours} hours and ${minutes} minutes`; // for screen readers
  setTimeout(updateCountdown, (left % 1000) + 20); // wake just after the next second
}
updateCountdown();
