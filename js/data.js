/* =========================================================
   DATA  -  every fact and number used on the slides.
   Anything that starts with "ADD:" is a yellow placeholder.
   Replace it with your real information. Never guess.
   ========================================================= */
window.DATA = {

  /* ---------- Photos (put the files in the img/ folder) ---------- */
  images: {
    diagram:      "img/Water-Filter-Design-Diagram.png", // your hand-drawn design
    finalFilter:  "img/final-filter.jpg",                // photo of the finished filter
    blackWater:   "img/black-water.jpg",                 // grey/black water from the first charcoal
    clearWater:   "img/clear-water.jpg",                 // clear water after changing charcoal
    wallBypass:   "img/wall-bypass.jpg",                 // optional: water running down the wall
  },

  /* ---------- Project basics ---------- */
  description: [
    "A plastic bottle, cut and turned upside-down on a stand",
    "Five layers: gravel, coarse sand, fine sand, activated charcoal, cotton",
    "Muddy water in at the top, filtered water drips into a beaker"
  ],
  objective: "Build a low-cost filter that makes muddy water visibly clearer.",
  successCriterion: "Visibly clearer water in at least 4 of 5 trials",
  successNeeded: 4,

  /* ---------- Layers (top to bottom) ----------
     x / y = position of the hotspot dot on the PHOTO, in % of the
     photo width / height. Hold Shift and click on the photo in the
     slideshow to see the % of any point, then copy it here.          */
  layers: [
    { key: "gravel",   name: "Gravel",             traps: "Leaves, twigs and large lumps of mud",           x: 71, y: 12, color: "#9A8F84" },
    { key: "coarse",   name: "Coarse sand",        traps: "Grit and smaller soil pieces",                   x: 71, y: 27, color: "#D9B98A" },
    { key: "fine",     name: "Fine sand",          traps: "Fine silt and clay that make water cloudy",     x: 71, y: 40, color: "#E8D3A8" },
    { key: "charcoal", name: "Activated charcoal", traps: "Colour and some dissolved impurities",    x: 71, y: 55, color: "#1A1A1A" },
    { key: "cotton",   name: "Cotton",             traps: "Stops sand and charcoal escaping; last fine bits", x: 48, y: 77, color: "#FFFFFF" }
  ],

  /* ---------- Design performance ---------- */
  performanceSummary: "After we changed the charcoal, the filter made muddy water visibly clearer.",
  strengths: [
    "Low-cost, easy-to-find materials",
    "Gravel-on-top order trapped large dirt first",
    "More charcoal gave clearer water"
  ],
  weaknesses: [
    "First charcoal released black particles",
    "Water flowed too fast; slight colour remained",
    "Some water ran down the walls, skipping the layers"
  ],
  // "Yes" or "No" plus one line of evidence.
  achievedOutcome: "Yes",
  achievedEvidence: "The filtered water came out visibly clearer than the muddy water.",

  /* ---------- Scenarios (observations are from our tests) ---------- */
  scenarios: [
    { n: 1, title: "Amount of charcoal",
      observation: "More charcoal gave noticeably clearer water.",
      effect: "Too much charcoal slowed the dripping." },
    { n: 2, title: "Flow rate",
      observation: "Pouring slowly trapped more dirt and gave cleaner water.",
      effect: "Pouring too fast pushed small particles through; water stayed slightly cloudy." },
    { n: 3, title: "Layer order",
      observation: "Coarse gravel on top, finer sand and charcoal below, worked best.",
      effect: "Fine sand on top clogged quickly and the water barely passed." }
  ],

  factorsMain: ["Charcoal amount", "Flow rate", "Layer order"],
  factorsOther: ["Thickness of layers", "Amount of water", "Time taken"],

  /* ---------- Reflection ---------- */
  // The name of the charcoal type you finally used (e.g. the brand or "washed activated charcoal granules").
  finalCharcoalType: "Washed activated charcoal",

  challenges: [
    { key: "charcoal",
      title: "Black water",
      problem: "The first type of charcoal released small black particles into the water, making it darker instead of clearer.",
      solution: "We replaced the first type of charcoal with washed activated charcoal to reduce black particles and improve water clarity." },
    { key: "wall",
      title: "Water Flowing Down the Bottle Walls",
      problem: "Some water flowed down the inner walls of the bottle without passing through all the filtration layers.",
      solution: "We reduced the gaps between the layers and poured the water slowly into the centre." }
  ],

  // What you ACTUALLY changed after the trials. The charcoal change is shown first automatically.
  modifications: [
    "Reduced the gaps between the layers",
    "Poured the water slowly into the centre"
  ],

  futureModifications: [
    { title: "Water Clarity Scale", why: "Add a clarity scale to compare water clarity before and after filtration.", icon: "scale" },
    { title: "Water Quality Testing", why: "Test the water before and after filtration to evaluate the system's effectiveness.", icon: "test" },
    { title: "UV Treatment or Boiling", why: "Use UV treatment or boiling to reduce harmful germs after filtration.", icon: "uv" }
  ],

  learningScience: [
    { title: "Filtration", line: "Filtration separates solid particles from water by trapping them in the filter layers." },
    { title: "Particle size and pores", line: "Larger gaps allow small particles to pass, while smaller gaps trap finer particles." },
    { title: "Gravity-driven flow", line: "Gravity allows water to flow through the filter layers without using a pump." }
  ],
  learningProblem: [
    { title: "The charcoal problem", line: "Choosing the right charcoal is important for improving water clarity." },
    { title: "The water flow problem", line: "Reducing gaps and controlling water flow can improve filtration." }
  ]
};

/* Extra slides the student supplied (shown before Thank you) */
window.DATA.extraChallenges = [
  { title: "Challenge 1: Water Clarity", vis: "clarity",
    problem: "During our first trials, filtered water was not clear enough. Some dirt particles remained visible.",
    solution: "We refined our filtration layers and rinsed the materials thoroughly to improve water clarity." },
  { title: "Challenge 2: Choosing the Right Sand", vis: "sand", caption: "Comparing different sand samples",
    problem: "Each member brought different sand. Some types made the water dirtier instead of filtering it.",
    solution: "We tested each sand sample individually and selected the cleanest fine sand for the filter." },
  { title: "Challenge 3: Time Management", vis: "time", caption: "Scheduling around university exams",
    problem: "Due to university exams and assignments, meeting together to record the video was difficult.",
    solution: "We divided video segments clearly and coordinated flexible slots around our exam schedules." }
];
window.DATA.extraMods = [
  { text: "Selected more suitable types of sand." },
  { text: "Improved the arrangement of the filter layers." },
  { text: "Tested different amounts of activated charcoal.", sub: "20 g, 40 g, and 60 g." }
];
window.DATA.extraFuture = [
  { title: "Smart Water Sensor", line: "Monitor water clarity continuously.", img: "img/future-sensor.png" },
  { title: "Activated Carbon", line: "Reduce unwanted chemicals.", img: "img/future-carbon.png" },
  { title: "Membrane Filtration", line: "Remove very small particles.", img: "img/future-membrane.png" }
];
window.DATA.extraLearned = [
  { title: "Design Process", line: "Plan, test, evaluate, and improve.", img: "img/learn-design-process.png" },
  { title: "Teamwork", line: "Share roles, ideas, and goals.", img: "img/learn-teamwork.png" }
];
