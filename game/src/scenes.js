// Painted scenes for The Lighthouse Keeper's Last Night. Everything is drawn
// with canvas paths — layered gradients, silhouettes and warm window light —
// so the game ships no image files at all. Scene area is 960 x 500; the
// dialogue bar and inventory strip below it belong to the engine in main.js.
//
// Each scene exports: a paint function (state, time) and a hotspot list that
// depends on the game state (taken items vanish, the cat moves, and so on).

export const W = 960;
export const H = 500;

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function rect(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

// Deterministic rain: the same streaks every frame (they only slide), so a
// screenshot is a stable render of the scene.
function rain(ctx, t, amount) {
  ctx.strokeStyle = 'rgba(190,215,240,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < amount; i += 1) {
    const x = ((i * 173.3) % 1000) - 20;
    const y = ((i * 97.7 + t * 620) % 540) - 20;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 16);
  }
  ctx.stroke();
}

function woodWall(ctx, x, y, w, h, base, line) {
  rect(ctx, x, y, w, h, base);
  ctx.strokeStyle = line;
  ctx.lineWidth = 2;
  for (let px = x + 34; px < x + w; px += 34) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
}

function glowLamp(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------------------------------------------------------------- items ----
// Inventory icons are little painted pictures, drawn in a 44 x 44 box.
export const ITEMS = {
  key: { name: 'Brass key', examine: 'A heavy brass key. It smells of the storeroom door.' },
  matches: { name: 'Matchbox', examine: '“Gull Rock Lights” matches. Dry, thank goodness.' },
  fish: { name: 'Dried fish', examine: 'A dried fish from the pantry. Someone small and furry loves these.' },
  rope: { name: 'Coil of rope', examine: 'Good tarred rope, long enough to swing a gap in the stairs.' },
  oilcan: { name: 'Oil can (empty)', examine: 'The lamp oil can, bone dry. The jetty barrel still has oil.' },
  oilfull: { name: 'Oil can (full)', examine: 'Full of lamp oil. Careful — do not spill it on the stairs.' },
  wick: { name: 'Spare wick', examine: 'A fresh cotton wick, trimmed and ready for the great lamp.' },
};

export function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 3;
  if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(14, 14, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 20); ctx.lineTo(38, 38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(31, 31); ctx.lineTo(38, 29); ctx.moveTo(35, 35); ctx.lineTo(41, 32); ctx.stroke();
  } else if (id === 'matches') {
    rect(ctx, 6, 14, 32, 18, '#b8433a');
    rect(ctx, 6, 14, 32, 5, '#e8dcc0');
    rect(ctx, 10, 8, 4, 8, '#caa06a'); rect(ctx, 18, 8, 4, 8, '#caa06a'); rect(ctx, 26, 8, 4, 8, '#caa06a');
    ellipse(ctx, 12, 6, 3, 3, '#e2574c'); ellipse(ctx, 20, 6, 3, 3, '#e2574c'); ellipse(ctx, 28, 6, 3, 3, '#e2574c');
  } else if (id === 'fish') {
    poly(ctx, [[6, 22], [26, 12], [38, 22], [26, 32]], '#9fb6bd');
    poly(ctx, [[6, 22], [1, 14], [1, 30]], '#7d969e');
    ellipse(ctx, 31, 20, 2.4, 2.4, '#203038');
  } else if (id === 'rope') {
    ctx.strokeStyle = '#a97e4f';
    ctx.beginPath(); ctx.ellipse(22, 24, 15, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(22, 21, 11, 7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, 18); ctx.quadraticCurveTo(42, 8, 38, 4); ctx.stroke();
  } else if (id === 'oilcan' || id === 'oilfull') {
    poly(ctx, [[14, 12], [30, 12], [34, 40], [10, 40]], id === 'oilfull' ? '#3f7d5a' : '#7a8894');
    poly(ctx, [[18, 12], [24, 4], [28, 12]], '#54626e');
    ctx.strokeStyle = '#54626e';
    ctx.beginPath(); ctx.moveTo(30, 18); ctx.quadraticCurveTo(42, 22, 34, 30); ctx.stroke();
    if (id === 'oilfull') ellipse(ctx, 22, 27, 4, 6, '#d9a441');
  } else if (id === 'wick') {
    rect(ctx, 12, 16, 20, 20, '#e8e2d2');
    ctx.strokeStyle = '#8a8272';
    ctx.beginPath(); ctx.moveTo(15, 22); ctx.lineTo(29, 22); ctx.moveTo(15, 28); ctx.lineTo(29, 28); ctx.stroke();
    ctx.strokeStyle = '#5a5348';
    ctx.beginPath(); ctx.moveTo(22, 16); ctx.quadraticCurveTo(20, 8, 24, 4); ctx.stroke();
  }
  ctx.restore();
}

// -------------------------------------------------------------- cottage ----
function paintCottage(ctx, s, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, H, [[0, '#4a3626'], [1, '#2e2015']]));
  woodWall(ctx, 0, 40, W, 360, '#5d4630', '#4a3623');
  rect(ctx, 0, 400, W, 100, grad(ctx, 0, 400, 0, H, [[0, '#6b4e30'], [1, '#4c3520']]));
  for (let px = 0; px < W; px += 60) { ctx.strokeStyle = '#3d2a17'; ctx.beginPath(); ctx.moveTo(px, 400); ctx.lineTo(px - 22, 500); ctx.stroke(); }
  // Window with the storm outside.
  rect(ctx, 660, 80, 190, 170, '#16283e');
  rect(ctx, 660, 80, 190, 170, grad(ctx, 660, 80, 660, 250, [[0, '#1d3a5c'], [1, '#0e1e33']]));
  rain(ctx, t, 26);
  rect(ctx, 660, 80, 190, 170, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#2e2015'; ctx.lineWidth = 10; ctx.strokeRect(660, 80, 190, 170);
  ctx.beginPath(); ctx.moveTo(755, 80); ctx.lineTo(755, 250); ctx.stroke();
  ellipse(ctx, 800, 118, 16, 16, '#e8eef2');
  // Hearth with a low fire.
  rect(ctx, 60, 210, 170, 190, '#6e4a3a');
  rect(ctx, 88, 258, 114, 142, '#241612');
  glowLamp(ctx, 145, 360, 90, 'rgba(255,140,50,0.4)');
  poly(ctx, [[118, 398], [145, 322], [172, 398]], '#e86a2a');
  poly(ctx, [[132, 398], [146, 348], [160, 398]], '#f5b93f');
  rect(ctx, 52, 196, 186, 16, '#54382c');
  // Table with the brass key and matchbox.
  rect(ctx, 330, 330, 240, 16, '#7a5a36');
  rect(ctx, 344, 346, 14, 74, '#5d4426'); rect(ctx, 542, 346, 14, 74, '#5d4426');
  if (!s.taken.key) { ctx.save(); ctx.translate(386, 288); ctx.scale(0.85, 0.85); drawItemIcon(ctx, 'key', 0, 0); ctx.restore(); }
  if (!s.taken.matches) { ctx.save(); ctx.translate(486, 292); ctx.scale(0.85, 0.85); drawItemIcon(ctx, 'matches', 0, 0); ctx.restore(); }
  // Pantry hook with the dried fish.
  rect(ctx, 268, 120, 8, 60, '#3d2a17');
  if (!s.taken.fish) { ctx.save(); ctx.translate(252, 176); drawItemIcon(ctx, 'fish', 0, 0); ctx.restore(); }
  ctx.fillStyle = '#e8dcc0'; ctx.font = '13px Georgia, serif'; ctx.fillText('pantry', 240, 112);
  // Door to the jetty.
  rect(ctx, 872, 150, 88, 250, '#3f5a46');
  rect(ctx, 880, 162, 72, 110, '#33503c'); rect(ctx, 880, 284, 72, 104, '#33503c');
  ellipse(ctx, 890, 282, 5, 5, '#d9a441');
  // Rug and a sleeping rug-cat shape by the fire (the cottage cat is out).
  ellipse(ctx, 480, 452, 130, 20, '#7d3b34');
  ellipse(ctx, 480, 452, 100, 13, '#935048');
}

