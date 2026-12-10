// The kit pieces flutwerk_steg needs (art/rooms/flutwerk_steg.map.js), made by tools/new-room.mjs. BLOCKS for the user's approval, on the
// lines of the approved block sketch (art/mockups/kapitel3_orte_blocks.px.js "flutwerk_steg_blocks"): the Flutwerk's concrete at night by the
// sea, its gate shut, the walkway's planks, the dark water. Registered with ISOKIT (art/lib/isokit.js has the calls), drawn in room
// meters, lit by the bake; keys of the world palette (art/lib/iso.js) and the sea's own below. A kit's names are global in a bake: keep
// this one's prefixed.
//
//   floor    w  the sea's water, a few ripples catching the light (animated); d the walkway's planks
//   walls    flutwerk_wall  concrete, its pour lines
//   openings fs_letters (FLUTWERK stencilled big over the water, faded), fs_vent (a louvred vent), fs_sign (PUMP HALL 3, NO ENTRY),
//            fs_door (the staff door), fs_keypad (its keypad, an amber light), fs_lamp (the lamp over the door)
//   props    fs_wallpipe (a thick pipe down the wall into the sea, foam round its foot), fs_rail (the walkway's rail on its posts)
// Keys "!k" are never lit.
include("../lib/text.js")

pal({ E: "#06140f", b: "#0b261d", d: "#123a2c", l: "#1d5440", L: "#c8d0c8" })     // the sea, dark to the light catching it; foam
ramps("Ebdl")

