// Meridian Lock — all of the room's art is drawn here with plain canvas paths:
// one clockmaker's workshop in a single frame, moonlit window, stopped clock,
// bookshelf with three red books, desk, safe with a dial, fuse box, and a door
// held by three different locks. No images, no fonts, no network.

export const W = 1280;
export const H = 720;

export const ITEMS = {
  brassKey: { name: 'Brass key', hint: 'Small, warm, stamped with a gear.' },
  crank: { name: 'Door crank', hint: 'Square socket. It wants a square shaft.' },
  screwdriver: { name: 'Screwdriver', hint: 'Flat head, well worn.' },
  fuse: { name: 'Glass fuse', hint: 'Intact filament. 10 amps.' },
  silverKey: { name: 'Silver key', hint: 'Cold and heavy. A padlock key.' },
};

// Clickable regions of the room, in canvas coordinates. Order matters:
// earlier entries win when regions overlap.
export const HOTSPOTS = [
  { id: 'keypad', x: 1024, y: 252, w: 62, h: 96, label: 'Keypad' },
  { id: 'fusebox', x: 1028, y: 384, w: 58, h: 78, label: 'Fuse box' },
  { id: 'door', x: 858, y: 148, w: 152, h: 374, label: 'The door — three locks' },
  { id: 'safe', x: 648, y: 392, w: 140, h: 130, label: 'Iron safe' },
  { id: 'books', x: 664, y: 150, w: 124, h: 232, label: 'Bookshelf' },
  { id: 'clock', x: 508, y: 82, w: 128, h: 238, label: 'Stopped clock' },
  { id: 'painting', x: 372, y: 116, w: 112, h: 148, label: 'Painting: moon phases' },
  { id: 'window', x: 222, y: 108, w: 126, h: 226, label: 'Window' },
  { id: 'drawer', x: 300, y: 442, w: 176, h: 58, label: 'Desk drawer' },
  { id: 'desk', x: 238, y: 392, w: 300, h: 132, label: 'Work desk' },
  { id: 'vent', x: 96, y: 428, w: 92, h: 74, label: 'Wall vent' },
  { id: 'rug', x: 430, y: 548, w: 360, h: 92, label: 'Rug' },
  { id: 'cat', x: 1086, y: 540, w: 130, h: 84, label: 'Miso the cat' },
  { id: 'plant', x: 806, y: 428, w: 52, h: 96, label: 'Fern' },
];

const INK = '#f3e7cf';
const GOLD = '#d9a441';
const DIM = '#b8a888';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function text(c, str, x, y, size, color = INK, align = 'left', weight = '600', font = 'Georgia, serif') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

// Deterministic pseudo-random from a seed, so dust and stars never flicker
// between frames and screenshot poses render identically every time.
function seeded(n) {
  let s = n * 2654435761 % 4294967296;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

export function drawItemIcon(c, id, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineCap = 'round';
  if (id === 'brassKey' || id === 'silverKey') {
    const col = id === 'brassKey' ? '#e3b34e' : '#cfd6dd';
    c.strokeStyle = col; c.lineWidth = 5;
    c.beginPath(); c.arc(-14, 0, 10, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(-4, 0); c.lineTo(24, 0); c.stroke();
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(16, 0); c.lineTo(16, 9); c.moveTo(24, 0); c.lineTo(24, 12); c.stroke();
    if (id === 'brassKey') { c.fillStyle = col; c.beginPath(); c.arc(-14, 0, 3, 0, Math.PI * 2); c.fill(); }
  } else if (id === 'crank') {
    c.strokeStyle = '#b87333'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-22, 12); c.lineTo(2, 12); c.lineTo(2, -12); c.lineTo(24, -12); c.stroke();
    c.fillStyle = '#8a5426'; rr(c, 16, -18, 16, 12, 5); c.fill();
    c.strokeStyle = '#5d3a17'; c.lineWidth = 3; c.strokeRect(-28, 6, 12, 12);
  } else if (id === 'screwdriver') {
    c.strokeStyle = '#c8ccd2'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-4, 4); c.lineTo(26, -14); c.stroke();
    c.fillStyle = '#a63d2f'; rr(c, -28, 2, 26, 13, 6); c.fill();
    c.fillStyle = '#7e2b20'; rr(c, -24, 5, 4, 7, 2); c.fill(); rr(c, -16, 5, 4, 7, 2); c.fill();
  } else if (id === 'fuse') {
    c.fillStyle = 'rgba(190,225,235,.55)'; rr(c, -22, -8, 44, 16, 7); c.fill();
    c.strokeStyle = '#e8b64c'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-22, 0); c.lineTo(-6, 0); c.lineTo(0, -5); c.lineTo(6, 0); c.lineTo(22, 0); c.stroke();
    c.fillStyle = '#9aa3ab'; rr(c, -28, -9, 8, 18, 3); c.fill(); rr(c, 20, -9, 8, 18, 3); c.fill();
  }
  c.restore();
}

