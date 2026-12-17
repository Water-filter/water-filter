/* Deck engine: navigation, transitions, keys, presenter mode, interactions. */
(function () {
  const C = window.CONFIG, D = window.DATA, N = window.NOTES || {}, SL = window.SLIDES;
  const hasGsap = typeof window.gsap !== "undefined";
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = document.getElementById("stage");
  const viewport = document.getElementById("viewport");
  const params = new URLSearchParams(location.search);
  let idx = 0, cur = null, cleanup = null;
  let lowq = params.has("lowq"); try { lowq = lowq || localStorage.getItem("sf-lowq") === "1"; } catch (e) {}
  let paused = false;
  const shot = params.has("shot"); // screenshot mode: no transitions

  /* ---------- scale the 1600x900 stage ---------- */
  function fit() {
    const prEl = document.getElementById("presenter");
    const side = prEl && !prEl.hidden ? prEl.offsetWidth + 28 : 0;
    const w = innerWidth - side;
    const s = Math.min(w / 1600, innerHeight / 900);
    stage.style.left = w / 2 + "px";
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  }
  addEventListener("resize", fit); fit();

  /* ---------- progress bar (inside the stage) ---------- */
  const prog = document.getElementById("progress");
  stage.appendChild(prog);
  const track = prog.querySelector(".prog-track");
  const groups = [];
  SL.forEach((s, i) => {
    let g = groups[groups.length - 1];
    if (!g || g.sec !== s.sec) { g = { sec: s.sec, from: i, n: 0 }; groups.push(g); }
    g.n++;
  });
  const secName = { intro: "Intro", part1: "Part 1: Overview and Evaluation", part2: "Part 2: Reflection", closing: "Questions" };
  track.innerHTML = groups.map((g) => `<div class="pg pg-${g.sec}" style="flex:${g.n}">
      <span class="pg-label">${secName[g.sec]}</span>
      <div class="pg-dots">${Array.from({ length: g.n }, (_, k) => `<button type="button" class="pd" data-i="${g.from + k}" aria-label="Slide ${g.from + k + 1}"></button>`).join("")}</div>
    </div>`).join("");
  track.addEventListener("click", (e) => { const b = e.target.closest(".pd"); if (b) go(+b.dataset.i); });

  function updateProgress() {
    track.querySelectorAll(".pd").forEach((d, i) => { d.classList.toggle("done", i < idx); d.classList.toggle("now", i === idx); });
    track.querySelectorAll(".pg").forEach((g, k) => g.classList.toggle("active", groups[k].sec === SL[idx].sec));
  }

  /* ---------- rendering ---------- */
  function build(i) {
    const s = SL[i];
    const el = document.createElement("section");
    el.className = `slide ${s.bg} s-${s.id}`;
    el.setAttribute("aria-label", s.title);
    el.innerHTML = s.html();
    // missing photos fall back gracefully
    el.querySelectorAll("img[data-fallback]").forEach((img) => {
      const fig = img.closest(".photo");
      const bad = () => fig.classList.add("missing");
      img.addEventListener("error", bad);
      img.addEventListener("load", () => fig.classList.add("loaded"));
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) bad();
    });
    return el;
  }

  function enter(el) {
    if (!hasGsap || shot) return;
    const g = window.gsap;
    const q = (sel) => Array.from(el.querySelectorAll(sel));
    const quick = lowq || reduce;
    const tl = g.timeline({ defaults: { ease: "power2.out" } });
    tl.from(el, { autoAlpha: 0, duration: quick ? 0.25 : 0.55 }, 0);
    if (quick) return tl;
    tl.from(q('[data-a="tape"]'), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.6, ease: "power3.out" }, 0.1);
    tl.from(q('[data-a="title"]'), { y: 30, autoAlpha: 0, duration: 0.8 }, 0.1);
    tl.from(q('[data-a="art"]'), { y: 40, autoAlpha: 0, duration: 0.9 }, 0.2);
    tl.from(q('[data-a="photo"]'), { y: 26, rotation: (k) => (k % 2 ? 3 : -3), autoAlpha: 0, duration: 0.7, stagger: 0.12 }, 0.2);
    tl.from(q('[data-a="card"]'), { y: 22, autoAlpha: 0, duration: 0.55, stagger: 0.1 }, 0.3);
    tl.from(q("[data-a]:not([data-a=tape]):not([data-a=title]):not([data-a=art]):not([data-a=photo]):not([data-a=card])"),
      { y: 14, autoAlpha: 0, duration: 0.45, stagger: 0.06 }, 0.35);
    return tl;
  }

  function go(i, opts) {
    i = Math.max(0, Math.min(SL.length - 1, i));
    if (i === idx && cur && !(opts && opts.force)) return;
    stage.querySelectorAll(".slide.leaving").forEach((o) => { if (hasGsap) gsap.killTweensOf(o); o.remove(); });
    const dir = i >= idx ? 1 : -1;
    const old = cur;
    if (cleanup) { cleanup(); cleanup = null; }
    idx = i;
    cur = build(i);
    stage.insertBefore(cur, prog);
    cleanup = mount(cur, SL[i]);
    if (old) {
      if (hasGsap && !shot && !(lowq || reduce)) {
        old.classList.add("leaving");
        gsap.to(old, { x: -60 * dir, autoAlpha: 0, duration: 0.4, ease: "power2.in", onComplete: () => old.remove() });
      } else old.remove();
    }
    enter(cur);
    updateProgress();
    updatePresenter();
    if (!shot) { try { history.replaceState(null, "", "#" + (i + 1)); } catch (e) {} }
    if (i > 0) timer.autoStart();
  }

  /* ---------- per-slide interactions ---------- */
  function mount(el, s) {
    const offs = [];
    // drips on any drawn bottle
    el.querySelectorAll(".bottle-svg .drop").forEach((d) => {
      if (!hasGsap || shot) return;
      const tl = gsap.timeline({ repeat: -1, repeatDelay: lowq ? 1.6 : 0.9 });
      tl.set(d, { attr: { cy: 488 }, opacity: 0, scale: 0.3, transformOrigin: "50% 50%" })
        .to(d, { opacity: 1, scale: 1, duration: 0.6, ease: "sine.out" })
        .to(d, { attr: { cy: 552 }, duration: 0.42, ease: "power2.in" })
        .to(d, { opacity: 0, duration: 0.08 });
      offs.push(() => tl.kill());
    });

    // Shift+click on a photo: show % coordinates for hotspot calibration
    el.querySelectorAll(".photo-inner").forEach((p) => {
      const h = (e) => {
        if (!e.shiftKey) return;
        const r = p.getBoundingClientRect();
        toast(`x: ${Math.round(((e.clientX - r.left) / r.width) * 100)}, y: ${Math.round(((e.clientY - r.top) / r.height) * 100)}`);
      };
      p.addEventListener("click", h); offs.push(() => p.removeEventListener("click", h));
    });

    if (s.id === "completed") offs.push(mountHotspots(el));
    if (el.querySelector(".compare")) offs.push(mountCompare(el));
    if (el.querySelector("canvas.sim")) offs.push(mountSim(el));
    if (s.id === "challenge3" && hasGsap && !shot) {
      const tl = gsap.fromTo(el.querySelectorAll(".bp"), { strokeDasharray: "300", strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: 2, repeat: -1, repeatDelay: 0.6, ease: "none" });
      offs.push(() => tl.kill());
    }
    return () => offs.forEach((f) => f && f());
  }

  function mountHotspots(el) {
    const fig = el.querySelector(".hs-photo");
    const inner = fig.querySelector(".photo-inner");
    const info = el.querySelector(".layer-info");
    const L = D.layers;
    const place = () => {
      inner.querySelectorAll(".hotspot").forEach((h) => h.remove());
      const missing = fig.classList.contains("missing");
      const target = missing ? inner.querySelector(".photo-missing .bottle-svg") : inner.querySelector("img");
      if (!target) return;
      const ir = inner.getBoundingClientRect(), tr = target.getBoundingClientRect();
      const sc = ir.width / inner.offsetWidth || 1;
      L.forEach((l, k) => {
        const pos = missing ? window.ILLUS.HOTSPOTS[l.key] : [l.x, l.y];
        const b = document.createElement("button");
        b.type = "button"; b.className = "hotspot"; b.dataset.layer = l.key;
        b.setAttribute("aria-label", l.name);
        b.style.left = ((tr.left - ir.left) / sc + (pos[0] / 100) * tr.width / sc) + "px";
        b.style.top = ((tr.top - ir.top) / sc + (pos[1] / 100) * tr.height / sc) + "px";
        b.innerHTML = `<span>${k + 1}</span>`;
        inner.appendChild(b);
      });
    };
    const show = (key) => {
      const l = L.find((x) => x.key === key); if (!l) return;
      info.classList.add("has");
      info.querySelector(".li-name").innerHTML = `<i style="background:${l.color}"></i>${window.SLIDE_HELPERS.esc(l.name)}`;
      info.querySelector(".li-traps").innerHTML = "Traps: " + window.SLIDE_HELPERS.t(l.traps);
      el.querySelectorAll("[data-layer]").forEach((n) => n.classList.toggle("on", n.dataset.layer === key));
      if (hasGsap && !lowq) gsap.fromTo(info.querySelector(".li-traps"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3 });
    };
    const over = (e) => { const t = e.target.closest("[data-layer]"); if (t) show(t.dataset.layer); };
    el.addEventListener("pointerover", over); el.addEventListener("click", over);
    el.addEventListener("focusin", over);
    // place after images settle and after the entrance animation
    const tm = [setTimeout(place, 60), setTimeout(place, 900)];
    const img = fig.querySelector("img"); img.addEventListener("load", place); img.addEventListener("error", () => setTimeout(place, 30));
    addEventListener("resize", place);
    el._showLayer = show;
    return () => { tm.forEach(clearTimeout); removeEventListener("resize", place); };
  }

  function mountCompare(el) {
    const box = el.querySelector(".compare"), before = el.querySelector(".cmp-before"), handle = el.querySelector(".cmp-handle");
    let pct = 50, drag = false;
    const note = el.querySelector(".cmp-missing");
    const chk = () => { if (note) note.hidden = !el.querySelector(".compare .photo.missing"); };
    const tmc = [setTimeout(chk, 50), setTimeout(chk, 600)];
    const set = (p) => {
      pct = Math.max(0, Math.min(100, p));
      before.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      handle.style.left = pct + "%";
      handle.setAttribute("aria-valuenow", Math.round(pct));
    };
    const fromEvt = (e) => { const r = box.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
    const down = (e) => { drag = true; box.setPointerCapture && box.setPointerCapture(e.pointerId); fromEvt(e); box.classList.add("used"); };
    const move = (e) => { if (drag) fromEvt(e); };
    const up = () => { drag = false; };
    box.addEventListener("pointerdown", down); box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
    handle.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.stopPropagation(); e.preventDefault(); set(pct + (e.key === "ArrowLeft" ? -5 : 5)); }
    });
    set(50);
    // gentle one-time hint sweep
    let tw;
    if (hasGsap && !shot && !lowq && !reduce) {
      const o = { p: 50 };
      tw = gsap.timeline({ delay: 1.2 }).to(o, { p: 70, duration: 0.8, ease: "sine.inOut", onUpdate: () => !drag && set(o.p) })
        .to(o, { p: 50, duration: 0.8, ease: "sine.inOut", onUpdate: () => !drag && set(o.p) });
    }
    return () => { tw && tw.kill(); tmc.forEach(clearTimeout); };
  }

  let simRef = null;
  function mountSim(el) {
    const cv = el.querySelector("canvas.sim");
    const rw = el.querySelector(".r-water"), rd = el.querySelector(".r-drip");
    const meter = el.querySelectorAll(".drip-meter i");
    const sim = new window.FilterSim(cv, (m) => {
      rw.textContent = m.water;
      rd.textContent = m.dripLabel;
      meter.forEach((d, k) => d.classList.toggle("on", k <= m.drip && !(m.drip === 0 && k > 0)));
    });
    sim.lowq = lowq; sim.paused = paused; sim.resize(); sim.reset();
    simRef = sim;
    const cc = el.querySelector("#cCharcoal"), cf = el.querySelector("#cFlow");
    if (cc) cc.addEventListener("input", (e) => sim.set("charcoal", +e.target.value));
    if (cf) cf.addEventListener("input", (e) => sim.set("flow", +e.target.value));
    el.querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => {
      el.querySelectorAll(".seg button").forEach((x) => x.classList.toggle("on", x === b));
      sim.set("order", b.dataset.order);
    }));
    if (shot) { for (let k = 0; k < 240; k++) sim.step(1 / 30); sim.draw(); }
    else sim.start();
    return () => { sim.stop(); simRef = null; };
  }

  /* ---------- presenter mode + timer ---------- */
  const pr = document.getElementById("presenter");
  const timer = {
    t0: null, acc: 0, running: false, started: false,
    now() { return this.acc + (this.running ? (Date.now() - this.t0) / 1000 : 0); },
    start() { if (!this.running) { this.t0 = Date.now(); this.running = true; this.started = true; } },
    pause() { if (this.running) { this.acc = this.now(); this.running = false; } },
    reset() { this.acc = 0; this.running = false; this.started = false; },
    autoStart() { if (!this.started) this.start(); }
  };
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  setInterval(() => {
    if (pr.hidden) return;
    const s = timer.now(); const tot = C.talkMinutes ? C.talkMinutes * 60 : null;
    document.getElementById("prTime").textContent = fmt(s);
    document.getElementById("prTarget").textContent = tot ? " / " + fmt(tot) : "  (set talkMinutes in js/config.js)";
    const bar = document.getElementById("prBar");
    const r = tot ? s / tot : 0;
    bar.style.width = Math.min(100, r * 100) + "%";
    pr.classList.toggle("warn", r > 0.8 && r <= 1); pr.classList.toggle("over", r > 1);
    document.getElementById("prStart").textContent = timer.running ? "Pause" : "Start";
  }, 250);
  document.getElementById("prStart").onclick = () => (timer.running ? timer.pause() : timer.start());
  document.getElementById("prReset").onclick = () => timer.reset();

  function updatePresenter() {
    const s = SL[idx], n = N[s.id] || { points: [], link: "" };
    const k = C.speakers[s.sec], sp = k && C.students[k] ? String(C.students[k].name || "").trim() : "";
    document.getElementById("prMeta").textContent = `Slide ${idx + 1} of ${SL.length}  |  ${secName[s.sec]}${sp ? "  |  " + sp : ""}`;
    document.getElementById("prPoints").innerHTML = n.points.map((p) => `<li>${window.SLIDE_HELPERS.esc(p)}</li>`).join("");
    document.getElementById("prLink").textContent = n.link ? "Link: " + n.link : "";
    document.getElementById("prNext").textContent = SL[idx + 1] ? "Next: " + SL[idx + 1].title : "Last slide";
  }

  /* ---------- toggles ---------- */
  const toastEl = document.getElementById("toast"); let toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 1800); }

  function setLowq(v) {
    lowq = v; document.body.classList.toggle("lowq", v);
    try { localStorage.setItem("sf-lowq", v ? "1" : "0"); } catch (e) {}
    if (simRef) { simRef.lowq = v; simRef.resize(); simRef.reset(); }
    toast(v ? "Low-quality mode on" : "Low-quality mode off");
  }
  function setPaused(v) {
    paused = v; document.body.classList.toggle("paused", v);
    if (hasGsap) gsap.globalTimeline.paused(v);
    if (simRef) simRef.paused = v;
    toast(v ? "Animation paused" : "Animation playing");
  }
  function fullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen && document.exitFullscreen();
  }
  const jumps = { "0": 0, "1": SL.findIndex((s) => s.sec === "part1"), "2": SL.findIndex((s) => s.sec === "part2"), "9": SL.length - 1 };

  addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (k === "ArrowRight" || k === "PageDown") { e.preventDefault(); go(idx + 1); }
    else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); go(idx - 1); }
    else if (k === "Home") go(0);
    else if (k === "End") go(SL.length - 1);
    else if (jumps[k] !== undefined) go(jumps[k]);
    else if (k === "f" || k === "F") fullscreen();
    else if (k === "p" || k === "P") { pr.hidden = !pr.hidden; document.body.classList.toggle("presenting", !pr.hidden); updatePresenter(); fit(); }
    else if (k === "r" || k === "R") { if (hasGsap) gsap.globalTimeline.paused(false); paused = false; document.body.classList.remove("paused"); go(idx, { force: true }); }
    else if (k === " ") { e.preventDefault(); setPaused(!paused); }
    else if (k === "l" || k === "L") setLowq(!lowq);
    else if (k === "?" || k === "h" || k === "H") document.getElementById("help").hidden = !document.getElementById("help").hidden;
    else if (k === "Escape") document.getElementById("help").hidden = true;
  });
  document.getElementById("help").addEventListener("click", () => (document.getElementById("help").hidden = true));

  // touch / click-free swipe
  let sx = null;
  viewport.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  viewport.addEventListener("touchend", (e) => {
    if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 60 && !e.target.closest(".compare, .controls")) go(idx + (dx < 0 ? 1 : -1));
  });

  // on-screen buttons for touch screens (iPad)
  document.querySelectorAll("#touchnav button").forEach((b) => b.addEventListener("click", () => {
    dispatchEvent(new KeyboardEvent("keydown", { key: b.dataset.k }));
  }));

  /* ---------- start ---------- */
  document.body.classList.toggle("lowq", lowq);
  if (shot) document.body.classList.add("shot");
  const start = parseInt((location.hash || "").slice(1), 10);
  idx = -1;
  const startAt = () => go(isNaN(start) ? 0 : start - 1);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(startAt);
  window.DECK = { go, get index() { return idx; }, count: SL.length };
})();
