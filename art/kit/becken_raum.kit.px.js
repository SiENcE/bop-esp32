// The kit pieces becken_raum needs (art/rooms/becken_raum.map.js), made by tools/new-room.mjs. BLOCKS for the user's approval, on the
// lines of the approved block sketch (art/mockups/becken_raum_blocks.px.js, docs/mockups/becken_raum_blocks_x3.png): the bottom of pump
// hall 3, wet, green and amber. Registered with ISOKIT (art/lib/isokit.js has the calls), drawn in room meters, lit by the bake; keys of
// the world palette (art/lib/iso.js) and the basin's own below. A kit's names are global in a bake: keep this one's prefixed.
//
//   floor    p  wet concrete in 50 cm slabs, a drain, two puddles holding the water's green
//   walls    becken_raum_wall  dark wet concrete, a steel skirting
//   openings br_glass (the glass to the filter basin: the green water, the light from the surface, Tinte with her arms spread, one pressed
//            to the glass with its suckers, her speech collar; the cable with twelve knots; the steel mullions; the notice taped on),
//            br_lockers (the shift's five lockers, Teo's the middle one, his ear defenders on it), br_door (the door in from the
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
  // wet concrete in half-meter slabs: the water that runs off the glass's foot in thin trickles to the drain, the puddles where the floor
  // sags, a worn safety line a little off the glass (KEEP CLEAR stencilled on it), rust bled round the drain's grate, grit in the joints
  const TRICKLES = [[[1.2, 0.08], [1.7, 0.9], [2.5, 1.7], [3.25, 2.3]], [[3.9, 0.08], [3.7, 0.9], [3.5, 1.7], [3.42, 2.25]], [[2.5, 0.08], [2.6, 0.7], [2.45, 1.4], [2.4, 1.85]]]
  // KEEP CLEAR in the safety line, along it: a row of letters every two meters, read from the room
  const o_line = (u) => { const k = ((u - 0.6) % 2.4 + 2.4) % 2.4; return k < 0.5 && fl(k * 32) % 4 !== 3 }
  const segD = (u, v, [a0, b0], [a1, b1]) => { const du = a1 - a0, dv = b1 - b0, t = Math.max(0, Math.min(1, ((u - a0) * du + (v - b0) * dv) / (du * du + dv * dv))); return Math.hypot(u - a0 - du * t, v - b0 - dv * t) }
  ISOKIT.floor("p", (u, v) => {
    const du = u - DRAIN[0], dv = v - DRAIN[1]
    if (Math.abs(du) < 0.18 && Math.abs(dv) < 0.14) return Math.abs(du) > 0.15 || Math.abs(dv) > 0.11 ? "4" : fl((u + v) * 30) % 2 ? "e" : "k"
    if (Math.abs(du) < 0.3 && Math.abs(dv) < 0.24 && ih(fl(u * 40), fl(v * 40)) < 0.5 - Math.hypot(du, dv) * 1.6) return ih(fl(u * 40), 7) < 0.5 ? "a" : "A"   // rust bled round it
    for (const [pu, pv, r] of PUDDLES) {
      const d = Math.hypot((u - pu) / r, (v - pv) / (r * 0.6))
      if (d < 1) return d > 0.85 ? "e" : near(v, pv - r * 0.25, 0.012) && d < 0.6 ? "L" : ih(fl(u * 24), fl(v * 24)) < 0.15 ? "l" : "d"   // the glass's light on it
    }
    for (const tr of TRICKLES) for (let i = 0; i < tr.length - 1; i++) {
      const w = 0.012 + ih(fl(u * 12), fl(v * 12)) * 0.01
      if (segD(u, v, tr[i], tr[i + 1]) < w) return ih(fl(u * 30), fl(v * 30)) < 0.3 ? "l" : "d"
    }
    if (v > 0.5 && v < 0.56 && u > 0.35 && u < 5.75) {                          // the safety line, worn where they stand
      const worn = ih(fl(u * 30), 3) < (Math.abs(u - 3.0) < 0.6 || Math.abs(u - 4.4) < 0.4 ? 0.6 : 0.15)
      if (!worn) return o_line(u) ? "4" : "X"
    }
    if (near(u % 0.5, 0, 1 / 40) || near(v % 0.5, 0, 1 / 40)) return ih(fl(u * 32), fl(v * 32)) < 0.2 ? "f" : "e"
    if (v < 0.45 && ih(fl(u * 20), fl(v * 20)) < 0.25) return "Z"               // wet by the glass, catching light
    return ih(fl(u * 16), fl(v * 16)) < 0.08 ? "f" : ih(fl(u * 9), fl(v * 9) + 50) < 0.05 ? "Z" : "z"
  })
  // ---------------------------------------------------------------- the walls
  // poured concrete: the shuttering's joints, the form ties' holes in rows, water run down from above in long dark streaks (rust in
  // some, from the ties), the wet band up from the floor going green; on the left back wall a conduit along the top on its clamps and
  // the shift's sign over the lockers
  ISOKIT.wall("becken_raum_wall", (s, h, o) => {
    if (h < 0.1) return h >= 0.07 ? "4" : "1"
    const left = o?.wall && o.wall.from[0] === 0 && o.wall.to[0] === 0
    if (left && h > 2.62 && h < 2.74) {                                         // the conduit, lit on top, its clamps
      if (near(s % 0.8, 0.4, 0.02)) return "5"
      return h > 2.71 ? "5" : h > 2.66 ? "4" : "2"
    }
    if (left && h > 2.58 && h <= 2.62) return "1"                               // its shadow
    if (near(h, 2.2, 0.02) || near(s % 1.5, 0, 1 / 40)) return "1"             // the shuttering's joints
    const tie = near(s % 0.5, 0.25, 0.02) && (near(h, 0.7, 0.02) || near(h, 1.5, 0.02) || near(h, 2.6, 0.02) && !left)
    if (tie) return "e"
    const col = fl(s * 32), run = ih(col, 9)                                    // streaks: a column wet from the top down, as far as its water got
    if (run < 0.16 && h > 3.2 - (0.6 + ih(col, 11) * 2.2) && ih(col, fl(h * 30)) < 0.75) return run < 0.04 ? "A" : "1"
    if (h < 0.5) {                                                              // wet up from the floor, green where it stays
      const r = ih(fl(s * 20), fl(h * 20))
      if (r < 0.2 + (0.5 - h) * 0.4) return h < 0.25 && r < 0.12 ? "t" : "1"
    }
    return ih(fl(s * 24), fl(h * 24)) < 0.04 ? "3" : "2"
  })
  // the shift's sign on the left back wall over the lockers: the round blue one that says ear defenders must be worn, a white head with
  // its muffs on (no words: the wall's slope breaks a long word's letters)
  ISOKIT.opening("br_sign", {
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (a < 0 || a >= aw || e < 0 || e >= ah) return null
      o.memo.sign ??= ISOKIT.raster(aw, ah, (c) => {
        const cx = (aw - 1) / 2, cy = (ah - 1) / 2, r = Math.min(aw, ah) / 2
        for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const d = Math.hypot(x - cx, y - cy); if (d <= r) c.px(x, y, d > r - 1 ? "6" : "C") }
        const PICT = ["..HHHHH..", ".H.....H.", "HH.HHH.HH", "HH.HHH.HH", "HH.HHH.HH", "...HHH...", "....H....", "..HHHHH..", ".HHHHHHH."]
        PICT.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") c.px(Math.round(cx) - 4 + i, Math.round(cy) - 4 + j, ch) }))
      }, 0, 0)
      return o.memo.sign(a, e)
    },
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
      if (x < 1) return "1"                                                    // the gap between two
      if (e === ah - 1) return "5"                                             // their tops, lit
      if (e < 2) return "2"                                                    // the plinth
      if (x < 2) return "5"                                                    // each door's lit edge
      if (e >= ah - 4 && e < ah - 2 && x > w * 0.3 && x < w * 0.7) return "H"  // the name strips, Teo's like the others (looked at, it says REYES)
      if (i === 2 && e >= ah - 14 && e < ah - 9 && x > w * 0.25 && x < w * 0.75) return e === ah - 14 || e === ah - 10 ? "o" : "k"   // the ear defenders
      if (e > ah * 0.45 && e < ah * 0.52 && x > w - 4 && x < w - 2) return "6"   // the handle
      if (i === 2 && e > ah * 0.4 && e < ah * 0.45 && x > w - 4 && x < w - 2) return e % 2 ? "6" : "4"   // his padlock
      if (e % 3 === 0 && e > ah - 12 && e < ah - 5 && x > 3 && x < 8) return "1"   // the vents
      if (i === 0 && Math.abs(x - w * 0.5 - (e - ah * 0.3) * 0.4) < 0.8 && e > ah * 0.2 && e < ah * 0.42) return "3"   // a dent where someone kicked it
      if (i === 3 && e > ah * 0.58 && e < ah * 0.64 && x > 4 && x < 8) return e < ah * 0.61 ? "C" : "c"   // a sticker, half torn
      if (i === 4 && e > ah * 0.6 && e < ah * 0.7 && x > 3 && x < 7 && (x + e) % 2) return "A"   // rust where the water got in
      return e < 4 ? "3" : "4"
    },
  })
  // the door in from the stairs: steel, its amber lamp over it
  ISOKIT.opening("br_door", {
    pad: [0.05, 0, 0.05, 0.12],
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (e >= ah + 1 && e < ah + 3 && a > aw / 2 - 3 && a < aw / 2 + 3) return "!Q"
      if (a < 0 || a >= aw || e >= ah) return e >= ah ? (e < ah + 1 ? "4" : null) : "4"
      if (a < 1 || a >= aw - 1 || e >= ah - 1) return "3"                       // its frame
      if (a > aw - 4 && e > ah * 0.45 && e < ah * 0.5) return "6"               // the push bar's end
      if (e > ah * 0.47 && e < ah * 0.5 && a > 2) return "3"                    // the push bar
      if (e > ah * 0.62 && e < ah * 0.85 && a > aw * 0.3 && a < aw * 0.7) return a === fl(aw * 0.3) + 1 || e === fl(ah * 0.62) + 1 ? "1" : (a + e) % 4 === 0 ? "3" : "e"   // the wired glass, the stairs dark behind it
      if (e < 4) return "2"                                                     // the kick plate
      return "1"
    },
  })

  // ---------------------------------------------------------------- the pumps' console
  ISOKIT.prop("br_console", {
    draw(pen, p) {
      const [u, v] = p.at, [du, dv] = p.foot
      // the cabinet: panels, a vent low down, the rivets; its top a desk with buttons
      const side = (a, e, o) => (e < 2 ? "2" : a < 1 || a >= o.aw - 1 || e >= o.ah - 1 ? "4" : e > 3 && e < 9 && a > 3 && a < o.aw - 4 && e % 2 ? "1" : "3")
      const front = (a, e, o) => {
        if (e < 2) return "2"
        if (a < 1 || a >= o.aw - 1 || e >= o.ah - 1) return "6"
        if (near(a, fl(o.aw / 2), 0.6)) return "3"                               // the two doors
        if (e > o.ah - 6 && e < o.ah - 3 && a > 2 && a < 9) return "H"             // its plate
        if (e > 3 && e < 9 && a > 3 && a < o.aw - 4 && e % 2) return "2"           // the vent
        return "5"
      }
      const top = (lu, lv) => {
        const b = (cu, cv, k) => Math.abs(lu - cu) < 0.05 && Math.abs(lv - cv) < 0.04 ? k : null
        return b(0.2, 0.35, "!Q") ?? b(0.35, 0.35, "!C") ?? b(0.5, 0.35, "!C") ?? b(0.2, 0.45, "3") ?? b(0.35, 0.45, "3") ?? b(0.5, 0.45, "3") ?? (lv > 0.5 ? "5" : "4")
      }
      pen.box(u, v, 0, du, dv, 1.0, top, side, front)
      // the screen in its housing, turned to the room: Tinte's knots as a line over a grid, the cursor where she writes
      const scr = (a, e, o) => {
        if (a <= 1 || a >= o.aw - 2 || e <= 1 || e >= o.ah - 2) return "2"
        const gy = fl(o.ah / 2 + Math.sin(a * 0.9) * 2 + Math.sin(a * 0.31) * 3)
        if (e === gy) return "!v"
        if (a === o.aw - 4 && e > gy - 2 && e < gy + 2) return "!V"
        return a % 4 === 0 || e % 4 === 0 ? "!C" : "!c"
      }
      pen.box(u + 0.05, v, 1.0, du - 0.1, 0.12, 0.45, () => "1", scr, (a, e, o) => (a < 1 || e >= o.ah - 1 ? "4" : "2"))
      const [x, y] = pen.P(u + du / 2, v + 0.12, 1.3)
      pen.at(u + du / 2, v + 0.12, 1.3, "v"); TXT.draw({ px: (xx, yy, k) => pen.px(xx, yy, k) }, x - 1, y - 4, "B3", "!v", { font: "hud", align: "center" }); pen.at(null)
      const [lx, ly] = pen.P(u + du - 0.1, v + dv, 1.0); pen.at(u + du - 0.1, v + dv, 1.0, "v"); pen.rect(lx - 1, ly - 2, 3, 2, "!Q"); pen.at(null)
      // Teo's mug on the desk's front corner, orange like his vest
      pen.box(u + 0.62, v + 0.36, 1.0, 0.09, 0.09, 0.11, () => "e", (a) => (a === 0 ? "S" : "o"), () => "P")
    },
  })

  return {}
})()
