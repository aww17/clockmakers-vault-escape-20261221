// shots.js — deterministic screenshot states (?shot=cover|keypad|books|escape).
// Each one sets the room to a real moment of play so the maker can photograph
// the game itself: the full room, the keypad close-up, the clue in plain
// sight, and the escape. No state here is reachable only by the camera.

import { give } from "./state.js";

export function applyShot(state, name) {
  state.screen = "room";
  state.elapsed = 187; // 03:07 on the timer, mid-escape
  state.hintsUsed = 1;
  if (name === "cover") {
    // Mid-chain: rug lifted, drawer looted, three items in the inventory,
    // all three locks still shut on the door.
    state.rugLifted = true;
    state.drawerOpen = true;
    state.drawerLooted = true;
    give(state, "brassKey");
    give(state, "note");
    give(state, "screwdriver");
    state.selected = "note";
    state.message = "Where everyone looks, and no one reads…";
  } else if (name === "keypad") {
    state.rugLifted = true;
    state.drawerOpen = true;
    state.drawerLooted = true;
    give(state, "brassKey");
    give(state, "note");
    give(state, "screwdriver");
    state.selected = null;
    state.keypadEntry = "41";
    state.panel = "keypad";
    state.message = "Ringed in brass on the spines: 4, then 1…";
  } else if (name === "books") {
    state.rugLifted = true;
    state.drawerOpen = true;
    state.drawerLooted = true;
    give(state, "brassKey");
    give(state, "note");
    give(state, "screwdriver");
    state.selected = "note";
    state.panel = "books";
    state.message = "Four spines carry a figure in a brass ring.";
  } else if (name === "escape") {
    state.rugLifted = true;
    state.drawerOpen = true;
    state.drawerLooted = true;
    state.clockPanelOpen = true;
    give(state, "brassKey");
    give(state, "note");
    give(state, "screwdriver");
    give(state, "ironKey");
    state.selected = null;
    state.padlockOpen = true;
    state.keypadOpen = true;
    state.keypadEntry = "4193";
    state.dialOpen = true;
    state.dialWheels = [7, 2, 5];
    state.escaped = true;
    state.elapsed = 342;
    state.message = "All three locks open. The vault lets you go.";
  }
  state.messageAt = performance.now() - 1000;
  state.lastProgressAt = performance.now();
  return state;
}
