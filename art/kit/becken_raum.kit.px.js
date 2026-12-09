// The kit pieces becken_raum needs (art/rooms/becken_raum.map.js), made by tools/new-room.mjs. BLOCKS for the user's approval, on the
// lines of the approved block sketch (art/mockups/becken_raum_blocks.px.js, docs/mockups/becken_raum_blocks_x3.png): the bottom of pump
// hall 3, wet, green and amber. Registered with ISOKIT (art/lib/isokit.js has the calls), drawn in room meters, lit by the bake; keys of
// the world palette (art/lib/iso.js) and the basin's own below. A kit's names are global in a bake: keep this one's prefixed.
//
//   floor    p  wet concrete in 50 cm slabs, a drain, two puddles holding the water's green
//   walls    becken_raum_wall  dark wet concrete, a steel skirting
//   openings br_glass (the glass to the filter basin: the green water, the light from the surface, Tinte with her arms spread, one pressed
//            to the glass with its suckers, her speech collar; the cable with twelve knots; the steel mullions; the notice taped on),
//            br_lockers (the shift's five lockers, Teo's the middle one with REYES and his ear defenders), br_door (the door in from the
//            stairs, its amber lamp)
//   props    br_console (the pumps' console: its screen BASIN 3, an amber lamp)
// Keys "!k" are never lit.
include("../lib/text.js")
include("../lib/tinte.js", { palette: true })

// the basin's water, dark to light; Teo's vest orange (Tinte's keys J B D p F are art/lib/tinte.js's)
pal({ E: "#06140f", b: "#0b261d", d: "#123a2c", l: "#1d5440", L: "#2e7558", K: "#5aa883", o: "#e06a1a" })
ramps("EbdlLK")

