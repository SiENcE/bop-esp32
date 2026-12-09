// becken_raum: the room at the bottom of pump hall 3, beside the filter basin (kapitel3-design §3.2, §9.2), baked from its map
// (art/rooms/becken_raum.map.js): its picture, walk area, props and lamps come from the bake (game/rooms/becken_raum.layout.js,
// Nagiwa.at.becken_raum). Tinte is part of the glass's picture for now (blocks). Its way in, its hotspots and Tinte's talk are Chapter 3's:
// game/kapitel3_flutwerk.js.
"use strict";

(function () {
  const A = Nagiwa.at.becken_raum;
  Cutaway.room("becken_raum", {
    name: "Becken-Raum", background: "becken_raum_bg",
    walk: A.walk, holes: A.holes, props: A.props,
    light: { ambient: 0.8, lamps: A.lamps.map((/** @type {any} */ { bake, zone, ...lamp }) => lamp) },
    hotspots: {},
  });
})();
