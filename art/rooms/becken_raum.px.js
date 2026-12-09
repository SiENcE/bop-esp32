// becken_raum baked from its map (art/rooms/becken_raum.map.js) with its kit (art/kit/becken_raum.kit.px.js) and the light
// (art/lib/isokit.js); made by tools/new-room.mjs. More kits: include them below (their pieces show in the Iso tab's lists).
//
// Exports (the atlas takes becken_raum_* only): becken_raum_bg (320x180) and a sprite for each prop, outlined, pivot bottom-centre.
include("../lib/iso.js", { palette: true })
include("../lib/isomap.js")
include("../rooms/becken_raum.map.js")
include("../lib/isokit.js")
include("../kit/becken_raum.kit.px.js", { palette: true })

const BECKEN_RAUM = ISOKIT.bake(ISO_MAPS.becken_raum, { id: "becken_raum", frames: 12, fps: 10 })

// the measured numbers for the game: tools/build_art.sh picks this line up and writes game/rooms/becken_raum.layout.js
console.log("ISO_LAYOUT " + JSON.stringify({ id: "becken_raum", ...BECKEN_RAUM.layout }))
