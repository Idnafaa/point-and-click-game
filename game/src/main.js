// The Lighthouse Keeper's Last Night — engine and story logic.
// A classic point-and-click: click a hotspot and Mira walks to it and acts;
// click an inventory item to select it, then a hotspot to use it there.
// The canvas is 960 x 640: a 960 x 500 painted scene, a dialogue bar and an
// inventory strip. Everything runs offline from static files.
import { ITEMS, SCENES, W, H, drawItemIcon, drawMira } from './scenes.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const DIALOGUE_Y = 500;
const INV_Y = 556;

function freshState() {
  return {
    scene: 'cottage',
    inv: [],
    taken: {},
    flags: {},
    selected: null,
    dialogue: 'The great lamp has gone dark — and the mail ship is due past the reef at midnight. I have to relight it.',
    speaker: 'Mira',
    miraX: 300,
    miraTarget: 300,
    facing: 1,
    walkPhase: 0,
    hover: null,
    startedAt: Date.now(),
    moves: 0,
    finished: false,
  };
}

let S = freshState();

function say(text, speaker = 'Mira') {
  S.dialogue = text;
  S.speaker = speaker;
  status.textContent = `${speaker}: ${text}`;
}

function give(id) {
  if (!S.inv.includes(id)) S.inv.push(id);
  S.taken[id] = true;
}

function removeItem(id) {
  S.inv = S.inv.filter((x) => x !== id);
  if (S.selected === id) S.selected = null;
}

function has(id) { return S.inv.includes(id); }

const HINTS = [
  () => !S.taken.key ? 'First: the brass key on the cottage table, and the matchbox beside it.' : null,
  () => !S.taken.fish ? 'The dried fish on the pantry hook might interest a certain cat.' : null,
  () => !S.flags.catGone ? 'The jetty cat is sitting on the rope I need. Cats trade for fish.' : null,
  () => !S.taken.rope ? 'With the cat fed, the coil of rope on the jetty is mine to take.' : null,
  () => !S.flags.shedOpen ? 'The storeroom door on the jetty takes the brass key.' : null,
  () => !S.taken.oilcan && !S.taken.oilfull && !S.flags.oiled ? 'In the storeroom: the oil can and the spare wick, both on the bench.' : null,
  () => !S.taken.wick && !S.flags.wickIn ? 'The spare wick is on the storeroom bench.' : null,
  () => has('oilcan') ? 'The oil barrel on the jetty will fill this can.' : null,
  () => !S.flags.ropeTied ? 'The stairs have a rotted gap. A rope on the overhead beam would swing me across.' : null,
  () => !S.flags.wickIn ? 'In the lamp room: the spare wick goes into the great lamp first.' : null,
  () => !S.flags.oiled ? 'Now pour the full oil can into the great lamp.' : null,
  () => !S.flags.lampLit ? 'Wick in, oil in — one match, Mira. One match.' : null,
];

function hint() {
  for (const h of HINTS) { const t = h(); if (t) return t; }
  return 'The lamp is lit and the ship is safe. Gull Rock can sleep now.';
}

function go(scene, x) {
  S.scene = scene;
  S.miraX = x;
  S.miraTarget = x;
  S.selected = null;
  sfx.door();
}

function finishGame() {
  S.flags.lampLit = true;
  S.finished = true;
  sfx.lit();
  const mins = Math.max(1, Math.round((Date.now() - S.startedAt) / 60000));
  say(`There — LIGHT! The beam sweeps the reef, and the mail ship turns safe for harbour. Gull Rock is lit again. (Finished in ${mins} min, ${S.moves} actions.)`, 'Mira');
}

// -------------------------------------------------------------- rendering --
function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = trial;
  }
  if (line !== '') ctx.fillText(line, x, yy);
}

