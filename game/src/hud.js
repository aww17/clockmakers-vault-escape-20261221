// hud.js — everything around the room: the title header with timer and lock
// tally, the narration line, the inventory bar of found items, the hint
// button, and the title and escape screens that bookend the room.

import { rr, vGrad, text, drawKey, drawScrewdriver, drawNoteIcon, lampGlow, gear } from "./art.js";
import { ITEMS, formatTime, locksOpen } from "./state.js";
import { drawOpenTick } from "./room.js";

export function drawHeader(g, state) {
  g.fillStyle = vGrad(g, 0, 0, 1280, 56, [[0, "#241708"], [1, "#170e05"]]);
  g.fillRect(0, 0, 1280, 56);
  g.fillStyle = "rgba(232,200,119,0.55)";
  g.fillRect(0, 55, 1280, 1.6);
  gear(g, 34, 28, 15, 9, "#8a6a30", "#241708", state.elapsed * 0.15);
  text(g, "THE CLOCKMAKER'S VAULT", 62, 29, { size: 22, color: "#f5e6c8", weight: "bold", align: "left", spacing: 2 });
  text(g, "an escape room in one frame", 64, 47, { size: 11.5, color: "rgba(240,220,175,0.55)", align: "left", font: "italic Georgia, serif" });
  // Lock tally: padlock, keypad, dial.
  const locks = [
    ["PADLOCK", state.padlockOpen],
    ["KEYPAD", state.keypadOpen],
    ["DIAL", state.dialOpen],
  ];
  locks.forEach(([label, open], i) => {
    const lx = 560 + i * 118;
    g.fillStyle = open ? "rgba(46,122,60,0.32)" : "rgba(122,46,36,0.32)";
    rr(g, lx, 12, 106, 32, 16); g.fill();
    g.strokeStyle = open ? "rgba(120,220,140,0.7)" : "rgba(232,160,130,0.55)";
    g.lineWidth = 1.6; rr(g, lx, 12, 106, 32, 16); g.stroke();
    text(g, open ? "✓ " + label : "✕ " + label, lx + 53, 29, { size: 13.5, color: open ? "#b8f0c2" : "#f0c8b0", weight: "bold", spacing: 1 });
  });
  text(g, formatTime(state.elapsed), 952, 29, { size: 21, color: "#ffd98c", weight: "bold", font: "'Courier New', monospace" });
  return drawHeaderButtons(g, state);
}

function headerButton(g, id, x, label, width = 86) {
  g.fillStyle = vGrad(g, x, 11, width, 34, [[0, "#4a3418"], [1, "#2e2010"]]);
  rr(g, x, 11, width, 34, 9); g.fill();
  g.strokeStyle = "rgba(232,200,119,0.6)"; g.lineWidth = 1.6; rr(g, x, 11, width, 34, 9); g.stroke();
  text(g, label, x + width / 2, 29, { size: 15, color: "#f5e6c8", weight: "bold" });
  return { id, x, y: 11, w: width, h: 34 };
}

function drawHeaderButtons(g, state) {
  return [
    headerButton(g, "hint", 1018, `Hint${state.hintsUsed ? " ×" + state.hintsUsed : ""}`, 96),
    headerButton(g, "sound", 1122, state.muted ? "Muted" : "Sound", 76),
    headerButton(g, "restart", 1206, "Restart", 66),
  ];
}

export function drawMessageBar(g, state, now) {
  const age = now - state.messageAt;
  const alpha = age < 400 ? age / 400 : 1;
  g.save();
  g.globalAlpha = alpha;
  g.font = "italic 19px Georgia, serif";
  const tw = Math.min(g.measureText(state.message).width + 44, 1180);
  const x = 640 - tw / 2, y = 556;
  g.fillStyle = "rgba(18,11,5,0.88)";
  rr(g, x, y, tw, 40, 20); g.fill();
  g.strokeStyle = "rgba(232,200,119,0.55)"; g.lineWidth = 1.6; rr(g, x, y, tw, 40, 20); g.stroke();
  text(g, state.message, 640, y + 21, { size: 19, color: "#f5e6c8", font: "italic Georgia, serif" });
  g.restore();
}

