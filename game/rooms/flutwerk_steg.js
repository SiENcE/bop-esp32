// flutwerk_steg: the walkway to the Flutwerk's gate (kapitel3-design §3.2, §9.2), baked from its map (art/rooms/flutwerk_steg.map.js): its
// picture, walk area, props and lamps come from the bake (game/rooms/flutwerk_steg.layout.js, Nagiwa.at.flutwerk_steg). Taller than the
// screen, it scrolls. Its way in, its hotspots and the keypad are Chapter 3's: game/kapitel3_flutwerk.js.
"use strict";

(function () {
  const A = Nagiwa.at.flutwerk_steg;
  Cutaway.room("flutwerk_steg", {
    name: "Steg zum Flutwerk", background: "flutwerk_steg_bg", size: /** @type {[number, number]} */ ([320, 270]),
    walk: A.walk, holes: A.holes, props: A.props,
    light: { ambient: 0.8, lamps: A.lamps.map((/** @type {any} */ { bake, zone, ...lamp }) => lamp) },
    hotspots: {},
  });
})();