function paintJetty(ctx, s, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, H, [[0, '#122539'], [0.55, '#1d3a56'], [1, '#0c1a29']]));
  ellipse(ctx, 850, 62, 34, 34, '#dfe9ee'); ellipse(ctx, 838, 56, 30, 30, '#122539');
  // The dark lighthouse on its rock, far right.
  poly(ctx, [[742, 500], [782, 190], [838, 190], [878, 500]], '#26343f');
  poly(ctx, [[782, 190], [838, 190], [830, 140], [790, 140]], '#31424e');
  rect(ctx, 792, 96, 36, 46, s.flags.lampLit ? '#ffd873' : '#10181f');
  if (s.flags.lampLit) glowLamp(ctx, 810, 118, 130, 'rgba(255,210,110,0.5)');
  rect(ctx, 786, 88, 48, 10, '#10181f');
  // Sea with whitecaps and the mail ship.
  rect(ctx, 0, 318, W, 182, grad(ctx, 0, 318, 0, 500, [[0, '#274b66'], [1, '#122a3f']]));
  ctx.strokeStyle = 'rgba(220,238,248,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 16; i += 1) {
    const y = 336 + (i * 29) % 140; const x = (i * 211 + Math.sin(t * 1.4 + i) * 8) % 940;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y); ctx.stroke();
  }
  poly(ctx, [[560, 330], [640, 330], [628, 348], [572, 348]], '#0d141c');
  rect(ctx, 588, 306, 26, 24, '#1c2836'); rect(ctx, 596, 292, 8, 14, '#e8eef2');
  ellipse(ctx, 606, 316, 3, 3, '#ffd873');
  // Jetty planks and posts.
  poly(ctx, [[0, 500], [0, 428], [700, 428], [760, 500]], '#5d4630');
  for (let px = 8; px < 720; px += 52) { ctx.strokeStyle = '#43301d'; ctx.beginPath(); ctx.moveTo(px, 432); ctx.lineTo(px + 18, 496); ctx.stroke(); }
  rect(ctx, 60, 372, 14, 60, '#4a3623'); rect(ctx, 330, 372, 14, 60, '#4a3623'); rect(ctx, 620, 372, 14, 60, '#4a3623');
  // Oil barrel.
  rect(ctx, 120, 330, 62, 98, '#37586e');
  rect(ctx, 120, 352, 62, 7, '#243d4e'); rect(ctx, 120, 396, 62, 7, '#243d4e');
  ellipse(ctx, 151, 330, 31, 8, '#466d87');
  ctx.fillStyle = '#cfe0ea'; ctx.font = '12px Georgia, serif'; ctx.fillText('LAMP OIL', 124, 382);
  // Old Bram's boat, bobbing.
  const bob = Math.sin(t * 1.2) * 4;
  poly(ctx, [[392, 356 + bob], [520, 356 + bob], [492, 386 + bob], [420, 386 + bob]], '#7d3b34');
  rect(ctx, 448, 300 + bob, 7, 58, '#4a3623');
  poly(ctx, [[455, 302 + bob], [455, 348 + bob], [492, 348 + bob]], '#e8e2d2');
  // Shed (the storeroom) at the left.
  rect(ctx, 0, 236, 150, 192, '#4c3a28');
  poly(ctx, [[-8, 240], [158, 240], [132, 196], [18, 196]], '#33424e');
  rect(ctx, 46, 292, 62, 136, '#5d4630');
  ellipse(ctx, 98, 362, 5, 5, '#d9a441');
  if (!s.flags.shedOpen) { rect(ctx, 66, 330, 22, 18, '#8a93a0'); rect(ctx, 71, 322, 12, 12, 'rgba(0,0,0,0)'); ctx.strokeStyle = '#8a93a0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(77, 324, 7, Math.PI, 0); ctx.stroke(); }
  // The cat on the rope coil (until it is fed).
  if (!s.flags.catGone) {
    ctx.save(); ctx.translate(238, 388); ctx.scale(0.95, 0.95); drawItemIcon(ctx, 'rope', 0, 0); ctx.restore();
    ellipse(ctx, 262, 402, 20, 12, '#3a3f4a');
    ellipse(ctx, 282, 392, 10, 9, '#3a3f4a');
    poly(ctx, [[276, 386], [272, 376], [280, 380]], '#3a3f4a'); poly(ctx, [[286, 384], [288, 374], [292, 382]], '#3a3f4a');
    ellipse(ctx, 280, 391, 1.8, 1.8, '#ffd873'); ellipse(ctx, 287, 391, 1.8, 1.8, '#ffd873');
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(244, 404); ctx.quadraticCurveTo(228, 392, 236, 380); ctx.stroke();
  } else if (!s.taken.rope) {
    ctx.save(); ctx.translate(238, 388); drawItemIcon(ctx, 'rope', 0, 0); ctx.restore();
  }
  rain(ctx, t + 2, 40);
}