function drawUI(t) {
  const scene = SCENES[S.scene];
  // Hotspot hints: a soft pulsing outline and the hovered label.
  for (const hot of scene.hotspots(S)) {
    const pulse = 0.35 + 0.2 * Math.sin(t * 3 + hot.x);
    ctx.strokeStyle = `rgba(255,220,130,${S.hover === hot ? 0.95 : pulse})`;
    ctx.lineWidth = S.hover === hot ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(hot.x, hot.y, hot.w, hot.h, 8);
    ctx.stroke();
    if (S.hover === hot) {
      ctx.fillStyle = 'rgba(10,16,22,0.85)';
      const label = S.selected ? `Use ${ITEMS[S.selected].name} on ${hot.label}` : hot.label;
      ctx.font = '15px Georgia, serif';
      const tw = ctx.measureText(label).width + 20;
      const lx = Math.min(W - tw - 6, Math.max(6, hot.x + hot.w / 2 - tw / 2));
      ctx.fillRect(lx, Math.max(6, hot.y - 32), tw, 24);
      ctx.fillStyle = '#ffe9b0';
      ctx.fillText(label, lx + 10, Math.max(22, hot.y - 15));
    }
  }
  drawMira(ctx, S.miraX, 452, S.facing, S.walkPhase, S.flags.lampLit);
  // Scene title.
  ctx.fillStyle = 'rgba(10,16,22,0.55)';
  ctx.fillRect(0, 0, W, 30);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`The Lighthouse Keeper's Last Night — ${scene.title}`, 14, 20);
  ctx.textAlign = 'right';
  ctx.fillText('H: hint · Esc: put item back · R: restart', W - 14, 20);
  ctx.textAlign = 'left';
  // Dialogue bar.
  ctx.fillStyle = '#141d27';
  ctx.fillRect(0, DIALOGUE_Y, W, INV_Y - DIALOGUE_Y);
  ctx.fillStyle = '#ffd873';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(S.speaker, 16, DIALOGUE_Y + 22);
  ctx.fillStyle = '#f2ead6';
  ctx.font = '16px Georgia, serif';
  wrapText(S.dialogue, 70, DIALOGUE_Y + 22, W - 86, 19);
  // Inventory strip.
  ctx.fillStyle = '#0d141c';
  ctx.fillRect(0, INV_Y, W, 640 - INV_Y);
  ctx.fillStyle = '#8fa6b8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('INVENTORY', 16, INV_Y + 20);
  S.inv.forEach((id, i) => {
    const x = 16 + i * 76;
    const y = INV_Y + 26;
    ctx.fillStyle = S.selected === id ? '#3d5a74' : '#1c2836';
    ctx.beginPath(); ctx.roundRect(x, y, 64, 52, 8); ctx.fill();
    ctx.strokeStyle = S.selected === id ? '#ffd873' : '#31424e';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.translate(x + 10, y + 4); drawItemIcon(ctx, id, 0, 0); ctx.restore();
  });
  if (S.inv.length === 0) {
    ctx.fillStyle = '#5a6d7d'; ctx.font = '14px Georgia, serif';
    ctx.fillText('(empty — click things in the scene to pick them up)', 16, INV_Y + 58);
  }
  if (S.finished) {
    ctx.fillStyle = 'rgba(8,12,18,0.72)';
    ctx.fillRect(230, 150, 500, 170);
    ctx.strokeStyle = '#ffd873'; ctx.lineWidth = 3; ctx.strokeRect(230, 150, 500, 170);
    ctx.fillStyle = '#ffd873'; ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT IS LIT', 480, 205);
    ctx.fillStyle = '#f2ead6'; ctx.font = '17px Georgia, serif';
    ctx.fillText('The mail ship passes the reef safely.', 480, 240);
    ctx.fillText('Thank you for keeping the light. Press R to play again.', 480, 268);
    ctx.textAlign = 'left';
  }
}

// Fix the dialogue wrap: draw it in the bar with real line height.
const baseDrawUI = drawUI;

