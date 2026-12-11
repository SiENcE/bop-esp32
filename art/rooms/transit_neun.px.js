// transit_neun baked from its map (art/rooms/transit_neun.map.js) with its kit (art/kit/transit_neun.kit.px.js) and the light
// (art/lib/isokit.js); made by tools/new-room.mjs. More kits: include them below (their pieces show in the Iso tab's lists).
//
// Exports (the atlas takes transit_neun_* only): transit_neun_bg (320x180) and a sprite for each prop, outlined, pivot bottom-centre.
include("../lib/iso.js", { palette: true })
include("../lib/isomap.js")
include("../rooms/transit_neun.map.js")
include("../lib/isokit.js")
include("../kit/transit_neun.kit.px.js")

// the signs' words flat on the screen, as the approved sketch sets them (on the sloped wall a word's letters would step): TRANSIT 9 over
// the doors, RING 5 - WORK PERMIT ONLY on its band, LULL WHILE YOU WAIT on the ad (the board's numbers change: props, tn_numbers)
const TN_SIGNS = (c) => {
  const { P } = ISOMAP.projector(ISO_MAPS.transit_neun)
  const T = (u, v, h, s, k, font) => { const [x, y] = P(u, v, h); TXT.draw(c, x, y, s, k, { font, align: "center" }) }
  T(0, 4.8, 3.3, "TRANSIT 9", "V")
  T(13.3, 0, 3.55, "RING 5 - WORK PERMIT ONLY", "q")
  T(6.5, 0, 5.6, "LULL", "N"); T(6.5, 0, 4.7, "WHILE YOU WAIT", "m", "hud")
}
// one frame: nothing in the hall flickers (blocks; the painted hall may move)
const TRANSIT_NEUN = ISOKIT.bake(ISO_MAPS.transit_neun, { id: "transit_neun", frames: 1, fps: 10, glows: [TN_SIGNS] })

// the measured numbers for the game: tools/build_art.sh picks this line up and writes game/rooms/transit_neun.layout.js
console.log("ISO_LAYOUT " + JSON.stringify({ id: "transit_neun", ...TRANSIT_NEUN.layout }))
