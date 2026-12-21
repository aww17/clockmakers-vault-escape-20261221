// art.js — small drawing primitives shared by the room and the close-ups:
// wood grain, brass, paper, soft lamplight and rounded panels. Everything is
// painted on canvas at runtime; the game ships no image files.

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function vGrad(g, x, y, w, h, stops) {
  const grad = g.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  return grad;
}

export function hGrad(g, x, y, w, h, stops) {
  const grad = g.createLinearGradient(x, y, x + w, y);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  return grad;
}

// A plank of wood with grain lines and a bevelled edge.
export function woodPanel(g, x, y, w, h, base = "#6b4226", dark = "#4a2c17", light = "#8a5a34") {
  g.fillStyle = vGrad(g, x, y, w, h, [[0, light], [0.18, base], [0.85, base], [1, dark]]);
  g.fillRect(x, y, w, h);
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = "rgba(46,26,12,0.28)";
  g.lineWidth = 1.4;
  const rows = Math.max(2, Math.floor(h / 26));
  for (let i = 0; i < rows; i++) {
    const gy = y + (h / rows) * i + 8 + ((i * 37) % 9);
    g.beginPath();
    g.moveTo(x, gy);
    for (let px = x; px <= x + w; px += 24) {
      g.lineTo(px, gy + Math.sin((px + i * 61) * 0.045) * 2.2);
    }
    g.stroke();
  }
  g.restore();
  g.strokeStyle = "rgba(30,17,8,0.85)";
  g.lineWidth = 2;
  g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  g.strokeStyle = "rgba(255,214,160,0.20)";
  g.lineWidth = 1;
  g.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
}

// Brushed brass plate with corner screws.
export function brassPlate(g, x, y, w, h, r = 8) {
  g.fillStyle = vGrad(g, x, y, w, h, [[0, "#e8c877"], [0.35, "#c49a45"], [0.7, "#a37c2e"], [1, "#7d5c20"]]);
  rr(g, x, y, w, h, r); g.fill();
  g.strokeStyle = "rgba(70,48,10,0.9)"; g.lineWidth = 2; rr(g, x + 1, y + 1, w - 2, h - 2, r); g.stroke();
  g.strokeStyle = "rgba(255,240,200,0.55)"; g.lineWidth = 1; rr(g, x + 4, y + 4, w - 8, h - 8, r - 2); g.stroke();
  for (const [sx, sy] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) {
    screwHead(g, sx, sy, 3.4);
  }
}

export function screwHead(g, cx, cy, r) {
  g.fillStyle = vGrad(g, cx - r, cy - r, r * 2, r * 2, [[0, "#d9d2c4"], [1, "#8b8272"]]);
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(40,34,24,0.8)"; g.lineWidth = 1.1;
  g.beginPath(); g.moveTo(cx - r * 0.7, cy); g.lineTo(cx + r * 0.7, cy); g.stroke();
}

// A pool of warm light centred at (cx, cy).
export function lampGlow(g, cx, cy, radius, strength = 0.5) {
  const grad = g.createRadialGradient(cx, cy, 8, cx, cy, radius);
  grad.addColorStop(0, `rgba(255,196,110,${strength})`);
  grad.addColorStop(0.45, `rgba(255,170,80,${strength * 0.38})`);
  grad.addColorStop(1, "rgba(255,150,60,0)");
  g.fillStyle = grad;
  g.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
}

export function vignette(g, w, h, strength = 0.42) {
  const grad = g.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, w * 0.72);
  grad.addColorStop(0, "rgba(10,5,2,0)");
  grad.addColorStop(1, `rgba(10,5,2,${strength})`);
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
}

export function paperSheet(g, x, y, w, h) {
  g.save();
  g.shadowColor = "rgba(0,0,0,0.55)";
  g.shadowBlur = 18;
  g.shadowOffsetY = 8;
  g.fillStyle = vGrad(g, x, y, w, h, [[0, "#f3e5c3"], [1, "#e2cda0"]]);
  rr(g, x, y, w, h, 4); g.fill();
  g.restore();
  g.strokeStyle = "rgba(120,90,40,0.5)"; g.lineWidth = 1.5; rr(g, x, y, w, h, 4); g.stroke();
}