// ---------------------------------------------------------------- input ----
function scenePos(evt) {
  const r = canvas.getBoundingClientRect();
  return { x: (evt.clientX - r.left) * (canvas.width / r.width), y: (evt.clientY - r.top) * (canvas.height / r.height) };
}

function hotspotAt(x, y) {
  const list = SCENES[S.scene].hotspots(S);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

let pending = null;

canvas.addEventListener('mousemove', (evt) => {
  const p = scenePos(evt);
  S.hover = p.y < DIALOGUE_Y ? hotspotAt(p.x, p.y) : null;
  canvas.style.cursor = S.hover ? 'pointer' : 'default';
});

canvas.addEventListener('click', (evt) => {
  const p = scenePos(evt);
  sfx.click();
  if (p.y >= INV_Y) {
    pending = null; // choosing an item cancels a walk in progress
    const idx = Math.floor((p.x - 16) / 76);
    if (idx >= 0 && idx < S.inv.length && p.x - 16 - idx * 76 <= 64) {
      const id = S.inv[idx];
      if (S.selected === id) { say(ITEMS[id].examine); S.selected = null; }
      else { S.selected = id; say(`${ITEMS[id].name} — now click where to use it. (Click it again to just look at it.)`); }
    }
    return;
  }
  if (p.y >= DIALOGUE_Y) return;
  const hot = hotspotAt(p.x, p.y);
  if (hot) {
    S.miraTarget = Math.min(920, Math.max(40, hot.x + hot.w / 2));
    S.facing = S.miraTarget >= S.miraX ? 1 : -1;
    pending = hot;
  } else {
    S.miraTarget = p.x;
    S.facing = p.x >= S.miraX ? 1 : -1;
    pending = null;
  }
});

window.addEventListener('keydown', (evt) => {
  if (evt.key === 'Escape') { S.selected = null; say('I put that back in my pocket.'); }
  else if (evt.key === 'h' || evt.key === 'H') { say(hint(), 'Hint'); }
  else if (evt.key === 'r' || evt.key === 'R') { S = freshState(); pending = null; say('A new night begins. The lamp is dark and the ship is coming.'); }
});

// ----------------------------------------------------------------- loop ----
function frame(nowMs) {
  const t = nowMs / 1000;
  // Walk toward the target, then act.
  const dx = S.miraTarget - S.miraX;
  if (Math.abs(dx) > 4) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 5.2);
    S.miraX += step;
    S.walkPhase += 0.32;
    if (Math.floor(S.walkPhase * 2) % 4 === 0) sfx.step();
  } else if (pending) {
    const hot = pending;
    pending = null;
    act(hot);
  }
  const scene = SCENES[S.scene];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  scene.paint(ctx, S, t);
  baseDrawUI(t);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------- screenshot staging --
