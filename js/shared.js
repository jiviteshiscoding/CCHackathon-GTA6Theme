/* Helpers and event details used by both pages. */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const startDate = new Date(EVENT.start);
const endDate = new Date(EVENT.end);
const dateText = startDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

// <p data-event="venue"> is filled with EVENT.venue, and so on
$$("[data-event]").forEach((el) => (el.textContent = EVENT[el.dataset.event]));
