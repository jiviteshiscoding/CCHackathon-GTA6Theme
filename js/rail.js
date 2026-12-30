/* Side rail: shows which section you are reading.
   Every moving part is a Motion spring, and they are all drawn together in
   draw(), once per frame, so the panel, names and pink plate never drift apart. */

const { animate, motionValue, frame, inView, scroll, stagger } = Motion;

const rail = $(".rail");
const railLinks = $$(".rail > a");
const plate = $("#railPlate");
const drip = $("#railDrip");
const phone = matchMedia("(max-width: 860px)"); // bottom bar instead of side rail
const sections = $$("main > section");

const open = motionValue(0); // 0 = icons only, 1 = names showing
const start = motionValue(0); // the pink plate's top edge (left edge on phones)
const end = motionValue(0); // its bottom edge (right edge on phones)
const sag = motionValue(0); // how far the drip hangs below the plate
const widen = railLinks.map(() => motionValue(0)); // phones: 1 = this name is showing

const SOFT = { type: "spring", stiffness: 210, damping: 28 };
const LEAD = { type: "spring", stiffness: 430, damping: 34 }; // edge that moves first
const TRAIL = { type: "spring", stiffness: 170, damping: 23 }; // edge that is dragged behind

const glide = (value, to, spring) => (calmMode ? value.jump(to) : animate(value, to, spring));

/* ---------- Sizes, measured only when the layout changes ---------- */
let labelWidths = [];
let linkTops = [];
let sectionTops = [];
let activeIndex = -1;

const PHONE_ITEM = () => (innerWidth < 355 ? 38 : 36);
const showPhoneNames = () => innerWidth >= 355;
const phoneExtra = (i) => (showPhoneNames() ? labelWidths[i] + 9 : 0);

function measure() {
  labelWidths = railLinks.map((link) => link.querySelector("span").offsetWidth);
  linkTops = railLinks.map((link) => link.offsetTop);
  sectionTops = sections.map((s) => s.getBoundingClientRect().top + scrollY);
  if (!phone.matches) railLinks.forEach((link) => (link.style.width = ""));
  if (activeIndex >= 0) placePlate(activeIndex, true);
  draw();
}

/* ---------- Drawing ---------- */
function draw() {
  const from = start.get();
  const length = Math.max(end.get() - from, 0);
  let x, y, width, height;

  if (phone.matches) {
    railLinks.forEach((link, i) => {
      const shown = widen[i].get();
      link.style.width = PHONE_ITEM() + phoneExtra(i) * shown + "px";
      link.style.setProperty("--name", shown);
    });
    [x, y, width, height] = [from, 6, length, 44];
  } else {
    const amount = open.get();
    rail.style.setProperty("--open", amount);
    // Like liquid, the plate gets thinner while it is stretched
    const squeeze = clamp((length - 48) * 0.08, 0, 7);
    [x, y, width, height] = [8 + squeeze, from, 48 + 74 * amount - squeeze * 2, length];
  }
  const box = { x, y, width: Math.max(width, 0), height, rx: Math.min(24, width / 2, height / 2) };
  for (const name in box) plate.setAttribute(name, box[name]);

  drip.setAttribute("cx", phone.matches ? from + length - 14 : 32);
  drip.setAttribute("cy", phone.matches ? 28 : from + length - 13 + sag.get());
}
[open, start, end, sag, ...widen].forEach((value) => value.on("change", () => frame.render(draw)));

/* ---------- Moving the plate ---------- */
function placePlate(index, instantly) {
  const from = phone.matches ? 6 + index * (PHONE_ITEM() + 1) : linkTops[index];
  const to = from + (phone.matches ? PHONE_ITEM() + phoneExtra(index) : 48);
  if (instantly) {
    start.jump(from);
    end.jump(to);
    widen.forEach((value, i) => value.jump(i === index ? 1 : 0));
    return;
  }
  // The front edge leaves first and the back edge is pulled along after it
  const forward = from > start.get();
  glide(start, from, forward ? TRAIL : LEAD);
  glide(end, to, forward ? LEAD : TRAIL);
  widen.forEach((value, i) => glide(value, i === index ? 1 : 0, SOFT));
}

function setSection(index) {
  if (index === activeIndex) return;
  const first = activeIndex < 0;
  activeIndex = index;
  const id = sections[index].id;
  railLinks.forEach((link, i) => {
    link.classList.toggle("active", i === index);
    i === index ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
  });
  $$(".pill-nav a").forEach((link) => link.classList.toggle("active", link.hash === "#" + id));
  placePlate(index, first);
}

/* ---------- Following the scroll ---------- */
let travelling = false; // true while a clicked link is scrolling the page
let settle;
let lastHang = 0;

function readScroll() {
  const line = scrollY + innerHeight * 0.4;
  const index = Math.max(sectionTops.findLastIndex((top) => top <= line), 0);
  if (!travelling) setSection(index);
  const next = sectionTops[index + 1] ?? document.body.scrollHeight;
  const progress = clamp((line - sectionTops[index]) / (next - sectionTops[index]), 0, 1);
  // The drip hangs lower as the section runs out
  const hang = travelling || phone.matches ? 0 : Math.round(progress ** 3 * 17);
  if (hang !== lastHang) glide(sag, (lastHang = hang), SOFT);
}

const wants = { scroll: false, mouse: false, focus: false };
let isOpen = false;
function want(reason, on) {
  wants[reason] = on;
  const next = wants.scroll || wants.mouse || wants.focus;
  if (next === isOpen) return;
  isOpen = next;
  glide(open, next ? 1 : 0, SOFT);
}

function scrollSettled() {
  travelling = false;
  readScroll();
}

let tuckAway;
addEventListener("scroll", () => {
  frame.read(readScroll);
  want("scroll", true);
  clearTimeout(tuckAway);
  tuckAway = setTimeout(() => want("scroll", false), 1400);
  clearTimeout(settle);
  settle = setTimeout(scrollSettled, 160);
}, { passive: true });

rail.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && want("mouse", true));
rail.addEventListener("pointerleave", () => want("mouse", false));
rail.addEventListener("focusin", (e) => want("focus", e.target.matches(":focus-visible")));
rail.addEventListener("focusout", () => want("focus", false));

// A click sends the plate straight to its section, without stopping at each one on the way
$$('a[href^="#"]').forEach((link) =>
  link.addEventListener("click", () => {
    const index = sections.findIndex((s) => "#" + s.id === link.hash);
    if (index < 0) return;
    travelling = true;
    setSection(index);
    clearTimeout(settle);
    settle = setTimeout(scrollSettled, 400);
  })
);

measure();
readScroll();
new ResizeObserver(() => { measure(); readScroll(); }).observe(document.body);
addEventListener("resize", () => { measure(); readScroll(); });
document.fonts.ready.then(measure);
