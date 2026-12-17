/* Hand-drawn style SVG illustrations used as visual aids and as
   graceful stand-ins when a real photo is missing. */
(function () {
  let uid = 0;

  const defs = (p) => `
    <defs>
      <filter id="${p}rough" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/>
      </filter>
      <pattern id="${p}gravel" width="34" height="26" patternUnits="userSpaceOnUse">
        <rect width="34" height="26" fill="#B7ADA2"/>
        <ellipse cx="8" cy="7" rx="7" ry="5.5" fill="#8E847A"/>
        <ellipse cx="24" cy="6" rx="6" ry="5" fill="#A39A90"/>
        <ellipse cx="17" cy="18" rx="8" ry="6" fill="#7C736A"/>
        <ellipse cx="31" cy="20" rx="4.5" ry="4" fill="#958B81"/>
        <ellipse cx="3" cy="21" rx="4" ry="3.5" fill="#A8A096"/>
      </pattern>
      <pattern id="${p}coarse" width="16" height="14" patternUnits="userSpaceOnUse">
        <rect width="16" height="14" fill="#D9B98A"/>
        <circle cx="3" cy="3" r="2.2" fill="#BF9A66"/><circle cx="11" cy="5" r="1.8" fill="#C9A673"/>
        <circle cx="6" cy="10" r="2" fill="#B38E5C"/><circle cx="14" cy="12" r="1.6" fill="#C29E6B"/>
      </pattern>
      <pattern id="${p}fine" width="9" height="8" patternUnits="userSpaceOnUse">
        <rect width="9" height="8" fill="#E8D3A8"/>
        <circle cx="2" cy="2" r="0.9" fill="#CDB383"/><circle cx="6" cy="5" r="0.8" fill="#D3BA8B"/>
        <circle cx="4" cy="7" r="0.7" fill="#C7AC7A"/>
      </pattern>
      <pattern id="${p}charcoal" width="18" height="14" patternUnits="userSpaceOnUse">
        <rect width="18" height="14" fill="#1A1A1A"/>
        <rect x="2" y="2" width="5" height="4" rx="1" fill="#333" transform="rotate(12 4 4)"/>
        <rect x="10" y="7" width="6" height="4" rx="1" fill="#2B2B2B" transform="rotate(-18 13 9)"/>
        <circle cx="13" cy="3" r="1" fill="#555"/>
      </pattern>
      <pattern id="${p}cotton" width="30" height="18" patternUnits="userSpaceOnUse">
        <rect width="30" height="18" fill="#FFFFFF"/>
        <path d="M0 9 q7 -6 15 0 t15 0" fill="none" stroke="#E4E9EE" stroke-width="2"/>
        <path d="M-7 17 q7 -6 15 0 t15 0 t15 0" fill="none" stroke="#EDF1F4" stroke-width="2"/>
      </pattern>
      <linearGradient id="${p}glass" x1="0" x2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".55"/>
        <stop offset=".18" stop-color="#fff" stop-opacity=".1"/>
        <stop offset=".8" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#fff" stop-opacity=".3"/>
      </linearGradient>
      <linearGradient id="${p}mud" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#A57650" stop-opacity=".85"/>
        <stop offset="1" stop-color="#8B5E3C" stop-opacity=".95"/>
      </linearGradient>
      <linearGradient id="${p}clean" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#9AD8F5" stop-opacity=".55"/>
        <stop offset="1" stop-color="#6EC6F0" stop-opacity=".75"/>
      </linearGradient>
    </defs>`;

  const BOTTLE = "M100,40 L100,360 Q100,402 140,426 L178,448 L178,480 L222,480 L222,448 L260,426 Q300,402 300,360 L300,40";

  // Layer bands inside the bottle (viewBox 0 0 400 600)
  const BANDS = [
    { key: "gravel",   y: 108, h: 60 },
    { key: "coarse",   y: 168, h: 54 },
    { key: "fine",     y: 222, h: 54 },
    { key: "charcoal", y: 276, h: 54 },
    { key: "cotton",   y: 330, h: 150 }
  ];
  // Hotspot centres for the drawn bottle, in % of the svg box
  const HOTSPOTS = { gravel: [50, 23], coarse: [50, 32.5], fine: [50, 41.5], charcoal: [50, 50.5], cotton: [50, 63] };

  function bottle(opt = {}) {
    const p = "b" + (++uid) + "_";
    const water = opt.water !== false;
    const beaker = opt.beaker !== false;
    const stand = opt.stand !== false;
    const bands = BANDS.map(b =>
      `<rect class="layer layer-${b.key}" data-layer="${b.key}" x="96" y="${b.y}" width="208" height="${b.h}" fill="url(#${p}${b.key})"/>`
    ).join("");
    const seams = BANDS.slice(1).map(b =>
      `<path d="M102 ${b.y} q25 -3 50 0 t50 0 t50 0 t46 0" fill="none" stroke="rgba(26,26,26,.25)" stroke-width="1.5"/>`).join("");
    return `
<svg class="illus bottle-svg ${opt.cls || ""}" viewBox="0 0 400 600" role="img" aria-label="Drawing of the bottle filter on a stand">
  ${defs(p)}
  ${stand ? `<g class="sketch" filter="url(#${p}rough)" stroke="#8B5E3C" stroke-width="7" stroke-linecap="round" fill="none">
    <path d="M62 24 L66 592"/><path d="M338 24 L334 592"/>
    <path d="M60 300 L340 300" stroke-width="6"/><path d="M40 592 L360 592" stroke-width="8"/>
  </g>` : ""}
  <clipPath id="${p}clip"><path d="${BOTTLE} Z"/></clipPath>
  <g clip-path="url(#${p}clip)">
    <rect x="96" y="36" width="208" height="450" fill="rgba(255,255,255,.35)"/>
    ${water ? `<rect class="pool" x="96" y="56" width="208" height="52" fill="url(#${p}mud)"/>
    <path class="pool-surface" d="M96 58 q26 -6 52 0 t52 0 t52 0 t52 0" fill="none" stroke="#C49A72" stroke-width="3"/>` : ""}
    ${bands}${seams}
    <rect x="96" y="36" width="208" height="450" fill="url(#${p}glass)"/>
  </g>
  <g class="sketch" filter="url(#${p}rough)" fill="none" stroke="#1A1A1A" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="${BOTTLE}"/>
    <path d="M92 40 L308 40" stroke-width="3"/>
    <path d="M174 470 L226 470" stroke-width="3"/>
  </g>
  <path d="M114 60 L114 340" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round"/>
  ${stand ? `<rect x="56" y="292" width="58" height="18" rx="4" fill="#C49A72" stroke="#1A1A1A" stroke-width="2.5"/>
  <rect x="286" y="292" width="58" height="18" rx="4" fill="#C49A72" stroke="#1A1A1A" stroke-width="2.5"/>` : ""}
  ${beaker ? beakerG(p, opt.beakerFill || "clean") : ""}
  <circle class="drop" cx="200" cy="492" r="6" fill="#6EC6F0" stroke="#2B7FAF" stroke-width="1.5" opacity="0"/>
</svg>`;
  }

  function beakerG(p, fill) {
    return `<g class="beaker">
    <clipPath id="${p}bk"><path d="M146 508 L150 586 Q150 590 156 590 L244 590 Q250 590 250 586 L254 508 Z"/></clipPath>
    <rect class="beaker-water" clip-path="url(#${p}bk)" x="140" y="556" width="120" height="40" fill="url(#${p}${fill})"/>
    <g class="sketch" filter="url(#${p}rough)" fill="none" stroke="#1A1A1A" stroke-width="3.5" stroke-linejoin="round">
      <path d="M138 504 L146 508 L150 586 Q150 590 156 590 L244 590 Q250 590 250 586 L254 508 L258 504"/>
    </g>
    <path d="M160 520 L162 578" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round"/>
    <g stroke="#1A1A1A" stroke-width="2" opacity=".55"><path d="M232 530 h12"/><path d="M234 550 h10"/><path d="M236 570 h8"/></g>
  </g>`;
  }

  // A drinking glass with liquid: kind = "muddy" | "clear" | "black"
  function cup(kind, label) {
    const p = "c" + (++uid) + "_";
    const col = { muddy: ["#9C6B45", "#7A5030", .92], clear: ["#BDE8FA", "#7FCDF2", .55], black: ["#4A4A4A", "#222", .9] }[kind];
    let specks = "";
    if (kind !== "clear") {
      const seed = kind === "muddy" ? 3 : 9;
      for (let i = 0; i < 26; i++) {
        const x = 70 + ((i * 37 + seed * 13) % 160), y = 130 + ((i * 53 + seed * 7) % 170);
        const r = kind === "muddy" ? 1.5 + (i % 4) : 1 + (i % 2);
        specks += `<circle cx="${x}" cy="${y}" r="${r}" fill="${kind === "muddy" ? "#5A3A22" : "#0D0D0D"}" opacity=".7"/>`;
      }
    }
    return `
<svg class="illus cup-svg" viewBox="0 0 300 360" role="img" aria-label="${label || kind + " water"}">
  ${defs(p)}
  <linearGradient id="${p}liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col[0]}" stop-opacity="${col[2]}"/><stop offset="1" stop-color="${col[1]}" stop-opacity="${col[2]}"/></linearGradient>
  <clipPath id="${p}cl"><path d="M58 40 L76 320 Q78 334 92 334 L208 334 Q222 334 224 320 L242 40 Z"/></clipPath>
  <g clip-path="url(#${p}cl)">
    <rect x="40" y="40" width="220" height="300" fill="rgba(255,255,255,.55)"/>
    <rect x="40" y="110" width="220" height="240" fill="url(#${p}liq)"/>
    <path d="M40 112 q26 -7 52 0 t52 0 t52 0 t52 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
    ${specks}
    <rect x="40" y="40" width="220" height="300" fill="url(#${p}glass)"/>
  </g>
  <g class="sketch" filter="url(#${p}rough)" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M58 40 L76 320 Q78 334 92 334 L208 334 Q222 334 224 320 L242 40"/>
    <ellipse cx="150" cy="40" rx="92" ry="9"/>
  </g>
  <path d="M84 70 L98 300" stroke="#fff" stroke-opacity=".85" stroke-width="8" stroke-linecap="round"/>
</svg>`;
  }

  // Water running down the inner wall, bypassing the layers
  function wallBypass() {
    const svg = bottle({ water: true, cls: "wall-svg" });
    const arrows = `
  <g class="bypass" fill="none" stroke="#2B7FAF" stroke-width="6" stroke-linecap="round">
    <path class="bp" d="M106 70 C104 160 106 260 108 350"/>
    <path class="bp" d="M294 70 C296 160 294 260 292 350"/>
    <path d="M98 338 L108 356 L120 340"/><path d="M280 340 L292 356 L302 338"/>
  </g>
  <g class="through" fill="none" stroke="#8B5E3C" stroke-width="4" stroke-dasharray="4 10" stroke-linecap="round" opacity=".8">
    <path d="M200 70 L200 440"/><path d="M160 70 L170 420"/><path d="M240 70 L230 420"/>
  </g>`;
    return svg.replace("</svg>", arrows + "</svg>");
  }

  // Fast flow: arrows show water racing through
  function fastFlow() {
    const svg = bottle({ water: true, cls: "fast-svg", beakerFill: "mud" });
    const arrows = `
  <g fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M200 20 L200 100"/><path d="M186 86 L200 104 L214 86"/>
    <path d="M150 30 L150 96"/><path d="M138 84 L150 100 L162 84"/>
    <path d="M250 30 L250 96"/><path d="M238 84 L250 100 L262 84"/>
  </g>`;
    return svg.replace("</svg>", arrows + "</svg>");
  }

  // Small line icons for future modifications / learning
  const ICONS = {
    cotton: `<svg viewBox="0 0 120 120"><g fill="#fff" stroke="#1A1A1A" stroke-width="4"><circle cx="40" cy="64" r="22"/><circle cx="64" cy="50" r="26"/><circle cx="84" cy="70" r="20"/><path d="M24 82 h76" /></g></svg>`,
    tall: `<svg viewBox="0 0 120 120"><g fill="none" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round"><rect x="16" y="40" width="34" height="70" rx="6" fill="#E8D3A8"/><rect x="70" y="8" width="22" height="102" rx="6" fill="#6EC6F0"/><path d="M58 70 h6 M60 66 l4 4 -4 4"/></g></svg>`,
    carbon: `<svg viewBox="0 0 120 120"><rect x="14" y="20" width="92" height="22" rx="4" fill="#E8D3A8" stroke="#1A1A1A" stroke-width="4"/><rect x="14" y="46" width="92" height="50" rx="4" fill="#1A1A1A"/><g fill="#555"><circle cx="34" cy="62" r="4"/><circle cx="62" cy="76" r="4"/><circle cx="88" cy="60" r="4"/></g></svg>`,
    sieve: `<svg viewBox="0 0 120 120"><g fill="none" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round"><path d="M14 40 h92 l-16 50 h-60 z" fill="#E4F3FB"/><path d="M34 52 v26 M50 52 v28 M66 52 v28 M82 52 v26"/></g><circle cx="40" cy="26" r="9" fill="#8B5E3C"/><circle cx="72" cy="22" r="6" fill="#8B5E3C"/><circle cx="60" cy="108" r="4" fill="#6EC6F0"/></svg>`,
    pores: `<svg viewBox="0 0 120 120"><g stroke="#1A1A1A" stroke-width="3"><g fill="#B7ADA2"><circle cx="22" cy="24" r="14"/><circle cx="56" cy="24" r="14"/><circle cx="90" cy="24" r="14"/></g><g fill="#D9B98A"><circle cx="16" cy="60" r="8"/><circle cx="40" cy="60" r="8"/><circle cx="64" cy="60" r="8"/><circle cx="88" cy="60" r="8"/></g><g fill="#E8D3A8"><circle cx="12" cy="88" r="4"/><circle cx="26" cy="88" r="4"/><circle cx="40" cy="88" r="4"/><circle cx="54" cy="88" r="4"/><circle cx="68" cy="88" r="4"/><circle cx="82" cy="88" r="4"/><circle cx="96" cy="88" r="4"/></g></g></svg>`,
    gravity: `<svg viewBox="0 0 120 120"><g fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M60 14 v70"/><path d="M40 66 l20 22 20 -22"/></g><path d="M60 92 c-10 12 -10 20 0 20 c10 0 10 -8 0 -20z" fill="#6EC6F0" stroke="#1A1A1A" stroke-width="3"/></svg>`,
    search: `<svg viewBox="0 0 120 120"><g fill="none" stroke="#1A1A1A" stroke-width="6" stroke-linecap="round"><circle cx="50" cy="50" r="30" fill="#fff"/><path d="M72 72 l30 30"/></g><g fill="#1A1A1A"><circle cx="42" cy="46" r="5"/><circle cx="56" cy="56" r="4"/></g></svg>`,
    scale: `<svg viewBox="0 0 120 120"><g stroke="#1A1A1A" stroke-width="3"><rect x="8" y="40" width="20" height="34" rx="3" fill="#7A5030"/><rect x="30" y="40" width="20" height="34" rx="3" fill="#9C6B45"/><rect x="52" y="40" width="20" height="34" rx="3" fill="#C9A982"/><rect x="74" y="40" width="20" height="34" rx="3" fill="#CFE7EF"/><rect x="96" y="40" width="20" height="34" rx="3" fill="#9AD8F5"/></g><path d="M10 90 H112 M100 84 L112 90 L100 96" fill="none" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    test: `<svg viewBox="0 0 120 120"><g fill="none" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M30 14 v70 a12 12 0 0 0 24 0 v-70"/><path d="M66 14 v70 a12 12 0 0 0 24 0 v-70"/><path d="M24 14 h36 M60 14 h36"/></g><path d="M32 54 h20 v30 a10 10 0 0 1 -20 0z" fill="#9C6B45"/><path d="M68 54 h20 v30 a10 10 0 0 1 -20 0z" fill="#9AD8F5"/><path d="M96 100 l8 8 14 -16" fill="none" stroke="#2E9E54" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    uv: `<svg viewBox="0 0 120 120"><circle cx="38" cy="40" r="16" fill="#C9A3F5" stroke="#1A1A1A" stroke-width="3.5"/><g stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round"><path d="M38 12 v-6 M38 74 v-6 M10 40 h-6 M72 40 h-6 M18 20 l-4 -4 M58 60 l4 4 M18 60 l-4 4 M58 20 l4 -4"/></g><path d="M70 104 h40 l-4 -34 h-32 z" fill="#9AD8F5" stroke="#1A1A1A" stroke-width="3.5" stroke-linejoin="round"/><path d="M82 66 c-4 -8 4 -10 0 -18 M96 66 c-4 -8 4 -10 0 -18" fill="none" stroke="#1A1A1A" stroke-width="3" stroke-linecap="round"/><path d="M72 112 h36" stroke="#E5484D" stroke-width="5" stroke-linecap="round"/></svg>`,
    wall: `<svg viewBox="0 0 120 120"><g fill="none" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round"><path d="M24 10 v100 M96 10 v100"/></g><path d="M30 16 C28 50 30 80 32 104" fill="none" stroke="#2B7FAF" stroke-width="6" stroke-linecap="round"/><rect x="40" y="50" width="50" height="40" fill="#E8D3A8" stroke="#1A1A1A" stroke-width="3"/><path d="M22 54 h12" stroke="#E5484D" stroke-width="6" stroke-linecap="round"/></svg>`
  };

  window.ILLUS = { bottle, cup, wallBypass, fastFlow, ICONS, HOTSPOTS };
})();