function drawWalls(c) {
  // Back wall with diamond wallpaper, side walls in perspective, ceiling beam.
  c.fillStyle = grad(c, 0, 44, 0, 530, [[0, '#3d4a4a'], [1, '#2c3838']]);
  c.fillRect(180, 44, 920, 482);
  c.save();
  c.beginPath(); c.rect(180, 44, 920, 482); c.clip();
  c.strokeStyle = 'rgba(217,164,65,.13)'; c.lineWidth = 1.5;
  for (let x = 140; x < 1160; x += 56) {
    for (let y = 60; y < 540; y += 56) {
      c.beginPath();
      c.moveTo(x, y - 18); c.lineTo(x + 18, y); c.lineTo(x, y + 18); c.lineTo(x - 18, y);
      c.closePath(); c.stroke();
      c.fillStyle = 'rgba(217,164,65,.16)';
      c.beginPath(); c.arc(x, y, 2.2, 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();
  // Wainscot
  c.fillStyle = '#4a3421'; c.fillRect(180, 452, 920, 74);
  c.fillStyle = '#5d422a'; c.fillRect(180, 452, 920, 8);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  for (let x = 212; x < 1080; x += 92) c.strokeRect(x, 468, 68, 44);
  // Left and right walls
  c.fillStyle = grad(c, 0, 44, 180, 44, [[0, '#232d2d'], [1, '#33403f']]);
  c.beginPath(); c.moveTo(0, 44); c.lineTo(180, 44); c.lineTo(180, 526); c.lineTo(0, 656); c.closePath(); c.fill();
  c.fillStyle = grad(c, 1100, 44, 1280, 44, [[0, '#33403f'], [1, '#202a2a']]);
  c.beginPath(); c.moveTo(1100, 44); c.lineTo(1280, 44); c.lineTo(1280, 656); c.lineTo(1100, 526); c.closePath(); c.fill();
  // Floorboards
  c.fillStyle = grad(c, 0, 526, 0, 656, [[0, '#5a3d24'], [1, '#3c2817']]);
  c.beginPath(); c.moveTo(180, 526); c.lineTo(1100, 526); c.lineTo(1280, 656); c.lineTo(0, 656); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const bx = 180 + i * 92;
    c.beginPath(); c.moveTo(bx, 526); c.lineTo(bx + (bx - 640) * 0.42, 656); c.stroke();
  }
  for (const fy of [552, 584, 620]) { c.beginPath(); c.moveTo(0, fy); c.lineTo(1280, fy); c.stroke(); }
  c.fillStyle = 'rgba(255,214,150,.06)'; c.fillRect(180, 526, 920, 10);
}

function drawWindow(c, t) {
  const x = 222, y = 108, w = 126, h = 226;
  c.fillStyle = '#2a1c10'; rr(c, x - 8, y - 8, w + 16, h + 16, 6); c.fill();
  const sky = grad(c, x, y, x, y + h, [[0, '#101c33'], [0.7, '#1b2c47'], [1, '#24365a']]);
  c.fillStyle = sky; c.fillRect(x, y, w, h);
  const rnd = seeded(7);
  c.fillStyle = '#e8eef7';
  for (let i = 0; i < 42; i++) {
    const sx = x + rnd() * w, sy = y + rnd() * h * 0.8;
    c.globalAlpha = 0.35 + rnd() * 0.65;
    c.fillRect(sx, sy, 2, 2);
  }
  c.globalAlpha = 1;
  // Moon, nearly full, with a thin cloud crossing it.
  const mx = x + 88, my = y + 52;
  const glow = c.createRadialGradient(mx, my, 4, mx, my, 58);
  glow.addColorStop(0, 'rgba(240,240,210,.5)'); glow.addColorStop(1, 'rgba(240,240,210,0)');
  c.fillStyle = glow; c.fillRect(mx - 58, my - 58, 116, 116);
  c.fillStyle = '#f2ecd4'; c.beginPath(); c.arc(mx, my, 21, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(190,185,160,.55)';
  c.beginPath(); c.arc(mx - 7, my - 4, 4.5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(mx + 6, my + 8, 3.4, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(24,36,58,.72)';
  const drift = Math.sin(t * 0.07) * 10;
  c.beginPath(); c.ellipse(mx - 6 + drift, my + 10, 34, 9, 0, 0, Math.PI * 2); c.fill();
  // Rooftops below
  c.fillStyle = '#0d1524';
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x, y + h - 34); c.lineTo(x + 30, y + h - 52); c.lineTo(x + 58, y + h - 34);
  c.lineTo(x + 84, y + h - 46); c.lineTo(x + w, y + h - 30); c.lineTo(x + w, y + h);
  c.closePath(); c.fill();
  c.fillStyle = '#ffca7a';
  for (const [wx, wy] of [[18, 196], [44, 208], [96, 200], [70, 214]]) c.fillRect(x + wx, y + wy, 5, 7);
  // Rain streaks on the glass
  c.strokeStyle = 'rgba(180,205,235,.4)'; c.lineWidth = 1.4;
  const rain = seeded(23);
  for (let i = 0; i < 26; i++) {
    const rx = x + rain() * w, ry = y + ((rain() * h + t * 55) % h);
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 11); c.stroke();
  }
  // Frame cross
  c.fillStyle = '#3a2716';
  c.fillRect(x + w / 2 - 3, y, 6, h); c.fillRect(x, y + h / 2 - 3, w, 6);
  c.strokeStyle = '#170f07'; c.lineWidth = 3; c.strokeRect(x, y, w, h);
  // Moonlight pool on the floor
  c.fillStyle = 'rgba(190,215,245,.10)';
  c.beginPath();
  c.moveTo(x + 6, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w + 190, 640); c.lineTo(x + 60, 640);
  c.closePath(); c.fill();
}

function drawPainting(c) {
  const x = 372, y = 116, w = 112, h = 148;
  c.fillStyle = '#6d4c1e'; rr(c, x - 7, y - 7, w + 14, h + 14, 4); c.fill();
  c.fillStyle = '#8a6428'; rr(c, x - 3, y - 3, w + 6, h + 6, 3); c.fill();
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#16233c'], [1, '#0e1626']]);
  c.fillRect(x, y, w, h);
  // Eight moon phases in two rows — a clue in plain sight, and pretty.
  for (let i = 0; i < 8; i++) {
    const px = x + 18 + (i % 4) * 26, py = y + 34 + Math.floor(i / 4) * 52;
    c.fillStyle = '#e9e2c8'; c.beginPath(); c.arc(px, py, 10, 0, Math.PI * 2); c.fill();
    const phase = i / 7;
    c.fillStyle = '#16233c';
    c.beginPath();
    c.ellipse(px + (phase - 0.5) * 16, py, Math.abs(phase - 0.5) * 20, 10, 0, 0, Math.PI * 2);
    c.fill();
  }
  text(c, 'the moon keeps', x + w / 2, y + h - 26, 13, '#cbbd93', 'center', 'italic');
  text(c, 'the hour', x + w / 2, y + h - 10, 13, '#cbbd93', 'center', 'italic');
}

function drawClock(c, t) {
  const cx = 572, cy = 146, r = 62;
  // Case
  c.fillStyle = '#4a2f18'; rr(c, cx - 64, 82, 128, 238, 58); c.fill();
  c.fillStyle = '#5d3c20'; rr(c, cx - 56, 90, 112, 222, 50); c.fill();
  c.fillStyle = 'rgba(20,26,34,.85)'; rr(c, cx - 40, 216, 80, 88, 10); c.fill();
  // Pendulum still swings, even though the hands stopped long ago.
  const swing = Math.sin(t * 2.1) * 0.34;
  const px = cx + Math.sin(swing) * 74, py = 216 + Math.cos(swing) * 74;
  c.strokeStyle = GOLD; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, 216); c.lineTo(px, py); c.stroke();
  c.fillStyle = grad(c, px - 14, py - 14, px + 14, py + 14, [[0, '#f0cd7e'], [1, '#b9822e']]);
  c.beginPath(); c.arc(px, py, 14, 0, Math.PI * 2); c.fill();
  // Face
  c.fillStyle = '#efe3c2'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6428'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, r - 3, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const inner = i % 3 === 0 ? r - 18 : r - 12;
    c.strokeStyle = '#43331c'; c.lineWidth = i % 3 === 0 ? 4 : 2;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * inner, cy - Math.cos(a) * inner);
    c.lineTo(cx + Math.sin(a) * (r - 7), cy - Math.cos(a) * (r - 7));
    c.stroke();
  }
  text(c, '12', cx, cy - 38, 17, '#43331c', 'center', '700');
  text(c, '6', cx, cy + 40, 17, '#43331c', 'center', '700');
  text(c, '3', cx + 40, cy, 17, '#43331c', 'center', '700');
  text(c, '9', cx - 40, cy, 17, '#43331c', 'center', '700');
  // Hands stopped at 11:47 — the clue hiding in plain sight.
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2;
  const minA = (47 / 60) * Math.PI * 2;
  c.strokeStyle = '#2c2010'; c.lineCap = 'round';
  c.lineWidth = 7;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(hourA) * 34, cy - Math.cos(hourA) * 34); c.stroke();
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(minA) * 48, cy - Math.cos(minA) * 48); c.stroke();
  c.fillStyle = GOLD; c.beginPath(); c.arc(cx, cy, 6, 0, Math.PI * 2); c.fill();
  text(c, 'MERIDIAN', cx, cy + 24, 11, '#8a6a34', 'center', '700');
}

