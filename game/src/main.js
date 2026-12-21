// main.js — boot, the render loop, and every click and keypress routed to
// the puzzle: search the room, hold an item, use it where it belongs, type
// the keypad code, turn the dial wheels, and walk out of the vault.

import { freshState, say, give, has, progress, nextStep, allLocksOpen, KEYPAD_CODE, DIAL_CODE, ITEMS } from "./state.js";
import { drawRoom, hotspotAt } from "./room.js";
import { drawKeypadPanel, drawDialPanel, drawBooksPanel, drawClockPanel, drawPaintingPanel, drawNotePanel } from "./closeups.js";
import { drawHeader, drawMessageBar, drawInventory, drawTitleScreen, drawEscapeScreen } from "./hud.js";
import { vignette } from "./art.js";
import { ensureAudio, toggleMute, isMuted, sfx } from "./audio.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const g = canvas.getContext("2d");
const VIEW_W = 1280, VIEW_H = 720;

let state = freshState();
state.screen = "title"; // title | room
state.muted = false;
let hoverId = null;
let panelButtons = [];
let headerButtons = [];
let inventoryButtons = [];
let overlayButtons = [];
let mouse = { x: -1, y: -1 };

const shotName = new URLSearchParams(location.search).get("shot");
if (shotName) applyShot(state, shotName);

function resize() {
  const scale = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * devicePixelRatio);
  canvas.height = Math.round(VIEW_H * scale * devicePixelRatio);
  canvas.style.width = `${VIEW_W * scale}px`;
  canvas.style.height = `${VIEW_H * scale}px`;
  canvas.style.left = `${(innerWidth - VIEW_W * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - VIEW_H * scale) / 2}px`;
  canvas.style.position = "fixed";
}
addEventListener("resize", resize);
resize();

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * VIEW_W,
    y: (event.clientY - rect.top) / rect.height * VIEW_H,
  };
}

function frame(now) {
  if (state.screen === "room" && !state.escaped && !shotName) {
    state.elapsed = (now - state.startedAt) / 1000;
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.045);
  const stalled = state.screen === "room" && !state.escaped && !state.panel
    && now - state.lastProgressAt > 45000;
  const glowSpot = stalled ? nextStep(state).spot : null;

  g.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  drawRoom(g, state, now, state.panel || state.screen !== "room" ? null : hoverId, glowSpot);
  vignette(g, VIEW_W, VIEW_H, 0.34);
  headerButtons = drawHeader(g, state);
  inventoryButtons = drawInventory(g, state);
  panelButtons = [];
  overlayButtons = [];
  if (state.panel === "keypad") panelButtons = drawKeypadPanel(g, state, now);
  else if (state.panel === "dial") panelButtons = drawDialPanel(g, state, now);
  else if (state.panel === "books") panelButtons = drawBooksPanel(g, state);
  else if (state.panel === "clock") panelButtons = drawClockPanel(g, state, now);
  else if (state.panel === "painting") panelButtons = drawPaintingPanel(g, state);
  else if (state.panel === "note") panelButtons = drawNotePanel(g, state);
  if (state.screen === "title") overlayButtons = drawTitleScreen(g, state, now);
  if (state.escaped && !state.panel) overlayButtons = drawEscapeScreen(g, state, now);
  if (!state.panel && state.screen === "room" && !state.escaped) drawMessageBar(g, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- puzzle actions -------------------------------------------------------

function openPanel(name, message) {
  state.panel = name;
  if (message) say(state, message);
  sfx.click();
}

function closePanel() {
  state.panel = null;
  sfx.click();
}

function checkEscape() {
  if (allLocksOpen(state) && !state.escaped) {
    say(state, "Padlock, keypad, dial — all three open. Push the door!");
  }
}

function escape() {
  state.escaped = true;
  state.escapeAt = performance.now();
  state.panel = null;
  say(state, "All three locks open. The vault lets you go.");
  sfx.doorCreak();
  setTimeout(() => sfx.escape(), 350);
}

function pressKeypadKey(key) {
  if (state.keypadOpen) { say(state, "The keypad lock already stands open."); return; }
  if (key === "C") { state.keypadEntry = ""; sfx.beep(); return; }
  if (key === "←") { state.keypadEntry = state.keypadEntry.slice(0, -1); sfx.beep(); return; }
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += key;
  sfx.beep();
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.keypadOpen = true;
      progress(state);
      sfx.accept();
      setTimeout(() => sfx.clunk(), 220);
      say(state, "4-1-9-3. The keypad lock clicks open — hidden in plain sight indeed.");
      checkEscape();
    } else {
      state.shake = 1;
      sfx.deny();
      say(state, "The keypad buzzes, unimpressed. Four figures, ringed in brass…");
      setTimeout(() => { state.keypadEntry = ""; }, 450);
    }
  }
}

