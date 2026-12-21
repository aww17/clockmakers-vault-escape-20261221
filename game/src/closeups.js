// closeups.js — leaning in close: the keypad you type on, the three dial
// wheels you turn, the book spines that hide the code in plain sight, the
// painting, the stopped clock face and the torn note. Each panel returns
// its clickable buttons so main.js can route mouse and keyboard alike.

import { rr, vGrad, brassPlate, paperSheet, text, lampGlow, gear } from "./art.js";
import { drawClockFace, drawOpenTick, GILT_BOOKS } from "./room.js";

export const PANEL = { x: 340, y: 92, w: 600, h: 452 };

function panelBackdrop(g, title, subtitle) {
  g.fillStyle = "rgba(8,5,3,0.66)";
  g.fillRect(0, 56, 1280, 548);
  const { x, y, w, h } = PANEL;
  g.save();
  g.shadowColor = "rgba(0,0,0,0.7)"; g.shadowBlur = 34; g.shadowOffsetY = 14;
  g.fillStyle = vGrad(g, x, y, w, h, [[0, "#3a2a18"], [0.5, "#2e2012"], [1, "#211608"]]);
  rr(g, x, y, w, h, 18); g.fill();
  g.restore();
  g.strokeStyle = "rgba(232,200,119,0.65)"; g.lineWidth = 2.4;
  rr(g, x + 2, y + 2, w - 4, h - 4, 16); g.stroke();
  g.strokeStyle = "rgba(232,200,119,0.22)"; g.lineWidth = 1.2;
  rr(g, x + 10, y + 10, w - 20, h - 20, 12); g.stroke();
  text(g, title, x + w / 2, y + 40, { size: 30, color: "#f5e6c8", weight: "bold", spacing: 1 });
  if (subtitle) text(g, subtitle, x + w / 2, y + 72, { size: 16, color: "rgba(240,220,175,0.75)", font: "italic Georgia, serif" });
  // Close button, top right.
  const cx = x + w - 38, cy = y + 38;
  g.fillStyle = "rgba(20,12,5,0.85)";
  g.beginPath(); g.arc(cx, cy, 17, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(232,200,119,0.7)"; g.lineWidth = 1.8; g.stroke();
  g.strokeStyle = "#f5e6c8"; g.lineWidth = 2.6; g.lineCap = "round";
  g.beginPath();
  g.moveTo(cx - 6, cy - 6); g.lineTo(cx + 6, cy + 6);
  g.moveTo(cx + 6, cy - 6); g.lineTo(cx - 6, cy + 6);
  g.stroke();
  return [{ id: "close", x: cx - 19, y: cy - 19, w: 38, h: 38 }];
}

export function drawKeypadPanel(g, state, now) {
  const buttons = panelBackdrop(g, "THE KEYPAD LOCK", state.keypadOpen ? "It stands open. One lock down." : "Four figures. The room already told you them — somewhere you look every day.");
  const { x, y, w } = PANEL;
  const shakeX = state.shake > 0 ? Math.sin(now * 0.09) * 6 * state.shake : 0;
  const px = x + w / 2 - 130 + shakeX, py = y + 96;
  brassPlate(g, px, py, 260, 322, 16);
  // Display
  g.fillStyle = "#10161a";
  rr(g, px + 26, py + 24, 208, 56, 8); g.fill();
  g.strokeStyle = "rgba(0,0,0,0.7)"; g.lineWidth = 2; rr(g, px + 26, py + 24, 208, 56, 8); g.stroke();
  const shown = state.keypadOpen ? "OPEN" : state.keypadEntry.padEnd(4, "·").split("").join(" ");
  text(g, shown, px + 130, py + 53, { size: 36, color: state.keypadOpen ? "#9fe8a8" : "#ffd98c", weight: "bold", font: "'Courier New', monospace" });
  // Status lamp
  g.fillStyle = state.keypadOpen ? "#57d977" : "#c4453a";
  g.beginPath(); g.arc(px + 130, py + 98, 7, 0, Math.PI * 2); g.fill();
  lampGlow(g, px + 130, py + 98, 26, 0.35);
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "←"];
  keys.forEach((key, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const bx = px + 26 + col * 72, by = py + 118 + row * 50;
    g.fillStyle = vGrad(g, bx, by, 64, 42, [[0, "#565b63"], [0.5, "#3c4046"], [1, "#26292e"]]);
    rr(g, bx, by, 64, 42, 9); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.65)"; g.lineWidth = 1.8; rr(g, bx, by, 64, 42, 9); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 1.2; rr(g, bx + 3, by + 3, 58, 36, 7); g.stroke();
    text(g, key, bx + 32, by + 22, { size: 24, color: "#f2e7cb", weight: "bold" });
    buttons.push({ id: `key:${key}`, x: bx, y: by, w: 64, h: 42 });
  });
  if (state.keypadOpen) drawOpenTick(g, px + 260, py + 6);
  text(g, "Type on your keyboard, or click the keys. Esc steps back.", x + w / 2, y + 436, { size: 14, color: "rgba(240,220,175,0.6)" });
  return buttons;
}

