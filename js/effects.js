/* Entrances and scroll effects for the landing page, made with Motion.
   Skipped for people who prefer reduced motion; the page is complete without them. */

if (!calmMode) {
  const POP = { type: "spring", stiffness: 160, damping: 20 };

  /* ---------- Hero: plays when the intro opens the site ---------- */
  const title = $("h1");
  title.setAttribute("aria-label", title.textContent);
  title.innerHTML = title.textContent
    .split(" ")
    .map((word) => `<span class="word" aria-hidden="true">${[...word].map((c) => `<span>${c}</span>`).join("")}</span>`)
    .join(" ");

  addEventListener("site-open", () => {
    animate($$("h1 .word > span"), { opacity: [0, 1], y: [70, 0], scaleY: [1.7, 1] }, { ...POP, delay: stagger(0.045, { startDelay: 0.45 }) });
    animate([$(".topbar"), $(".hero-copy p"), $(".hero-actions"), $(".hero-facts")], { opacity: [0, 1], y: [24, 0] }, { ...POP, delay: stagger(0.09, { startDelay: 0.7 }) });
    animate($$(".dock > *"), { opacity: [0, 1], y: [90, 0] }, { ...POP, delay: stagger(0.12, { startDelay: 0.8 }) });
  });

  /* ---------- Sections rise in the first time you reach them ---------- */
  const groups = [
    ".news-head", ".news-grid", ".briefing > div", ".highlights", "#rounds > h2, #rounds > .sub",
    ".map-wrap", ".payout-head", ".schedule", ".two-col h2", ".faqs", ".join > :not(img)"
  ];
  // Containers whose children should arrive one after another
  const inTurn = ".news-grid, .highlights, .schedule, .faqs";

  groups.flatMap((group) => $$(group)).forEach((el) => {
    const parts = el.matches(inTurn) ? [...el.children] : [el];
    if (el.getBoundingClientRect().top < innerHeight) return; // already on screen
    parts.forEach((part) => (part.style.opacity = 0));
    inView(el, () => {
      animate(parts, { opacity: [0, 1], y: [46, 0] }, { ...POP, delay: stagger(0.08) });
    }, { margin: "0px 0px -12% 0px" });
  });

  /* ---------- Prize pool: the bar fills up and the total counts up ---------- */
  const bars = $$("#prizes li");
  bars.forEach((bar) => (bar.style.clipPath = "inset(100% 0 0 0)"));
  inView("#prizes", () => {
    animate(bars, { clipPath: ["inset(100% 0 0 0)", "inset(0% 0 0 0)"] }, { duration: 0.9, ease: [0.2, 0.9, 0.25, 1], delay: stagger(0.13) });
    const totalText = $(".payout-total");
    animate(0, total, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (value) => (totalText.textContent = rupees(Math.round(value / 100) * 100)),
      onComplete: () => (totalText.textContent = rupees(total))
    });
  }, { amount: 0.25 });

  /* ---------- Linked to the scroll position ---------- */
  const list = $("#scheduleList");
  scroll((progress) => list.style.setProperty("--drawn", progress), { target: list, offset: ["start 0.75", "end 0.55"] });

  const palms = $(".join-palms");
  scroll((progress) => (palms.style.translate = `0 ${(0.5 - progress) * 130}px`), { target: $("#register"), offset: ["start end", "end start"] });
}
