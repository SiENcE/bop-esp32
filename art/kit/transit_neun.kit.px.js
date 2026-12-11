// The kit pieces transit_neun needs (art/rooms/transit_neun.map.js), made by tools/new-room.mjs. BLOCKS for the game until the hall is
// painted (H6.11), on the lines of the long hall the user approved (art/mockups/transit_neun_blocks.px.js, scene transit_neun_lang): flat
// shapes in the world palette, people as figures of a few blocks. Registered with ISOKIT (art/lib/isokit.js has the calls), drawn in room
// meters, lit by the bake. A kit's names are global in a bake: keep this one's prefixed. Keys "!k" are never lit.
//
//   floor    p  the hall's tiles, a joint every meter; l  the same in the permit lane, its cyan stripe
//   walls    transit_neun_wall  dark panels, two cyan lines high up, a steel skirting
//   openings tn_doors (the glass doors, the rain behind them), tn_tube (a glass lift tube climbing out of the picture; with `lift` the
//            lift standing at the bottom), tn_band (the dark band under RING 5 - WORK PERMIT ONLY), tn_ad (LULL WHILE YOU WAIT),
//            tn_board (the board's dark face; its numbers are props, tn_numbers); the signs' words are the bake's glows
//            (art/rooms/transit_neun.px.js), flat on the screen as in the sketch
//   props    tn_booth (the first check's booth, its guard), tn_gate (two posts and a lit lintel: p.light cyan or red), tn_permit (PERMIT
//            CHECK over the gates), tn_glass (the glass wall along the lane), tn_arch (an arch before a tube), tn_counter (an
//            application counter with its screen), tn_guard (a guard behind one), tn_belt (posts and a belt), tn_bench, tn_person (one
//            who waits: p.pose sit, sleep or stand; p.coat, paper, case, permit, photo, small, away), tn_robot (the cleaning robot),
//            tn_numbers (the board's numbers by p.day and p.part)
include("../lib/text.js")