// ------------------------------------------------------------ character ----
function paintStoreroom(ctx, s, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, H, [[0, '#3a2f22'], [1, '#241b11']]));
  woodWall(ctx, 0, 30, W, 380, '#4c3a24', '#382a18');
  rect(ctx, 0, 410, W, 90, '#332619');
  glowLamp(ctx, 480, 90, 170, 'rgba(255,190,100,0.28)');
  ellipse(ctx, 480, 74, 16, 20, '#ffd873');
  rect(ctx, 478, 40, 4, 18, '#222');
  // Shelves with jars, tins and tools.
  for (const sy of [168, 262]) {
    rect(ctx, 70, sy + 44, 360, 12, '#5d4630');
    for (let i = 0; i < 6; i += 1) {
      const jx = 92 + i * 56;
      rect(ctx, jx, sy + 8, 30, 36, ['#7d8a5a', '#9a6a44', '#5a7d8a', '#8a5a6e', '#6e7d4a', '#a98a4f'][i]);
      rect(ctx, jx + 3, sy, 24, 9, '#c9b98f');
    }
  }
  // The oil can and the spare wick on the workbench.
  rect(ctx, 520, 336, 380, 16, '#6b4e30');
  rect(ctx, 536, 352, 14, 70, '#4c3520'); rect(ctx, 856, 352, 14, 70, '#4c3520');
  if (!s.taken.oilcan && !s.taken.oilfull) { ctx.save(); ctx.translate(596, 292); drawItemIcon(ctx, 'oilcan', 0, 0); ctx.restore(); }
  if (!s.taken.wick) { ctx.save(); ctx.translate(742, 296); drawItemIcon(ctx, 'wick', 0, 0); ctx.restore(); }
  // Crates and a barrel of nails.
  rect(ctx, 96, 356, 84, 64, '#5d4630'); rect(ctx, 116, 306, 64, 52, '#665134');
  ctx.strokeStyle = '#3d2a17'; ctx.strokeRect(96, 356, 84, 64); ctx.strokeRect(116, 306, 64, 52);
  ellipse(ctx, 830, 448, 44, 12, '#37586e'); rect(ctx, 788, 384, 84, 62, '#2f4b61');
  // Door back to the jetty.
  rect(ctx, 452, 150, 84, 260, '#3f5a46');
  ellipse(ctx, 462, 286, 5, 5, '#d9a441');
  ctx.fillStyle = '#e8dcc0'; ctx.font = '13px Georgia, serif'; ctx.fillText('back to the jetty', 428, 138);
}

