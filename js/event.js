/* =========================================================
   EVENT DETAILS: edit this file to change the website.
   Everything here is sample content until your lead confirms it.
   ========================================================= */
const EVENT = {
  name: "Code Heist",
  tagline: "A one-day team coding event by Coding Club RSCOE. Crack three rounds with your crew and split the payout.",

  // Date format: YYYY-MM-DDTHH:MM:SS+05:30 (+05:30 is Indian time)
  start: "2027-01-30T09:00:00+05:30",
  end: "2027-01-30T18:00:00+05:30",
  // Last moment to register. The big timer counts down to this.
  registerBy: "2027-01-30T09:00:00+05:30",
  venue: "JSPM RSCOE, Pune",
  crewSize: "2 to 4",

  // Paste a form backend URL here (Formspree, Apps Script...).
  // While it is empty, the form only makes a preview pass.
  registrationEndpoint: "",

  about: "Code Heist is a day of problem solving played like a string of missions. Your crew starts with a quick quiz, moves on to live coding, and finishes by building something that works.",
  highlights: [
    { title: "Play as a crew", text: "Teams of 2 to 4. Mix years and branches if you like." },
    { title: "Three missions", text: "Each round is harder than the last, and fewer crews get through." },
    { title: "Any language", text: "Use the language and tools you already know." },
    { title: "Mentors on the floor", text: "Club seniors are around all day when you get stuck." }
  ],

  // Announcements: the first one is shown large. "link" is optional.
  announcementsUpdated: "2026-12-31",
  announcements: [
    {
      kind: "Registration", title: "Registration isn't open yet",
      text: "Try the form now and preview your crew pass. We will post here when sign-ups go live.",
      link: { text: "Preview your crew pass", href: "register.html" }
    },
    { kind: "Save the date", title: "30 January 2027, JSPM RSCOE", text: "Check-in starts at 09:00 and round 1 at 10:00." },
    { kind: "What to bring", title: "At least one laptop per crew", text: "Pack a charger and your college ID too." },
    { kind: "Rules", title: "AI tools in round 3 only", text: "You must be able to explain the code you demo." }
  ],

  // x and y place the marker on the 1600 x 1000 map.
  // route is the road drawn from the previous stop to this one.
  rounds: [
    {
      name: "The Recon", type: "Quiz", time: "10:00 to 10:45", length: "45 min", difficulty: 2,
      text: "Thirty quick questions on programming basics, output prediction and logic. Work through them together on one laptop.",
      advance: "Top 20 crews move on",
      x: 460, y: 760, route: "M260 760 H460"
    },
    {
      name: "The Break-In", type: "Live coding", time: "11:15 to 12:45", length: "90 min", difficulty: 4,
      text: "Five problems, from easy to painful. Solve them in any order. Faster correct answers score more.",
      advance: "Top 8 crews move on",
      x: 860, y: 360, route: "M460 760 H660 V360 H860"
    },
    {
      name: "The Big Score", type: "Build and demo", time: "13:45 to 16:45", length: "3 hours", difficulty: 5,
      text: "You get a problem statement on the spot. Build a working solution, then show it to the judges in five minutes.",
      advance: "Winners announced at 17:15",
      x: 1160, y: 160, route: "M860 360 H1160 V160"
    }
  ],

  // The total on the website is added up from these amounts.
  prizes: [
    { place: "First place", amount: 12000, extra: "Trophies and certificates" },
    { place: "Second place", amount: 7000, extra: "Certificates" },
    { place: "Third place", amount: 4000, extra: "Certificates" },
    { place: "Best first-year crew", amount: 2000, extra: "Certificates" }
  ],

  schedule: [
    { time: "09:00", title: "Check-in", text: "Collect your crew pass and find your table." },
    { time: "09:40", title: "Briefing", text: "Rules, scoring and questions." },
    { time: "10:00", title: "Round 1: The Recon", text: "Quiz, 45 minutes." },
    { time: "11:15", title: "Round 2: The Break-In", text: "Live coding, 90 minutes." },
    { time: "12:45", title: "Lunch", text: "Finalists are announced before you sit down." },
    { time: "13:45", title: "Round 3: The Big Score", text: "Build and demo, 3 hours." },
    { time: "17:15", title: "Payout", text: "Results and prizes." }
  ],

  faqs: [
    { q: "Who can take part?", a: "Any student of JSPM RSCOE, from any year or branch." },
    { q: "What should we bring?", a: "At least one laptop per crew, a charger and your college ID." },
    { q: "Can we use AI tools?", a: "Only in round 3. You must be able to explain the code you demo." },
    { q: "What if I don't have a crew?", a: "Come to check-in anyway. We will match solo players into crews." },
    { q: "What gets a crew disqualified?", a: "Copying another crew's code, sharing answers, or using AI tools in rounds 1 and 2." }
  ]
};