const BOOK_COLORS = ['#7a5230', '#33526b', '#4a6741', '#6b5636', '#54426e', '#5a4a7a', '#2e5a58', '#8a6a34'];
const BOOK_WIDTHS = [10, 9, 11, 9, 10, 11, 9, 10, 11, 9, 10];

function drawBookshelf(c, G) {
  const x = 664, y = 150, w = 124, h = 232;
  c.fillStyle = '#3d2812'; rr(c, x - 6, y - 8, w + 12, h + 14, 4); c.fill();
  c.fillStyle = '#2a1c0d'; c.fillRect(x, y, w, h);
  const rnd = seeded(41);
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 8 + shelf * 76;
    let bx = x + 5;
    let bookIndex = 0;
    while (bx < x + w - 13) {
      const bw = BOOK_WIDTHS[bookIndex % BOOK_WIDTHS.length], bh = 52 + rnd() * 12;
      // Three red books carry gilt numerals: the safe's combination.
      const red = shelf === 1 && (bookIndex === 2 || bookIndex === 5 || bookIndex === 8);
      c.fillStyle = red ? '#a62b25' : BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
      c.fillRect(bx, sy + 64 - bh, bw, bh);
      c.fillStyle = 'rgba(255,230,170,.5)';
      c.fillRect(bx + 2, sy + 64 - bh + 6, bw - 4, 2);
      c.fillRect(bx + 2, sy + 64 - bh + 12, bw - 4, 2);
      if (red) {
        const digit = bookIndex === 2 ? '4' : bookIndex === 5 ? '1' : '8';
        text(c, digit, bx + bw / 2, sy + 64 - bh / 2 + 4, 15, '#ffd98a', 'center', '700');
      }
      bx += bw + 2;
      bookIndex++;
    }
    c.fillStyle = '#4a3016'; c.fillRect(x - 2, sy + 64, w + 4, 8);
  }
  if (!G.flags.booksSeen) {
    c.fillStyle = 'rgba(255,217,138,.9)';
    c.beginPath(); c.arc(x + w - 4, y - 4, 4, 0, Math.PI * 2); c.fill();
  }
}

function drawSafe(c, G) {
  const x = 648, y = 392, w = 140, h = 130;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + w / 2, y + h + 8, w / 2, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = grad(c, x, y, x + w, y + h, [[0, '#3c4650'], [0.5, '#2c343c'], [1, '#20262c']]);
  rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = '#12171c'; c.lineWidth = 3; rr(c, x + 10, y + 10, w - 20, h - 20, 8); c.stroke();
  for (const [rx, ry] of [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]]) {
    c.fillStyle = '#59636d'; c.beginPath(); c.arc(x + rx, y + ry, 4, 0, Math.PI * 2); c.fill();
  }
  if (G.flags.safeOpen) {
    c.fillStyle = '#141a1f'; rr(c, x + 16, y + 16, w - 32, h - 32, 6); c.fill();
    c.fillStyle = '#232d35'; rr(c, x + 22, y + 22, w - 44, 34, 4); c.fill();
    if (!G.flags.silverTaken) drawItemIcon(c, 'silverKey', x + w / 2, y + h / 2 + 16, 1.5);
    else text(c, 'empty', x + w / 2, y + h / 2 + 16, 15, DIM, 'center', 'italic');
    // Open door swung to the side
    c.fillStyle = '#39434c';
    c.beginPath();
    c.moveTo(x + w - 6, y + 8); c.lineTo(x + w + 34, y + 26); c.lineTo(x + w + 34, y + h - 14); c.lineTo(x + w - 6, y + h - 8);
    c.closePath(); c.fill();
    text(c, 'OPEN', x + w / 2, y + 34, 13, '#9fd8a8', 'center', '700');
  } else {
    // Dial with tick marks and a handle wheel.
    const cx = x + 52, cy = y + h / 2;
    c.fillStyle = '#1a2026'; c.beginPath(); c.arc(cx, cy, 36, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#6b7681'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 36, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * Math.PI * 2;
      c.strokeStyle = i % 5 === 0 ? '#d9c48f' : '#7c8794';
      c.lineWidth = i % 5 === 0 ? 3 : 1.6;
      c.beginPath();
      c.moveTo(cx + Math.sin(a) * 29, cy - Math.cos(a) * 29);
      c.lineTo(cx + Math.sin(a) * 35, cy - Math.cos(a) * 35);
      c.stroke();
    }
    text(c, '0', cx, cy - 22, 13, '#d9c48f', 'center', '700');
    c.fillStyle = GOLD; c.beginPath(); c.arc(cx, cy, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2c343c'; c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI * 2); c.fill();
    // Spoked handle
    const hx = x + 108, hy = y + h / 2;
    c.strokeStyle = '#8b95a1'; c.lineWidth = 5;
    c.beginPath(); c.arc(hx, hy, 20, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2 + 0.5;
      c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(a) * 20, hy + Math.sin(a) * 20); c.stroke();
    }
    text(c, 'SAFE', x + 34, y + 24, 13, '#aeb8c2', 'center', '700');
  }
}

