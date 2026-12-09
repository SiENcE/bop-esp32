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
  ISOKIT.floor("w", (u, v, o) => {
    const f = o?.f ?? 0, x = fl(u * 32), y = fl(v * 16)
    if ((x * 3 + y * 7 + f * 2) % 29 === 0) return "!l"
    return "b"
  })
  ISOKIT.floor("d", (u, v) => (near(v % 0.3, 0, 1 / 40) ? "a" : near(u, 3.5, 0.03) || near(u, 4.97, 0.03) ? "a" : "O"))
  // ---------------------------------------------------------------- the wall
  ISOKIT.wall("flutwerk_wall", (s, h) => (near(h % 1.2, 0.8, 1 / 40) ? "2" : "3"))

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
      if (a < 4 && e > ah * 0.45 && e < ah * 0.5) return "6"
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
      const fu = (a, e) => (e % 30 === 12 ? "2" : a === 0 ? "6" : "5")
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
      for (let lv = 0; lv <= dv + 0.01; lv += 0.7) pen.box(u, v + lv, 0, 0.05, 0.05, p.h, () => "6", () => "5", () => "6")
      pen.box(u, v, p.h - 0.05, 0.05, dv, 0.05, () => "6", () => "5", () => "6")
    },
  })

  return {}
})()