const SLOT = { x: 196, y: 620, w: 104, h: 88, gap: 14, count: 6 };

export function drawInventory(g, state) {
  g.fillStyle = vGrad(g, 0, 604, 1280, 116, [[0, "#20140a"], [1, "#140c05"]]);
  g.fillRect(0, 604, 1280, 116);
  g.fillStyle = "rgba(232,200,119,0.55)";
  g.fillRect(0, 604, 1280, 1.6);
  text(g, "INVENTORY", 34, 640, { size: 16, color: "#e8c877", weight: "bold", align: "left", spacing: 3 });
  text(g, "what you have found", 34, 664, { size: 12.5, color: "rgba(240,220,175,0.55)", align: "left", font: "italic Georgia, serif" });
  text(g, state.selected ? `In hand: ${ITEMS[state.selected].name}` : "Click an item to hold it,", 34, 690, { size: 13.5, color: "#f5e6c8", align: "left" });
  if (!state.selected) text(g, "then click where it belongs.", 34, 708, { size: 13.5, color: "rgba(240,220,175,0.7)", align: "left" });
  const buttons = [];
  for (let i = 0; i < SLOT.count; i++) {
    const sx = SLOT.x + i * (SLOT.w + SLOT.gap);
    const itemId = state.inventory[i];
    const selected = itemId && state.selected === itemId;
    g.fillStyle = selected ? "rgba(232,200,119,0.20)" : "rgba(255,240,210,0.05)";
    rr(g, sx, SLOT.y, SLOT.w, SLOT.h, 12); g.fill();
    g.strokeStyle = selected ? "#e8c877" : "rgba(232,200,119,0.35)";
    g.lineWidth = selected ? 3 : 1.6;
    rr(g, sx, SLOT.y, SLOT.w, SLOT.h, 12); g.stroke();
    if (itemId) {
      drawItemIcon(g, itemId, sx + SLOT.w / 2, SLOT.y + 36, 1);
      text(g, ITEMS[itemId].name, sx + SLOT.w / 2, SLOT.y + 72, { size: 14.5, color: selected ? "#ffe9b8" : "#e8d9b4", weight: "bold" });
      buttons.push({ id: `item:${itemId}`, x: sx, y: SLOT.y, w: SLOT.w, h: SLOT.h });
    } else {
      text(g, "·", sx + SLOT.w / 2, SLOT.y + 44, { size: 26, color: "rgba(240,220,175,0.22)" });
    }
  }
  // Objective card on the right of the bar.
  const ox = 930, oy = 620, ow = 316, oh = 88;
  g.fillStyle = "rgba(255,240,210,0.05)";
  rr(g, ox, oy, ow, oh, 12); g.fill();
  g.strokeStyle = "rgba(232,200,119,0.35)"; g.lineWidth = 1.6; rr(g, ox, oy, ow, oh, 12); g.stroke();
  text(g, "OBJECTIVE", ox + 18, oy + 20, { size: 13, color: "#e8c877", weight: "bold", align: "left", spacing: 3 });
  const open = locksOpen(state);
  text(g, state.escaped ? "You escaped the vault." : `Open all three locks — ${open} of 3 open.`, ox + 18, oy + 46, { size: 16.5, color: "#f5e6c8", align: "left" });
  text(g, "Chain the clues. The room answers itself.", ox + 18, oy + 70, { size: 13.5, color: "rgba(240,220,175,0.6)", align: "left", font: "italic Georgia, serif" });
  return buttons;
}

export function drawItemIcon(g, itemId, cx, cy, scale) {
  if (itemId === "brassKey") drawKey(g, cx, cy, 0.92 * scale);
  else if (itemId === "ironKey") drawKey(g, cx, cy, 1.02 * scale, "#c8ccd4", "#5a5e66");
  else if (itemId === "screwdriver") drawScrewdriver(g, cx, cy, 1.05 * scale);
  else if (itemId === "note") drawNoteIcon(g, cx, cy, 0.78 * scale);
}

