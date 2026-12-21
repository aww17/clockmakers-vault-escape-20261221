// room.js — the vault itself, one wall in a single frame: grandfather clock,
// bookshelf, desk with lamp, painting, rug, and the door with its three
// locks (padlock, keypad, dial). Warm lamplight, wood and brass throughout.

import { rr, vGrad, hGrad, woodPanel, brassPlate, lampGlow, gear, drawKey, drawNoteIcon, text, screwHead } from "./art.js";

export const VIEW = { w: 1280, h: 720, headerH: 56, roomBottom: 604 };

// Clickable regions, in canvas coordinates. Order matters: first match wins.
export const HOTSPOTS = [
  { id: "padlock",   x: 872, y: 318, w: 74,  h: 96,  label: "Padlock" },
  { id: "keypad",    x: 1006, y: 236, w: 66, h: 104, label: "Keypad" },
  { id: "dial",      x: 922, y: 168, w: 92,  h: 92,  label: "Dial lock" },
  { id: "door",      x: 876, y: 118, w: 196, h: 356, label: "Vault door" },
  { id: "clock",     x: 196, y: 104, w: 112, h: 150, label: "Clock face" },
  { id: "clockCase", x: 204, y: 268, w: 96,  h: 196, label: "Clock case" },
  { id: "books",     x: 336, y: 128, w: 196, h: 330, label: "Bookshelf" },
  { id: "painting",  x: 578, y: 126, w: 176, h: 150, label: "Painting" },
  { id: "lamp",      x: 700, y: 286, w: 76,  h: 96,  label: "Desk lamp" },
  { id: "drawer",    x: 566, y: 428, w: 176, h: 62,  label: "Desk drawer" },
  { id: "desk",      x: 548, y: 376, w: 232, h: 128, label: "Desk" },
  { id: "rug",       x: 408, y: 500, w: 452, h: 96,  label: "Rug" },
];

export function hotspotAt(x, y) {
  return HOTSPOTS.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) || null;
}

export function drawRoom(g, state, now, hoverId, glowSpot) {
  drawWallsAndFloor(g, state);
  drawWallGears(g, now);
  drawPainting(g, state);
  drawBookshelf(g);
  drawGrandfatherClock(g, state, now);
  drawDoorWithThreeLocks(g, state, now);
  drawDeskAndLamp(g, state, now);
  drawRug(g, state);
  drawCoatStand(g);
  if (state.lampOn) lampGlow(g, 738, 330, 340, 0.34);
  lampGlow(g, 640, 150, 520, 0.13);
  drawDustMotes(g, now);
  drawHotspotFeedback(g, hoverId, glowSpot, now);
}

function drawWallsAndFloor(g, state) {
  // Back wall: deep teal-green plaster above dark wainscoting.
  g.fillStyle = vGrad(g, 0, 56, 1280, 420, [[0, "#2c3a34"], [0.7, "#24312b"], [1, "#1c2822"]]);
  g.fillRect(0, 56, 1280, 420);
  // Wallpaper diamond pattern, faint.
  g.save();
  g.beginPath(); g.rect(120, 56, 1040, 330); g.clip();
  g.strokeStyle = "rgba(216,190,130,0.07)";
  g.lineWidth = 1.5;
  for (let x = 60; x < 1240; x += 56) {
    g.beginPath(); g.moveTo(x, 56); g.lineTo(x + 170, 386); g.stroke();
    g.beginPath(); g.moveTo(x + 170, 56); g.lineTo(x, 386); g.stroke();
  }
  g.restore();
  // Side walls in shadow, giving the room its single-frame depth.
  g.fillStyle = vGrad(g, 0, 56, 120, 548, [[0, "#1a241f"], [1, "#121a16"]]);
  g.beginPath(); g.moveTo(0, 56); g.lineTo(120, 92); g.lineTo(120, 476); g.lineTo(0, 604); g.closePath(); g.fill();
  g.fillStyle = vGrad(g, 1160, 56, 120, 548, [[0, "#1a241f"], [1, "#121a16"]]);
  g.beginPath(); g.moveTo(1280, 56); g.lineTo(1160, 92); g.lineTo(1160, 476); g.lineTo(1280, 604); g.closePath(); g.fill();
  // Candle sconces on the side walls, so the frame's edges breathe.
  for (const sx of [58, 1222]) {
    lampGlow(g, sx, 238, 96, 0.30);
    g.fillStyle = "#3c2c14";
    g.fillRect(sx - 3, 246, 6, 30);
    g.fillStyle = "#e8dcc0";
    g.fillRect(sx - 5, 224, 10, 24);
    g.fillStyle = "#ffd98c";
    g.beginPath(); g.ellipse(sx, 216, 5.5, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff3d0";
    g.beginPath(); g.ellipse(sx, 219, 2.6, 5.5, 0, 0, Math.PI * 2); g.fill();
  }
  // Crown moulding + picture rail.
  g.fillStyle = "#3d2c1a"; g.fillRect(120, 86, 1040, 10);
  g.fillStyle = "#57401f"; g.fillRect(120, 96, 1040, 4);
  // Wainscoting panels along the back wall.
  woodPanel(g, 120, 386, 1040, 90, "#4c331e", "#33200f", "#63452a");
  g.strokeStyle = "rgba(20,12,5,0.6)"; g.lineWidth = 2;
  for (let x = 210; x < 1160; x += 130) { g.beginPath(); g.moveTo(x, 392); g.lineTo(x, 470); g.stroke(); }
  // Floorboards in perspective.
  g.fillStyle = vGrad(g, 0, 476, 1280, 128, [[0, "#4a3018"], [1, "#2e1c0c"]]);
  g.beginPath(); g.moveTo(120, 476); g.lineTo(1160, 476); g.lineTo(1280, 604); g.lineTo(0, 604); g.closePath(); g.fill();
  g.strokeStyle = "rgba(18,10,4,0.55)"; g.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const bx = 120 + i * (1040 / 12);
    const fx = (bx - 640) * 1.23 + 640;
    g.beginPath(); g.moveTo(bx, 476); g.lineTo(fx, 604); g.stroke();
  }
  for (const [y, a] of [[502, 0.35], [534, 0.45], [570, 0.55]]) {
    g.strokeStyle = `rgba(18,10,4,${a})`;
    g.beginPath(); g.moveTo(0, y); g.lineTo(1280, y); g.stroke();
  }
  if (!state.lampOn) {
    g.fillStyle = "rgba(6,8,16,0.45)";
    g.fillRect(0, 56, 1280, 548);
  }
}

