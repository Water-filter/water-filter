/* Slide definitions. Text and facts come from js/data.js and js/config.js. */
(function () {
  const C = window.CONFIG, D = window.DATA, I = window.ILLUS;

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isAdd = (s) => s == null || (typeof s === "string" && /^\s*ADD\b/.test(s));
  const t = (s) => isAdd(s) ? `<span class="add">${esc(s == null ? "ADD" : s)}</span>` : esc(s);
  const who = (sec) => { const k = C.speakers[sec]; const s = k && C.students[k]; return s && String(s.name).trim() ? s : null; };
  const named = () => ["A", "B", "C"].map((k) => C.students[k]).filter((s) => s && String(s.name).trim());
  const first = (n) => String(n).split(" ")[0];

  function header(title, sec, tape) {
    const sp = who(sec);
    return `<header class="hdr">
      <h2 class="tape-title tape-${tape || "blue"}${String(title).length > 40 ? " long" : ""}" data-a="tape">${title}</h2>
      ${sp ? `<div class="speaker" data-a><span class="pin"></span>${esc(first(sp.name))} speaking</div>` : ""}
    </header>`;
  }

  // Real photo with graceful fallback. fallback = html shown if the file is missing.
  function photo(key, caption, fallback, cls, optional) {
    const src = D.images[key];
    return `<figure class="photo ${cls || ""}${optional ? " optional" : ""}" data-a="photo" data-key="${key}">
      <div class="photo-inner">
        <img src="${esc(src)}" alt="${esc(caption || key)}" data-fallback>
        <div class="photo-missing">${fallback || ""}</div>
      </div>
      ${caption ? `<figcaption>${caption}</figcaption>` : ""}
    </figure>`;
  }

  function bullets(arr, cls) {
    return `<ul class="list ${cls || ""}">${arr.map((x) => `<li data-a>${t(x)}</li>`).join("")}</ul>`;
  }

  function trialStats() {
    const tr = D.trials || [];
    const vals = tr.map((r) => String(r.clearer).trim().toLowerCase());
    const complete = vals.every((v) => v === "yes" || v === "no");
    const yes = vals.filter((v) => v === "yes").length;
    return { complete: complete && tr.length > 0, yes, total: tr.length, met: yes >= D.successNeeded };
  }

  /* ---------- slides ---------- */
  const S = [];

  S.push({ id: "title", sec: "intro", bg: "bg-water", title: "Title",
    html: () => `
    <div class="title-wrap">
      <div class="title-text">
        <p class="course" data-a>${esc(C.course)}</p>
        <h1 class="big-title" data-a="title">${esc(C.title)}</h1>
        <p class="subtitle" data-a>${esc(C.subtitle)}</p>
        <ul class="members">
          ${["A", "B", "C"].filter((k) => String(C.students[k].name || "").trim()).map((k) => `<li data-a><span class="m-role">Student ${k}</span><span class="m-name">${esc(C.students[k].name)}</span>${C.students[k].id ? ` <span class="m-id">${t(C.students[k].id)}</span>` : ""}</li>`).join("")}
        </ul>
        <p class="hint" data-a>Press ? for keys</p>
      </div>
      <div class="title-art" data-a="art">${I.bottle({ beakerFill: "clean" })}</div>
      <div class="compare cover-cmp" data-a="photo" aria-label="Drag to compare muddy and filtered water">
        <div class="cmp-layer cmp-after"><div class="cmp-cup">${I.cup("clear", "Filtered water")}</div><span class="cmp-tag tag-after">After</span></div>
        <div class="cmp-layer cmp-before"><div class="cmp-cup">${I.cup("muddy", "Muddy water")}</div><span class="cmp-tag tag-before">Before</span></div>
        <div class="cmp-handle" tabindex="0" role="slider" aria-label="Before and after divider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span></span></div>
        <p class="cmp-hint">Drag</p>
      </div>
    </div>` });

  S.push({ id: "outline", sec: "intro", bg: "bg-paper", title: "Outline",
    html: () => {
      const a = who("part1"), b = who("part2");
      return `${header("Outline", "intro", "sand")}
      <div class="outline">
        <article class="part-card part-1" data-a="card">
          <span class="part-num">1</span>
          <h3>Overview and Evaluation</h3>
          ${bullets(["Design and objective", "Design performance", "Scenarios and factors"])}
          ${a ? `<p class="by">${esc(a.name)}</p>` : ""}
        </article>
        <svg class="hand-arrow" viewBox="0 0 120 60" data-a><path d="M6 34 C34 10 74 12 108 30 M90 16 L110 31 L88 42" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <article class="part-card part-2" data-a="card">
          <span class="part-num">2</span>
          <h3>Reflection</h3>
          ${bullets(["Challenges and solutions", "Changes now and in future", "What we learned"])}
          ${b ? `<p class="by">${esc(b.name)}</p>` : ""}
        </article>
      </div>`;
    } });

  /* ===== PART 1 ===== */
  S.push({ id: "design", sec: "part1", bg: "bg-water", title: "Project design",
    html: () => `${header("Our design", "part1")}
    <div class="two-col design">
      <div class="col-text">${bullets(D.description, "list-lg")}</div>
      <div class="labelled-bottle" data-a="art">
        ${I.bottle({})}
        <ol class="layer-labels">
          ${D.layers.map((l, i) => `<li style="top:${I.HOTSPOTS[l.key][1]}%" data-a><i style="background:${l.color}"></i>${esc(l.name)}</li>`).join("")}
        </ol>
        <span class="in-label" data-a>Muddy water in</span>
        <span class="out-label" data-a>Filtered water out</span>
      </div>
    </div>` });

  S.push({ id: "objective", sec: "part1", bg: "bg-sand", title: "Objective",
    html: () => `${header("Project objective", "part1", "blue")}
    <div class="objective">
      <p class="goal" data-a>${t(D.objective)}</p>
      <div class="criterion" data-a="card">
        <h3>Success means</h3>
        <p>${t(D.successCriterion)}</p>
        <div class="cups-row" aria-hidden="true">
          ${[1, 2, 3, 4, 5].map((n) => `<span class="mini-cup" data-a>${n}</span>`).join("")}
        </div>
      </div>
    </div>` });

  S.push({ id: "completed", sec: "part1", bg: "bg-paper", title: "Completed design",
    html: () => `${header("Completed design", "part1")}
    <div class="completed">
      ${photo("diagram", "Our first hand-drawn plan", I.bottle({ water: false, beaker: false }), "tilt-l")}
      <div class="hs-wrap">
        ${photo("finalFilter", "The final filter", I.bottle({}), "tilt-r hs-photo")}
      </div>
      <aside class="layer-info" data-a="card">
        <p class="li-hint">Hover or tap a layer</p>
        <h3 class="li-name"></h3>
        <p class="li-traps"></p>
        <ol class="li-list">${D.layers.map((l) => `<li data-layer="${l.key}"><i style="background:${l.color}"></i>${esc(l.name)}</li>`).join("")}</ol>
      </aside>
    </div>` });

  S.push({ id: "performance", sec: "part1", bg: "bg-sand", title: "Design performance",
    html: () => {
      const st = trialStats();
      let ans = D.achievedOutcome, ev = D.achievedEvidence;
      if (ans === "auto") ans = st.complete ? (st.met ? "Yes" : "No") : "ADD: Yes / No";
      if (ev === "auto") ev = st.complete ? `Clearer water in ${st.yes} of ${st.total} trials.` : "ADD: one line of evidence";
      return `${header("Design performance", "part1", "blue")}
      <p class="perf-summary" data-a>${t(D.performanceSummary)}</p>
      <div class="perf">
        <section class="sw strengths" data-a="card"><h3><span class="sym">+</span> Strengths</h3>${bullets(D.strengths)}</section>
        <section class="sw weaknesses" data-a="card"><h3><span class="sym">&minus;</span> Weaknesses</h3>${bullets(D.weaknesses)}</section>
        <section class="achieved" data-a="card">
          <h3>Did it achieve its intended outcome?</h3>
          <p class="answer ${/^yes/i.test(ans) ? "yes" : /^no/i.test(ans) ? "no" : ""}">${t(ans)}</p>
          <p class="evidence">${t(ev)}</p>
        </section>
      </div>`;
    } });

  const ctl = {
    charcoal: () => `<div class="ctl" data-a>
          <label for="cCharcoal">Charcoal amount</label>
          <input id="cCharcoal" type="range" min="0" max="2" step="1" value="1">
          <div class="ticks"><span>Less</span><span>Medium</span><span>More</span></div>
        </div>`,
    flow: () => `<div class="ctl" data-a>
          <label for="cFlow">Flow rate (pouring)</label>
          <input id="cFlow" type="range" min="0" max="2" step="1" value="1">
          <div class="ticks"><span>Slow</span><span>Medium</span><span>Fast</span></div>
        </div>`,
    order: () => `<div class="ctl" data-a>
          <span class="lbl">Layer order</span>
          <div class="seg" role="group" aria-label="Layer order">
            <button type="button" data-order="good" class="on">Gravel on top</button>
            <button type="button" data-order="fine-top">Fine sand on top</button>
          </div>
        </div>`,
    readout: (cls) => `<div class="readout ${cls || ""}" data-a="card">
          <p><b>Beaker:</b> <span class="r-water"></span></p>
          <p class="r-drip-row"><b>Dripping:</b> <span class="drip-meter"><i></i><i></i><i></i><i></i></span> <span class="r-drip"></span></p>
        </div>`
  };

  D.scenarios.forEach((sc) => {
    const key = ["charcoal", "flow", "order"][sc.n - 1];
    S.push({ id: "scenario" + sc.n, sec: "part1", bg: sc.n === 2 ? "bg-water" : "bg-paper", title: "Scenario " + sc.n,
      html: () => `${header("Scenario " + sc.n + ": " + esc(sc.title), "part1", sc.n === 2 ? "sand" : "blue")}
      <div class="scenario">
        <div class="sim-box sc-sim" data-a="photo"><canvas class="sim" aria-label="Filter simulation for ${esc(sc.title)}"></canvas></div>
        <div class="sc-text">
          ${ctl[key]()}
          ${ctl.readout("compact")}
          <section class="note obs" data-a="card"><h3>Observation</h3><p>${t(sc.observation)}</p></section>
          <section class="note eff" data-a="card"><h3>Effect on performance</h3><p>${t(sc.effect)}</p></section>
        </div>
      </div>` });
  });

  S.push({ id: "factors", sec: "part1", bg: "bg-mint", title: "Factors affecting results",
    html: () => `${header("Factors affecting results", "part1", "sand")}
    <div class="factors">
      <div class="sim-box" data-a="photo"><canvas class="sim" aria-label="Filter simulation"></canvas></div>
      <div class="controls">
        ${ctl.charcoal()}
        ${ctl.flow()}
        ${ctl.order()}
        ${ctl.readout()}
        <p class="other" data-a>Also: ${D.factorsOther.map(esc).join(", ").toLowerCase()}</p>
      </div>
    </div>` });

  /* ===== PART 2 ===== */
  S.push({ id: "part2", sec: "part2", bg: "bg-sand", title: "Part 2: Reflection",
    html: () => {
      const a = who("part1"), b = who("part2");
      return `<div class="divider">
        <p class="div-part" data-a>Part 2</p>
        <h1 class="div-title" data-a="title">Reflection</h1>
        ${b ? `<p class="handover" data-a>${a ? esc(first(a.name)) + " hands over to " : ""}<b>${esc(b.name)}</b></p>` : ""}
        <ol class="div-list">
          <li data-a>Challenges</li><li data-a>Modifications</li><li data-a>Future ideas</li><li data-a>What we learned</li>
        </ol>
      </div>`;
    } });

  const chVis = {
    charcoal: () => `<div class="before-after">
        ${photo("blackWater", "Before: first charcoal", I.cup("black", "Grey-black water"), "tilt-l")}
        <svg class="ba-arrow" viewBox="0 0 80 40" aria-hidden="true"><path d="M4 22 C24 8 50 8 72 20 M58 8 L74 20 L58 32" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        ${photo("clearWater", "After: " + t(D.finalCharcoalType), I.cup("clear", "Clear water"), "tilt-r")}
      </div>`,
    fast: () => "",
    wall: () => photo("wallBypass", "Blue: water running down the wall", I.wallBypass(), "tilt-r ch-photo", true)
  };
  D.challenges.forEach((ch, i) => {
    S.push({ id: "challenge" + (i + 1), sec: "part2", bg: i === 1 ? "bg-water" : "bg-paper", title: "Challenge " + (i + 1),
      html: () => `${header("Challenge " + (i + 1) + ": " + esc(ch.title), "part2", "sand")}
      <div class="challenge ch-${ch.key}${ch.key === "fast" ? " no-visual" : ""}">
        <div class="pair">
          <section class="note prob" data-a="card"><h3>Problem</h3><p>${t(ch.problem)}</p></section>
          <svg class="pair-arrow" viewBox="0 0 40 60" aria-hidden="true" data-a><path d="M20 4 C16 22 24 34 20 52 M8 40 L20 54 L32 40" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <section class="note sol" data-a="card"><h3>Solution</h3><p>${t(ch.solution)}</p></section>
        </div>
        ${ch.key === "fast" ? "" : `<div class="ch-visual">${chVis[ch.key]()}</div>`}
      </div>` });
  });

  S.push({ id: "modifications", sec: "part2", bg: "bg-mint", title: "Modifications",
    html: () => {
      const items = ["Changed the charcoal to: " + (isAdd(D.finalCharcoalType) ? "" : D.finalCharcoalType)].concat(D.modifications);
      return `${header("What we changed after the trials", "part2", "blue")}
      <ol class="mods">
        ${items.map((m, i) => `<li class="sticky s${i % 3}" data-a="card"><span class="mod-n">${i + 1}</span><p>${i === 0 ? "Changed the charcoal to " + (isAdd(D.finalCharcoalType) ? t(D.finalCharcoalType) : esc(D.finalCharcoalType.toLowerCase())) + '<span class="mod-sub" style="display:block">This stopped the black water.</span>' : t(m)}</p></li>`).join("")}
      </ol>` ;
    } });

  S.push({ id: "future", sec: "part2", bg: "bg-water", title: "Future modifications",
    html: () => {
      return `${header("Future modifications", "part2", "sand")}
      <div class="cards3" style="grid-template-columns: repeat(${D.futureModifications.length}, 1fr)">
        ${D.futureModifications.map((f, i) => `<article class="idea" data-a="card"><div class="icon">${I.ICONS[f.icon] || ""}</div><h3>${t(f.title)}</h3><p>${t(f.why)}</p></article>`).join("")}
      </div>`;
    } });

  S.push({ id: "learnScience", sec: "part2", bg: "bg-paper", title: "Learning: science",
    html: () => {
      const icons = ["sieve", "pores", "gravity"];
      return `${header("What we learned: scientific principles", "part2", "blue")}
      <div class="cards3">
        ${D.learningScience.map((f, i) => `<article class="idea" data-a="card"><div class="icon">${I.ICONS[icons[i]]}</div><h3>${t(f.title)}</h3><p>${t(f.line)}</p></article>`).join("")}
      </div>`;
    } });

  S.push({ id: "learnProblem", sec: "part2", bg: "bg-sand", title: "Learning: problem solving",
    html: () => `${header("What we learned: problem solving", "part2", "blue")}
    <div class="loop" data-a>
      <span>Notice</span><svg viewBox="0 0 50 20"><path d="M2 10 H44 M36 3 L46 10 L36 17" fill="none" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>Find the cause</span><svg viewBox="0 0 50 20"><path d="M2 10 H44 M36 3 L46 10 L36 17" fill="none" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>Test a fix</span><svg viewBox="0 0 50 20"><path d="M2 10 H44 M36 3 L46 10 L36 17" fill="none" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>Check again</span>
    </div>
    <div class="cards2">
      ${D.learningProblem.map((f, i) => `<article class="idea wide" data-a="card"><div class="icon">${I.ICONS[i ? "wall" : "search"]}</div><div><h3>${t(f.title)}</h3><p>${t(f.line)}</p></div></article>`).join("")}
    </div>` });

  /* ===== Extra slides from the student (before Thank you) ===== */
  const svgFig = (svg, caption, cls) => `<figure class="photo missing ${cls || ""}" data-a="photo">
      <div class="photo-inner"><div class="photo-missing">${svg}</div></div>
      ${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}
    </figure>`;
  const xVis = {
    clarity: () => `<div class="before-after">
        ${svgFig(I.cup("muddy", "Cloudy water"), "Before: cloudy water", "tilt-l")}
        <svg class="ba-arrow" viewBox="0 0 80 40" aria-hidden="true"><path d="M4 22 C24 8 50 8 72 20 M58 8 L74 20 L58 32" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        ${svgFig(I.cup("clear", "Clearer water"), "After: clearer water", "tilt-r")}
      </div>`,
    sand: (c) => svgFig(`<svg class="illus" viewBox="0 0 300 300" aria-hidden="true">
        <path d="M150 50 L230 88 L150 126 L70 88 Z" fill="#C49A63"/>
        <path d="M70 112 L150 150 L230 112" fill="none" stroke="#C49A63" stroke-width="22" stroke-linejoin="round"/>
        <path d="M70 140 L150 178 L230 140" fill="none" stroke="#C49A63" stroke-width="22" stroke-linejoin="round"/>
        <circle cx="85" cy="235" r="30" fill="#A87B50" stroke="#1A1A1A" stroke-width="4"/>
        <circle cx="150" cy="235" r="30" fill="#D4B183" stroke="#1A1A1A" stroke-width="4"/>
        <circle cx="215" cy="235" r="30" fill="#E8D3A8" stroke="#1A1A1A" stroke-width="4"/></svg>`, c, "tilt-r ch-photo"),
    time: (c) => svgFig(`<svg class="illus" viewBox="0 0 300 300" aria-hidden="true">
        <rect x="70" y="50" width="160" height="140" rx="16" fill="#2F7397"/>
        <rect x="70" y="50" width="160" height="38" rx="16" fill="#2F7397"/>
        <rect x="104" y="34" width="14" height="34" rx="7" fill="#2F7397"/><rect x="182" y="34" width="14" height="34" rx="7" fill="#2F7397"/>
        ${[0,1,2].map(c => [0,1].map(r => `<rect x="${98 + c*40}" y="${108 + r*38}" width="26" height="24" rx="5" fill="#F3F7F9"/>`).join("")).join("")}
        <circle cx="122" cy="240" r="26" fill="#E07A5F"/><path d="M122 226 V241 L132 248" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <rect x="164" y="224" width="36" height="32" rx="6" fill="#4CB782"/><path d="M200 240 L222 226 V254 Z" fill="#4CB782"/></svg>`, c, "tilt-r ch-photo")
  };
  D.extraChallenges.forEach((ch, i) => {
    S.push({ id: "xchallenge" + (i + 1), sec: "part2", bg: i === 1 ? "bg-water" : "bg-paper", title: ch.title,
      html: () => `${header(esc(ch.title), "part2", "sand")}
      <div class="challenge ch-x">
        <div class="pair">
          <section class="note prob" data-a="card"><h3>Problem</h3><p>${t(ch.problem)}</p></section>
          <svg class="pair-arrow" viewBox="0 0 40 60" aria-hidden="true" data-a><path d="M20 4 C16 22 24 34 20 52 M8 40 L20 54 L32 40" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <section class="note sol" data-a="card"><h3>Solution</h3><p>${t(ch.solution)}</p></section>
        </div>
        <div class="ch-visual">${xVis[ch.vis](ch.caption)}</div>
      </div>` });
  });

  S.push({ id: "xmods", sec: "part2", bg: "bg-mint", title: "Modifications After the Trials",
    html: () => `${header("Modifications After the Trials", "part2", "blue")}
      <ol class="mods">
        ${D.extraMods.map((m, i) => `<li class="sticky s${i % 3}" data-a="card"><span class="mod-n">${i + 1}</span><p>${t(m.text)}${m.sub ? `<span class="mod-sub" style="display:block">${t(m.sub)}</span>` : ""}</p></li>`).join("")}
      </ol>` });

  S.push({ id: "xfuture", sec: "part2", bg: "bg-water", title: "Future modifications (2)",
    html: () => `${header("Future modifications", "part2", "sand")}
      <div class="cards3 x-imgcards">
        ${D.extraFuture.map((f) => `<article class="idea" data-a="card"><div class="x-img"><img src="${esc(f.img)}" alt="${esc(f.title)}"></div><h3>${t(f.title)}</h3><p>${t(f.line)}</p></article>`).join("")}
      </div>` });

  S.push({ id: "xlearned", sec: "part2", bg: "bg-paper", title: "What We Learned",
    html: () => `${header("What We Learned", "part2", "blue")}
    <div class="loop" data-a>
      <span>Plan</span><svg viewBox="0 0 50 20"><path d="M2 10 H44 M36 3 L46 10 L36 17" fill="none" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>Test</span><svg viewBox="0 0 50 20"><path d="M2 10 H44 M36 3 L46 10 L36 17" fill="none" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>Evaluate</span><svg viewBox="0 0 50 20"><path d="M2 10 H44 M36 3 L46 10 L36 17" fill="none" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>Improve</span>
    </div>
    <div class="cards2 x-imgcards">
      ${D.extraLearned.map((f) => `<article class="idea" data-a="card"><div class="x-img"><img src="${esc(f.img)}" alt="${esc(f.title)}"></div><h3>${t(f.title)}</h3><p>${t(f.line)}</p></article>`).join("")}
    </div>` });

  S.push({ id: "thanks", sec: "closing", bg: "bg-water", title: "Thank you",
    html: () => `<div class="title-wrap thanks">
      <div class="title-text">
        <h1 class="big-title" data-a="title">Thank you</h1>
        <p class="questions" data-a>Any questions?</p>
      </div>
      <div class="title-art" data-a="art">${I.bottle({})}</div>
    </div>` });

  window.SLIDES = S;
  window.SLIDE_HELPERS = { esc, t, isAdd };
})();