export function drawTitleScreen(g, state, now) {
  g.fillStyle = "rgba(10,6,3,0.62)";
  g.fillRect(0, 56, 1280, 548);
  lampGlow(g, 640, 300, 430, 0.3);
  gear(g, 640, 196, 54, 12, "#8a6a30", "rgba(10,6,3,0)", now * 0.00006);
  gear(g, 640, 196, 30, 9, "#c49a45", "rgba(10,6,3,0)", -now * 0.00009);
  text(g, "THE CLOCKMAKER'S", 640, 300, { size: 58, color: "#f5e6c8", weight: "bold", spacing: 4 });
  text(g, "VAULT", 640, 362, { size: 72, color: "#e8c877", weight: "bold", spacing: 16 });
  text(g, "One room. Three locks — a padlock, a keypad, a dial. Every answer is hidden in plain sight.", 640, 414, { size: 19, color: "rgba(245,230,200,0.92)", font: "italic Georgia, serif" });
  const bx = 640 - 150, by = 448;
  g.fillStyle = vGrad(g, bx, by, 300, 58, [[0, "#8a3a30"], [1, "#5c221e"]]);
  rr(g, bx, by, 300, 58, 14); g.fill();
  g.strokeStyle = "#e8c877"; g.lineWidth = 2.4; rr(g, bx, by, 300, 58, 14); g.stroke();
  text(g, "BEGIN THE ESCAPE", 640, by + 30, { size: 21, color: "#f5e6c8", weight: "bold", spacing: 2 });
  text(g, "Mouse to search and use · keyboard for the keypad and dial · H for a hint", 640, 542, { size: 15, color: "rgba(240,220,175,0.7)" });
  return [{ id: "begin", x: bx, y: by, w: 300, h: 58 }];
}

export function drawEscapeScreen(g, state, now) {
  g.fillStyle = "rgba(20,12,4,0.45)";
  g.fillRect(0, 56, 1280, 548);
  lampGlow(g, 974, 300, 380, 0.5);
  const cx = 430;
  text(g, "YOU ESCAPED", cx, 208, { size: 64, color: "#ffe9b8", weight: "bold", spacing: 3 });
  text(g, "The vault door swings wide. Morning, and freedom.", cx, 258, { size: 20, color: "#f5e6c8", font: "italic Georgia, serif" });
  const stats = [
    ["Time in the vault", formatTime(state.elapsed)],
    ["Hints taken", String(state.hintsUsed)],
    ["Locks opened", "3 of 3 — padlock, keypad, dial"],
    ["Items found", `${state.inventory.length} of 4`],
  ];
  stats.forEach(([label, value], i) => {
    const y = 316 + i * 42;
    g.fillStyle = "rgba(18,11,5,0.78)";
    rr(g, cx - 240, y - 17, 480, 36, 10); g.fill();
    g.strokeStyle = "rgba(232,200,119,0.4)"; g.lineWidth = 1.4; rr(g, cx - 240, y - 17, 480, 36, 10); g.stroke();
    text(g, label, cx - 222, y + 1, { size: 16, color: "rgba(240,220,175,0.8)", align: "left" });
    text(g, value, cx + 222, y + 1, { size: 17, color: "#ffe9b8", weight: "bold", align: "right" });
  });
  const bx = cx - 150, by = 500;
  g.fillStyle = vGrad(g, bx, by, 300, 54, [[0, "#8a3a30"], [1, "#5c221e"]]);
  rr(g, bx, by, 300, 54, 14); g.fill();
  g.strokeStyle = "#e8c877"; g.lineWidth = 2.4; rr(g, bx, by, 300, 54, 14); g.stroke();
  text(g, "PLAY AGAIN", cx, by + 28, { size: 20, color: "#f5e6c8", weight: "bold", spacing: 2 });
  return [{ id: "restart", x: bx, y: by, w: 300, h: 54 }];
}