function drawWallGears(g, now) {
  // The clockmaker hung his spare gears as art between painting and door.
  gear(g, 800, 176, 34, 12, "#8a6a30", "#24312b", now * 0.00004);
  gear(g, 852, 226, 23, 10, "#6e5526", "#24312b", -now * 0.00006);
  gear(g, 792, 248, 17, 9, "#7d6030", "#24312b", now * 0.00005);
}

function drawPainting(g, state) {
  const x = 578, y = 126, w = 176, h = 150;
  g.save();
  g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 14; g.shadowOffsetY = 6;
  g.fillStyle = vGrad(g, x, y, w, h, [[0, "#c9a24e"], [0.5, "#9a782e"], [1, "#75591f"]]);
  rr(g, x, y, w, h, 6); g.fill();
  g.restore();
  g.fillStyle = "#2a1c0e"; g.fillRect(x + 12, y + 12, w - 24, h - 24);
  // A painted tower clock at dusk — its hands agree with the real clock.
  const ix = x + 12, iy = y + 12, iw = w - 24, ih = h - 24;
  g.fillStyle = vGrad(g, ix, iy, iw, ih, [[0, "#3a4a63"], [0.62, "#7a5a48"], [1, "#4a3524"]]);
  g.fillRect(ix, iy, iw, ih);
  g.fillStyle = "#e8dcc0";
  g.beginPath(); g.arc(ix + iw - 26, iy + 24, 10, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#2e2118";
  g.fillRect(ix + iw / 2 - 17, iy + 34, 34, ih - 34);
  g.beginPath();
  g.moveTo(ix + iw / 2 - 24, iy + 36); g.lineTo(ix + iw / 2, iy + 8); g.lineTo(ix + iw / 2 + 24, iy + 36);
  g.closePath(); g.fill();
  drawClockFace(g, ix + iw / 2, iy + 58, 15, 7, 25, "#efe3c2");
  g.fillStyle = "#241a10";
  g.fillRect(ix, iy + ih - 16, iw, 16);
  brassPlate(g, x + 2, y + h + 6, 128, 20, 5);
  text(g, "THE HOUR HE STOPPED", x + 66, y + h + 17, { size: 9.5, color: "#3d2a08", weight: "bold" });
}

export function drawClockFace(g, cx, cy, r, hour, minute, face = "#f2e7cb") {
  g.fillStyle = vGrad(g, cx - r, cy - r, r * 2, r * 2, [[0, "#e8c877"], [1, "#8a6420"]]);
  g.beginPath(); g.arc(cx, cy, r + 3, 0, Math.PI * 2); g.fill();
  g.fillStyle = face;
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#4a3a1c";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? r * 0.78 : r * 0.87;
    g.lineWidth = i % 3 === 0 ? 2.4 : 1.2;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * inner, cy - Math.cos(a) * inner);
    g.lineTo(cx + Math.sin(a) * r * 0.95, cy - Math.cos(a) * r * 0.95);
    g.stroke();
  }
  const hourA = ((hour % 12) + minute / 60) / 12 * Math.PI * 2;
  const minA = (minute / 60) * Math.PI * 2;
  g.strokeStyle = "#2c2110"; g.lineCap = "round";
  g.lineWidth = Math.max(2.4, r * 0.09);
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(hourA) * r * 0.55, cy - Math.cos(hourA) * r * 0.55); g.stroke();
  g.lineWidth = Math.max(1.8, r * 0.06);
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(minA) * r * 0.82, cy - Math.cos(minA) * r * 0.82); g.stroke();
  g.fillStyle = "#8a6420";
  g.beginPath(); g.arc(cx, cy, Math.max(2.4, r * 0.09), 0, Math.PI * 2); g.fill();
}