function turnWheel(index, dir) {
  if (state.dialOpen) { say(state, "The dial rests open at 7-2-5."); return; }
  state.dialWheels[index] = (state.dialWheels[index] + dir + 10) % 10;
  sfx.dialTick();
}

function tryDial() {
  if (state.dialOpen) { closePanel(); return; }
  if (state.dialWheels.every((v, i) => v === DIAL_CODE[i])) {
    state.dialOpen = true;
    progress(state);
    sfx.accept();
    setTimeout(() => sfx.clunk(), 220);
    say(state, "7-2-5 — the hour he stopped the clock. The dial lock springs open.");
    checkEscape();
  } else {
    state.shake = 1;
    sfx.deny();
    say(state, "The wheels grind and hold. The stopped clock knows the combination.");
  }
}

function useHint() {
  if (state.screen !== "room" || state.escaped) return;
  state.hintsUsed += 1;
  state.lastProgressAt = performance.now() - 30000; // glow follows soon after
  say(state, "Hint: " + nextStep(state).hint);
  sfx.paper();
}

function restart() {
  const muted = state.muted;
  state = freshState();
  state.screen = "room";
  state.muted = muted;
  say(state, "Locked in the clockmaker's vault. Three locks on the door — search the room.");
  sfx.click();
}

function clickHotspot(id) {
  const held = state.selected;
  switch (id) {
    case "rug":
      if (!state.rugLifted) {
        state.rugLifted = true;
        progress(state);
        sfx.rugFlap();
        say(state, "Under the rug's corner: a small brass key, hidden flat against the boards.");
      } else if (!has(state, "brassKey")) {
        give(state, "brassKey");
        sfx.pickup();
        say(state, "Taken: brass key. Somewhere in here is a lock its size.");
      } else {
        say(state, "Just floorboards now. The rug keeps no more secrets.");
        sfx.click();
      }
      break;
    case "drawer":
    case "desk":
      if (!state.drawerOpen) {
        if (held === "brassKey" || has(state, "brassKey")) {
          state.drawerOpen = true;
          state.selected = null;
          progress(state);
          sfx.keyTurn();
          setTimeout(() => sfx.drawer(), 260);
          say(state, "The brass key turns sweetly. Inside: a torn note and a screwdriver.");
        } else {
          sfx.click();
          say(state, "The desk drawer is locked. Its keyhole is small and brass-rimmed.");
        }
      } else if (!state.drawerLooted) {
        state.drawerLooted = true;
        give(state, "note");
        give(state, "screwdriver");
        state.selected = "note";
        sfx.paper();
        setTimeout(() => sfx.pickup(), 140);
        say(state, "Taken: torn note and screwdriver. Click the note in your inventory to read it.");
      } else {
        say(state, "The drawer is empty but for dust and a smell of machine oil.");
        sfx.click();
      }
      break;
    case "books":
      openPanel("books");
      break;
    case "painting":
      openPanel("painting");
      break;
    case "clock":
      openPanel("clock");
      break;
    case "clockCase":
      if (!state.clockPanelOpen) {
        if (held === "screwdriver" || has(state, "screwdriver")) {
          state.clockPanelOpen = true;
          state.selected = null;
          progress(state);
          sfx.screw();
          setTimeout(() => sfx.panelOff(), 380);
          say(state, "Four screws out, panel off. Inside the case, beside the pendulum: an iron key.");
        } else {
          sfx.click();
          say(state, "A service panel, held by four flat-head screws. You need a screwdriver.");
        }
      } else if (!has(state, "ironKey")) {
        give(state, "ironKey");
        sfx.pickup();
        say(state, "Taken: iron key, heavy as a promise. The padlock, surely.");
      } else {
        say(state, "The pendulum swings over an empty hook.");
        sfx.click();
      }
      break;
    case "padlock":
      if (state.padlockOpen) {
        say(state, "The padlock hangs open, its shackle sprung.");
        sfx.click();
      } else if (held === "ironKey" || has(state, "ironKey")) {
        state.padlockOpen = true;
        state.selected = null;
        progress(state);
        sfx.keyTurn();
        setTimeout(() => { sfx.shackle(); sfx.clunk(); }, 300);
        say(state, "The iron key turns with a deep clunk. The padlock springs open.");
        checkEscape();
      } else {
        sfx.click();
        say(state, "A heavy padlock on a chain. Its key is iron, and nowhere obvious.");
      }
      break;
    case "keypad":
      openPanel("keypad");
      break;
    case "dial":
      openPanel("dial");
      break;
    case "door":
      if (allLocksOpen(state)) escape();
      else {
        sfx.clunk();
        const open = [state.padlockOpen, state.keypadOpen, state.dialOpen].filter(Boolean).length;
        say(state, `The vault door does not budge. ${open} of its 3 locks are open — padlock, keypad, dial.`);
      }
      break;
    case "lamp":
      state.lampOn = !state.lampOn;
      sfx.lampSwitch();
      say(state, state.lampOn ? "Lamplight again. The room exhales." : "Darkness, but for the clock's pale face. Turn it back on.");
      break;
  }
}