function drawDesk(c, G, t) {
  const x = 238, y = 404;
  // Lamp glow
  const flicker = 0.92 + Math.sin(t * 11) * 0.03 + Math.sin(t * 23.7) * 0.02;
  const glow = c.createRadialGradient(x + 52, y - 58, 6, x + 52, y - 58, 190 * flicker);
  glow.addColorStop(0, 'rgba(255,196,110,.34)'); glow.addColorStop(1, 'rgba(255,196,110,0)');
  c.fillStyle = glow; c.fillRect(x - 150, y - 260, 420, 420);
  // Top and body
  c.fillStyle = '#5d3c20'; rr(c, x - 8, y - 12, 316, 18, 4); c.fill();
  c.fillStyle = '#4a2f18'; c.fillRect(x, y + 6, 300, 112);
  c.fillStyle = '#3d2812'; c.fillRect(x + 8, y + 96, 284, 22);
  // Drawer (the middle one is locked)
  const dx = 300, dy = 442, dw = 176, dh = 58;
  c.fillStyle = G.flags.drawerOpen ? '#241708' : '#55371d';
  rr(c, dx, dy, dw, dh, 5); c.fill();
  c.strokeStyle = '#2a1a0b'; c.lineWidth = 3; rr(c, dx, dy, dw, dh, 5); c.stroke();
  if (G.flags.drawerOpen) {
    if (!G.flags.crankTaken) drawItemIcon(c, 'crank', dx + 52, dy + 30, 1.15);
    if (!G.flags.screwTaken) drawItemIcon(c, 'screwdriver', dx + 124, dy + 30, 1.15);
    if (G.flags.crankTaken && G.flags.screwTaken) text(c, 'empty but for dust', dx + dw / 2, dy + 30, 14, DIM, 'center', 'italic');
  } else {
    c.strokeStyle = GOLD; c.lineWidth = 4;
    c.beginPath(); c.arc(dx + dw / 2, dy + 26, 13, Math.PI * 0.15, Math.PI * 0.85, true); c.stroke();
    c.fillStyle = '#c9973f'; rr(c, dx + dw / 2 - 15, dy + 24, 30, 24, 5); c.fill();
    c.fillStyle = '#43300f'; c.beginPath(); c.arc(dx + dw / 2, dy + 34, 4.5, 0, Math.PI * 2); c.fill();
    c.fillRect(dx + dw / 2 - 2, dy + 34, 4, 8);
  }
  // Side drawers, purely decorative
  for (const sx of [x + 14, x + 222]) {
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2.5; c.strokeRect(sx, dy + 2, 64, 52);
    c.fillStyle = GOLD; c.beginPath(); c.arc(sx + 32, dy + 28, 5, 0, Math.PI * 2); c.fill();
  }
  // Lamp
  c.strokeStyle = '#2c2010'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + 52, y - 12); c.lineTo(x + 52, y - 62); c.stroke();
  c.fillStyle = '#2e5a4a';
  c.beginPath(); c.moveTo(x + 24, y - 62); c.lineTo(x + 80, y - 62); c.lineTo(x + 66, y - 96); c.lineTo(x + 38, y - 96);
  c.closePath(); c.fill();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.ellipse(x + 52, y - 60, 26, 6, 0, 0, Math.PI * 2); c.fill();
  // Papers, gears and a teacup on the desk
  c.fillStyle = '#e8dcc0';
  c.save(); c.translate(x + 150, y - 20); c.rotate(-0.06); c.fillRect(-42, -12, 84, 24); c.restore();
  c.strokeStyle = 'rgba(90,70,40,.7)'; c.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 118, y - 26 + i * 7); c.lineTo(x + 178, y - 26 + i * 7); c.stroke(); }
  for (const [gx, gr] of [[x + 226, 15], [x + 252, 11]]) {
    c.strokeStyle = '#b9822e'; c.lineWidth = 5;
    c.beginPath(); c.arc(gx, y - 24, gr, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + t * 0.15;
      c.beginPath();
      c.moveTo(gx + Math.cos(a) * gr, y - 24 + Math.sin(a) * gr);
      c.lineTo(gx + Math.cos(a) * (gr + 6), y - 24 + Math.sin(a) * (gr + 6));
      c.stroke();
    }
  }
  c.fillStyle = '#dfe6ea'; rr(c, x + 272, y - 30, 26, 16, 4); c.fill();
  c.strokeStyle = '#dfe6ea'; c.lineWidth = 3;
  c.beginPath(); c.arc(x + 302, y - 22, 7, -1.2, 1.2); c.stroke();
  c.strokeStyle = 'rgba(230,238,245,.65)'; c.lineWidth = 2;
  const steam = Math.sin(t * 2.4) * 3;
  c.beginPath(); c.moveTo(x + 282, y - 36); c.quadraticCurveTo(x + 282 + steam, y - 48, x + 280, y - 58); c.stroke();
}

function drawVent(c, G) {
  const x = 96, y = 428, w = 92, h = 74;
  c.fillStyle = '#22282e'; rr(c, x, y, w, h, 6); c.fill();
  c.strokeStyle = '#4c565f'; c.lineWidth = 3; rr(c, x, y, w, h, 6); c.stroke();
  if (G.flags.ventOpen) {
    c.fillStyle = '#0b0e11'; rr(c, x + 8, y + 8, w - 16, h - 16, 4); c.fill();
    if (!G.flags.fuseTaken) drawItemIcon(c, 'fuse', x + w / 2, y + h / 2, 1.25);
    // The grille hangs from one screw
    c.save(); c.translate(x + 6, y + h + 2); c.rotate(0.5);
    c.fillStyle = 'rgba(70,80,90,.9)'; rr(c, 0, 0, w - 12, 26, 4); c.fill();
    c.restore();
  } else {
    c.strokeStyle = '#5d6873'; c.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(x + 12, y + 16 + i * 15); c.lineTo(x + w - 12, y + 16 + i * 15); c.stroke();
    }
    for (const [sx, sy] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) {
      c.fillStyle = '#98a2ac'; c.beginPath(); c.arc(x + sx, y + sy, 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#39424b'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x + sx - 3, y + sy); c.lineTo(x + sx + 3, y + sy); c.stroke();
    }
  }
}