// Book spines: four carry gilt figures — the keypad code, hidden in plain sight.
export const GILT_BOOKS = [
  { shelf: 0, index: 3, digit: "4" },
  { shelf: 1, index: 6, digit: "1" },
  { shelf: 2, index: 2, digit: "9" },
  { shelf: 2, index: 8, digit: "3" },
];
const SPINE_COLORS = ["#6e2f28", "#2e4a5a", "#5a4a22", "#3c5a3a", "#5a2e4a", "#7a4a26", "#33415e", "#6b3a2a", "#476b5e", "#59462e"];

export function drawBookshelf(g) {
  const x = 336, y = 128, w = 196, h = 330;
  g.save();
  g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 16; g.shadowOffsetY = 8;
  woodPanel(g, x, y, w, h, "#54371f", "#38220f", "#6e4a2a");
  g.restore();
  const shelfH = 98;
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 16 + shelf * (shelfH + 8);
    g.fillStyle = "#241608";
    g.fillRect(x + 12, sy, w - 24, shelfH);
    let bx = x + 18;
    for (let i = 0; i < 10 && bx < x + w - 30; i++) {
      const bw = 11 + ((i * 7 + shelf * 11) % 4);
      const bh = shelfH - 14 - ((i * 13 + shelf * 5) % 12);
      const gilt = GILT_BOOKS.find((b) => b.shelf === shelf && b.index === i);
      g.fillStyle = gilt ? "#7a2e24" : SPINE_COLORS[(i + shelf * 3) % SPINE_COLORS.length];
      g.fillRect(bx, sy + shelfH - bh, bw, bh);
      g.fillStyle = "rgba(255,225,170,0.28)";
      g.fillRect(bx, sy + shelfH - bh, bw, 3);
      g.fillRect(bx, sy + shelfH - 12, bw, 2);
      if (gilt) {
        g.fillStyle = "#f0cd72";
        g.beginPath(); g.arc(bx + bw / 2, sy + shelfH - bh + 20, 8.5, 0, Math.PI * 2); g.fill();
        text(g, gilt.digit, bx + bw / 2, sy + shelfH - bh + 21, { size: 13, color: "#4a2c08", weight: "bold" });
      }
      bx += bw + 2;
    }
    woodPanel(g, x + 8, sy + shelfH, w - 16, 9, "#63452a", "#402a14", "#7d5836");
  }
}