export function text(g, str, x, y, { size = 20, color = "#f5e6c8", font = "Georgia, 'Times New Roman', serif", align = "center", weight = "", spacing = 0 } = {}) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = "middle";
  if (spacing && "letterSpacing" in g) g.letterSpacing = `${spacing}px`;
  g.fillText(str, x, y);
  if (spacing && "letterSpacing" in g) g.letterSpacing = "0px";
}

// A simple toothed gear, the clockmaker's motif, reused as wall decor.
export function gear(g, cx, cy, radius, teeth, color, holeColor, rotation = 0) {
  g.save();
  g.translate(cx, cy);
  g.rotate(rotation);
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const rOut = radius, rIn = radius * 0.82;
    const pts = [[a, rIn], [a + step * 0.28, rIn], [a + step * 0.4, rOut], [a + step * 0.62, rOut], [a + step * 0.74, rIn]];
    for (const [ang, r] of pts) {
      const px = Math.cos(ang) * r, py = Math.sin(ang) * r;
      if (i === 0 && ang === a) g.moveTo(px, py); else g.lineTo(px, py);
    }
  }
  g.closePath(); g.fill();
  g.fillStyle = holeColor;
  g.beginPath(); g.arc(0, 0, radius * 0.34, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, radius * 0.55, 0, Math.PI * 2); g.stroke();
  g.restore();
}

// A key drawn lying flat, bow left, teeth right. Used in the room and inventory.
export function drawKey(g, cx, cy, scale, metal = "#d9a94e", dark = "#8a6420") {
  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);
  g.strokeStyle = dark; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.arc(-22, 0, 13, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = metal; g.lineWidth = 4.5;
  g.beginPath(); g.arc(-22, 0, 13, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = dark; g.lineWidth = 8;
  g.beginPath(); g.moveTo(-10, 0); g.lineTo(34, 0); g.stroke();
  g.strokeStyle = metal; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-10, 0); g.lineTo(34, 0); g.stroke();
  g.fillStyle = metal;
  g.fillRect(22, 0, 6, 13);
  g.fillRect(31, 0, 6, 17);
  g.strokeStyle = dark; g.lineWidth = 1.6;
  g.strokeRect(22, 0, 6, 13);
  g.strokeRect(31, 0, 6, 17);
  g.restore();
}

export function drawScrewdriver(g, cx, cy, scale) {
  g.save();
  g.translate(cx, cy);
  g.rotate(-0.5);
  g.scale(scale, scale);
  g.fillStyle = vGrad(g, -34, -8, 34, 16, [[0, "#a33b2e"], [0.5, "#7e2a20"], [1, "#5c1e16"]]);
  rr(g, -36, -8, 34, 16, 7); g.fill();
  g.strokeStyle = "rgba(40,10,6,0.7)"; g.lineWidth = 1.5; rr(g, -36, -8, 34, 16, 7); g.stroke();
  g.fillStyle = "#c9c2b2";
  g.fillRect(-2, -3, 34, 6);
  g.fillStyle = "#9a927e";
  g.beginPath(); g.moveTo(32, -3); g.lineTo(42, -1.2); g.lineTo(42, 1.2); g.lineTo(32, 3); g.closePath(); g.fill();
  g.restore();
}

export function drawNoteIcon(g, cx, cy, scale) {
  g.save();
  g.translate(cx, cy);
  g.rotate(-0.08);
  g.scale(scale, scale);
  paperSheet(g, -24, -30, 48, 60);
  g.strokeStyle = "rgba(90,64,30,0.75)"; g.lineWidth = 2; g.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const y = -16 + i * 10;
    g.beginPath();
    g.moveTo(-15, y);
    g.bezierCurveTo(-5, y - 3, 4, y + 3, 15 - (i % 2) * 6, y);
    g.stroke();
  }
  g.restore();
}