function drawRugAndCat(c, G, t) {
  // Rug with a folded corner until searched
  c.save();
  c.beginPath(); c.ellipse(610, 594, 196, 52, 0, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#6e2f2a'; c.fillRect(400, 535, 420, 120);
  c.strokeStyle = '#c9973f'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(610, 594, 178, 44, 0, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(233,220,190,.55)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(610, 594, 140, 33, 0, 0, Math.PI * 2); c.stroke();
  for (let i = -3; i <= 3; i++) {
    c.save(); c.translate(610 + i * 52, 594); c.rotate(Math.PI / 4);
    c.strokeStyle = 'rgba(217,164,65,.65)'; c.strokeRect(-11, -11, 22, 22);
    c.restore();
  }
  c.restore();
  if (!G.flags.rugSearched) {
    c.fillStyle = '#84392f';
    c.beginPath(); c.moveTo(452, 620); c.lineTo(512, 640); c.lineTo(470, 584); c.closePath(); c.fill();
    c.strokeStyle = '#c9973f'; c.lineWidth = 2.5; c.stroke();
  } else if (!G.flags.brassTaken) {
    drawItemIcon(c, 'brassKey', 486, 612, 1.3);
  }
  // Miso the cat, asleep on a cushion, tail flicking.
  const cx = 1148, cy = 556;
  c.fillStyle = '#54426e'; c.beginPath(); c.ellipse(cx, cy + 26, 66, 20, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#6a578a'; c.beginPath(); c.ellipse(cx, cy + 20, 58, 16, 0, 0, Math.PI * 2); c.fill();
  const breathe = Math.sin(t * 1.6) * 1.6;
  c.fillStyle = '#3a3f4a';
  c.beginPath(); c.ellipse(cx - 6, cy + 4 - breathe * 0.4, 46, 24 + breathe, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(cx - 44, cy - 2, 19, 0, Math.PI * 2); c.fill();
  c.beginPath();
  c.moveTo(cx - 58, cy - 14); c.lineTo(cx - 54, cy - 30); c.lineTo(cx - 44, cy - 18);
  c.moveTo(cx - 38, cy - 18); c.lineTo(cx - 30, cy - 32); c.lineTo(cx - 24, cy - 15);
  c.closePath(); c.fill();
  c.strokeStyle = '#2c3038'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.arc(cx - 16 + i * 20, cy - 6, 12, Math.PI * 1.15, Math.PI * 1.75); c.stroke();
  }
  const flick = Math.sin(t * 2.2) * 7;
  c.strokeStyle = '#3a3f4a'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx + 38, cy + 12);
  c.quadraticCurveTo(cx + 66, cy + 16, cx + 62, cy - 8 + flick); c.stroke();
  c.strokeStyle = '#d8c9a8'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(cx - 52, cy); c.lineTo(cx - 42, cy + 2); c.stroke();
  text(c, 'z', cx - 66, cy - 34 + Math.sin(t * 1.6) * 3, 17, 'rgba(220,228,240,.8)', 'center', 'italic');
  text(c, 'z', cx - 80, cy - 52 + Math.sin(t * 1.6 + 1) * 3, 22, 'rgba(220,228,240,.55)', 'center', 'italic');
}

function drawPlant(c) {
  const x = 832, y = 500;
  c.fillStyle = '#8a4a30';
  c.beginPath(); c.moveTo(x - 22, y); c.lineTo(x + 22, y); c.lineTo(x + 16, y + 34); c.lineTo(x - 16, y + 34);
  c.closePath(); c.fill();
  c.fillStyle = '#a35a39'; c.fillRect(x - 25, y - 9, 50, 11);
  c.strokeStyle = '#3f6b3a'; c.lineWidth = 4; c.lineCap = 'round';
  const rnd = seeded(97);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (rnd() - 0.5) * 1.7;
    const len = 42 + rnd() * 38;
    const ex = x + Math.cos(a) * len, ey = y - 8 + Math.sin(a) * len;
    c.beginPath(); c.moveTo(x, y - 8);
    c.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y - 8 + Math.sin(a) * len * 0.7, ex, ey);
    c.stroke();
    c.fillStyle = i % 2 ? '#4d7d45' : '#5d9153';
    c.beginPath(); c.ellipse(ex, ey, 11, 5.5, a, 0, Math.PI * 2); c.fill();
  }
}

function lockLamp(c, x, y, open, label) {
  c.fillStyle = open ? '#57c46a' : '#d94f3d';
  c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)';
  c.beginPath(); c.arc(x - 2, y - 2, 2.4, 0, Math.PI * 2); c.fill();
  text(c, label, x + 15, y + 1, 15, open ? '#a9dcb2' : '#e8c9a8', 'left', '700', 'Verdana, sans-serif');
  text(c, open ? 'OPEN' : 'LOCKED', x + 222, y + 1, 12.5, open ? '#7fae88' : '#c08a6a', 'right', '700', 'Verdana, sans-serif');
}

function drawDoor(c, G, t) {
  const x = 858, y = 148, w = 152, h = 374;
  const open = G.locks.bolt && G.locks.chain && G.locks.deadbolt;
  c.fillStyle = '#2a1c10'; rr(c, x - 10, y - 12, w + 20, h + 12, 8); c.fill();
  if (open && G.screen === 'play') {
    // Light spilling from the doorway once every lock is open.
    const spill = grad(c, x, y, x + w, y, [[0, '#ffe9b8'], [1, '#f7c873']]);
    c.fillStyle = spill; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,233,184,.16)';
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w + 90, 652); c.lineTo(x - 60, 652);
    c.closePath(); c.fill();
    text(c, 'the way out', x + w / 2, y + 120, 21, '#7a5410', 'center', 'italic');
    text(c, 'click the door', x + w / 2, y + 148, 16, '#96690f', 'center', '700');
  } else {
    c.fillStyle = grad(c, x, y, x + w, y, [[0, '#5a3a20'], [0.5, '#6b4727'], [1, '#4e331c']]);
    c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2;
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + i * w / 4, y); c.lineTo(x + i * w / 4, y + h); c.stroke(); }
    for (const py of [y + 26, y + 150, y + 274]) {
      c.strokeStyle = '#3a2712'; c.lineWidth = 4; c.strokeRect(x + 18, py, w - 36, 96);
      c.strokeStyle = 'rgba(255,220,160,.16)'; c.lineWidth = 2; c.strokeRect(x + 24, py + 6, w - 48, 84);
    }
    // Brass knob and the square deadbolt shaft beside it
    c.fillStyle = GOLD; c.beginPath(); c.arc(x + w - 26, y + 196, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#a87c28'; c.beginPath(); c.arc(x + w - 26, y + 196, 5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#39424b'; rr(c, x + 22, y + 182, 30, 30, 5); c.fill();
    if (G.locks.deadbolt) drawItemIcon(c, 'crank', x + 37, y + 197, 0.95);
    else { c.fillStyle = '#141a1f'; c.fillRect(x + 31, y + 191, 12, 12); }
    text(c, 'crank shaft', x + 37, y + 228, 12, '#e3cfa5', 'center', 'italic');
    // Chain across the door until the padlock opens
    if (!G.locks.chain) {
      c.strokeStyle = '#9aa3ab'; c.lineWidth = 5;
      for (let i = 0; i < 9; i++) {
        const lx = x + 8 + i * 17, ly = y + 128 + Math.sin(i / 8 * Math.PI) * 20;
        c.beginPath(); c.ellipse(lx, ly, 10, 6.5, 0.5, 0, Math.PI * 2); c.stroke();
      }
      c.fillStyle = '#c9973f'; rr(c, x + w / 2 - 17, y + 142, 34, 30, 6); c.fill();
      c.strokeStyle = '#8a6428'; c.lineWidth = 5;
      c.beginPath(); c.arc(x + w / 2, y + 142, 12, Math.PI, 0); c.stroke();
      c.fillStyle = '#43300f'; c.beginPath(); c.arc(x + w / 2, y + 154, 4.5, 0, Math.PI * 2); c.fill();
      c.fillRect(x + w / 2 - 2, y + 154, 4, 9);
    }
    // Electronic bolt bar at the top
    c.fillStyle = G.locks.bolt ? '#3f6b4a' : '#6e3a30';
    rr(c, x + 16, y + 34, w - 32, 20, 6); c.fill();
    text(c, G.locks.bolt ? 'BOLT OPEN' : 'ELECTRONIC BOLT', x + w / 2, y + 45, 13, '#f3e7cf', 'center', '700', 'Verdana, sans-serif');
  }
  // Three-lock status board above the door frame, readable in screenshots.
  const bx = 836, by = 54;
  c.fillStyle = 'rgba(18,14,10,.9)'; rr(c, bx, by, 262, 94, 10); c.fill();
  c.strokeStyle = 'rgba(217,164,65,.55)'; c.lineWidth = 2; rr(c, bx, by, 262, 94, 10); c.stroke();
  text(c, 'THREE LOCKS', bx + 16, by + 17, 13, GOLD, 'left', '700', 'Verdana, sans-serif');
  const openCount = [G.locks.bolt, G.locks.chain, G.locks.deadbolt].filter(Boolean).length;
  text(c, `${openCount} / 3 open`, bx + 246, by + 17, 14, INK, 'right', '700', 'Verdana, sans-serif');
  lockLamp(c, bx + 24, by + 42, G.locks.bolt, 'Keypad bolt');
  lockLamp(c, bx + 24, by + 64, G.locks.chain, 'Chain padlock');
  lockLamp(c, bx + 24, by + 86, G.locks.deadbolt, 'Crank deadbolt');
}

