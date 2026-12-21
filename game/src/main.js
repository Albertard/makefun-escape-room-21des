// Meridian Lock — game logic and input. One room, three locks:
//   1. the electronic bolt  (keypad, needs the fuse; code is the stopped hour)
//   2. the chain padlock    (silver key, inside the dial safe)
//   3. the crank deadbolt   (crank handle, in the locked desk drawer)
// The brass key under the rug opens the drawer; the screwdriver inside opens
// the vent; the fuse inside the vent wakes the keypad. The note in the drawer
// points at the red books for the safe and the clock for the bolt.

import {
  W, H, ITEMS, HOTSPOTS,
  drawRoom, drawHud, drawTitle, drawKeypadModal, drawDialModal, drawNoteModal, drawEnd,
} from './room.js';
import { sfx, setMuted } from './sound.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');

const KEYPAD_CODE = '1147'; // the hour the clock hands stopped: 11:47
const DIAL_CODE = [4, 1, 8]; // the three red books, left to right
const TIME_LIMIT = 600;

function freshState() {
  return {
    screen: 'title', // title | play | win | lose
    modal: null, // null | keypad | dial | note
    inv: [],
    selected: null,
    flags: {
      rugSearched: false, brassTaken: false,
      drawerOpen: false, crankTaken: false, screwTaken: false, noteRead: false,
      ventOpen: false, fuseTaken: false, fuseIn: false,
      booksSeen: false, clockSeen: false, paintingSeen: false,
      safeOpen: false, silverTaken: false, catPetted: false,
    },
    locks: { bolt: false, chain: false, deadbolt: false },
    keypadEntry: '',
    dialValue: 0,
    dialSeq: [],
    message: 'Three locks. One room. Everything you need is here.',
    objective: 'Open all three locks before the night watch arrives',
    timeLeft: TIME_LIMIT,
    clicks: 0,
    hintsUsed: 0,
    hintStep: 0,
    score: 0,
    hover: null,
    hoverButton: null,
    hoverKey: null,
    muted: false,
    lastTickSecond: TIME_LIMIT,
  };
}

let G = freshState();
const startedAt = performance.now();
let lastFrame = performance.now();

// Screenshot poses: ?shot=title|room|keypad|win freezes a composed scene
// rendered by the game's own code, so the dossier shots are real renders.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  G.screen = 'play';
  if (shot === 'title') G.screen = 'title';
  if (shot === 'room' || shot === 'keypad' || shot === 'win') {
    G.inv = ['brassKey', 'crank', 'screwdriver', 'fuse'];
    G.selected = 'fuse';
    G.flags.rugSearched = true; G.flags.brassTaken = true;
    G.flags.drawerOpen = true; G.flags.crankTaken = true; G.flags.screwTaken = true;
    G.flags.ventOpen = true; G.flags.fuseTaken = true; G.flags.booksSeen = true;
    G.flags.clockSeen = true; G.flags.paintingSeen = true; G.flags.noteRead = true;
    G.locks.deadbolt = true;
    G.timeLeft = 437; G.clicks = 23;
    G.message = 'The crank turns with a deep clunk — deadbolt open. Two locks to go.';
    G.objective = 'Wake the keypad, and remember what the red books said';
  }
  if (shot === 'keypad') {
    G.flags.fuseIn = true;
    G.inv = ['brassKey', 'crank', 'screwdriver'];
    G.selected = null;
    G.modal = 'keypad';
    G.keypadEntry = '114';
    G.message = 'The keypad wakes, green and patient.';
  }
  if (shot === 'win') {
    G.screen = 'win';
    G.locks = { bolt: true, chain: true, deadbolt: true };
    G.flags.safeOpen = true; G.flags.silverTaken = true; G.flags.fuseIn = true;
    G.inv = ['brassKey', 'silverKey'];
    G.selected = null;
    G.timeLeft = 312; G.clicks = 41; G.hintsUsed = 1;
    G.score = 312 * 4 + 1500 - 41 * 5 - 150;
    G.message = 'Dawn, and the street below is empty.';
    G.objective = 'Escaped';
  }
}

function say(message, objective) {
  G.message = message;
  if (objective) G.objective = objective;
}

