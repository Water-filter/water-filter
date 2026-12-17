/* Live filter simulation (Canvas).
   QUALITATIVE ONLY: it reproduces the three observations from our tests.
   - More charcoal: clearer water, but too much slows dripping.
   - Slow pouring: cleaner. Fast pouring: small particles pass, slightly cloudy.
   - Gravel on top works best. Fine sand on top clogs, water barely passes.
   No numbers are shown or claimed. */
(function () {
  const W = 760, H = 760;
  const BX = 210, BW = 340;           // bottle body
  const TOP = 40, POOL_BOTTOM = 118;  // pool of muddy water
  const NECK_Y = 584;
  const COLORS = { gravel: "#A39A90", coarse: "#D9B98A", fine: "#E8D3A8", charcoal: "#1A1A1A", cotton: "#FFFFFF" };
  const SIZES = [11, 6.5, 3.4, 1.8];    // large lump, grit, silt, colour
  const PCOL = ["#6E4A2E", "#8B5E3C", "#9E7550", "#7C6A58"];
  // capture chance per pixel travelled [large, grit, silt, colour]
  const CAP = {
    gravel:   [0.09, 0.004, 0, 0],
    coarse:   [0.2, 0.05, 0.004, 0],
    fine:     [0.3, 0.25, 0.06, 0.002],
    charcoal: [0.3, 0.2, 0.05, 0.035],
    cotton:   [0.3, 0.3, 0.05, 0.004]
  };

  function model(s) {
    // s.charcoal 0..2, s.flow 0..2, s.order "good" | "fine-top"
    if (s.order === "fine-top") {
      return { clog: true, clarity: 1, drip: 0,
        water: "Barely passes: top layer clogs", dripLabel: "Barely dripping" };
    }
    let c = s.charcoal + (s.flow === 0 ? 1 : 0);
    if (s.flow === 2) c = 0;
    c = Math.max(0, Math.min(3, c));
    let d = s.flow + 1 - (s.charcoal === 2 ? 1 : 0);
    d = Math.max(1, Math.min(3, d));
    const water = s.flow === 2 ? "Slightly cloudy (small bits got through)"
      : ["Clearer, but some colour left", "Clear", "Very clear", "Clearest"][c];
    return { clog: false, clarity: c, drip: d, water,
      dripLabel: ["Barely dripping", "Slow", "Steady", "Fast"][d] };
  }

  function Sim(canvas, onUpdate) {
    this.cv = canvas; this.ctx = canvas.getContext("2d");
    this.onUpdate = onUpdate;
    this.state = { charcoal: 1, flow: 1, order: "good" };
    this.lowq = false; this.paused = false; this.running = false;
    this.resize(); this.reset();
  }
  Sim.prototype.resize = function () {
    const dpr = Math.min(window.devicePixelRatio || 1, this.lowq ? 1 : 2);
    this.cv.width = W * dpr; this.cv.height = H * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  Sim.prototype.layout = function () {
    const ch = [34, 58, 92][this.state.charcoal];
    const order = this.state.order === "good" ? ["gravel", "coarse", "fine"] : ["fine", "coarse", "gravel"];
    const hs = { gravel: 80, coarse: 66, fine: 66 };
    let y = POOL_BOTTOM; const bands = [];
    order.forEach(k => { bands.push({ key: k, y, h: hs[k] }); y += hs[k]; });
    bands.push({ key: "charcoal", y, h: ch }); y += ch;
    bands.push({ key: "cotton", y, h: NECK_Y - y - 20 });
    this.bands = bands;
  };
  Sim.prototype.reset = function () {
    this.layout();
    this.m = model(this.state);
    this.parts = []; this.stuck = []; this.drops = [];
    this.level = 0; this.dripT = 0; this.spawnT = 0; this.clogLevel = 0; this.t = 0;
    this.tint = [0.32, 0.2, 0.09, 0.03][this.m.clarity];
    if (this.m.clog) this.tint = 0.12;
    // pre-trap some dirt so the layers look used
    for (let i = 0; i < (this.lowq ? 40 : 90); i++) this.trapAt(this.bands[0], i % 2 === 0 ? 0 : 1);
    if (this.onUpdate) this.onUpdate(this.m, this.state);
  };
  Sim.prototype.trapAt = function (b, size) {
    this.stuck.push({ x: BX + 12 + Math.random() * (BW - 24), y: b.y + 4 + Math.random() * Math.max(4, b.h - 8), s: size });
  };
  Sim.prototype.set = function (k, v) {
    if (this.state[k] === v) return;
    this.state[k] = v; this.reset();
  };
  Sim.prototype.start = function () {
    if (this.running) return; this.running = true;
    let last = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!this.paused) this.step(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  };
  Sim.prototype.stop = function () { this.running = false; cancelAnimationFrame(this.raf); };

  Sim.prototype.bandAt = function (y) {
    for (const b of this.bands) if (y >= b.y && y < b.y + b.h) return b;
    return null;
  };
  Sim.prototype.step = function (dt) {
    const s = this.state, m = this.m;
    this.t += dt;
    const flowF = [0.55, 1, 1.9][s.flow];
    const speedF = m.clog ? 0.08 : flowF * [1, 1, 0.75][s.charcoal];
    // spawn dirt from the pool
    const maxP = this.lowq ? 70 : 170;
    this.spawnT += dt * (m.clog ? 4 : 22 * flowF);
    while (this.spawnT > 1 && this.parts.length < maxP) {
      this.spawnT -= 1;
      const r = Math.random();
      const size = r < 0.18 ? 0 : r < 0.45 ? 1 : r < 0.75 ? 2 : 3;
      this.parts.push({ x: BX + 14 + Math.random() * (BW - 28), y: TOP + 20 + Math.random() * 60, s: size,
        v: 40 + Math.random() * 30, ph: Math.random() * 6 });
    }
    if (this.spawnT > 1) this.spawnT = 1;
    // move particles
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      const dy = p.v * speedF * dt * (p.y < POOL_BOTTOM ? 0.6 : 1);
      p.y += dy; p.x += Math.sin(this.t * 2 + p.ph) * 0.25;
      const b = this.bandAt(p.y);
      if (b) {
        let cap = CAP[b.key][p.s];
        if (p.s >= 2) cap /= (flowF * flowF);                       // fast flow pushes small bits through
        if (b.key === "charcoal" && p.s === 3) cap *= [0.5, 1, 1.6][s.charcoal];
        if (m.clog && b === this.bands[0]) cap = 0.4;               // fine sand on top blocks
        if (Math.random() < 1 - Math.pow(1 - cap, dy)) {
          this.stuck.push({ x: p.x, y: p.y, s: p.s });
          this.parts.splice(i, 1);
          if (this.stuck.length > (this.lowq ? 260 : 600)) this.stuck.splice(90, 1);
          continue;
        }
      }
      if (p.y > NECK_Y) this.parts.splice(i, 1);
    }
    // drips into the beaker
    const dripEvery = [3.2, 1.1, 0.55, 0.28][m.drip];
    this.dripT += dt;
    if (this.dripT > dripEvery) {
      this.dripT = 0;
      this.drops.push({ y: NECK_Y + 14, v: 0 });
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i]; d.v += 900 * dt; d.y += d.v * dt;
      if (d.y > H - 30 - this.level * 70) { this.drops.splice(i, 1); this.level = Math.min(1, this.level + 0.018); }
    }
  };

  Sim.prototype.draw = function () {
    const c = this.ctx, m = this.m;
    c.clearRect(0, 0, W, H);
    // stand
    c.strokeStyle = "#8B5E3C"; c.lineWidth = 10; c.lineCap = "round";
    line(c, 150, 30, 150, H - 8); line(c, 610, 30, 610, H - 8); line(c, 120, H - 8, 640, H - 8);
    line(c, 150, 330, 610, 330);
    // bottle clip
    c.save(); bottlePath(c); c.clip();
    c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(BX - 10, TOP - 10, BW + 20, NECK_Y);
    // muddy pool (rises when clogged)
    const poolTop = m.clog ? TOP + 4 : TOP + 22 + Math.sin(this.t * 1.5) * 2;
    const g = c.createLinearGradient(0, poolTop, 0, POOL_BOTTOM);
    g.addColorStop(0, "rgba(165,118,80,.85)"); g.addColorStop(1, "rgba(139,94,60,.95)");
    c.fillStyle = g; c.fillRect(BX - 10, poolTop, BW + 20, POOL_BOTTOM - poolTop);
    // bands
    for (const b of this.bands) {
      c.fillStyle = COLORS[b.key]; c.fillRect(BX - 10, b.y, BW + 20, b.h + 1);
      texture(c, b, this.lowq);
    }
    // clogged crust of silt on the top layer
    if (m.clog) {
      const b0 = this.bands[0];
      c.fillStyle = "rgba(110,74,46,.85)"; c.fillRect(BX - 10, b0.y, BW + 20, 14);
      c.fillStyle = "rgba(110,74,46,.35)"; c.fillRect(BX - 10, b0.y + 14, BW + 20, 10);
    }
    // wet tint through the layers
    for (const b of this.bands) {
      const k = (b.y - POOL_BOTTOM) / (NECK_Y - POOL_BOTTOM);
      c.fillStyle = `rgba(110,198,240,${m.clog && b !== this.bands[0] ? 0.02 : 0.12 * (1 - k * 0.4)})`;
      c.fillRect(BX - 10, b.y, BW + 20, b.h);
    }
    // trapped dirt
    for (const p of this.stuck) { c.fillStyle = PCOL[p.s]; dot(c, p.x, p.y, SIZES[p.s] * 0.9); }
    // falling dirt
    for (const p of this.parts) { c.fillStyle = PCOL[p.s]; dot(c, p.x, p.y, SIZES[p.s]); }
    // glass highlight
    const gl = c.createLinearGradient(BX, 0, BX + BW, 0);
    gl.addColorStop(0, "rgba(255,255,255,.5)"); gl.addColorStop(0.12, "rgba(255,255,255,.05)");
    gl.addColorStop(0.85, "rgba(255,255,255,0)"); gl.addColorStop(1, "rgba(255,255,255,.3)");
    c.fillStyle = gl; c.fillRect(BX - 10, TOP - 10, BW + 20, NECK_Y);
    c.restore();
    // bottle outline
    c.strokeStyle = "#1A1A1A"; c.lineWidth = 5; c.lineJoin = "round"; bottlePath(c); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 9; line(c, BX + 18, TOP + 20, BX + 18, NECK_Y - 120);
    // clamps
    c.fillStyle = "#C49A72"; c.strokeStyle = "#1A1A1A"; c.lineWidth = 3;
    rr(c, 140, 320, 76, 22); rr(c, 544, 320, 76, 22);
    // beaker
    const bx = 300, bw = 160, by = H - 136, bh = 118;
    c.save(); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 6, by + bh); c.lineTo(bx + bw - 6, by + bh); c.lineTo(bx + bw, by); c.closePath(); c.clip();
    c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(bx, by, bw, bh);
    const lvl = this.level * (bh - 20);
    const wg = c.createLinearGradient(0, by + bh - lvl, 0, by + bh);
    wg.addColorStop(0, mix(this.tint, 0.7)); wg.addColorStop(1, mix(this.tint, 0.9));
    c.fillStyle = wg; c.fillRect(bx, by + bh - lvl, bw, lvl);
    c.restore();
    c.strokeStyle = "#1A1A1A"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(bx - 10, by - 6); c.lineTo(bx, by); c.lineTo(bx + 6, by + bh); c.lineTo(bx + bw - 6, by + bh); c.lineTo(bx + bw, by); c.lineTo(bx + bw + 10, by - 6); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 6; line(c, bx + 18, by + 16, bx + 22, by + bh - 14);
    // drops
    for (const d of this.drops) { c.fillStyle = mix(this.tint, 0.85); drop(c, 380, d.y); }
  };

  function mix(t, a) { // t: amount of mud colour over clean blue
    const r = Math.round(110 + (139 - 110) * t * 2.2), gg = Math.round(198 + (94 - 198) * t * 2.2), b = Math.round(240 + (60 - 240) * t * 2.2);
    return `rgba(${clamp(r)},${clamp(gg)},${clamp(b)},${a})`;
  }
  function clamp(v) { return Math.max(0, Math.min(255, v)); }
  function line(c, a, b, d, e) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
  function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
  function rr(c, x, y, w, h) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, 5) : c.rect(x, y, w, h); c.fill(); c.stroke(); }
  function drop(c, x, y) { c.beginPath(); c.moveTo(x, y - 12); c.bezierCurveTo(x + 8, y - 2, x + 8, y + 7, x, y + 7); c.bezierCurveTo(x - 8, y + 7, x - 8, y - 2, x, y - 12); c.fill(); }
  function bottlePath(c) {
    c.beginPath();
    c.moveTo(BX, TOP); c.lineTo(BX, NECK_Y - 110);
    c.quadraticCurveTo(BX, NECK_Y - 60, BX + 70, NECK_Y - 35); c.lineTo(355, NECK_Y - 12); c.lineTo(355, NECK_Y + 12);
    c.lineTo(405, NECK_Y + 12); c.lineTo(405, NECK_Y - 12); c.lineTo(BX + BW - 70, NECK_Y - 35);
    c.quadraticCurveTo(BX + BW, NECK_Y - 60, BX + BW, NECK_Y - 110); c.lineTo(BX + BW, TOP);
  }
  function texture(c, b, low) {
    const n = low ? 0 : b.key === "gravel" ? 55 : b.key === "coarse" ? 160 : b.key === "fine" ? 260 : b.key === "charcoal" ? 80 : 14;
    let seed = b.y * 7 + 3;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < n; i++) {
      const x = BX + rnd() * BW, y = b.y + rnd() * b.h;
      if (b.key === "gravel") { c.fillStyle = ["#8E847A", "#7C736A", "#B7ADA2"][i % 3]; c.beginPath(); c.ellipse(x, y, 7 + rnd() * 6, 5 + rnd() * 4, rnd() * 3, 0, 6.283); c.fill(); }
      else if (b.key === "coarse") { c.fillStyle = "#BF9A66"; dot(c, x, y, 2 + rnd() * 1.5); }
      else if (b.key === "fine") { c.fillStyle = "#CDB383"; dot(c, x, y, 1); }
      else if (b.key === "charcoal") { c.fillStyle = "#3A3A3A"; c.fillRect(x, y, 5 + rnd() * 5, 3 + rnd() * 4); }
      else { c.strokeStyle = "#E1E7EC"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 14, 3.4, 6); c.stroke(); }
    }
  }

  window.FilterSim = Sim;
})();