function drawKeypadBox(c, G, t) {
  const x = 1024, y = 252, w = 62, h = 96;
  c.fillStyle = '#232a31'; rr(c, x, y, w, h, 8); c.fill();
  c.strokeStyle = '#4c565f'; c.lineWidth = 2.5; rr(c, x, y, w, h, 8); c.stroke();
  const powered = G.flags.fuseIn;
  c.fillStyle = powered ? '#17351f' : '#10151a'; rr(c, x + 8, y + 8, w - 16, 24, 4); c.fill();
  const shown = G.locks.bolt ? 'OPEN' : powered ? (G.keypadEntry.padEnd(4, '·')) : '----';
  text(c, shown, x + w / 2, y + 21, 16, powered ? '#8fe3a0' : '#5d6873', 'center', '700', 'Consolas, monospace');
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 3; col++) {
      const bx = x + 9 + col * 16, by = y + 40 + r * 16;
      c.fillStyle = powered ? '#39434c' : '#2a3138';
      rr(c, bx, by, 13, 13, 3); c.fill();
      text(c, String(r * 3 + col + 1), bx + 6.5, by + 7, 10, powered ? '#dfe6ea' : '#69737d', 'center', '700', 'Verdana, sans-serif');
    }
  }
  if (powered && !G.locks.bolt && Math.sin(t * 4) > 0) {
    c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(x + w - 8, y + 8, 3.5, 0, Math.PI * 2); c.fill();
  }
}

function drawFuseBox(c, G) {
  const x = 1028, y = 384, w = 58, h = 78;
  c.fillStyle = '#31383f'; rr(c, x, y, w, h, 6); c.fill();
  c.strokeStyle = '#59636d'; c.lineWidth = 2.5; rr(c, x, y, w, h, 6); c.stroke();
  text(c, 'FUSE', x + w / 2, y + 15, 12, '#c8d2da', 'center', '700', 'Verdana, sans-serif');
  if (G.flags.fuseIn) {
    drawItemIcon(c, 'fuse', x + w / 2, y + 42, 0.85);
    c.fillStyle = '#57c46a'; c.beginPath(); c.arc(x + w / 2, y + 66, 4.5, 0, Math.PI * 2); c.fill();
  } else {
    c.strokeStyle = '#69737d'; c.lineWidth = 2.5; c.strokeRect(x + 12, y + 32, w - 24, 18);
    text(c, 'empty', x + w / 2, y + 42, 12, '#8b95a1', 'center', 'italic');
    c.fillStyle = '#d94f3d'; c.beginPath(); c.arc(x + w / 2, y + 66, 4.5, 0, Math.PI * 2); c.fill();
  }
}

