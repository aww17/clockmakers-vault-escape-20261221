// state.js — the whole puzzle in one place: what the room holds, what the
// player has found, and which of the door's three locks are open.
// The clue chain answers itself in order:
//   rug corner -> brass key -> desk drawer -> note + screwdriver
//   note -> book spines (keypad code) and the stopped clock (dial wheels)
//   screwdriver -> clock case panel -> iron key -> padlock
// All three locks open -> the vault door swings wide.

export const KEYPAD_CODE = "4193"; // gilt figures on four book spines, left to right
export const DIAL_CODE = [7, 2, 5]; // the grandfather clock stopped at 7:25

export const ITEMS = {
  brassKey:    { name: "Brass key",    blurb: "Small, warm from under the rug." },
  note:        { name: "Torn note",    blurb: "The clockmaker's hand, in a hurry." },
  screwdriver: { name: "Screwdriver",  blurb: "Flat head, well used." },
  ironKey:     { name: "Iron key",     blurb: "Heavy. It smells of pendulum oil." },
};

export function freshState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,            // seconds on the clock, frozen at escape
    hintsUsed: 0,
    lastProgressAt: performance.now(),
    message: "Locked in the clockmaker's vault. Three locks on the door — search the room.",
    messageAt: performance.now(),
    panel: null,           // close-up currently open: keypad | dial | books | painting | note | clock
    selected: null,        // inventory item id held in hand
    inventory: [],         // item ids, in the order found
    rugLifted: false,
    drawerOpen: false,
    drawerLooted: false,
    clockPanelOpen: false,
    padlockOpen: false,
    keypadOpen: false,
    dialOpen: false,
    keypadEntry: "",
    dialWheels: [0, 0, 0],
    lampOn: true,
    escaped: false,
    escapeAt: 0,
    shake: 0,              // wrong-code feedback timer
    glowPulse: 0,          // stall hint: pulses the next hotspot
  };
}

export function say(state, text) {
  state.message = text;
  state.messageAt = performance.now();
  const el = document.getElementById("status");
  if (el) el.textContent = text;
}

export function progress(state) {
  state.lastProgressAt = performance.now();
}

export function give(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  state.selected = itemId;
  progress(state);
}

export function has(state, itemId) {
  return state.inventory.includes(itemId);
}

export function locksOpen(state) {
  return [state.padlockOpen, state.keypadOpen, state.dialOpen].filter(Boolean).length;
}

export function allLocksOpen(state) {
  return state.padlockOpen && state.keypadOpen && state.dialOpen;
}

// The next thing a stuck player should look at, in chain order. Drives both
// the Hint button and the soft glow that appears after a long stall.
export function nextStep(state) {
  if (state.escaped) return { spot: null, hint: "You are out. The vault keeps its secrets." };
  if (!state.rugLifted) return { spot: "rug", hint: "The rug's near corner sits proud of the floor, as if something flat hides under it." };
  if (!has(state, "brassKey")) return { spot: "rug", hint: "Something brass glints under the lifted rug corner." };
  if (!state.drawerOpen) return { spot: "drawer", hint: "A small brass key, a locked desk drawer. They were made for each other." };
  if (!state.drawerLooted) return { spot: "drawer", hint: "Take everything the drawer was guarding." };
  if (!state.keypadOpen) return { spot: "books", hint: "The note says the code is where everyone looks and no one reads. Read the book spines." };
  if (!state.dialOpen) return { spot: "clock", hint: "The dial wants the hour the clock stopped: hour first, then the minutes as two figures." };
  if (!state.clockPanelOpen) return { spot: "clockCase", hint: "Four screws hold the clock's lower panel. You carry exactly the tool for them." };
  if (!has(state, "ironKey")) return { spot: "clockCase", hint: "Something iron hangs inside the clock case, beside the pendulum." };
  if (!state.padlockOpen) return { spot: "padlock", hint: "The iron key was cut for the padlock's heavy shackle." };
  return { spot: "door", hint: "All three locks are open. Push the door." };
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