function give(itemId) {
  if (!G.inv.includes(itemId)) G.inv.push(itemId);
  G.selected = itemId;
  sfx.pickup();
}

function take(itemId) {
  G.inv = G.inv.filter((id) => id !== itemId);
  if (G.selected === itemId) G.selected = null;
}

function has(itemId) { return G.inv.includes(itemId); }

function locksOpen() {
  return [G.locks.bolt, G.locks.chain, G.locks.deadbolt].filter(Boolean).length;
}

function afterLockOpened(name) {
  sfx.lockOpen();
  const open = locksOpen();
  if (open === 3) {
    say(`${name} — that was the last one. The door stands open.`, 'Walk out into the dawn');
  } else {
    say(`${name} — ${open} of three locks open.`, open === 1 ? 'Two locks remain' : 'One lock remains');
  }
}

const HINTS = [
  () => !G.flags.rugSearched && 'Something glints under the folded corner of the rug.',
  () => !G.flags.drawerOpen && 'A small brass key fits a small brass padlock — try the desk drawer.',
  () => !G.flags.ventOpen && 'Four screws hold the vent grille. The drawer held a tool for that.',
  () => !G.flags.fuseIn && 'The keypad is dark because the fuse box beside the door is empty.',
  () => !G.locks.bolt && 'The painting says the moon keeps the hour. What hour did the clock stop at?',
  () => !G.flags.safeOpen && 'The note mentioned red books. Read their gilt numbers left to right.',
  () => !G.locks.chain && 'Cold silver opens the chain. The safe was keeping it for you.',
  () => !G.locks.deadbolt && 'A square socket by the door knob wants the crank from the drawer.',
  () => 'All three locks are open. The door is waiting.',
];

function useHint() {
  for (const hint of HINTS) {
    const line = hint();
    if (line) {
      G.hintsUsed++;
      sfx.hint();
      say(`Hint: ${line}`);
      return;
    }
  }
}

// --- Room interactions -------------------------------------------------------

function clickRug() {
  if (!G.flags.rugSearched) {
    G.flags.rugSearched = true;
    sfx.examine();
    say('Under the folded corner: a brass key, still warm from the floorboards.');
  } else if (!G.flags.brassTaken) {
    G.flags.brassTaken = true;
    give('brassKey');
    say('Taken: brass key. A gear is stamped into its bow.', 'Find what the brass key opens');
  } else {
    sfx.examine();
    say('Only dust and a very old coin you decide to leave for luck.');
  }
}

function clickDrawer() {
  if (!G.flags.drawerOpen) {
    if (has('brassKey')) {
      G.flags.drawerOpen = true;
      sfx.keyTurn();
      setTimeout(() => sfx.drawer(), 180);
      say('The brass key turns. Inside: a crank, a screwdriver, and a note.', 'Take what the drawer offers');
      G.modal = 'note';
      G.flags.noteRead = true;
    } else {
      sfx.denied();
      say('Locked, with a small brass padlock. The key must be somewhere in the room.');
    }
    return;
  }
  if (!G.flags.crankTaken) {
    G.flags.crankTaken = true;
    give('crank');
    say('Taken: door crank. Its socket is square, like the shaft by the door knob.');
  } else if (!G.flags.screwTaken) {
    G.flags.screwTaken = true;
    give('screwdriver');
    say('Taken: screwdriver. Flat head, well worn — it has opened things before.');
  } else {
    G.modal = 'note';
    sfx.examine();
    say('You read the clockmaker\'s note again.');
  }
}

function clickVent() {
  if (!G.flags.ventOpen) {
    if (has('screwdriver')) {
      G.flags.ventOpen = true;
      sfx.screw();
      say('Four screws out, and the grille swings down. Something glassy glints inside.', 'Reach into the vent');
    } else {
      sfx.examine();
      say('A vent grille, held by four flat-head screws. You need a screwdriver.');
    }
    return;
  }
  if (!G.flags.fuseTaken) {
    G.flags.fuseTaken = true;
    give('fuse');
    say('Taken: glass fuse, filament intact. Something in here runs on electricity.', 'Wake the keypad');
  } else {
    sfx.examine();
    say('The vent breathes cold air from the wall. Nothing else inside.');
  }
}