function paintStairs(ctx, s, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, H, [[0, '#232c34'], [1, '#12181e']]));
  // Curved tower wall.
  ctx.fillStyle = '#2e3942';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(520, 130, W, 0); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1c242b'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) { ctx.beginPath(); ctx.moveTo(0, 60 + i * 52); ctx.quadraticCurveTo(520, 170 + i * 46, W, 60 + i * 52); ctx.stroke(); }
  // A slit window with rain and lightning-lit sea.
  rect(ctx, 96, 84, 54, 120, '#16283e');
  rain(ctx, t, 10);
  ctx.strokeStyle = '#10161b'; ctx.lineWidth = 7; ctx.strokeRect(96, 84, 54, 120);
  // Spiral steps climbing right, with the rotted gap in the middle.
  const step = (x, y, w, c) => { poly(ctx, [[x, y], [x + w, y], [x + w - 12, y + 20], [x + 10, y + 20]], c); };
  step(60, 452, 190, '#4a5864'); step(212, 404, 190, '#4a5864'); step(360, 356, 170, '#54626e');
  step(640, 262, 180, '#4a5864'); step(772, 214, 180, '#54626e');
  // The gap: splintered boards.
  poly(ctx, [[520, 322], [560, 306], [548, 330], [566, 318], [560, 344], [524, 342]], '#3a2c1c');
  rect(ctx, 528, 330, 96, 8, '#241b11');
  ctx.fillStyle = '#cfe0ea'; ctx.font = '13px Georgia, serif';
  ctx.fillText('rotted through —', 500, 292); ctx.fillText('a two-metre drop', 500, 310);
  // The overhead beam, and the rope once it is tied.
  rect(ctx, 470, 120, 260, 20, '#4c3a24');
  rect(ctx, 586, 96, 16, 26, '#332619');
  if (s.flags.ropeTied) {
    ctx.strokeStyle = '#a97e4f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(600, 138); ctx.quadraticCurveTo(640, 220, 612, 300); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(600, 138); ctx.quadraticCurveTo(560, 210, 584, 292); ctx.stroke();
  }
  // Door to the lamp room at the top.
  rect(ctx, 806, 84, 92, 132, '#3f5a46');
  ellipse(ctx, 816, 154, 5, 5, '#d9a441');
  ctx.fillStyle = '#e8dcc0'; ctx.fillText('lamp room', 812, 72);
  // Door down to the jetty.
  rect(ctx, 30, 330, 74, 122, '#37434d');
  ctx.fillStyle = '#e8dcc0'; ctx.fillText('down', 52, 318);
}