// ?shot=cottage|jetty|storeroom|stairs|lamp|end stages a real mid-game state
// (real inventory, real dialogue) so screenshots are honest renders.
function stageShot(name) {
  if (name === 'jetty') {
    S.scene = 'jetty'; give('key'); give('fish'); S.miraX = 480;
    say('The cat is sitting on the rope I need. Perhaps a dried fish would trade…');
  } else if (name === 'storeroom') {
    S.scene = 'storeroom'; S.flags.shedOpen = true; give('key'); give('rope'); S.miraX = 300;
    say('The oil can and a spare wick, right here on the bench. Just what the lamp needs.');
  } else if (name === 'stairs') {
    S.scene = 'stairs'; give('oilfull'); give('wick'); S.taken.oilcan = true; S.miraX = 300;
    say('The middle steps are rotted through. The beam, and a rope, would swing me across.');
  } else if (name === 'lamp' || name === 'end') {
    S.scene = 'lamp'; S.flags.ropeTied = true; S.flags.wickIn = true; S.flags.oiled = true;
    give('matches'); S.miraX = 330;
    if (name === 'end') { S.flags.lampLit = true; S.finished = true; say('There — LIGHT! The beam sweeps the reef, and the mail ship turns safe for harbour.'); }
    else say('Wick in, oil in. Everything is ready. One match, Mira.');
  } else {
    give('key'); give('matches'); S.miraX = 300;
  }
  let painted = 0;
  function paint() {
    const scene = SCENES[S.scene];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    scene.paint(ctx, S, 1.25);
    baseDrawUI(1.25);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

const params = new URLSearchParams(window.location.search);
if (params.get('shot')) stageShot(params.get('shot'));
else requestAnimationFrame(frame);

// ------------------------------------------------------------ interactions --
function useSelectedOn(hot) {
  const item = S.selected;
  const id = hot.id;
  // The lamp, step by step.
  if (id === 'lamp' && item === 'wick') { S.flags.wickIn = true; removeItem('wick'); sfx.pickup(); say('The fresh wick seats into the burner with a soft click. Now it needs oil.'); return true; }
  if (id === 'lamp' && item === 'oilfull') { S.flags.oiled = true; removeItem('oilfull'); sfx.pour(); say('Oil glugs into the reservoir, dark gold. Now — a match, and Gull Rock shines again.'); return true; }
  if (id === 'lamp' && item === 'matches') {
    if (S.flags.wickIn && S.flags.oiled) { sfx.strike(); finishGame(); }
    else if (!S.flags.wickIn) say('Strike a match now and it just burns my fingers. The lamp needs a wick first.');
    else say('A dry wick will not catch. The lamp needs oil first.');
    return true;
  }
  if (id === 'lamp' && item === 'oilcan') { say('The can is empty. The jetty barrel still has lamp oil in it.'); return true; }
  // Cat trade.
  if (id === 'cat' && item === 'fish') {
    removeItem('fish'); S.flags.catGone = true; sfx.meow();
    say('The cat takes the fish delicately, drags it behind the barrel, and leaves the rope coil all to me.', 'Mira');
    return true;
  }
  // Filling the can.
  if (id === 'barrel' && item === 'oilcan') {
    removeItem('oilcan'); give('oilfull'); S.taken.oilfull = true; sfx.pour();
    say('The barrel tap coughs, then runs clear gold. A full can of lamp oil.');
    return true;
  }
  // Unlocking the storeroom.
  if (id === 'shed' && item === 'key') {
    S.flags.shedOpen = true; sfx.unlock(); say('The brass key turns with a clunk. The storeroom is open.');
    return true;
  }
  // Tying the rope.
  if ((id === 'beam' || id === 'gap') && item === 'rope') {
    S.flags.ropeTied = true; removeItem('rope'); sfx.swing();
    say('I loop the rope over the beam and knot it twice. That will swing me across the gap.');
    return true;
  }
  if (id === 'cat') { say('The cat looks at that, then back at me. It wants a proper trade. Fish, probably.'); return true; }
  say(`The ${ITEMS[item].name.toLowerCase()} does not help with the ${hot.label.toLowerCase()}.`);
  sfx.error();
  return true;
}

function act(hot) {
  S.moves += 1;
  // An already-unlocked storeroom door is a way through, not a puzzle: walk
  // in even while an item is still selected.
  if (hot.id === 'shed' && S.flags.shedOpen) {
    S.selected = null;
    go('storeroom', 480);
    say('The storeroom smells of tar, rope and lamp oil. Everything a lighthouse keeps, it keeps here.');
    return;
  }
  if (S.selected) { useSelectedOn(hot); return; }
  const id = hot.id;
  switch (id) {
    case 'key': give('key'); sfx.pickup(); say('The brass key to the storeroom. Grandad kept it polished for forty years.'); break;
    case 'matches': give('matches'); sfx.pickup(); say('A full box of dry matches. Tonight, these are treasure.'); break;
    case 'fish': give('fish'); sfx.pickup(); say('A dried fish. I was saving it for soup — but the cat on the jetty has other ideas, perhaps.'); break;
    case 'rope': give('rope'); sfx.pickup(); say('A good coil of tarred rope. Heavy enough to swing on.'); break;
    case 'oilcan': give('oilcan'); sfx.pickup(); say('The lamp oil can — empty, of course. The barrel on the jetty should still have oil.'); break;
    case 'wick': give('wick'); sfx.pickup(); say('A spare wick, trimmed and ready. The great lamp eats these.'); break;
    case 'hearth': say('The fire is low but kind. Not tonight, old friend — the lamp comes first.'); break;
    case 'window': sfx.thunder(); say('Rain like gravel on the glass, and out there — a ship’s light, already close to the reef.'); break;
    case 'doorJetty': go('jetty', 830); say('The wind nearly takes the door. The jetty is slick with rain.'); break;
    case 'toCottage': go('cottage', 800); say('Back inside, out of the rain — just for a moment.'); break;
    case 'cat': say('The jetty cat sits on the rope coil like it owns it. It does, until fish is offered.'); break;
    case 'barrel': say(has('oilcan') ? 'Use the empty oil can on the barrel to fill it.' : 'A barrel of lamp oil, half full. I need the can from the storeroom to carry it.'); break;
    case 'boat': say('Old Bram is asleep in the harbour inn. His boat knocks against the piles, patient as ever.', 'Mira'); break;
    case 'shed':
      if (S.flags.shedOpen) { go('storeroom', 480); say('The storeroom smells of tar, rope and lamp oil. Everything a lighthouse keeps, it keeps here.'); }
      else say('Locked. The padlock wants the brass key from the cottage table.');
      break;
    case 'toJetty': go('jetty', 110); say('Back out into the weather.'); break;
    case 'shelves': say('Jars of nails, tins of paint, forty years of “might be useful”. The useful things are on the bench.'); break;
    case 'crates': say('Crates of spare glass chimneys — all cracked. The lamp will have to shine bare tonight.'); break;
    case 'toStairs': go('stairs', 120); say('The tower stairs. One hundred and twelve steps, and one rotten gap I know too well.'); break;
    case 'downJetty': go('jetty', 720); say('Down again, into the rain.'); break;
    case 'beam': say(S.flags.ropeTied ? 'The rope holds fast. Across I go.' : 'A good oak beam, right over the gap. If only I had a rope to tie to it…'); break;
    case 'gap':
      if (S.flags.ropeTied) say('I swing across, boots scraping the far step. Across!');
      else say('The middle steps are rotted through — a two-metre drop onto stone. I need a rope and that beam.');
      break;
    case 'lampDoor':
      if (S.flags.ropeTied) { go('lamp', 200); say('The lamp room. The great lens looms in the dark, cold as a cathedral window.'); }
      else say('The lamp room is up there — past the rotted gap. The beam and a rope would get me across.');
      break;
    case 'slit': sfx.thunder(); say('Through the slit: the ship’s light, and the reef’s white teeth between us. Hurry, Mira.'); break;
    case 'lamp':
      if (S.flags.lampLit) say('The great lamp burns steady and gold. Below, the ship answers with three blasts of her horn.');
      else if (!S.flags.wickIn) say('The burner is empty — the old wick burned to ash. A spare wick lives in the storeroom.');
      else if (!S.flags.oiled) say('The wick is in. The reservoir is dry: it needs the full oil can.');
      else say('Wick in, oil in. Everything is ready. One match, Mira.');
      break;
    case 'sea': say(S.flags.lampLit ? 'The mail ship turns for harbour, safe past the reef. All those letters will arrive dry.' : 'The mail ship, steering straight for the reef in the dark. She trusts this light. Light it.'); break;
    case 'downStairs': go('stairs', 800); say('Down the iron steps, carefully.'); break;
    default: say('Nothing to do there.');
  }
}