export function drawDialPanel(g, state, now) {
  const buttons = panelBackdrop(g, "THE DIAL LOCK", state.dialOpen ? "The wheels rest where the clock stopped." : "Three wheels. The note says the stopped clock keeps the combination.");
  const { x, y, w } = PANEL;
  const shakeX = state.shake > 0 ? Math.sin(now * 0.09) * 6 * state.shake : 0;
  // Big brass dial ring behind the wheels.
  const cx = x + w / 2 + shakeX, cy = y + 238;
  gear(g, cx, cy, 148, 24, "#8a6a30", "#2e2012", now * 0.00003);
  g.fillStyle = vGrad(g, cx - 128, cy - 128, 256, 256, [[0, "#e8c877"], [0.5, "#b98f3e"], [1, "#7d5c20"]]);
  g.beginPath(); g.arc(cx, cy, 128, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(70,48,10,0.9)"; g.lineWidth = 3;
  g.beginPath(); g.arc(cx, cy, 126, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(cx, cy, 104, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    text(g, String(i), cx + Math.cos(a) * 115, cy + Math.sin(a) * 115, { size: 19, color: "#3d2a08", weight: "bold" });
  }
  g.fillStyle = "#7a2e24";
  g.beginPath(); g.moveTo(cx - 8, cy - 140); g.lineTo(cx + 8, cy - 140); g.lineTo(cx, cy - 124); g.closePath(); g.fill();
  // Three number wheels with steppers.
  state.dialWheels.forEach((value, i) => {
    const wx = cx - 104 + i * 104, wy = cy - 52;
    g.fillStyle = vGrad(g, wx, wy, 80, 104, [[0, "#3c4046"], [0.5, "#1c1f24"], [1, "#3c4046"]]);
    rr(g, wx, wy, 80, 104, 12); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.7)"; g.lineWidth = 2.4; rr(g, wx, wy, 80, 104, 12); g.stroke();
    text(g, String((value + 9) % 10), wx + 40, wy + 20, { size: 24, color: "rgba(240,217,160,0.35)", weight: "bold", font: "'Courier New', monospace" });
    text(g, String(value), wx + 40, wy + 54, { size: 52, color: state.dialOpen ? "#9fe8a8" : "#ffd98c", weight: "bold", font: "'Courier New', monospace" });
    text(g, String((value + 1) % 10), wx + 40, wy + 88, { size: 24, color: "rgba(240,217,160,0.35)", weight: "bold", font: "'Courier New', monospace" });
    for (const [dir, label, by] of [[1, "▲", wy - 44], [-1, "▼", wy + 112]]) {
      g.fillStyle = vGrad(g, wx + 14, by, 52, 34, [[0, "#565b63"], [1, "#2c2e33"]]);
      rr(g, wx + 14, by, 52, 34, 9); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 1.8; rr(g, wx + 14, by, 52, 34, 9); g.stroke();
      text(g, label, wx + 40, by + 18, { size: 17, color: "#f2e7cb" });
      buttons.push({ id: `wheel:${i}:${dir}`, x: wx + 14, y: by, w: 52, h: 34 });
    }
    buttons.push({ id: `wheel:${i}:1`, x: wx, y: wy, w: 80, h: 52 });
    buttons.push({ id: `wheel:${i}:-1`, x: wx, y: wy + 52, w: 80, h: 52 });
  });
  // Try-the-lock lever.
  const lx = cx - 96, ly = y + 392;
  g.fillStyle = vGrad(g, lx, ly, 192, 40, [[0, "#8a3a30"], [1, "#5c221e"]]);
  rr(g, lx, ly, 192, 40, 12); g.fill();
  g.strokeStyle = "rgba(232,200,119,0.7)"; g.lineWidth = 2; rr(g, lx, ly, 192, 40, 12); g.stroke();
  text(g, state.dialOpen ? "LOCK OPEN" : "TRY THE LOCK", cx, ly + 21, { size: 18, color: "#f5e6c8", weight: "bold", spacing: 2 });
  buttons.push({ id: "dialTry", x: lx, y: ly, w: 192, h: 40 });
  if (state.dialOpen) drawOpenTick(g, cx + 128, cy - 118);
  text(g, "Click a wheel's arrows, or use 1-3 with ↑ ↓. Enter tries the lock.", x + w / 2, y + 436 + 6, { size: 13, color: "rgba(240,220,175,0.0)" });
  return buttons;
}

const SPINES = [
  ["#6e2f28", "CLOCKS"], ["#2e4a5a", "ESCAPES"], ["#5a4a22", "PENDULUM"], ["#7a2e24", "GEARS"],
  ["#3c5a3a", "SPRINGS"], ["#5a2e4a", "CHIMES"], ["#7a4a26", "BALANCE"], ["#33415e", "TOWERS"],
  ["#476b5e", "WEIGHTS"], ["#59462e", "KEYS"],
];

export function drawBooksPanel(g, state) {
  const buttons = panelBackdrop(g, "THE BOOKSHELF", "Ten spines, gilt and dust. Four carry a figure in a brass ring.");
  const { x, y, w } = PANEL;
  // Three shelves, close up. The gilt figures read in shelf order.
    for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 104 + shelf * 108;
    let bx = x + 56;
    for (let i = 0; i < 10; i++) {
      const bw = 42 + ((i * 7 + shelf * 11) % 8);
      const bh = 88 - ((i * 13 + shelf * 5) % 14);
      const gilt = GILT_BOOKS.find((b) => b.shelf === shelf && b.index === i);
      const [color, title] = SPINES[(i + shelf * 3) % SPINES.length];
      g.fillStyle = gilt ? "#7a2e24" : color;
      g.fillRect(bx, sy + 92 - bh, bw, bh);
      g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 1.6;
      g.strokeRect(bx, sy + 92 - bh, bw, bh);
      g.fillStyle = "rgba(255,225,170,0.35)";
      g.fillRect(bx + 3, sy + 92 - bh + 5, bw - 6, 2.4);
      g.fillRect(bx + 3, sy + 92 - 12, bw - 6, 2.4);
      g.save();
      g.translate(bx + bw / 2, sy + 92 - bh / 2 + 5);
      g.rotate(-Math.PI / 2);
      text(g, title, 0, 0, { size: 9, color: "rgba(240,224,185,0.8)", spacing: 1.5 });
      g.restore();
      if (gilt) {
        lampGlow(g, bx + bw / 2, sy + 92 - bh + 22, 34, 0.4);
        g.fillStyle = "#f0cd72";
        g.beginPath(); g.arc(bx + bw / 2, sy + 92 - bh + 22, 15, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#8a6420"; g.lineWidth = 2.4; g.stroke();
        text(g, gilt.digit, bx + bw / 2, sy + 92 - bh + 23, { size: 21, color: "#4a2c08", weight: "bold" });
      }
      bx += bw + 4;
    }
    g.fillStyle = vGrad(g, x + 40, sy + 92, w - 80, 12, [[0, "#75502c"], [1, "#402a14"]]);
    g.fillRect(x + 40, sy + 92, w - 80, 12);
  }
  text(g, "Hidden in plain sight: read the ringed figures top shelf to bottom.", x + w / 2, y + 436, { size: 15, color: "rgba(240,220,175,0.8)", font: "italic Georgia, serif" });
  return buttons;
}

export function drawClockPanel(g, state, now) {
  const buttons = panelBackdrop(g, "THE GRANDFATHER CLOCK", "Its hands have not moved since the night he locked the vault.");
  const { x, y, w } = PANEL;
  const cx = x + w / 2, cy = y + 240;
  gear(g, cx - 196, cy - 90, 44, 12, "#6e5526", "#2e2012", now * 0.00004);
  gear(g, cx + 202, cy + 96, 36, 10, "#7d6030", "#2e2012", -now * 0.00005);
  drawClockFace(g, cx, cy, 128, 7, 25);
  // Roman numerals around the face.
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2;
    text(g, n, cx + Math.sin(a) * 102, cy - Math.cos(a) * 102, { size: 19, color: "#4a3a1c", weight: "bold" });
  });
  brassPlate(g, cx - 92, cy + 148, 184, 40, 10);
  text(g, "STOPPED AT  7 : 25", cx, cy + 169, { size: 21, color: "#3d2a08", weight: "bold", spacing: 1 });
  text(g, "Hour first, then the minutes as two figures — if the note is to be believed.", x + w / 2, y + 436, { size: 15, color: "rgba(240,220,175,0.8)", font: "italic Georgia, serif" });
  return buttons;
}