function paintLampRoom(ctx, s, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, H, [[0, '#0d1c2e'], [1, '#132a42']]));
  // Glass panes all around, rain outside, the sea below.
  ctx.strokeStyle = '#0a1219'; ctx.lineWidth = 12;
  for (let px = 120; px < W; px += 168) { ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px - 30, 360); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 356); ctx.lineTo(W, 356); ctx.stroke();
  rect(ctx, 0, 356, W, 144, grad(ctx, 0, 356, 0, 500, [[0, '#1d3a56'], [1, '#0c1a29']]));
  ctx.strokeStyle = 'rgba(220,238,248,0.45)';
  for (let i = 0; i < 10; i += 1) { const y = 386 + (i * 23) % 96; const x = (i * 271) % 900; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y); ctx.stroke(); }
  // The mail ship, turning away once the lamp is lit.
  const shipX = s.flags.lampLit ? 640 + Math.sin(t * 0.4) * 6 : 600;
  poly(ctx, [[shipX, 420], [shipX + 86, 420], [shipX + 72, 440], [shipX + 14, 440]], '#0d141c');
  rect(ctx, shipX + 30, 394, 28, 26, '#1c2836'); ellipse(ctx, shipX + 44, 406, 3, 3, '#ffd873');
  // The great lamp on its pedestal.
  rect(ctx, 396, 330, 168, 22, '#26343f');
  rect(ctx, 428, 252, 104, 80, '#31424e');
  if (s.flags.lampLit) {
    glowLamp(ctx, 480, 210, 260, 'rgba(255,205,100,0.55)');
    const sweep = (t * 40) % 1400 - 220;
    poly(ctx, [[480, 210], [sweep, 150], [sweep, 272]], 'rgba(255,220,130,0.20)');
  }
  rect(ctx, 436, 148, 88, 108, s.flags.lampLit ? '#ffd873' : '#1a2836');
  ctx.strokeStyle = '#0a1219'; ctx.lineWidth = 6; ctx.strokeRect(436, 148, 88, 108);
  ctx.beginPath(); ctx.moveTo(480, 148); ctx.lineTo(480, 256); ctx.stroke();
  rect(ctx, 424, 132, 112, 16, '#10181f');
  poly(ctx, [[424, 132], [536, 132], [480, 104]], '#10181f');
  if (s.flags.wickIn) rect(ctx, 472, 226, 16, 26, '#e8e2d2');
  if (s.flags.oiled) ellipse(ctx, 480, 300, 26, 8, '#d9a441');
  ctx.fillStyle = '#e8dcc0'; ctx.font = '13px Georgia, serif'; ctx.fillText('THE GREAT LAMP', 424, 386);
  rain(ctx, t + 5, 30);
}