function clickFuseBox() {
  if (G.flags.fuseIn) {
    sfx.examine();
    say('The fuse hums faintly. The keypad has power now.');
  } else if (has('fuse')) {
    G.flags.fuseIn = true;
    take('fuse');
    sfx.fuseIn();
    say('The fuse clicks home and the keypad wakes, green and patient.', 'Four digits — the room remembers them');
  } else {
    sfx.examine();
    say('An empty fuse socket, and a red lamp. No wonder the keypad is dark.');
  }
}

function clickKeypad() {
  if (G.locks.bolt) {
    sfx.examine();
    say('The keypad shows OPEN. The bolt has done its part.');
  } else if (!G.flags.fuseIn) {
    sfx.denied();
    say('The keypad is dark and cold. It needs power before it needs digits.');
  } else {
    G.modal = 'keypad';
    G.keypadEntry = '';
    sfx.click();
    say('Four digits. The painting said the moon keeps the hour…');
  }
}

function keypadPress(key) {
  if (key === 'C') { G.keypadEntry = ''; sfx.click(); return; }
  if (key === '⌫') { G.keypadEntry = G.keypadEntry.slice(0, -1); sfx.click(); return; }
  if (G.keypadEntry.length >= 4) return;
  G.keypadEntry += key;
  sfx.keypadBeep(Number(key));
  if (G.keypadEntry.length === 4) {
    if (G.keypadEntry === KEYPAD_CODE) {
      G.locks.bolt = true;
      G.modal = null;
      afterLockOpened('11:47 — the stopped hour. The electronic bolt slides back');
    } else {
      sfx.denied();
      say('A flat buzz. Wrong hour. The clock has not moved — look at it again.');
      G.keypadEntry = '';
    }
  }
}

function clickSafe() {
  if (G.flags.safeOpen) {
    if (!G.flags.silverTaken) {
      G.flags.silverTaken = true;
      give('silverKey');
      say('Taken: silver key, cold and heavy. A padlock key if ever there was one.', 'The chain is waiting');
    } else {
      sfx.examine();
      say('The safe holds only ledgers and a smell of machine oil.');
    }
    return;
  }
  G.modal = 'dial';
  G.dialSeq = [];
  G.dialValue = 0;
  sfx.click();
  say('A heavy dial, numbered 0 to 9. Three numbers, left to right.');
}

function dialSet() {
  G.dialSeq.push(G.dialValue);
  sfx.dialTick();
  if (G.dialSeq.length < 3) {
    say(`The dial settles on ${G.dialValue}. ${3 - G.dialSeq.length} more.`);
    return;
  }
  if (G.dialSeq.every((n, i) => n === DIAL_CODE[i])) {
    G.flags.safeOpen = true;
    G.modal = null;
    sfx.keyTurn();
    say('4 – 1 – 8. Something deep in the safe lets go, and the door swings open.', 'Take what the safe was keeping');
  } else {
    sfx.denied();
    say('The handle refuses to turn. Wrong numbers — the red books know them.');
    G.dialSeq = [];
  }
}

function clickDoor() {
  const open = locksOpen();
  if (open === 3) {
    escape();
    return;
  }
  // Try whichever lock the selected (or carried) item fits.
  if (!G.locks.chain && has('silverKey')) {
    G.locks.chain = true;
    sfx.keyTurn();
    setTimeout(() => sfx.chainFall(), 220);
    afterLockOpened('The silver key turns and the chain slithers to the floor');
    return;
  }
  if (!G.locks.deadbolt && has('crank')) {
    G.locks.deadbolt = true;
    sfx.crank();
    afterLockOpened('The crank turns with a deep clunk — deadbolt open');
    return;
  }
  sfx.denied();
  const missing = [];
  if (!G.locks.bolt) missing.push('the keypad bolt');
  if (!G.locks.chain) missing.push('the chain padlock');
  if (!G.locks.deadbolt) missing.push('the crank deadbolt');
  say(`The door barely rattles. Still holding: ${missing.join(', ')}.`);
}

function escape() {
  G.screen = 'win';
  G.score = Math.max(100, Math.round(G.timeLeft) * 4 + 1500 - G.clicks * 5 - G.hintsUsed * 150);
  sfx.doorCreak();
  setTimeout(() => sfx.win(), 450);
  say('Dawn, and the street below is empty. You are out.', 'Escaped');
}