const KIT_FLUTWERK_STEG = (() => {
  const fl = Math.floor, ih = ISO.ihash
  const near = (x, c, w = 1 / 48) => Math.abs(x - c) < w
  const lit = (k) => (k ? "!" + k : null)
  Object.assign(ISOKIT.SHADE, { E: "k", b: "E", d: "b", l: "d", L: "6" })

  // ---------------------------------------------------------------- the floor
  // the sea: a slow swell in long bands, glints running along it; foam where it slaps the wall and round the walkway's piles; the
  // lamp over the door broken into warm streaks beside the walkway (all on the bake's clock, 12 frames)
  const PILES = [0.35, 1.05, 1.75, 2.45, 3.15, 3.85, 4.55]
  ISOKIT.floor("w", (u, v, o) => {
    const f = o?.f ?? 0, x = fl(u * 32), y = fl(v * 16), ph = (f / 12) * Math.PI * 2
    const swell = Math.sin(v * 5.5 + Math.sin(u * 1.7) * 0.8 - ph)                                // crests running in to the wall
    if (v < 0.12 + 0.05 * Math.sin(u * 7 + ph)) return ih(x, y + f) < 0.5 ? "!L" : "!l"          // foam along the wall's foot
    for (const pv of PILES) for (const pu of [3.5, 5.0]) {
      const d = Math.hypot((u - pu) * 1.2, v - pv)
      if (d < 0.16 && d > 0.1 - 0.03 * Math.sin(ph + pv * 3)) return ih(x, y) < 0.5 ? "!L" : "!l"   // foam round a pile
    }
    const lamp = Math.abs(v - 0.9) < 0.8 && ((u > 3.0 && u < 3.48) || (u > 5.02 && u < 5.5))
    if (lamp && swell > 0.55 && ih(fl(u * 10), y) < 0.7 - Math.abs(v - 0.9) * 0.8) return swell > 0.85 ? "!Q" : "!P"   // the lamp on the crests
    if ((x * 3 + y * 7 + f * 2) % 29 === 0 && swell > 0.3) return "!l"
    return swell > 0.93 ? "d" : swell > 0.8 && (x + y) % 2 ? "d" : "b"
  })
  // the walkway's planks, laid across it: grain along each, two nails at each end, the gaps with the water under them, worn lighter
  // down the middle where the shift walks, salt crusted along the edges, one plank new where an old one broke
  ISOKIT.floor("d", (u, v) => {
    const pl = fl(v / 0.3), pv = v - pl * 0.3, fresh = pl === 9
    if (pv < 1 / 40) return ih(fl(u * 32), pl) < 0.3 ? "b" : "e"                                 // the gap, the sea under it
    if (near(u, 3.5, 0.03) || near(u, 4.97, 0.03)) return "a"                                    // the stringers' edges
    if ((near(u, 3.62, 0.015) || near(u, 4.86, 0.015)) && (near(pv, 0.08, 0.015) || near(pv, 0.22, 0.015))) return fresh ? "6" : "A"   // the nails, rusted but the new ones
    if ((u < 3.62 || u > 4.86) && ih(fl(u * 40), fl(v * 40)) < 0.18) return "h"                    // salt along the edges
    if (fresh) return near(pv % 0.1, 0.05, 0.01) ? "P" : "s"
    const grain = ih(fl(u * 9) + pl * 13, fl(pv * 60))
    if (grain < 0.12) return "a"
    if (Math.abs(u - 4.23) < 0.28 && ih(fl(u * 12), fl(v * 30)) < 0.3) return "s"                // worn down the middle
    return ih(pl, 3) < 0.5 ? "O" : grain > 0.85 ? "A" : "O"
  })
  // ---------------------------------------------------------------- the wall
  // the Flutwerk's concrete: its pour lines, the coping along the top; the tide's line low down, dark, algae and barnacles under it, the
  // salt blooming white above it; rust run down from the pipes' clamps and out of the vents
  ISOKIT.wall("flutwerk_wall", (s, h) => {
    const x = fl(s * 32), y = fl(h * 30)
    if (h > 4.12) return h > 4.17 ? "5" : "4"                                                     // the coping, lit
    if (h < 0.9 + 0.06 * Math.sin(s * 3)) {                                                        // the tide's reach
      if (h < 0.45 && ih(x, y) < (0.45 - h) * 1.6) return ih(x, y + 5) < 0.6 ? "t" : "T"           // algae
      if (h > 0.35 && ih(x * 7, y) < 0.06) return "5"                                              // barnacles
      return ih(x, y) < 0.2 ? "1" : "2"
    }
    if (h < 1.15 && ih(x, y * 3) < 0.3 - (h - 0.9) * 1.1) return ih(x, 8) < 0.7 ? "4" : "h"        // salt above it
    for (const [ps, top] of [[0.38, 3.0], [3.18, 3.0]]) if (Math.abs(s - ps) < 0.05 && h < top && h > top - 1.4 && ih(x, y) < 0.7 - (top - h) * 0.4) return "A"   // rust from the clamps
    for (const [a0, a1] of [[0.7, 1.6], [1.95, 2.85]]) if (s > a0 && s < a1 && h < 1.6 && h > 1.0 && ih(x, 4) < 0.18 && ih(x, y) < 0.8 - (1.6 - h)) return "A"   // and out of the vents
    if (near(h % 1.2, 0.8, 1 / 40)) return "2"                                                    // the pour lines
    if (ih(x, fl(s * 3)) < 0.1 && ih(x, y) < 0.6) return "2"                                       // streaks of wet
    return ih(x, y) < 0.05 ? "4" : "3"
  })

  // ---------------------------------------------------------------- what is in the wall
  // the Flutwerk's name over the water, stencilled big and faded by the salt
  ISOKIT.opening("fs_letters", {
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (a < 0 || a >= aw || e < 0 || e >= ah) return null
      o.memo.name ??= ISOKIT.raster(aw, ah, (c) => {
        const S = 3, w = TXT.measure("FLUTWERK", "hud") * S, x0 = fl((aw - w) / 2)
        TXT.draw({ px: (x, y, k) => c.rect(x0 + (x - x0) * S, 2 + (y - 2) * S, S, S, k) }, x0, 2, "FLUTWERK", "5", { font: "hud" })
      }, 0, 0)
      const k = o.memo.name(a, e)
      return k && ih(a, e) < 0.12 ? "4" : k                                    // worn by the salt
    },
  })
  // a louvred vent: slats, dark between them
  ISOKIT.opening("fs_vent", {
    pad: [0.04, 0.04, 0.04, 0.04],
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (a < 0 || a >= aw || e < 0 || e >= ah) return "4"
      return e % 4 === 0 ? "5" : e % 4 === 1 ? "4" : "1"
    },
  })
  ISOKIT.opening("fs_sign", {
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (a < 0 || a >= aw || e < 0 || e >= ah) return null
      o.memo.sign ??= ISOKIT.raster(aw, ah, (c) => {
        TXT.draw(c, fl(aw / 2), 2, "PUMP HALL 3", "H", { font: "hud", align: "center" })
        TXT.draw(c, fl(aw / 2), 10, "NO ENTRY", "q", { font: "hud", align: "center" })
      }, 0, 0)
      return lit(o.memo.sign(a, e))
    },
  })
  ISOKIT.opening("fs_door", {
    pad: [0.05, 0, 0.05, 0.05],
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (a < 0 || a >= aw || e >= ah) return "4"
      if (a < 1 || a >= aw - 1 || e >= ah - 1) return "3"                                     // its frame
      if ((a === 2 || a === aw - 3) && e % 6 === 3) return "4"                                // the rivets
      if (a < 4 && e > ah * 0.45 && e < ah * 0.5) return "6"                                  // the handle
      if (a > 2 && a < 9 && e > ah * 0.5 && e < ah * 0.62) return "3"                        // the push plate, worn
      if (e < 5 && ih(a, e) < 0.5 - e * 0.08) return ih(a, 2) < 0.5 ? "h" : "A"              // salt and rust at its foot
      return "2"
    },
  })
  ISOKIT.opening("fs_keypad", {
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (a < 0 || a >= aw || e < 0 || e >= ah) return null
      if (e === ah - 2 && a > 0 && a < aw - 1) return "!Q"
      return a > 0 && a < aw - 1 && e > 0 && e < ah - 3 && (a + e) % 2 ? "6" : "1"
    },
  })
  ISOKIT.opening("fs_lamp", { paint(s, h, o) { const { a, e, aw, ah } = o; return a >= 0 && a < aw && e >= 0 && e < ah ? "!R" : null } })

  // ---------------------------------------------------------------- the pipe and the rail
  ISOKIT.prop("fs_wallpipe", {
    frames: 12,
    draw(pen, p, f) {
      const [u, v] = p.at, [du, dv] = p.foot
      // round: lit along one edge, dark along the other, a flange every metre; at the top it bends back into the wall
      const fu = (a, e) => (e % 30 === 12 ? (ih(a, e) < 0.4 ? "A" : "2") : e < 26 && ih(a, e) < 0.3 ? "h" : a === 0 ? "6" : "5")
      const fv = (a, e) => (e % 30 === 12 ? "1" : a === 0 ? "4" : "3")
      pen.box(u, v, 0, du, dv, p.h - 0.16, () => "4", fu, fv)
      pen.box(u, 0, p.h - 0.16, du, v + dv, 0.16, () => "5", (a) => (a === 0 ? "6" : "5"), () => "3")
      // foam where it goes into the sea
      const [x, y] = pen.P(u + du / 2, v + dv + 0.05, 0)
      pen.at(u + du / 2, v + dv + 0.05, 0, "up")
      for (let i = 0; i < 12; i++) pen.px(x - 7 + ((i * 5 + (f ?? 0) * 3) % 15), y - 1 + (i % 3), i % 3 ? "!L" : "!6")
      pen.at(null)
    },
  })
  ISOKIT.prop("fs_rail", {
    draw(pen, p) {
      const [u, v] = p.at, [, dv] = p.foot
      // the posts rusted from the bottom up, the handrail lit along its top, its underside dark
      const post = (a, e, o) => (e < o.ah * 0.3 && ih(a, e) < 0.6 ? "A" : a === 0 ? "6" : "5")
      for (let lv = 0; lv <= dv + 0.01; lv += 0.7) pen.box(u, v + lv, 0, 0.05, 0.05, p.h, () => "6", post, post)
      pen.box(u, v, p.h - 0.05, 0.05, dv, 0.05, () => "6", (a, e) => (e === 0 ? "3" : "5"), (a, e) => (e === 0 ? "3" : ih(a, 1) < 0.08 ? "A" : "5"))
    },
  })

  return {}
})()