function drawGrandfatherClock(g, state, now) {
  const x = 196, y = 104, w = 112;
  g.save();
  g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 18; g.shadowOffsetY = 8;
  woodPanel(g, x, y, w, 398, "#5a3a20", "#3a2410", "#75502c");
  g.restore();
  // Hood with arched top and the stopped face: 7:25.
  g.fillStyle = "#4a2f18";
  g.beginPath();
  g.moveTo(x - 4, y + 58); g.lineTo(x - 4, y + 26);
  g.quadraticCurveTo(x + w / 2, y - 22, x + w + 4, y + 26);
  g.lineTo(x + w + 4, y + 58); g.closePath(); g.fill();
  g.strokeStyle = "rgba(232,200,119,0.5)"; g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x + 2, y + 54); g.lineTo(x + 2, y + 28);
  g.quadraticCurveTo(x + w / 2, y - 14, x + w - 2, y + 28);
  g.lineTo(x + w - 2, y + 54); g.stroke();
  drawClockFace(g, x + w / 2, y + 66, 40, 7, 25);
  text(g, "7:25", x + w / 2, y + 128, { size: 13, color: "rgba(240,220,175,0.85)", spacing: 3 });
  // Glass trunk: pendulum still swings, weights hang either side.
  const tx = x + 14, ty = y + 142, tw = w - 28, th = 158;
  g.fillStyle = vGrad(g, tx, ty, tw, th, [[0, "#1c130a"], [1, "#120b05"]]);
  g.fillRect(tx, ty, tw, th);
  g.strokeStyle = "#75502c"; g.lineWidth = 4; g.strokeRect(tx, ty, tw, th);
  const swing = Math.sin(now * 0.0021) * 0.24;
  const px = tx + tw / 2, py = ty + 12;
  const bobX = px + Math.sin(swing) * 104, bobY = py + Math.cos(swing) * 104;
  g.strokeStyle = "#c9a24e"; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(px, py); g.lineTo(bobX, bobY); g.stroke();
  g.fillStyle = vGrad(g, bobX - 17, bobY - 17, 34, 34, [[0, "#f0cd72"], [1, "#9a742e"]]);
  g.beginPath(); g.arc(bobX, bobY, 17, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(70,48,10,0.8)"; g.lineWidth = 2;
  g.beginPath(); g.arc(bobX, bobY, 17, 0, Math.PI * 2); g.stroke();
  for (const wx of [tx + 12, tx + tw - 12]) {
    g.strokeStyle = "rgba(200,170,110,0.6)"; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(wx, ty + 4); g.lineTo(wx, ty + 78); g.stroke();
    g.fillStyle = "#8a6420";
    rr(g, wx - 6, ty + 78, 12, 40, 5); g.fill();
  }
  // Lower panel: four screws, or swung open with the iron key inside.
  const lx = x + 12, ly = y + 310, lw = w - 24, lh = 78;
  if (state.clockPanelOpen) {
    g.fillStyle = "#160e06"; g.fillRect(lx, ly, lw, lh);
    g.strokeStyle = "#75502c"; g.lineWidth = 3; g.strokeRect(lx, ly, lw, lh);
    if (!state.inventory.includes("ironKey")) {
      lampGlow(g, lx + lw / 2, ly + lh / 2, 62, 0.3);
      drawKey(g, lx + lw / 2, ly + lh / 2, 0.95, "#c8ccd4", "#5a5e66");
    }
    // The removed panel leans against the clock's foot.
    g.save();
    g.translate(x - 18, ly + lh + 8);
    g.rotate(-0.32);
    woodPanel(g, -8, -66, 48, 72, "#5a3a20", "#3a2410", "#75502c");
    g.restore();
  } else {
    woodPanel(g, lx, ly, lw, lh, "#63452a", "#402a14", "#7d5836");
    for (const [sx, sy] of [[lx + 12, ly + 12], [lx + lw - 12, ly + 12], [lx + 12, ly + lh - 12], [lx + lw - 12, ly + lh - 12]]) {
      screwHead(g, sx, sy, 5);
    }
    text(g, "SERVICE", x + w / 2, ly + lh / 2, { size: 11, color: "rgba(240,220,175,0.55)", spacing: 3 });
  }
}