const KIT_BECKEN_RAUM = (() => {
  const fl = Math.floor, ih = ISO.ihash
  const near = (x, c, w = 1 / 48) => Math.abs(x - c) < w
  const lit = (k) => (k ? "!" + k : null)

  // the basin's light through the glass: green over what it reaches
  ISOKIT.TINT.green = {
    e: ["e", "b"], f: ["b", "b"], z: ["b", "d"], Z: ["d", "d"], X: ["d", "l"],
    1: ["1", "b"], 2: ["b", "d"], 3: ["d", "d"], 4: ["d", "l"], 5: ["l", "l"], 6: ["l", "L"],
    g: ["g", "l"], G: ["l", "L"], h: ["L", "K"], H: ["K", "K"], a: ["a", "b"], t: ["t", "d"],
    O: ["O", "O"], P: ["P", "P"], b: ["b", "d"], d: ["d", "l"], l: ["l", "L"], L: ["L", "K"],
  }
  Object.assign(ISOKIT.SHADE, { E: "k", b: "E", d: "b", l: "d", L: "l", K: "L", J: "k", B: "J", D: "B", p: "D", F: "p", o: "P" })

  // ---------------------------------------------------------------- the floor
  const DRAIN = [3.4, 2.35], PUDDLES = [[2.4, 1.9, 0.5], [4.4, 2.6, 0.4]]
  ISOKIT.floor("p", (u, v) => {
    const du = u - DRAIN[0], dv = v - DRAIN[1]
    if (Math.abs(du) < 0.18 && Math.abs(dv) < 0.14) return Math.abs(du) > 0.15 || Math.abs(dv) > 0.11 ? "4" : fl((u + v) * 30) % 2 ? "e" : "k"
    for (const [pu, pv, r] of PUDDLES) if (Math.hypot((u - pu) / r, (v - pv) / (r * 0.6)) < 1) return ih(fl(u * 24), fl(v * 24)) < 0.15 ? "l" : "d"
    if (near(u % 0.5, 0, 1 / 40) || near(v % 0.5, 0, 1 / 40)) return "e"
    return ih(fl(u * 16), fl(v * 16)) < 0.08 ? "f" : "z"
  })
  // ---------------------------------------------------------------- the walls
  ISOKIT.wall("becken_raum_wall", (s, h) => {
    if (h < 0.1) return h >= 0.07 ? "4" : "1"
    if (near(h, 2.2, 0.02) || near(s % 1.5, 0, 1 / 40)) return "1"             // the shuttering's joints
    return h < 0.5 && ih(fl(s * 20), fl(h * 20)) < 0.2 ? "1" : "2"             // wet up from the floor
  })

  // ---------------------------------------------------------------- the glass to the basin
  // drawn as the sketch drew it, in the glass's own px (32 a meter along the wall, 30 up), y down
  ISOKIT.opening("br_glass", {
    pad: [0.06, 0.06, 0.06, 0.06],
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (a < 0 || a >= aw || e < 0 || e >= ah) return "5"                    // the frame
      o.memo.glass ??= ISOKIT.raster(aw, ah, (c) => {
        const G = (u, hh) => [(u - 0.3) * 32, ah - 1 - (hh - 0.25) * 30]       // the sketch's glass point (u along the wall, h up)
        for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const depth = y / ah; c.px(x, y, depth > 0.8 ? "E" : depth > 0.45 ? "b" : depth > 0.15 ? "d" : "l") }   // dark toward the bottom
        for (let x = 0; x < aw; x += 8) { const y = 2 + (fl(x / 8) % 3); c.px(x, y, "K"); c.px(x + 1, y, "L") }   // light from the surface
        // the cable with twelve knots, hanging into the water at the left
        for (let hh = 0.3; hh < 3.0; hh += 1 / 30) { const [x, y] = G(1.05 + Math.sin(hh * 3) * 0.03, hh); c.px(Math.round(x), Math.round(y), "6") }
        for (let k = 0; k < 12; k++) { const [x, y] = G(1.05, 0.5 + k * 0.2); c.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 2, "6") }
        TINTE.draw(c)                                                           // Tinte large (art/lib/tinte.js), her arm round the cable
        // the mullions, a sheen
        for (let i = 1; i < 4; i++) c.vline(Math.round((aw * i) / 4), 0, ah, "5")
        for (let u = 1.0; u < 5.5; u += 1.4) { const [x0, y0] = G(u, 2.6), [x1, y1] = G(u + 0.35, 2.0); c.line(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), "L") }
        // the notice taped to the glass
        { const [x, y] = G(1.45, 1.9); const X = Math.round(x), Y = Math.round(y); c.rect(X - 10, Y, 20, 14, "H"); for (let r = 0; r < 4; r++) c.rect(X - 8, Y + 3 + r * 3, 14 - (r % 2) * 5, 1, "3"); c.px(X - 10, Y, "Q"); c.px(X + 9, Y, "Q") }
      }, 0, 0)
      const k = o.memo.glass(a, e)
      return k === "5" || k === "6" || k === "H" || k === "3" || k === "Q" || k?.startsWith("!") ? k : lit(k)   // the water and Tinte keep their own light
    },
  })
  // the shift's lockers: five tall doors, the middle one Teo's (lighter, his name over it, his ear defenders on the hook)
  ISOKIT.opening("br_lockers", {
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (a < 0 || a >= aw || e < 0 || e >= ah) return null
      const n = 5, w = aw / n, i = fl(a / w), x = a - i * w
      o.memo.name ??= ISOKIT.raster(aw, ah, (c) => TXT.draw(c, Math.round(w * 2.5), 2, "REYES", "H", { font: "hud", align: "center" }), 0, 0)
      if (o.memo.name(a, e)) return "H"                                        // Teo's name on his locker
      if (x < 1) return "2"                                                    // the gap between two
      if (i !== 2 && e >= ah - 4 && e < ah - 2 && x > w * 0.3 && x < w * 0.7) return "H"   // the name strips
      if (i === 2 && e >= ah - 14 && e < ah - 9 && x > w * 0.25 && x < w * 0.75) return e === ah - 14 || e === ah - 10 ? "o" : "k"   // the ear defenders
      if (e > ah * 0.45 && e < ah * 0.52 && x > w - 4 && x < w - 2) return "6"   // the handle
      if (e % 6 === 0 && e > ah - 12 && x > 2 && x < 8) return "1"             // the vents
      return i === 2 ? "5" : "4"
    },
  })
  // the door in from the stairs: steel, its amber lamp over it
  ISOKIT.opening("br_door", {
    pad: [0.05, 0, 0.05, 0.12],
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (e >= ah + 1 && e < ah + 3 && a > aw / 2 - 3 && a < aw / 2 + 3) return "!Q"
      if (a < 0 || a >= aw || e >= ah) return e >= ah ? (e < ah + 1 ? "4" : null) : "4"
      if (a > aw - 4 && e > ah * 0.45 && e < ah * 0.5) return "6"
      return "1"
    },
  })

  // ---------------------------------------------------------------- the pumps' console
  ISOKIT.prop("br_console", {
    draw(pen, p) {
      const [u, v] = p.at, [du, dv] = p.foot
      pen.box(u, v, 0, du, dv, 1.0, () => "4", () => "3", () => "5")
      pen.box(u + 0.05, v, 1.0, du - 0.1, 0.12, 0.45, () => "1", (a, e, o) => (a > 1 && a < o.aw - 2 && e > 1 && e < o.ah - 2 ? "!c" : "2"), () => "2")
      const [x, y] = pen.P(u + du / 2, v + 0.12, 1.3)
      pen.at(u + du / 2, v + 0.12, 1.3, "v"); TXT.draw({ px: (xx, yy, k) => pen.px(xx, yy, k) }, x - 1, y - 4, "B3", "!v", { font: "hud", align: "center" }); pen.at(null)
      const [lx, ly] = pen.P(u + du - 0.1, v + dv, 1.0); pen.at(u + du - 0.1, v + dv, 1.0, "v"); pen.rect(lx - 1, ly - 2, 3, 2, "!Q"); pen.at(null)
    },
  })

  return {}
})()