function examine(id) {
  sfx.examine();
  if (id === 'clock') {
    G.flags.clockSeen = true;
    say('The pendulum still swings, but the hands stopped at 11:47. Eleven forty-seven…');
  } else if (id === 'painting') {
    G.flags.paintingSeen = true;
    say('Eight moons in two rows, and a caption: "the moon keeps the hour".');
  } else if (id === 'books') {
    G.flags.booksSeen = true;
    say('Among the spines, three red books carry gilt numbers: 4, then 1, then 8.');
  } else if (id === 'window') {
    say('Rain on the glass, rooftops below, one lit window. Too high to climb, too wet to try.');
  } else if (id === 'desk') {
    say('Gears, papers, a cooling teacup. The middle drawer is the interesting part.');
  } else if (id === 'cat') {
    if (!G.flags.catPetted) {
      G.flags.catPetted = true;
      say('Miso opens one eye, judges you harmless, and goes back to sleep.');
    } else {
      say('Miso is dreaming of something with feathers. Best not to disturb her.');
    }
  } else if (id === 'plant') {
    say('A fern, thriving on neglect. Nothing hidden in the pot but soil.');
  }
}

function clickHotspot(id) {
  G.clicks++;
  if (id === 'rug') clickRug();
  else if (id === 'drawer') clickDrawer();
  else if (id === 'vent') clickVent();
  else if (id === 'fusebox') clickFuseBox();
  else if (id === 'keypad') clickKeypad();
  else if (id === 'safe') clickSafe();
  else if (id === 'door') clickDoor();
  else examine(id);
}

// --- Input -------------------------------------------------------------------

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

const BUTTONS = [
  { id: 'hint', x: 1032, y: 8, w: 76, h: 28 },
  { id: 'sound', x: 1114, y: 8, w: 76, h: 28 },
  { id: 'restart', x: 1196, y: 8, w: 76, h: 28 },
];

function keypadKeyAt(x, y) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  for (let i = 0; i < keys.length; i++) {
    const kx = 530 + (i % 3) * 78, ky = 312 + Math.floor(i / 3) * 52;
    if (inside(x, y, { x: kx, y: ky, w: 64, h: 42 })) return keys[i];
  }
  return null;
}

function dialButtonAt(x, y) {
  const ids = ['dialMinus', 'dialSet', 'dialPlus'];
  for (let i = 0; i < 3; i++) {
    if (inside(x, y, { x: 466 + i * 122, y: 500, w: 112, h: 40 })) return ids[i];
  }
  // Clicking a number on the dial face turns straight to it.
  const cx = 640, cy = 336, r = 92;
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    const nx = cx + Math.sin(a) * (r - 24), ny = cy - Math.cos(a) * (r - 24);
    if (Math.hypot(x - nx, y - ny) <= 20) return `dialNum${i}`;
  }
  return null;
}

function inventoryAt(x, y) {
  for (let i = 0; i < G.inv.length; i++) {
    if (inside(x, y, { x: 132 + i * 168, y: 664, w: 156, h: 48 })) return G.inv[i];
  }
  return null;
}