function drawDoorWithThreeLocks(g, state, now) {
  const x = 876, y = 118, w = 196, h = 356;
  // Stone surround and heavy frame.
  g.fillStyle = vGrad(g, x - 16, y - 18, w + 32, h + 18, [[0, "#4c4438"], [1, "#332c22"]]);
  rr(g, x - 16, y - 18, w + 32, h + 18, 10); g.fill();
  g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 2; rr(g, x - 16, y - 18, w + 32, h + 18, 10); g.stroke();
  text(g, "VAULT", x + w / 2, y - 2, { size: 14, color: "#d8c491", spacing: 6, weight: "bold" });
  if (state.escaped) {
    // Door swung wide: daylight and freedom beyond.
    const grad = vGrad(g, x, y, w, h, [[0, "#fff3d0"], [0.55, "#ffd98c"], [1, "#e8a95c"]]);
    g.fillStyle = grad; g.fillRect(x, y, w, h);
    lampGlow(g, x + w / 2, y + h / 2, 300, 0.55);
    g.save();
    g.translate(x + w, y);
    g.transform(-0.42, 0.06, 0, 1, 0, 0);
    woodPanel(g, 0, 0, w, h, "#4c331e", "#2e1c0c", "#63452a");
    g.strokeStyle = "rgba(15,8,3,0.75)"; g.lineWidth = 3;
    for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(i * (w / 5), 0); g.lineTo(i * (w / 5), h); g.stroke(); }
    g.fillStyle = "#33363c";
    g.fillRect(0, 34, w, 20);
    g.fillRect(0, h - 52, w, 20);
    g.strokeStyle = "#22242a"; g.lineWidth = 7;
    g.beginPath(); g.arc(w - 36, 196, 18, 0.15 * Math.PI, 0.95 * Math.PI); g.stroke();
    g.restore();
    return;
  }
  // The door leaf: vertical planks, iron bands, rivets.
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < 5; i++) {
    woodPanel(g, x + i * (w / 5), y, w / 5 + 1, h, "#553a20", "#38220f", "#6e4a2a");
  }
  g.restore();
  g.strokeStyle = "rgba(15,8,3,0.9)"; g.lineWidth = 3; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  for (const by of [y + 34, y + h - 52]) {
    g.fillStyle = hGrad(g, x, by, w, 20, [[0, "#3c3f45"], [0.5, "#5a5e66"], [1, "#33363c"]]);
    g.fillRect(x, by, w, 20);
    g.fillStyle = "#22242a";
    for (let rx = x + 16; rx < x + w; rx += 34) {
      g.beginPath(); g.arc(rx, by + 10, 4, 0, Math.PI * 2); g.fill();
    }
  }
  drawDialLock(g, state, 968, 214, 44);
  drawKeypadPlate(g, state, 1006, 236, 66, 104);
  drawPadlockAndChain(g, state, now);
  // Handle ring.
  g.strokeStyle = "#2c2e33"; g.lineWidth = 6;
  g.beginPath(); g.arc(x + 34, y + 196, 17, 0.15 * Math.PI, 0.95 * Math.PI); g.stroke();
  g.fillStyle = "#3c3f45";
  g.beginPath(); g.arc(x + 34, y + 196, 8, 0, Math.PI * 2); g.fill();
}

export function drawDialLock(g, state, cx, cy, r) {
  g.save();
  g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 10; g.shadowOffsetY = 4;
  g.fillStyle = vGrad(g, cx - r, cy - r, r * 2, r * 2, [[0, "#e8c877"], [0.5, "#b98f3e"], [1, "#7d5c20"]]);
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.restore();
  g.strokeStyle = "rgba(70,48,10,0.9)"; g.lineWidth = 2.5;
  g.beginPath(); g.arc(cx, cy, r - 1, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(a) * (r - 13), ny = cy + Math.sin(a) * (r - 13);
    text(g, String(i), nx, ny, { size: r * 0.34, color: "#3d2a08", weight: "bold" });
    g.strokeStyle = "rgba(61,42,8,0.7)"; g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
    g.lineTo(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7));
    g.stroke();
  }
  // Pointer at the top and a hub showing the three wheels.
  g.fillStyle = "#7a2e24";
  g.beginPath(); g.moveTo(cx - 6, cy - r - 2); g.lineTo(cx + 6, cy - r - 2); g.lineTo(cx, cy - r + 9); g.closePath(); g.fill();
  g.fillStyle = vGrad(g, cx - 20, cy - 15, 40, 30, [[0, "#3c3f45"], [1, "#22242a"]]);
  rr(g, cx - 21, cy - 15, 42, 30, 6); g.fill();
  text(g, state.dialWheels.join(""), cx, cy + 1, { size: 19, color: state.dialOpen ? "#9fe8a8" : "#f0d9a0", weight: "bold", font: "'Courier New', monospace" });
  if (state.dialOpen) drawOpenTick(g, cx + r - 4, cy - r + 4);
}

export function drawKeypadPlate(g, state, x, y, w, h) {
  brassPlate(g, x, y, w, h, 9);
  g.fillStyle = "#14181c";
  rr(g, x + 9, y + 10, w - 18, 22, 4); g.fill();
  const shown = state.keypadOpen ? "OPEN" : (state.keypadEntry.padEnd(4, "·"));
  text(g, shown, x + w / 2, y + 22, { size: 15, color: state.keypadOpen ? "#9fe8a8" : "#ffd98c", weight: "bold", font: "'Courier New', monospace" });
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const bx = x + 10 + col * ((w - 20) / 3);
      const by = y + 40 + row * 15.5;
      g.fillStyle = vGrad(g, bx, by, 13, 12, [[0, "#4a4e55"], [1, "#2c2e33"]]);
      rr(g, bx + 1, by, 12, 11.5, 3); g.fill();
    }
  }
  if (state.keypadOpen) drawOpenTick(g, x + w - 4, y + 4);
}