function drawDust(c, t) {
  const rnd = seeded(131);
  c.fillStyle = 'rgba(255,236,200,.5)';
  for (let i = 0; i < 36; i++) {
    const baseX = 200 + rnd() * 880, baseY = 80 + rnd() * 440;
    const dx = Math.sin(t * 0.24 + i * 1.7) * 16;
    const dy = ((t * 7 + i * 37) % 90) - 45;
    c.globalAlpha = 0.1 + (i % 5) * 0.05;
    c.beginPath(); c.arc(baseX + dx, baseY + dy, 1.7, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
}

export function drawRoom(c, G, t) {
  drawWalls(c);
  drawWindow(c, t);
  drawPainting(c);
  drawClock(c, t);
  drawBookshelf(c, G);
  drawSafe(c, G);
  drawPlant(c);
  drawDesk(c, G, t);
  drawVent(c, G);
  drawRugAndCat(c, G, t);
  drawDoor(c, G, t);
  drawKeypadBox(c, G, t);
  drawFuseBox(c, G);
  drawDust(c, t);
  // Warm vignette
  const v = c.createRadialGradient(640, 350, 320, 640, 350, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(8,5,2,.42)');
  c.fillStyle = v; c.fillRect(0, 44, W, 612);
  // Hover highlight + label
  if (G.hover && G.screen === 'play' && !G.modal) {
    const spot = HOTSPOTS.find((s) => s.id === G.hover);
    if (spot) {
      c.strokeStyle = 'rgba(255,217,138,.9)'; c.lineWidth = 2.5;
      c.setLineDash([7, 5]); rr(c, spot.x, spot.y, spot.w, spot.h, 8); c.stroke(); c.setLineDash([]);
      const label = spot.label;
      c.font = '600 16px Georgia, serif';
      const tw = c.measureText(label).width + 24;
      const lx = Math.min(Math.max(spot.x + spot.w / 2 - tw / 2, 8), W - tw - 8);
      const ly = Math.max(spot.y - 34, 52);
      c.fillStyle = 'rgba(16,12,8,.92)'; rr(c, lx, ly, tw, 28, 8); c.fill();
      c.strokeStyle = 'rgba(217,164,65,.6)'; c.lineWidth = 1.5; rr(c, lx, ly, tw, 28, 8); c.stroke();
      text(c, label, lx + tw / 2, ly + 15, 16, INK, 'center');
    }
  }
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawHud(c, G) {
  // Top bar: title, objective, timer, hint / sound / restart buttons.
  c.fillStyle = '#17120d'; c.fillRect(0, 0, W, 44);
  c.fillStyle = 'rgba(217,164,65,.5)'; c.fillRect(0, 43, W, 1.5);
  text(c, 'MERIDIAN LOCK', 18, 23, 19, GOLD, 'left', '700');
  text(c, G.objective, 640, 23, 17.5, INK, 'center', 'italic');
  const urgent = G.timeLeft <= 60 && G.screen === 'play';
  text(c, `⏱ ${formatTime(G.timeLeft)}`, 986, 23, 19, urgent ? '#ff8a75' : INK, 'center', '700', 'Verdana, sans-serif');
  const buttons = [['hint', 'Hint'], ['sound', G.muted ? 'Sound off' : 'Sound on'], ['restart', 'Restart']];
  buttons.forEach(([id, label], i) => {
    const bx = 1032 + i * 82;
    c.fillStyle = G.hoverButton === id ? '#3a2c18' : '#241c12';
    rr(c, bx, 8, 76, 28, 8); c.fill();
    c.strokeStyle = 'rgba(217,164,65,.55)'; c.lineWidth = 1.5; rr(c, bx, 8, 76, 28, 8); c.stroke();
    text(c, label, bx + 38, 23, 14, INK, 'center', '600', 'Verdana, sans-serif');
  });
  // Message bar
  c.fillStyle = 'rgba(14,11,8,.94)'; c.fillRect(0, 612, W, 44);
  c.fillStyle = 'rgba(217,164,65,.4)'; c.fillRect(0, 612, W, 1.5);
  text(c, G.message, 640, 635, 18.5, '#f0dfba', 'center', 'italic');
  // Inventory bar
  c.fillStyle = '#17120d'; c.fillRect(0, 656, W, 64);
  c.fillStyle = 'rgba(217,164,65,.5)'; c.fillRect(0, 656, W, 1.5);
  text(c, 'INVENTORY', 18, 689, 14, GOLD, 'left', '700', 'Verdana, sans-serif');
  if (G.inv.length === 0) text(c, 'nothing yet — search the room', 132, 689, 16, DIM, 'left', 'italic');
  G.inv.forEach((id, i) => {
    const sx = 132 + i * 168, sy = 664;
    const selected = G.selected === id;
    c.fillStyle = selected ? '#4a3814' : '#241c12';
    rr(c, sx, sy, 156, 48, 10); c.fill();
    c.strokeStyle = selected ? '#ffd98a' : 'rgba(217,164,65,.45)';
    c.lineWidth = selected ? 3 : 1.5; rr(c, sx, sy, 156, 48, 10); c.stroke();
    drawItemIcon(c, id, sx + 34, sy + 24, 0.95);
    text(c, ITEMS[id].name, sx + 66, sy + 25, 16.5, INK, 'left', '600');
  });
  const found = G.inv.length;
  text(c, `items ${found} · clicks ${G.clicks} · hints ${G.hintsUsed}`, 1262, 689, 14.5, DIM, 'right', '600', 'Verdana, sans-serif');
}

function dimRoom(c) {
  c.fillStyle = 'rgba(8,6,4,.58)'; c.fillRect(0, 44, W, 612);
}

export function drawTitle(c, G, t) {
  dimRoom(c);
  const bx = 330, by = 128, bw = 620, bh = 420;
  c.fillStyle = 'rgba(22,17,12,.96)'; rr(c, bx, by, bw, bh, 18); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2.5; rr(c, bx, by, bw, bh, 18); c.stroke();
  c.strokeStyle = 'rgba(217,164,65,.35)'; c.lineWidth = 1.5; rr(c, bx + 10, by + 10, bw - 20, bh - 20, 13); c.stroke();
  // Little clock emblem with the stopped hands
  const cx = 640, cy = by + 78;
  c.fillStyle = '#efe3c2'; c.beginPath(); c.arc(cx, cy, 40, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6428'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 37, 0, Math.PI * 2); c.stroke();
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2, minA = (47 / 60) * Math.PI * 2;
  c.strokeStyle = '#2c2010'; c.lineCap = 'round'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(hourA) * 21, cy - Math.cos(hourA) * 21); c.stroke();
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(minA) * 30, cy - Math.cos(minA) * 30); c.stroke();
  text(c, 'MERIDIAN LOCK', 640, by + 152, 46, GOLD, 'center', '700');
  text(c, "the clockmaker's last room", 640, by + 188, 21, '#d8c9a8', 'center', 'italic');
  const lines = [
    'You wake in Master Meridian\'s workshop. The door is held by',
    'three locks: a keypad bolt, a chain padlock, a crank deadbolt.',
    'Everything you need is in this one room — some of it hidden',
    'in plain sight. You have ten minutes before the night watch.',
  ];
  lines.forEach((line, i) => text(c, line, 640, by + 232 + i * 27, 18.5, INK, 'center', '500'));
  const pulse = 0.75 + Math.sin(t * 3) * 0.25;
  c.fillStyle = `rgba(217,164,65,${pulse})`;
  rr(c, 490, by + 352, 300, 48, 12); c.fill();
  text(c, '▶  ENTER THE ROOM', 640, by + 377, 20, '#241a08', 'center', '700', 'Verdana, sans-serif');
  text(c, 'mouse to search · click items to use them · H hint · M sound · R restart', 640, by + bh + 26, 15, '#cbbd93', 'center', 'italic');
}

export function drawKeypadModal(c, G) {
  dimRoom(c);
  const bx = 470, by = 150, bw = 340, bh = 400;
  c.fillStyle = '#1c232a'; rr(c, bx, by, bw, bh, 16); c.fill();
  c.strokeStyle = '#59636d'; c.lineWidth = 3; rr(c, bx, by, bw, bh, 16); c.stroke();
  text(c, 'ELECTRONIC BOLT', 640, by + 36, 20, '#c8d2da', 'center', '700', 'Verdana, sans-serif');
  text(c, 'four digits — the room remembers them', 640, by + 64, 15.5, DIM, 'center', 'italic');
  c.fillStyle = '#0e2a16'; rr(c, bx + 60, by + 84, bw - 120, 58, 8); c.fill();
  c.strokeStyle = '#2e5a3a'; c.lineWidth = 2; rr(c, bx + 60, by + 84, bw - 120, 58, 8); c.stroke();
  const shown = G.keypadEntry.split('').join(' ') + (G.keypadEntry.length < 4 ? ' ·'.repeat(4 - G.keypadEntry.length) : '');
  text(c, shown.trim(), 640, by + 114, 34, '#8fe3a0', 'center', '700', 'Consolas, monospace');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((key, i) => {
    const kx = bx + 60 + (i % 3) * 78, ky = by + 162 + Math.floor(i / 3) * 52;
    c.fillStyle = G.hoverKey === key ? '#4c5a66' : '#313a43';
    rr(c, kx, ky, 64, 42, 9); c.fill();
    c.strokeStyle = '#59636d'; c.lineWidth = 1.5; rr(c, kx, ky, 64, 42, 9); c.stroke();
    text(c, key, kx + 32, ky + 22, 21, '#e8eef3', 'center', '700', 'Verdana, sans-serif');
  });
  text(c, 'type digits, or click · Esc to step back', 640, by + bh - 22, 14.5, DIM, 'center', 'italic');
}

export function drawDialModal(c, G) {
  dimRoom(c);
  const bx = 430, by = 140, bw = 420, bh = 420;
  c.fillStyle = '#222a31'; rr(c, bx, by, bw, bh, 16); c.fill();
  c.strokeStyle = '#59636d'; c.lineWidth = 3; rr(c, bx, by, bw, bh, 16); c.stroke();
  text(c, 'IRON SAFE — DIAL', 640, by + 36, 20, '#c8d2da', 'center', '700', 'Verdana, sans-serif');
  text(c, 'three numbers, left to right, then the handle', 640, by + 64, 15.5, DIM, 'center', 'italic');
  const cx = 640, cy = by + 196, r = 92;
  c.fillStyle = '#161d23'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#6b7681'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    const nx = cx + Math.sin(a) * (r - 24), ny = cy - Math.cos(a) * (r - 24);
    const active = G.dialValue === i;
    c.fillStyle = active ? GOLD : '#39434c';
    c.beginPath(); c.arc(nx, ny, 17, 0, Math.PI * 2); c.fill();
    text(c, String(i), nx, ny + 1, 18, active ? '#241a08' : '#dfe6ea', 'center', '700', 'Verdana, sans-serif');
  }
  // Pointer at the top
  c.fillStyle = '#d94f3d';
  c.beginPath(); c.moveTo(cx - 9, cy - r - 14); c.lineTo(cx + 9, cy - r - 14); c.lineTo(cx, cy - r + 2);
  c.closePath(); c.fill();
  c.fillStyle = GOLD; c.beginPath(); c.arc(cx, cy, 20, 0, Math.PI * 2); c.fill();
  text(c, String(G.dialValue), cx, cy + 1, 24, '#241a08', 'center', '700', 'Verdana, sans-serif');
  // Entered sequence
  for (let i = 0; i < 3; i++) {
    const sx = 640 - 66 + i * 66, sy = by + 322;
    c.fillStyle = i < G.dialSeq.length ? '#17351f' : '#161d23';
    rr(c, sx - 26, sy - 24, 52, 48, 9); c.fill();
    c.strokeStyle = i === G.dialSeq.length ? GOLD : '#4c565f'; c.lineWidth = 2;
    rr(c, sx - 26, sy - 24, 52, 48, 9); c.stroke();
    text(c, i < G.dialSeq.length ? String(G.dialSeq[i]) : '·', sx, sy + 1, 26, '#8fe3a0', 'center', '700', 'Verdana, sans-serif');
  }
  const buttons = [['dialMinus', '◀ turn'], ['dialSet', 'SET NUMBER'], ['dialPlus', 'turn ▶']];
  buttons.forEach(([id, label], i) => {
    const kx = bx + 36 + i * 122, ky = by + 360;
    c.fillStyle = G.hoverKey === id ? '#4a3814' : '#313a43';
    rr(c, kx, ky, 112, 40, 9); c.fill();
    c.strokeStyle = 'rgba(217,164,65,.6)'; c.lineWidth = 1.5; rr(c, kx, ky, 112, 40, 9); c.stroke();
    text(c, label, kx + 56, ky + 21, 15, INK, 'center', '700', 'Verdana, sans-serif');
  });
  text(c, 'arrow keys turn · Enter sets · Esc steps back', 640, by + bh + 24, 14.5, '#cbbd93', 'center', 'italic');
}

export function drawNoteModal(c) {
  dimRoom(c);
  const bx = 400, by = 170, bw = 480, bh = 320;
  c.fillStyle = '#efe3c2'; rr(c, bx, by, bw, bh, 8); c.fill();
  c.strokeStyle = '#b39b62'; c.lineWidth = 2.5; rr(c, bx, by, bw, bh, 8); c.stroke();
  c.strokeStyle = 'rgba(150,120,70,.35)'; c.lineWidth = 1.4;
  for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(bx + 36, by + 76 + i * 30); c.lineTo(bx + bw - 36, by + 76 + i * 30); c.stroke(); }
  text(c, '— from the drawer —', 640, by + 42, 16, '#8a6a34', 'center', 'italic');
  const lines = [
    'If you are reading this, the door has',
    'done its trick again. Forgive an old',
    'clockmaker his locks:',
    '',
    'The safe listens to the red books,',
    'left to right. The bolt remembers',
    'the hour my hands stopped.',
  ];
  lines.forEach((line, i) => text(c, line, 640, by + 92 + i * 30, 21, '#43331c', 'center', 'italic'));
  text(c, 'click anywhere to put it down', 640, by + bh + 26, 15, '#cbbd93', 'center', 'italic');
}

export function drawEnd(c, G, t) {
  dimRoom(c);
  const won = G.screen === 'win';
  const bx = 350, by = 140, bw = 580, bh = 400;
  c.fillStyle = 'rgba(22,17,12,.97)'; rr(c, bx, by, bw, bh, 18); c.fill();
  c.strokeStyle = won ? GOLD : '#8a4a3a'; c.lineWidth = 2.5; rr(c, bx, by, bw, bh, 18); c.stroke();
  if (won) {
    // Dawn through the open door
    const sun = c.createRadialGradient(640, by + 96, 6, 640, by + 96, 90);
    sun.addColorStop(0, 'rgba(255,224,150,.95)'); sun.addColorStop(0.35, 'rgba(247,200,115,.55)');
    sun.addColorStop(1, 'rgba(247,200,115,0)');
    c.fillStyle = sun; c.fillRect(530, by, 220, 200);
    c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(640, by + 96, 30, 0, Math.PI * 2); c.fill();
    text(c, 'YOU ESCAPED', 640, by + 168, 44, GOLD, 'center', '700');
    text(c, 'three locks, one room, and the moon kept the hour', 640, by + 204, 18, '#d8c9a8', 'center', 'italic');
    const stars = G.hintsUsed === 0 && G.timeLeft > 240 ? 3 : G.hintsUsed <= 2 ? 2 : 1;
    for (let i = 0; i < 3; i++) {
      text(c, i < stars ? '★' : '☆', 640 + (i - 1) * 56, by + 248, 42, i < stars ? '#ffd98a' : '#6b5a3a', 'center', '700');
    }
    text(c, `escaped with ${formatTime(G.timeLeft)} to spare · ${G.clicks} clicks · ${G.hintsUsed} hints`, 640, by + 292, 18, INK, 'center', '600');
    text(c, `score ${G.score}`, 640, by + 324, 22, GOLD, 'center', '700', 'Verdana, sans-serif');
  } else {
    text(c, 'THE NIGHT WATCH ARRIVES', 640, by + 110, 36, '#e0a08a', 'center', '700');
    text(c, 'lanterns on the stairs, keys in the corridor…', 640, by + 150, 19, '#d8c9a8', 'center', 'italic');
    const openCount = [G.locks.bolt, G.locks.chain, G.locks.deadbolt].filter(Boolean).length;
    text(c, `you opened ${openCount} of the three locks`, 640, by + 210, 20, INK, 'center', '600');
    text(c, 'the room keeps its secrets a little longer', 640, by + 244, 17, DIM, 'center', 'italic');
  }
  const pulse = 0.78 + Math.sin(t * 3) * 0.22;
  c.fillStyle = `rgba(217,164,65,${pulse})`;
  rr(c, 490, by + 348, 300, 44, 12); c.fill();
  text(c, won ? 'PLAY AGAIN' : 'TRY AGAIN', 640, by + 371, 19, '#241a08', 'center', '700', 'Verdana, sans-serif');
}