function restart() {
  const muted = G.muted;
  G = freshState();
  G.muted = muted;
  G.screen = 'play';
  sfx.click();
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toCanvas(event);
  G.hoverButton = BUTTONS.find((b) => inside(x, y, b))?.id ?? null;
  if (G.modal === 'keypad') G.hoverKey = keypadKeyAt(x, y);
  else if (G.modal === 'dial') G.hoverKey = dialButtonAt(x, y);
  else G.hoverKey = null;
  G.hover = G.screen === 'play' && !G.modal
    ? HOTSPOTS.find((s) => inside(x, y, s))?.id ?? null
    : null;
  canvas.style.cursor = (G.hover || G.hoverButton || G.hoverKey || inventoryAt(x, y)) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toCanvas(event);
  if (G.screen === 'title') {
    if (inside(x, y, { x: 490, y: 480, w: 300, h: 48 })) { G.screen = 'play'; sfx.click(); }
    return;
  }
  if (G.screen === 'win' || G.screen === 'lose') {
    if (inside(x, y, { x: 490, y: 488, w: 300, h: 44 })) restart();
    return;
  }
  const button = BUTTONS.find((b) => inside(x, y, b));
  if (button) {
    if (button.id === 'hint') useHint();
    else if (button.id === 'restart') restart();
    else { G.muted = !G.muted; setMuted(G.muted); if (!G.muted) sfx.click(); }
    return;
  }
  if (G.modal === 'note') { G.modal = null; sfx.click(); return; }
  if (G.modal === 'keypad') {
    const key = keypadKeyAt(x, y);
    if (key) keypadPress(key);
    else if (!inside(x, y, { x: 470, y: 150, w: 340, h: 400 })) G.modal = null;
    return;
  }
  if (G.modal === 'dial') {
    const btn = dialButtonAt(x, y);
    if (btn === 'dialMinus') { G.dialValue = (G.dialValue + 9) % 10; sfx.dialTick(); }
    else if (btn === 'dialPlus') { G.dialValue = (G.dialValue + 1) % 10; sfx.dialTick(); }
    else if (btn === 'dialSet') dialSet();
    else if (btn?.startsWith('dialNum')) { G.dialValue = Number(btn.slice(7)); sfx.dialTick(); }
    else if (!inside(x, y, { x: 430, y: 140, w: 420, h: 420 })) G.modal = null;
    return;
  }
  const item = inventoryAt(x, y);
  if (item) {
    G.selected = G.selected === item ? null : item;
    sfx.click();
    say(`${ITEMS[item].name} — ${ITEMS[item].hint}`);
    return;
  }
  const spot = HOTSPOTS.find((s) => inside(x, y, s));
  if (spot) clickHotspot(spot.id);
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (G.screen === 'title' && (key === 'Enter' || key === ' ')) { G.screen = 'play'; sfx.click(); return; }
  if ((G.screen === 'win' || G.screen === 'lose') && (key === 'Enter' || key === 'r' || key === 'R')) { restart(); return; }
  if (G.screen !== 'play') return;
  if (key === 'Escape') { G.modal = null; return; }
  if (G.modal === 'note') { G.modal = null; return; }
  if (G.modal === 'keypad') {
    if (/^[0-9]$/.test(key)) keypadPress(key);
    else if (key === 'Backspace') keypadPress('⌫');
    else if (key === 'c' || key === 'C') keypadPress('C');
    return;
  }
  if (G.modal === 'dial') {
    if (key === 'ArrowLeft' || key === 'ArrowDown') { G.dialValue = (G.dialValue + 9) % 10; sfx.dialTick(); }
    else if (key === 'ArrowRight' || key === 'ArrowUp') { G.dialValue = (G.dialValue + 1) % 10; sfx.dialTick(); }
    else if (/^[0-9]$/.test(key)) { G.dialValue = Number(key); sfx.dialTick(); }
    else if (key === 'Enter') dialSet();
    return;
  }
  if (key === 'h' || key === 'H') useHint();
  else if (key === 'm' || key === 'M') { G.muted = !G.muted; setMuted(G.muted); }
  else if (key === 'r' || key === 'R') restart();
});

// --- Main loop ---------------------------------------------------------------

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = shot ? 12.5 : (now - startedAt) / 1000;
  if (G.screen === 'play' && !shot) {
    G.timeLeft -= dt;
    const second = Math.ceil(G.timeLeft);
    if (second !== G.lastTickSecond) {
      G.lastTickSecond = second;
      if (second <= 30 && second > 0) sfx.tick();
    }
    if (G.timeLeft <= 0) {
      G.timeLeft = 0;
      G.screen = 'lose';
      G.modal = null;
      sfx.lose();
      say('Lanterns on the stairs. The night watch has arrived.', 'Caught');
    }
  }
  drawRoom(ctx, G, t);
  drawHud(ctx, G);
  if (G.screen === 'title') drawTitle(ctx, G, t);
  else if (G.screen === 'win' || G.screen === 'lose') drawEnd(ctx, G, t);
  else if (G.modal === 'keypad') drawKeypadModal(ctx, G);
  else if (G.modal === 'dial') drawDialModal(ctx, G);
  else if (G.modal === 'note') drawNoteModal(ctx);
  if (!shot) requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
