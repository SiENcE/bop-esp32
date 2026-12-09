// becken_raum: the room at the bottom of pump hall 3, beside the filter basin (docs/kapitel3-design.md §3.2, §9.2), as a map
// (art/lib/isomap.js has the format), made by tools/new-room.mjs. Every length in meters. BLOCKS (art/kit/becken_raum.kit.px.js), on the
// lines of the block sketch the user approved (docs/mockups/becken_raum_blocks_x3.png, 2026-11-24). Along the right back wall the glass to
// the basin, the water behind it and Tinte in it, the cable with twelve knots, the notice taped on; the pumps' console by the glass. Along
// the left back wall the shift's lockers (Teo's with his name and his ear defenders) and the door in from the stairs. Light falls from the
// shaft far above; the water's green lies on the wet floor.
"use strict";

ISO_MAPS.becken_raum = {
  size: [6, 3.5], cell: 0.5, at: [124, 84], screen: [320, 180], margin: 0.2,
  // "p" wet concrete
  floor: [
    "pppppppppppp",
    "pppppppppppp",
    "pppppppppppp",
    "pppppppppppp",
    "pppppppppppp",
    "pppppppppppp",
    "pppppppppppp",
  ],
  walls: [
    { from: [0, 0], to: [6, 0], h: 3.2, kit: "becken_raum_wall" },        // 0: the right back wall (the glass)
    { from: [0, 0], to: [0, 3.5], h: 3.2, kit: "becken_raum_wall" },      // 1: the left back wall (the lockers, the door)
    { from: [0, 3.5], to: [6, 3.5], h: 3.2, kit: "becken_raum_wall", stub: true },
    { from: [6, 0], to: [6, 3.5], h: 3.2, kit: "becken_raum_wall", stub: true },
  ],
  openings: [
    { id: "glass", wall: 0, from: 0.3, to: 5.8, h: [0.25, 3.0], kit: "br_glass" },
    { id: "lockers", wall: 1, from: 0.2, to: 2.6, h: [0, 1.9], kit: "br_lockers" },
    { id: "door", wall: 1, from: 2.75, to: 3.4, h: [0, 2.2], kit: "br_door" },
    { id: "sign", wall: 1, from: 1.0, to: 1.45, h: [2.0, 2.45], kit: "br_sign" },
  ],
  props: [
    { id: "console", kit: "br_console", at: [4.8, 0.25], foot: [0.9, 0.55], h: 1.45 },
  ],
  spots: {
    arrive: [0.6, 3.05, "se"], door: [0.35, 3.05, "nw"],
    glass: [3.0, 0.75, "ne"], lockers: [0.75, 1.5, "nw"], console: [4.4, 1.15, "ne"],
  },
  lights: [
    // the basin's green through the glass, and the shaft's pale light falling from far above
    { id: "basin", at: [3.0, 0.1, 1.4], r: 170, power: 0.9, color: "#5aa883", bake: { reach: 4.5, power: 1.3 } },
    { id: "shaft", at: [3.2, 1.8, 3.1], r: 140, power: 0.5, color: "#c8d8f0", bake: { family: "cold", reach: 4.0, power: 0.7 } },
    { id: "door", at: [0.1, 3.05, 2.35], r: 50, power: 0.6, color: "#eea040", bake: { reach: 1.4, power: 0.9 } },
  ],
};
