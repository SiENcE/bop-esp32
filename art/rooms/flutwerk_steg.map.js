// flutwerk_steg: the walkway along the water to the gate of pump hall 3 (docs/kapitel3-design.md §3.2 P3, §9.2), as a map (art/lib/isomap.js
// has the format), made by tools/new-room.mjs. Every length in meters. BLOCKS (art/kit/flutwerk_steg.kit.px.js), on the lines of the block
// sketch the user approved (art/mockups/kapitel3_orte_blocks.px.js, docs/mockups/flutwerk_steg_blocks_x3.png, 2026-11-24): taller than the
// screen, it scrolls up and down. The Flutwerk's wall along the back (u): over the water its name in big stencilled letters, two louvred
// vents and two thick pipes coming down it into the sea (no gate there: it would open onto the water; the user, 2026-12-09); at the
// walkway's end the staff door with its keypad, a lamp and the sign PUMP HALL 3 / NO ENTRY over it; the walkway on its posts from the front
// (where it comes from the Drain Market, under Data 1C/GB: the user's choice, 2026-12-09) to the staff door, its rail along it to the wall;
// water everywhere else.
"use strict";

ISO_MAPS.flutwerk_steg = {
  size: [6.5, 5], cell: 0.5, at: [100, 128], screen: [320, 270], margin: 0.15,
  // "w" the water, "d" the walkway's planks (only they are walked: the water is nowalk)
  floor: [
    "wwwwwwwdddwww",
    "wwwwwwwdddwww",
    "wwwwwwwdddwww",
    "wwwwwwwdddwww",
    "wwwwwwwdddwww",
    "wwwwwwwdddwww",
    "wwwwwwwdddwww",
    "wwwwwwwdddwww",
    "wwwwwwwdddwww",
    "wwwwwwwdddwww",
  ],
  walls: [
    { from: [0, 0], to: [6.5, 0], h: 4.2, kit: "flutwerk_wall", end: "flush" },   // 0: the Flutwerk's wall
  ],
  openings: [
    { id: "letters", wall: 0, from: 0.15, to: 3.35, h: [3.2, 3.8], kit: "fs_letters" },
    { id: "vent1", wall: 0, from: 0.7, to: 1.6, h: [1.6, 2.5], kit: "fs_vent" },
    { id: "vent2", wall: 0, from: 1.95, to: 2.85, h: [1.6, 2.5], kit: "fs_vent" },
    { id: "sign", wall: 0, from: 3.4, to: 4.9, h: [2.55, 3.15], kit: "fs_sign" },
    { id: "door", wall: 0, from: 3.75, to: 4.55, h: [0, 2.15], kit: "fs_door" },
    { id: "keypad", wall: 0, from: 4.72, to: 4.92, h: [1.1, 1.45], kit: "fs_keypad" },
    { id: "lamp", wall: 0, from: 4.05, to: 4.3, h: [2.35, 2.45], kit: "fs_lamp" },
  ],
  // the water either side of the walkway, and its near end, which the screen cuts
  nowalk: [[0, 0, 3.5, 5], [5.0, 0, 1.5, 5], [3.5, 4.55, 1.5, 0.45]],
  props: [
    { id: "pipe1", kit: "fs_wallpipe", at: [0.3, 0.16], foot: [0.16, 0.16], h: 3.0, block: false },
    { id: "pipe2", kit: "fs_wallpipe", at: [3.1, 0.16], foot: [0.16, 0.16], h: 3.0, block: false },
    { id: "rail", kit: "fs_rail", at: [4.93, 0.05], foot: [0.05, 4.95], h: 1.0 },
  ],
  spots: {
    arrive: [4.15, 4.25, "ne"], back: [4.15, 4.45, "sw"],
    door: [4.15, 0.45, "ne"], keypad: [4.6, 0.45, "ne"], pipes: [3.65, 1.0, "nw"],
  },
  lights: [
    { id: "lamp", at: [4.18, 0.15, 2.4], r: 90, power: 1.0, color: "#ffd58a", bake: { reach: 2.6, power: 1.3 } },
    { id: "keypad", at: [4.82, 0.08, 1.3], r: 20, power: 0.4, color: "#eea040", bake: { reach: 0.6, power: 0.8 } },
  ],
};