// ------------------------------------------------------------- hotspots ----
export const SCENES = {
  cottage: {
    title: 'The Cottage',
    paint: paintCottage,
    hotspots(s) {
      const list = [
        { id: 'hearth', label: 'Hearth', x: 84, y: 250, w: 124, h: 150 },
        { id: 'window', label: 'Storm window', x: 660, y: 80, w: 190, h: 170 },
        { id: 'doorJetty', label: 'Door to the jetty', x: 868, y: 146, w: 92, h: 256 },
      ];
      if (!s.taken.key) list.push({ id: 'key', label: 'Brass key', x: 382, y: 284, w: 52, h: 52 });
      if (!s.taken.matches) list.push({ id: 'matches', label: 'Matchbox', x: 482, y: 288, w: 52, h: 52 });
      if (!s.taken.fish) list.push({ id: 'fish', label: 'Dried fish', x: 248, y: 172, w: 52, h: 52 });
      return list;
    },
  },
  jetty: {
    title: 'The Jetty',
    paint: paintJetty,
    hotspots(s) {
      const list = [
        { id: 'barrel', label: 'Oil barrel', x: 116, y: 322, w: 72, h: 108 },
        { id: 'boat', label: "Old Bram's boat", x: 388, y: 292, w: 140, h: 98 },
        { id: 'shed', label: 'Storeroom door', x: 40, y: 286, w: 76, h: 142 },
        { id: 'toCottage', label: 'Back to the cottage', x: 880, y: 420, w: 80, h: 70 },
        { id: 'toStairs', label: 'Path to the lighthouse', x: 700, y: 180, w: 180, h: 120 },
      ];
      if (!s.flags.catGone) list.push({ id: 'cat', label: 'Jetty cat', x: 232, y: 366, w: 72, h: 52 });
      else if (!s.taken.rope) list.push({ id: 'rope', label: 'Coil of rope', x: 234, y: 384, w: 52, h: 52 });
      return list;
    },
  },
  storeroom: {
    title: 'The Storeroom',
    paint: paintStoreroom,
    hotspots(s) {
      const list = [
        { id: 'shelves', label: 'Shelves', x: 70, y: 150, w: 370, h: 170 },
        { id: 'toJetty', label: 'Door to the jetty', x: 448, y: 146, w: 92, h: 264 },
        { id: 'crates', label: 'Crates', x: 92, y: 300, w: 96, h: 122 },
      ];
      if (!s.taken.oilcan && !s.taken.oilfull) list.push({ id: 'oilcan', label: 'Oil can', x: 592, y: 288, w: 52, h: 52 });
      if (!s.taken.wick) list.push({ id: 'wick', label: 'Spare wick', x: 738, y: 292, w: 52, h: 52 });
      return list;
    },
  },
  stairs: {
    title: 'The Lighthouse Stairs',
    paint: paintStairs,
    hotspots(s) {
      return [
        { id: 'beam', label: 'Overhead beam', x: 466, y: 112, w: 268, h: 36 },
        { id: 'gap', label: 'Rotted gap', x: 512, y: 296, w: 130, h: 62 },
        { id: 'lampDoor', label: 'Lamp room door', x: 802, y: 80, w: 100, h: 140 },
        { id: 'downJetty', label: 'Down to the jetty', x: 26, y: 326, w: 82, h: 126 },
        { id: 'slit', label: 'Slit window', x: 92, y: 80, w: 62, h: 128 },
      ];
    },
  },
  lamp: {
    title: 'The Lamp Room',
    paint: paintLampRoom,
    hotspots(s) {
      return [
        { id: 'lamp', label: 'The great lamp', x: 420, y: 100, w: 120, h: 240 },
        { id: 'sea', label: 'The mail ship', x: 580, y: 380, w: 140, h: 70 },
        { id: 'downStairs', label: 'Down the stairs', x: 24, y: 400, w: 110, h: 80 },
      ];
    },
  },
};

export function drawMira(ctx, x, y, facing, walkPhase, lit) {
  // Mira: a small keeper's apprentice in a yellow oilskin coat and red scarf.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const bob = Math.abs(Math.sin(walkPhase)) * 3;
  ctx.translate(0, -bob);
  poly(ctx, [[-13, 0], [-9, -52], [9, -52], [13, 0]], '#e0a92e'); // coat
  poly(ctx, [[-9, -52], [9, -52], [6, -34], [-6, -34]], '#c78f1f');
  rect(ctx, -10, -60, 20, 9, '#c0392b'); // scarf
  ellipse(ctx, 0, -70, 10, 11, '#f0c8a0'); // head
  poly(ctx, [[-11, -76], [11, -76], [7, -86], [-7, -86]], '#37586e'); // cap
  rect(ctx, -11, -78, 22, 3, '#2b4557');
  ctx.strokeStyle = '#8a5a20';
  ctx.lineWidth = 4;
  const swing = Math.sin(walkPhase) * 6;
  ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-6 - swing, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(6 + swing, 8); ctx.stroke();
  if (lit) glowLamp(ctx, 16, -46, 26, 'rgba(255,210,110,0.35)');
  ctx.restore();
}