function drawPadlockAndChain(g, state, now) {
  const cx = 909, cy = 366;
  // Chain across the door's left edge to the frame staple.
  g.strokeStyle = "#33363c"; g.lineWidth = 5;
  g.setLineDash([9, 6]);
  g.beginPath();
  g.moveTo(862, 330);
  g.quadraticCurveTo(cx - 6, state.padlockOpen ? 396 : 352, cx - 16, cy - 18);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = "#3c3f45";
  rr(g, 852, 316, 18, 30, 4); g.fill();
  // Shackle: closed through the hasp, or sprung open and hanging.
  g.strokeStyle = "#9aa0a8"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath();
  if (state.padlockOpen) {
    g.arc(cx + 8, cy - 26, 21, Math.PI * 1.05, Math.PI * 2.25);
  } else {
    g.arc(cx, cy - 24, 21, Math.PI, Math.PI * 2);
    g.moveTo(cx - 21, cy - 24); g.lineTo(cx - 21, cy - 6);
    g.moveTo(cx + 21, cy - 24); g.lineTo(cx + 21, cy - 6);
  }
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3;
  g.beginPath(); g.arc(cx, cy - 24, 21, Math.PI * 1.15, Math.PI * 1.55); g.stroke();
  // Body.
  g.save();
  g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 10; g.shadowOffsetY = 5;
  g.fillStyle = vGrad(g, cx - 30, cy - 14, 60, 58, [[0, "#e8c877"], [0.45, "#c49a45"], [1, "#7d5c20"]]);
  rr(g, cx - 30, cy - 14, 60, 58, 10); g.fill();
  g.restore();
  g.strokeStyle = "rgba(70,48,10,0.9)"; g.lineWidth = 2.5; rr(g, cx - 29, cy - 13, 58, 56, 10); g.stroke();
  g.fillStyle = "#2c1e08";
  g.beginPath(); g.arc(cx, cy + 8, 7.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(cx - 4.5, cy + 12); g.lineTo(cx + 4.5, cy + 12); g.lineTo(cx + 6.5, cy + 28); g.lineTo(cx - 6.5, cy + 28); g.closePath(); g.fill();
  if (state.padlockOpen) drawOpenTick(g, cx + 30, cy - 16);
}

export function drawOpenTick(g, cx, cy) {
  g.fillStyle = "#2e7a3c";
  g.beginPath(); g.arc(cx, cy, 13, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#dff5e2"; g.lineWidth = 2; g.stroke();
  g.strokeStyle = "#ffffff"; g.lineWidth = 3.4; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(cx - 6, cy + 0.5); g.lineTo(cx - 1.5, cy + 5); g.lineTo(cx + 6.5, cy - 5); g.stroke();
}

function drawDeskAndLamp(g, state, now) {
  const x = 548, y = 392, w = 232;
  g.save();
  g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 16; g.shadowOffsetY = 10;
  woodPanel(g, x, y, w, 18, "#75502c", "#4c331e", "#8a6238"); // desktop
  g.restore();
  woodPanel(g, x + 10, y + 18, w - 20, 96, "#54371f", "#38220f", "#6e4a2a"); // body
  for (const lx of [x + 16, x + w - 30]) {
    woodPanel(g, lx, y + 114, 14, 34, "#402a14", "#2a1a0a", "#54371f");
  }
  // Drawer front: locked, or open with its contents.
  const dx = 566, dy = 428, dw = 176, dh = 62;
  if (state.drawerOpen) {
    g.fillStyle = "#1c1208"; g.fillRect(dx, dy, dw, dh);
    g.strokeStyle = "#8a6238"; g.lineWidth = 3; g.strokeRect(dx, dy, dw, dh);
    // The drawer box slid toward the viewer.
    g.fillStyle = vGrad(g, dx - 8, dy + dh - 6, dw + 16, 30, [[0, "#6e4a2a"], [1, "#402a14"]]);
    g.beginPath();
    g.moveTo(dx - 8, dy + dh + 22); g.lineTo(dx + 6, dy + dh - 6);
    g.lineTo(dx + dw - 6, dy + dh - 6); g.lineTo(dx + dw + 8, dy + dh + 22);
    g.closePath(); g.fill();
    if (!state.drawerLooted) {
      drawNoteIcon(g, dx + 52, dy + 30, 0.72);
      // screwdriver lying in the drawer
      g.save(); g.translate(dx + 128, dy + 34); g.rotate(0.12);
      g.fillStyle = "#7e2a20"; rr(g, -30, -7, 30, 14, 6); g.fill();
      g.fillStyle = "#c9c2b2"; g.fillRect(0, -3, 34, 6);
      g.restore();
    }
  } else {
    woodPanel(g, dx, dy, dw, dh, "#63452a", "#402a14", "#7d5836");
    g.strokeStyle = "rgba(30,17,8,0.7)"; g.lineWidth = 2;
    g.strokeRect(dx + 10, dy + 9, dw - 20, dh - 18);
    // Brass pull + keyhole escutcheon.
    g.strokeStyle = "#c49a45"; g.lineWidth = 5; g.lineCap = "round";
    g.beginPath(); g.arc(dx + dw / 2, dy + 26, 17, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
    brassPlate(g, dx + dw / 2 - 11, dy + 40, 22, 16, 5);
    g.fillStyle = "#2c1e08";
    g.beginPath(); g.arc(dx + dw / 2, dy + 46, 3.4, 0, Math.PI * 2); g.fill();
    g.fillRect(dx + dw / 2 - 1.6, dy + 46, 3.2, 6);
  }
  // Papers, an inkwell and a pocket watch on the desktop.
  g.save();
  g.translate(x + 52, y - 4); g.rotate(-0.06);
  g.fillStyle = "#e8d9b4"; g.fillRect(-34, -7, 68, 10);
  g.strokeStyle = "rgba(90,64,30,0.6)"; g.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-28, -4 + i * 3.4); g.lineTo(24 - i * 8, -4 + i * 3.4); g.stroke(); }
  g.restore();
  g.fillStyle = "#22242a";
  rr(g, x + 104, y - 14, 18, 14, 3); g.fill();
  g.fillStyle = "#3c3f45"; g.fillRect(x + 109, y - 19, 8, 6);
  g.strokeStyle = "#c49a45"; g.lineWidth = 2.4;
  g.beginPath(); g.arc(x + 152, y - 5, 11, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#f2e7cb";
  g.beginPath(); g.arc(x + 152, y - 5, 9.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#2c2110"; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(x + 152, y - 5); g.lineTo(x + 147, y - 10); g.stroke();
  g.beginPath(); g.moveTo(x + 152, y - 5); g.lineTo(x + 158, y - 8); g.stroke();
  drawDeskLamp(g, state, now);
}

function drawDeskLamp(g, state, now) {
  const bx = 738, by = 392;
  g.fillStyle = "#2c2e33";
  g.beginPath(); g.ellipse(bx, by, 26, 7, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#3c3f45"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(bx, by - 2); g.quadraticCurveTo(bx + 4, by - 52, bx - 8, by - 74); g.stroke();
  const flicker = state.lampOn ? 1 + Math.sin(now * 0.011) * 0.02 + Math.sin(now * 0.037) * 0.015 : 0;
  g.save();
  g.translate(bx - 12, by - 82);
  g.rotate(0.5);
  g.fillStyle = vGrad(g, -30, -22, 60, 44, [[0, "#2e5a44"], [1, "#1c3a2c"]]);
  g.beginPath();
  g.moveTo(-16, -22); g.lineTo(16, -22); g.lineTo(32, 16); g.lineTo(-32, 16);
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(232,200,119,0.65)"; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(-32, 16); g.lineTo(32, 16); g.stroke();
  if (state.lampOn) {
    g.fillStyle = `rgba(255,224,160,${0.95 * flicker})`;
    g.beginPath(); g.ellipse(0, 15, 27, 6, 0, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  if (state.lampOn) lampGlow(g, bx - 20, by - 62, 120, 0.4 * flicker);
}

function drawRug(g, state) {
  // A deep-red rug in perspective; its near-left corner lifts to hide a key.
  const pts = [[452, 506], [828, 506], [884, 592], [396, 592]];
  g.save();
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (const [px, py] of pts.slice(1)) g.lineTo(px, py);
  g.closePath();
  g.fillStyle = vGrad(g, 0, 506, 1280, 86, [[0, "#6e2a26"], [1, "#4c1a18"]]);
  g.fill();
  g.clip();
  g.strokeStyle = "rgba(232,200,119,0.5)"; g.lineWidth = 3;
  g.strokeRect(452, 516, 376, 66);
  g.strokeStyle = "rgba(232,200,119,0.28)"; g.lineWidth = 1.6;
  g.strokeRect(468, 524, 344, 50);
  g.fillStyle = "rgba(232,200,119,0.35)";
  for (let i = 0; i < 7; i++) {
    const cx = 508 + i * 44, cy = 549;
    g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4);
    g.fillRect(-7, -7, 14, 14);
    g.restore();
  }
  g.restore();
  g.strokeStyle = "rgba(20,8,6,0.8)"; g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (const [px, py] of pts.slice(1)) g.lineTo(px, py);
  g.closePath(); g.stroke();
  if (state.rugLifted) {
    // Folded-back corner revealing floorboards — and, until taken, the key.
    g.fillStyle = "#3a2410";
    g.beginPath(); g.moveTo(396, 592); g.lineTo(452, 506); g.lineTo(528, 592); g.closePath(); g.fill();
    g.fillStyle = vGrad(g, 420, 520, 110, 72, [[0, "#8a3a30"], [1, "#5c221e"]]);
    g.beginPath(); g.moveTo(452, 506); g.lineTo(528, 592); g.lineTo(560, 540); g.closePath(); g.fill();
    g.strokeStyle = "rgba(232,200,119,0.55)"; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(452, 506); g.lineTo(528, 592); g.stroke();
    if (!state.inventory.includes("brassKey")) {
      lampGlow(g, 462, 566, 56, 0.32);
      drawKey(g, 462, 566, 0.9);
    }
  } else {
    // The corner sits proud, with a tell-tale shadow line.
    g.fillStyle = "rgba(0,0,0,0.4)";
    g.beginPath(); g.moveTo(396, 592); g.lineTo(452, 506); g.lineTo(486, 592); g.closePath(); g.fill();
    g.fillStyle = "#7a322c";
    g.beginPath(); g.moveTo(396, 592); g.lineTo(452, 506); g.lineTo(470, 560); g.lineTo(428, 592); g.closePath(); g.fill();
  }
}

function drawCoatStand(g) {
  const x = 1148;
  g.strokeStyle = "#3a2410"; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.moveTo(x, 300); g.lineTo(x, 486); g.stroke();
  g.lineWidth = 5;
  for (const dir of [-1, 1]) {
    g.beginPath(); g.moveTo(x, 486); g.lineTo(x + dir * 30, 502); g.stroke();
    g.beginPath(); g.moveTo(x, 322); g.quadraticCurveTo(x + dir * 30, 312, x + dir * 34, 292); g.stroke();
  }
  // The clockmaker's hat and coat, still waiting for him.
  g.fillStyle = "#2c2118";
  g.beginPath(); g.ellipse(x - 34, 290, 26, 7, -0.18, 0, Math.PI * 2); g.fill();
  g.fillRect(x - 50, 258, 32, 32);
  g.fillStyle = "#33413a";
  g.beginPath();
  g.moveTo(x + 34, 296);
  g.quadraticCurveTo(x + 58, 340, x + 52, 438);
  g.lineTo(x + 18, 438);
  g.quadraticCurveTo(x + 16, 350, x + 34, 296);
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 2; g.stroke();
}

function drawDustMotes(g, now) {
  g.fillStyle = "rgba(255,226,170,0.5)";
  for (let i = 0; i < 26; i++) {
    const seed = i * 137.5;
    const x = 160 + ((seed * 7.3) % 960) + Math.sin(now * 0.00022 + seed) * 16;
    const y = 110 + ((seed * 3.1 + now * 0.004) % 360);
    const r = 1 + (i % 3) * 0.7;
    g.globalAlpha = 0.14 + 0.12 * Math.sin(now * 0.001 + seed);
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
}

function drawHotspotFeedback(g, hoverId, glowSpot, now) {
  if (glowSpot) {
    const s = HOTSPOTS.find((h) => h.id === glowSpot);
    if (s) {
      const pulse = 0.35 + 0.3 * Math.sin(now * 0.005);
      g.strokeStyle = `rgba(255,214,120,${pulse})`;
      g.lineWidth = 3;
      rr(g, s.x - 4, s.y - 4, s.w + 8, s.h + 8, 12);
      g.stroke();
      lampGlow(g, s.x + s.w / 2, s.y + s.h / 2, Math.max(s.w, s.h) * 0.75, pulse * 0.4);
    }
  }
  if (hoverId) {
    const s = HOTSPOTS.find((h) => h.id === hoverId);
    if (s) {
      g.strokeStyle = "rgba(255,230,180,0.75)";
      g.lineWidth = 2.2;
      rr(g, s.x - 3, s.y - 3, s.w + 6, s.h + 6, 10);
      g.stroke();
      // Label chip above the hotspot.
      g.font = "600 15px Georgia, serif";
      const tw = g.measureText(s.label).width + 22;
      const lx = Math.min(Math.max(s.x + s.w / 2 - tw / 2, 8), 1280 - tw - 8);
      const ly = Math.max(s.y - 38, 62);
      g.fillStyle = "rgba(24,15,7,0.88)";
      rr(g, lx, ly, tw, 27, 13); g.fill();
      g.strokeStyle = "rgba(232,200,119,0.6)"; g.lineWidth = 1.4; rr(g, lx, ly, tw, 27, 13); g.stroke();
      text(g, s.label, lx + tw / 2, ly + 14, { size: 15, color: "#f5e6c8", weight: "600" });
    }
  }
}