function clickButton(id) {
  if (id === "begin") {
    state.screen = "room";
    state.startedAt = performance.now();
    state.lastProgressAt = performance.now();
    sfx.click();
    return;
  }
  if (id === "restart") { restart(); return; }
  if (id === "hint") { useHint(); return; }
  if (id === "sound") { state.muted = toggleMute(); return; }
  if (id === "close") { closePanel(); return; }
  if (id.startsWith("key:")) { pressKeypadKey(id.slice(4)); return; }
  if (id.startsWith("wheel:")) {
    const [, index, dir] = id.split(":");
    turnWheel(Number(index), Number(dir));
    return;
  }
  if (id === "dialTry") { tryDial(); return; }
  if (id.startsWith("item:")) {
    const itemId = id.slice(5);
    if (itemId === "note" && state.selected === "note") {
      openPanel("note");
      sfx.paper();
      return;
    }
    state.selected = state.selected === itemId ? null : itemId;
    sfx.click();
    say(state, state.selected
      ? `${ITEMS[itemId].name} in hand. ${ITEMS[itemId].blurb}${itemId === "note" ? " Click it again to read." : ""}`
      : "Hands empty. Search the room.");
  }
}

// ---- input ----------------------------------------------------------------

function buttonAt(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

canvas.addEventListener("pointermove", (event) => {
  mouse = toView(event);
  const spot = state.panel || state.screen !== "room" ? null : hotspotAt(mouse.x, mouse.y);
  hoverId = spot ? spot.id : null;
  const overButton = buttonAt([...panelButtons, ...overlayButtons, ...headerButtons, ...inventoryButtons], mouse.x, mouse.y);
  canvas.style.cursor = spot || overButton ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  ensureAudio();
  const { x, y } = toView(event);
  const button = buttonAt([...panelButtons, ...overlayButtons, ...headerButtons, ...inventoryButtons], x, y);
  if (button) { clickButton(button.id); return; }
  if (state.panel) { closePanel(); return; }
  if (state.screen !== "room" || state.escaped) return;
  const spot = hotspotAt(x, y);
  if (spot) clickHotspot(spot.id);
});

addEventListener("keydown", (event) => {
  ensureAudio();
  const key = event.key;
  if (state.screen === "title" && (key === "Enter" || key === " ")) {
    clickButton("begin");
    event.preventDefault();
    return;
  }
  if (key === "Escape" && state.panel) { closePanel(); return; }
  if (state.panel === "keypad") {
    if (/^[0-9]$/.test(key)) pressKeypadKey(key);
    else if (key === "Backspace") pressKeypadKey("←");
    else if (key.toLowerCase() === "c") pressKeypadKey("C");
    return;
  }
  if (state.panel === "dial") {
    if (key === "Enter") tryDial();
    else if (["1", "2", "3"].includes(key)) turnWheel(Number(key) - 1, event.shiftKey ? -1 : 1);
    else if (key === "ArrowUp") turnWheel(0, 1);
    else if (key === "ArrowDown") turnWheel(0, -1);
    return;
  }
  if (key.toLowerCase() === "h") useHint();
  else if (key.toLowerCase() === "m") state.muted = toggleMute();
  else if (key.toLowerCase() === "r" && state.escaped) restart();
});