export function drawPaintingPanel(g, state) {
  const buttons = panelBackdrop(g, "“THE HOUR HE STOPPED”", "Oil on board. The tower clock in the painting agrees with the real one.");
  const { x, y, w } = PANEL;
  const ix = x + 90, iy = y + 96, iw = w - 180, ih = 300;
  g.fillStyle = vGrad(g, ix - 14, iy - 14, iw + 28, ih + 28, [[0, "#c9a24e"], [1, "#75591f"]]);
  rr(g, ix - 14, iy - 14, iw + 28, ih + 28, 8); g.fill();
  g.fillStyle = vGrad(g, ix, iy, iw, ih, [[0, "#3a4a63"], [0.6, "#8a6248"], [1, "#4a3524"]]);
  g.fillRect(ix, iy, iw, ih);
  g.fillStyle = "#e8dcc0";
  g.beginPath(); g.arc(ix + iw - 62, iy + 52, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(232,220,192,0.25)";
  g.beginPath(); g.arc(ix + iw - 62, iy + 52, 38, 0, Math.PI * 2); g.fill();
  // Rooftops and the tower.
  g.fillStyle = "#241a10";
  g.beginPath();
  g.moveTo(ix, iy + ih);
  g.lineTo(ix, iy + ih - 56); g.lineTo(ix + 70, iy + ih - 92); g.lineTo(ix + 140, iy + ih - 56);
  g.lineTo(ix + iw - 130, iy + ih - 56); g.lineTo(ix + iw - 62, iy + ih - 96); g.lineTo(ix + iw, iy + ih - 56);
  g.lineTo(ix + iw, iy + ih);
  g.closePath(); g.fill();
  g.fillRect(ix + iw / 2 - 42, iy + 84, 84, ih - 84);
  g.beginPath();
  g.moveTo(ix + iw / 2 - 58, iy + 88); g.lineTo(ix + iw / 2, iy + 22); g.lineTo(ix + iw / 2 + 58, iy + 88);
  g.closePath(); g.fill();
  drawClockFace(g, ix + iw / 2, iy + 138, 36, 7, 25, "#efe3c2");
  for (const wx of [ix + 52, ix + iw - 74]) {
    g.fillStyle = "#ffd98c";
    g.fillRect(wx, iy + ih - 78, 15, 20);
    g.strokeStyle = "#241a10"; g.lineWidth = 2; g.strokeRect(wx, iy + ih - 78, 15, 20);
  }
  text(g, "He painted the minute he stopped the clock. Sentimental, for a jailer.", x + w / 2, y + 436, { size: 15, color: "rgba(240,220,175,0.8)", font: "italic Georgia, serif" });
  return buttons;
}

export function drawNotePanel(g, state) {
  const buttons = panelBackdrop(g, "THE TORN NOTE", "From the desk drawer, in the clockmaker's hurried hand.");
  const { x, y, w } = PANEL;
  const nx = x + 92, ny = y + 100, nw = w - 184, nh = 306;
  paperSheet(g, nx, ny, nw, nh);
  // Torn edge on the right.
  g.fillStyle = "#2e2012";
  g.beginPath();
  g.moveTo(nx + nw, ny);
  for (let ty = ny; ty <= ny + nh; ty += 18) g.lineTo(nx + nw - 8 - ((ty * 7) % 13), ty);
  g.lineTo(nx + nw, ny + nh);
  g.closePath(); g.fill();
  const lines = [
    ["If you are reading this, I have locked", 21],
    ["you in with my three locks. Forgive me.", 21],
    ["", 12],
    ["The keypad's figures stand where everyone", 21],
    ["looks and no one reads — on the spines,", 21],
    ["ringed in brass, top shelf to bottom.", 21],
    ["", 12],
    ["The dial turns to the hour I stopped the", 21],
    ["clock: the hour first, then the minutes", 21],
    ["as two figures.", 21],
    ["", 12],
    ["And the iron key sleeps where the", 21],
    ["pendulum swings. Mind the screws.  — E.", 21],
  ];
  let ly = ny + 42;
  for (const [line, size] of lines) {
    if (line) text(g, line, nx + 38, ly, { size, color: "#4a3418", align: "left", font: "italic Georgia, serif" });
    ly += size + 7;
  }
  text(g, "Every lock's answer is already in the room. That was his joke.", x + w / 2, y + 436, { size: 15, color: "rgba(240,220,175,0.8)", font: "italic Georgia, serif" });
  return buttons;
}