const KIT_TRANSIT_NEUN = (() => {
  const fl = Math.floor, ih = ISO.ihash
  const near = (x, c, w = 1 / 48) => Math.abs(x - c) < w
  const txt = (pen) => ({ px: (x, y, k) => pen.px(x, y, k) })

  // ---------------------------------------------------------------- the floor and the walls
  const tile = (u, v) => (near(u, Math.round(u), 1 / 40) || near(v, Math.round(v), 1 / 40) ? "z" : ih(fl(u * 12), fl(v * 12)) < 0.05 ? "z" : "Z")
  ISOKIT.floor("p", (u, v) => tile(u, v))
  ISOKIT.floor("l", (u, v) => (v > 0.9 && v < 1.3 && u > 3.6 ? (near(v, 0.9, 1 / 40) || near(v, 1.3, 1 / 40) ? "c" : "C") : tile(u, v)))
  ISOKIT.wall("transit_neun_wall", (s, h, o) => {
    if (h < 0.12) return h >= 0.09 ? "5" : "3"
    if (near(h, 3.6, 0.02) || near(h, 6.6, 0.02)) return "V"
    const right = o?.wall && o.wall.from[1] === 0 && o.wall.to[1] === 0
    if (near(s % 2, 0, 1 / 40) && h < 3.6) return "1"                          // the panels' joints
    return right ? "2" : "1"
  })

  // ---------------------------------------------------------------- the openings
  // the glass doors: the street's light, rain running down, a frame and a mullion
  ISOKIT.opening("tn_doors", {
    pad: [0.08, 0, 0.08, 0.08],
    paint(s, h, o) {
      const { a, e, aw, ah } = o
      if (a < 0 || a >= aw || e < 0 || e >= ah) return "5"
      if (Math.abs(a - fl(aw / 2)) < 1) return "5"
      if ((a * 7 + fl(e / 9) * 3) % 13 === 0 && (e + a * 3) % 11 < 7) return "!v"
      return e < 3 ? "4" : "!c"
    },
    pass: () => true,
  })
  // a glass tube climbing out of the picture: its edges, rings every 1.4 m; with `lift` the lift at the bottom (the intro's box)
  ISOKIT.opening("tn_tube", {
    paint(s, h, o) {
      const { a, aw } = o
      if (a <= 0 || a >= aw - 1) return "6"
      if (o.op.lift && s > 0.15 && s < aw / 32 - 0.15 && h < 2.6) {
        if (h > 2.5) return "H"
        if (h > 2.36 && h < 2.42 && s > 0.4 && s < aw / 32 - 0.4) return "!V"
        if (h < 0.1) return "G"
        if (s < 0.22 || s > aw / 32 - 0.22) return "G"
        return "5"
      }
      if (near(h % 1.4, 0.8, 0.02)) return "C"
      return "c"
    },
    pass: () => true,
  })
  ISOKIT.opening("tn_band", { paint: () => "k" })
  ISOKIT.opening("tn_ad", { pad: [0.06, 0.06, 0.06, 0.06], paint(s, h, o) { const { a, e, aw, ah } = o; return a < 0 || a >= aw || e < 0 || e >= ah ? "n" : "!M" } })
  ISOKIT.opening("tn_board", { pad: [0.06, 0.06, 0.06, 0.06], paint(s, h, o) { const { a, e, aw, ah } = o; return a < 0 || a >= aw || e < 0 || e >= ah ? "4" : "k" } })

  // ---------------------------------------------------------------- people as blocks (the sketch's lman), standing where the prop stands
  // standing: on (u, v); sitting: on its bench (o.bench, the bench's v; 0.45 m high), the legs down in front of it to (u, v)
  function figure(pen, u, v, o) {
    const sit = o.pose === "sit" || o.pose === "sleep", sc = o.small ? 0.6 : 1, w = Math.round(14 * sc), hw = w >> 1, hd = Math.round(8 * sc)
    const [x, y] = pen.P(u, v)
    let top
    pen.at(u, v, 0, null); pen.ellipse(x, y, Math.round(9 * sc), Math.round(4 * sc), "f")
    pen.at(u, v, 1, "v")
    if (sit) {
      const [sx, sy] = pen.P(u, o.bench + 0.3, 0.45)
      pen.rect(x - hw, sy - 3, w, y - sy + 3, o.legs ?? "2")                                   // the legs, from the seat's edge to the floor
      pen.rect(sx - hw, sy - Math.round(22 * sc), w, Math.round(20 * sc), o.coat)              // the body on the seat
      pen.rect(Math.min(sx, x) - hw, sy - 4, Math.abs(sx - x) + w, 4, o.legs ?? "2")           // the thighs over the seat
      top = sy - Math.round(22 * sc) - Math.round(10 * sc)
    } else {
      const h = Math.round(52 * sc)
      pen.rect(x - hw, y - h + Math.round(10 * sc), w, h - Math.round(30 * sc), o.coat); pen.rect(x - hw, y - Math.round(20 * sc), w, Math.round(20 * sc), o.legs ?? "2")
      top = y - h
    }
    const hx = sit ? pen.P(u, o.bench + 0.3, 0.45)[0] : x
    if (o.pose === "sleep") { pen.rect(hx - 2, top + 3, hd, Math.round(9 * sc), "S"); pen.rect(hx - 2, top + 3, hd, 3, "k"); pen.px(hx - 3, top + 7, "!N"); pen.px(hx - 3, top + 8, "!N") }   // the head to one side, the patch
    else if (o.away) pen.rect(hx - (hd >> 1), top, hd, Math.round(10 * sc), "k")                                                                   // seen from behind
    else { pen.rect(hx - (hd >> 1), top, hd, Math.round(10 * sc), "S"); pen.rect(hx - (hd >> 1), top, hd, 3, "k") }
    if (o.cap) { pen.rect(hx - 5, top - 2, 10, 4, o.cap); pen.rect(hx - 1, top - 4, 2, 2, "!q") }
    const by = sit ? top + 10 : y                                                               // where the hands are: the body's middle
    if (o.permit) pen.rect(hx + 7, y - 30, 3, 4, "!v")
    if (o.paper) pen.rect(hx + (sit ? 5 : 7), sit ? by + 8 : y - 30, 4, 3, "H")
    if (o.photo) { pen.rect(hx - 3, y - 34, 6, 5, "H"); pen.rect(hx - 2, y - 33, 4, 3, "6") }
    if (o.case) pen.rect(x + 8, y - 14, 7, 12, "3")
    pen.at(null)
  }
  ISOKIT.prop("tn_person", { draw(pen, p) { figure(pen, p.at[0] + p.foot[0] / 2, p.at[1] + p.foot[1] / 2, p) }, outline: false })
  ISOKIT.prop("tn_guard", { draw(pen, p) { figure(pen, p.at[0] + p.foot[0] / 2, p.at[1] + p.foot[1] / 2, { pose: "stand", coat: "H", cap: "G" }) }, outline: false })

  // ---------------------------------------------------------------- the things
  const flat = (k) => () => k
  ISOKIT.prop("tn_booth", {
    draw(pen, p) {
      const [u, v] = p.at, [du, dv] = p.foot
      pen.box(u, v, 0, du, dv, p.h, flat("4"), flat("5"), flat("3"))
      figure(pen, u + 0.8, v + 0.4, { pose: "stand", coat: "H", cap: "G" })
      pen.box(u, v + dv - 0.04, p.h, du, 0.04, 1.3, flat("c"), flat("c"), (a, e) => ((a + e) % 5 === 0 ? "C" : null))   // its glass
    },
  })
  ISOKIT.prop("tn_gate", {
    draw(pen, p) {
      const [u, v] = p.at, lit = p.light === "cyan" ? "!v" : "!q"
      pen.box(u, v, 0, 0.3, 0.25, 1.9, flat("G"), flat("5"), flat("4"))
      pen.box(u, v + 1.05, 0, 0.3, 0.25, 1.9, flat("G"), flat("5"), flat("4"))
      pen.box(u, v, 1.9, 0.3, 1.3, 0.2, flat(lit), flat("2"), flat("1"))
    },
  })
  ISOKIT.prop("tn_permit", {
    draw(pen) {
      const [x, y] = pen.P(3.3, 4.3, 2.7)
      pen.at(3.3, 4.3, 2.7, "v"); pen.rect(x - 34, y - 4, 68, 9, "!k")
      TXT.draw(txt(pen), x, y - 2, "PERMIT CHECK", "!q", { font: "hud", align: "center" }); pen.at(null)
    },
    outline: false,
  })
  // the camera on the sign's arm, over its left end: a box, its lens to the lane, a red light
  ISOKIT.prop("tn_cam", {
    draw(pen) {
      const [x, y] = pen.P(3.3, 4.3, 2.7)
      pen.at(3.3, 4.3, 2.9, "v")
      pen.rect(x - 26, y - 9, 2, 5, "5")                                       // the arm on the sign
      pen.rect(x - 33, y - 16, 13, 8, "4"); pen.rect(x - 33, y - 16, 13, 2, "6")
      pen.rect(x - 21, y - 14, 3, 4, "1"); pen.px(x - 20, y - 13, "!C")        // the lens
      pen.px(x - 31, y - 13, "!q")                                              // its red light
      pen.rect(x - 31, y - 10, 7, 1, "3")                                       // a seam
      pen.at(null)
    },
    outline: false,
  })
  ISOKIT.prop("tn_glass", {
    draw(pen, p) {
      const [u0, v0] = p.at, [du] = p.foot, v = v0 + 0.05
      for (let u = u0; u < u0 + du; u += 0.05) for (let h = 0.1; h < 2.6; h += 0.12) {
        const [x, y] = pen.P(u, v, h); if ((x + y) % 5 === 0) { pen.at(u, v, h, "v"); pen.px(x, y, "C") }
      }
      pen.at(null)
      for (let u = u0; u <= u0 + du + 0.01; u += 1.6) pen.box(u - 0.05, v - 0.05, 0, 0.1, 0.1, 2.6, flat("H"), flat("6"), flat("5"))
      const a0 = pen.P(u0, v, 2.6), a1 = pen.P(u0 + du, v, 2.6), b0 = pen.P(u0, v, 0.05), b1 = pen.P(u0 + du, v, 0.05)
      pen.at(u0, v, 2.6, "v"); pen.line(a0[0], a0[1], a1[0], a1[1], "V"); pen.at(u0, v, 0.05, "v"); pen.line(b0[0], b0[1], b1[0], b1[1], "6"); pen.at(null)
    },
    outline: false,
  })
  ISOKIT.prop("tn_arch", {
    draw(pen, p) {
      const [u, v] = p.at, [du, dv] = p.foot
      pen.box(u, v, 0, 0.25, dv, 2.5, flat("G"), flat("5"), flat("4"))
      pen.box(u + du - 0.25, v, 0, 0.25, dv, 2.5, flat("G"), flat("5"), flat("4"))
      pen.box(u, v, 2.5, du, dv, 0.3, flat("r"), flat("2"), flat("1"))
    },
  })
  ISOKIT.prop("tn_counter", {
    draw(pen, p) {
      const [u, v] = p.at, [du, dv] = p.foot
      pen.box(u, v, 0, du, dv, 1.05, flat("5"), flat("4"), flat("3"))
      pen.box(u + 0.35, v + 0.15, 1.05, 0.9, 0.2, 0.55, flat("6"), flat("C"), (a, e, o) => (a < 1 || e < 1 || a >= o.aw - 1 || e >= o.ah - 1 ? "c" : e % 3 === 1 && a % 5 ? "!v" : "!C"))
    },
  })
  ISOKIT.prop("tn_belt", {
    draw(pen, p) {
      const [u0, v] = p.at, [du] = p.foot
      for (let u = u0; u <= u0 + du + 0.01; u += 1.2) pen.box(u - 0.05, v, 0, 0.1, 0.1, 1.0, flat("H"), flat("6"), flat("5"))
      for (let u = u0; u < u0 + du; u += 1.2) { const a = pen.P(u, v + 0.05, 0.95), b = pen.P(u + 1.2, v + 0.05, 0.95); pen.at(u + 0.6, v + 0.05, 0.95, "v"); pen.line(a[0], a[1], b[0], b[1], "q") }
      pen.at(null)
    },
    outline: false,
  })
  ISOKIT.prop("tn_bench", {
    draw(pen, p) {
      const [u, v] = p.at, [du, dv] = p.foot
      pen.box(u, v, 0, du, dv, p.h, flat("5"), flat("4"), flat("3"))
    },
  })
  ISOKIT.prop("tn_robot", {
    draw(pen, p) {
      const [u, v] = p.at, [du, dv] = p.foot
      pen.box(u, v, 0, du, dv, 0.3, flat("G"), flat("5"), flat("4"))
      const [x, y] = pen.P(u + du / 2, v + dv / 2, 0.3); pen.at(u + du / 2, v + dv / 2, 0.3, "up"); pen.rect(x - 1, y - 2, 3, 2, "!y"); pen.at(null)
    },
  })
  // the board's numbers, by the day and the hour: how few are let up, and how many are not
  const BOARD = {
    "8a": ["3", "1.904", "0388"], "8b": ["4", "2.318", "0412"],
    "9a": ["2", "2.640", "0455"], "9b": ["2", "2.947", "0471"],
  }
  ISOKIT.prop("tn_numbers", {
    draw(pen, p) {
      const [ok, no, serving] = BOARD[p.day + p.part]
      const T = (h, s, k) => { const [x, y] = pen.P(12.5, 0.02, h); pen.at(12.5, 0.02, h, "v"); TXT.draw(txt(pen), x, y, s, k, { font: "hud", align: "center" }) }
      T(6.1, "TODAY", "!6"); T(5.6, `APPROVED ${ok.padStart(7)}`, "!v"); T(5.1, `DENIED ${no.padStart(9)}`, "!q"); T(4.5, `NOW SERVING ${serving}`, "!R")
      pen.at(null)
    },
    outline: false,
  })

  return {}
})()
