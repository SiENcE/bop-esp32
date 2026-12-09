// flutwerk_steg baked from its map (art/rooms/flutwerk_steg.map.js) with its kit (art/kit/flutwerk_steg.kit.px.js) and the light
// (art/lib/isokit.js); made by tools/new-room.mjs. More kits: include them below (their pieces show in the Iso tab's lists).
//
// Exports (the atlas takes flutwerk_steg_* only): flutwerk_steg_bg (320x180) and a sprite for each prop, outlined, pivot bottom-centre.
include("../lib/iso.js", { palette: true })
include("../lib/isomap.js")
include("../rooms/flutwerk_steg.map.js")
include("../lib/isokit.js")
include("../kit/flutwerk_steg.kit.px.js", { palette: true })

const FLUTWERK_STEG = ISOKIT.bake(ISO_MAPS.flutwerk_steg, { id: "flutwerk_steg", frames: 12, fps: 10, bg: "b", slab: 0 })   // the sea all round, no slab

// the measured numbers for the game: tools/build_art.sh picks this line up and writes game/rooms/flutwerk_steg.layout.js
console.log("ISO_LAYOUT " + JSON.stringify({ id: "flutwerk_steg", ...FLUTWERK_STEG.layout }))
