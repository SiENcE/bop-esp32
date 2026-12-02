// Mock of the way home's second shot (Chapter 2's beginning, game/heimweg.js; the user's idea of 2026-12-02): after the roof seen
// from behind her (dach_heute), the camera is outside, turned round 180°, hanging in the air north of the Kessel Block at the roof's
// height, and looks south back at Juno sitting small on its parapet, her face to us; it pours. Blocks and flat colour, to decide
// the composition before anything is painted. The user took the camera on 2026-12-02, "a bit further back": the view is drawn
// through far(), which sets everything at K round her place, so more of the city shows round the block; the signs' letters keep
// their size. The game shows the same view without the rain (mock_heimweg_gegen, art/mock/heimweg.px.js builds it into
// assets/mock.js) and draws the downpour, the clouds and the camera rising into them itself.
//   PXL build art/mockups/heimweg_gegen_blocks.px.js --out build/blocks/heimweg_gegen
// What stands where, as the city's plan has it (docs/plan): behind the block Kowalski Street (only its light rises over the roof),
// the Gasse's lower roofs with SUDS & SPIN on the left and PHO PUMP on its pole, Jade Row's lane on the right with Okonkwo's
// shop beside it, the Lull clinic behind them on the right, and at the horizon the Flood, its water full of lights; left of the
// block, far below, the empty plot by the transit checkpoint. Screen left is east, screen right west. On the roof behind Juno the
// stair hut, the water tank, the antennas and the drone; the ladder she came up by runs down the facade at her right (seen from
// this side; it comes from outside the wall). She is lit from the city ahead of her, behind the camera: cyan and magenta.
pal({
  k: "#0c0e1a",
  1: "#131a2a", 2: "#1a2337", 3: "#232f47", 4: "#2f3e5a", 5: "#41547a", 6: "#617aa0",
  e: "#0f151f", f: "#151d2b", z: "#1c2738",
  n: "#3e1240", M: "#a8238a", m: "#ff4fd3", N: "#ffc0f2",
  O: "#552b1c", P: "#b0602a", Q: "#eea040", R: "#ffd58a", W: "#fff4d8",
  c: "#123c4e", C: "#1f88a4", v: "#62def0", V: "#dafcff",
  r: "#7e1420", q: "#ff3a3a",
  j: "#9a7406", y: "#eec414", Y: "#fff070",
  s: "#93583f", S: "#d79676",
  A: "#1b1a33", B: "#261d3e", D: "#35214c", G: "#47275a",          // smog, lit from below (the roof's photo)
  l: "#7aa8d8", L: "#c8e8ff",                                       // Lull's pale blue (the patch, the clinic)
  u: "#a8b8d0",                                                     // rain
})
include("../lib/text.js")

const W = 320, H = 180, PARA = 104                                  // PARA: the parapet's top, where she sits (it stays there)
// the camera further back: everything at K round her place. In the game it moves back slowly while it looks (2026-12-02): the
// picture is drawn once for each step of K from ZOOM[0] to ZOOM[1] (mock_heimweg_gegen's frames); the mock shows the last.
const ZOOM = [0.9, 0.78], STEPS = 25, OX = 158
let K = ZOOM[1], XA = 0, XB = 0, YA = 0, YB = 0
const setK = (k) => { K = k; XA = Math.floor(OX - OX / K) - 2; XB = Math.ceil(OX + (W - OX) / K) + 2; YA = Math.floor(PARA - PARA / K) - 2; YB = Math.ceil(PARA + (H - PARA) / K) + 2 }
setK(ZOOM[1])
const hsh = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16
const tx = (x) => Math.round(OX + (x - OX) * K), ty = (y) => Math.round(PARA + (y - PARA) * K)

/** the canvas as the camera further back sees it: the same calls, every place and size set at K round her place */
function far(c) {
  return {
    px: (x, y, k) => c.px(tx(x), ty(y), k),
    rect: (x, y, w, h, k) => { const x0 = tx(x), y0 = ty(y); c.rect(x0, y0, Math.max(1, tx(x + w) - x0), Math.max(1, ty(y + h) - y0), k) },
    hline: (x, y, w, k) => { const x0 = tx(x); c.hline(x0, ty(y), Math.max(1, tx(x + w) - x0), k) },
    vline: (x, y, h, k) => { const y0 = ty(y); c.vline(tx(x), y0, Math.max(1, ty(y + h) - y0), k) },
    is: (x, y, k) => c.is(tx(x), ty(y), k),
  }
}

// a building: its body, a lit edge, windows on a grid, lit by chance
function tower(f, x, top, w, base, body, edge, lit, p, seed, cw = 3, ch = 4) {
  f.rect(x, top, w, base - top, body)
  f.rect(x, top, 1, base - top, edge)
  for (let y = top + 3; y < base - 2; y += ch) for (let xx = x + 2; xx < x + w - 2; xx += cw) {
    const q = hsh(xx + seed, y)
    if (q < p) f.px(xx, y, q < p * 0.12 ? "v" : q < p * 0.2 ? "m" : lit)
    else if (q < p + 0.15) f.px(xx, y, "1")
  }
}
// a lit board at a place in the view (its letters at their own size), its glow on the wet air round it
function board(c, sx, sy, word, b, lt, glow) {
  const x = tx(sx), y = ty(sy), w = TXT.measure(word, "hud") + 4
  c.rect(x - 1, y - 1, w + 2, 9, "k"); c.rect(x, y, w, 7, b); TXT.draw(c, x + 2, y + 1, word, lt, { font: "hud" })
  for (let yy = y - 3; yy < y + 10; yy++) for (let xx = x - 3; xx < x + w + 3; xx++) if ((yy < y - 1 || yy > y + 7 || xx < x - 1 || xx > x + w) && bay(xx, yy) < 0.16) c.px(xx, yy, glow)
}

// Juno on the parapet, small, her face to us under the hood, her knees up, her legs over the edge; at her own size (11 x 14)
const JUNO = `
  ...kkkk....
  ..kyYYyk...
  .kyYyyyjk..
  .kyk11kjk..
  .kykS1kjk..
  .kyyk1kyjk.
  kyyyyyyyyjk
  kyYykyyyjjk
  kyyyykyyjjk
  kjyyyy2yjjk
  .k22222222k
  ..k2k.k2k..
  ..k1k.k1k..
  ..kkk.kkk..`
function juno(c) {
  const rows = JUNO.split("\n").map((r) => r.trim()).filter((r) => r), x0 = tx(OX) - 5, y0 = PARA - 10
  rows.forEach((r, j) => [...r].forEach((k, i) => { if (k !== ".") c.px(x0 + i, y0 + j, k) }))
  c.px(x0 + 2, y0 + 2, "v"); c.px(x0 + 1, y0 + 6, "v"); c.px(x0 + 1, y0 + 7, "v"); c.px(x0 + 9, y0 + 7, "m")      // the light on her from ahead
}

/** the view without the rain */
function view(c) {
  const f = far(c)
  // the smog between the Rings, lit from the streets below: lighter towards the roofs
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = Math.max(0, Math.min(3.99, (y - 14) / 22 + (bay(x, y) - 0.5)))
    c.px(x, y, "ABDG"[Math.floor(v)])
  }
  // the next Ring's floor overhead: steel panels, a row of lamps along its rim
  f.rect(XA, YA, XB - XA, 16 - YA, "1"); for (let x = XA; x < XB; x += 24) f.rect(x, YA, 1, 16 - YA, "2")
  f.rect(XA, 16, XB - XA, 2, "2"); f.hline(XA, 18, XB - XA, "k")
  for (let x = XA + 6; x < XB; x += 13) f.px(x, 17, x % 3 ? "R" : "W")

  const HZ = 56                                                     // the camera's eye, at the roof's height: everything south is lower
  // the Flood at the horizon: dark water, lights of huts and rafts on it, each with a short streak under it
  f.rect(XA, HZ, XB - XA, 30, "e"); f.hline(XA, HZ, XB - XA, "f")
  for (let i = 0; i < 150; i++) {
    const x = XA + Math.floor(hsh(i, 21) * (XB - XA)), y = HZ + 1 + Math.floor(Math.pow(hsh(i, 22), 1.4) * 22), q = hsh(i, 23)
    f.px(x, y, q < 0.55 ? "P" : q < 0.75 ? "Q" : q < 0.88 ? "R" : q < 0.95 ? "6" : "m")
    if (y > HZ + 6 && hsh(i, 24) < 0.6) f.px(x, y + 1, "O")
  }
  // the Gasse's block and its neighbours south of Kowalski Street, five to eight floors: below the eye, so their roofs show
  for (const [x, top, w, lit, p] of [[-40, 84, 42, "Q", 0.34], [0, 80, 36, "P", 0.4], [34, 86, 38, "Q", 0.32], [70, 82, 28, "P", 0.36], [96, 90, 44, "P", 0.3], [138, 78, 30, "O", 0.36], [166, 86, 38, "P", 0.34], [202, 80, 30, "Q", 0.3], [232, 76, 26, "P", 0.34], [258, 84, 62, "P", 0.34], [318, 78, 44, "Q", 0.32]]) {
    tower(f, x, top, w, PARA + 4, "3", "4", lit, p, x * 7 + 3, 3, 4)
    f.rect(x, top - 3, w, 3, "4"); f.hline(x, top - 3, w, "5")                                                      // its roof, seen from above
    if (w > 28) { f.rect(x + 4, top - 6, 6, 4, "2"); f.px(x + 6, top - 6, "R") }                                     // a tank, a lamp on it
  }
  // Kowalski Street's light rising behind the roof: the noodle bar's magenta, the lamps' amber, in the wet air
  for (let y = 86; y < PARA; y++) for (let x = 56; x < 250; x++) if (bay(x, y) < ((y - 86) / 18) * 0.45) f.px(x, y, x % 90 < 50 ? "M" : "P")
  // the signs back there: SUDS & SPIN in cyan on the left, PHO PUMP on its pole, the Lull clinic's in the patch's pale blue
  f.vline(24, 72, 10, "2"); board(c, 6, 64, "SUDS & SPIN", "c", "v", "C")
  f.vline(127, 70, 20, "2"); board(c, 115, 62, "PHO PUMP", "n", "m", "M")
  f.vline(290, 66, 18, "2"); board(c, 262, 50, "LULL CLINIC", "l", "L", "l")
  { const x = tx(290), y = ty(50) + 14; c.rect(x - 4, y - 4, 9, 9, "l"); c.rect(x - 1, y - 3, 3, 7, "W"); c.rect(x - 3, y - 1, 7, 3, "W") }   // the clinic's cross
  // below the camera, beside the block: the ground far down. Left the empty plot (a fence, a lamp, its light in the puddles);
  // right Jade Row's lane between the block and Okonkwo's shop, its lanterns strung across, the shop's light spilling into it
  f.rect(XA, PARA + 4, 60 - XA, YB - PARA - 4, "1")
  for (let y = PARA + 8; y < YB; y += 9) f.hline(XA, y, 60 - XA, "2")
  for (let x = XA + 4; x < 60; x += 7) f.vline(x, PARA + 30, 6, "4"); f.hline(XA, PARA + 30, 60 - XA, "4")
  f.vline(22, PARA + 40, 22, "4"); f.px(22, PARA + 39, "R")
  for (let y = PARA + 56; y < YB; y++) for (let x = XA; x < 60; x++) { const d = Math.hypot((x - 22) / 2, y - (PARA + 66)); if (d < 14 && bay(tx(x), ty(y)) < 0.5 * (1 - d / 14)) f.px(x, y, d < 6 ? "P" : "O") }
  for (const [px0, py, pw] of [[34, PARA + 60, 12], [6, PARA + 70, 9], [-26, PARA + 50, 10]]) { f.hline(px0, py, pw, "f"); f.px(px0 + 3, py, "O") }
  f.rect(246, PARA + 4, XB - 246, YB - PARA - 4, "2")
  f.rect(276, PARA + 18, XB - 276, YB - PARA - 18, "3"); f.hline(276, PARA + 18, XB - 276, "5")                     // Okonkwo's roof, lower
  for (let y = PARA + 22; y < YB; y++) for (let x = 248; x < 276; x++) if (bay(tx(x), ty(y)) < 0.22) f.px(x, y, "O")   // the shop's light in the lane
  for (const [y0, y1] of [[PARA + 10, PARA + 16], [PARA + 30, PARA + 34], [PARA + 52, PARA + 58], [PARA + 76, PARA + 80]]) for (let x = 246; x <= 300; x++) {
    const k = (x - 246) / 54, y = Math.round(y0 + (y1 - y0) * k + 6 * k * (1 - k)); f.px(x, y, "k"); if (x % 5 === 1) f.px(x, y + 1, x % 3 ? "Q" : "m")
  }
  board(c, 286, PARA + 26, "REPAIR", "O", "R", "P")
  f.rect(160, 30, 5, 1, "6"); f.px(165, 30, "W")                                                                          // a pod crossing high in the smog

  // the Kessel Block: the roof's back behind her (the stair hut, the water tank, two antennas, the drone)
  f.rect(176, 84, 26, 20, "3"); f.rect(176, 84, 26, 2, "4"); f.rect(186, 92, 6, 12, "k"); f.px(189, 90, "Q")        // the stair hut, its door, its lamp
  f.rect(110, 80, 20, 18, "2"); f.rect(110, 80, 20, 1, "4"); for (const lx of [111, 127]) f.rect(lx, 98, 2, 6, "2")  // the water tank on its legs
  f.vline(214, 62, 42, "4"); f.hline(209, 68, 11, "4"); f.hline(211, 74, 7, "4"); f.px(214, 61, "q")                 // an antenna, its red light
  f.vline(98, 76, 28, "3"); f.hline(95, 80, 7, "3")
  f.rect(226, 76, 7, 3, "4"); f.px(229, 79, "q"); f.hline(225, 75, 9, "3")                                            // the camera drone
  // the parapet, lit from ahead of her (behind the camera): cyan from the big screen there
  f.rect(60, PARA, 186, 5, "4"); f.hline(60, PARA, 186, "6"); f.hline(60, PARA + 4, 186, "3")
  for (let x = tx(60); x < tx(246); x++) if (bay(x, PARA + 1) < 0.3) c.px(x, PARA + 1, "C")
  // the facade below: four floors, windows lit and dark, an AC box, the cables, a drain pipe
  f.rect(60, PARA + 5, 186, YB - PARA - 5, "3"); f.rect(60, PARA + 5, 2, YB - PARA - 5, "4")
  for (let fl = 0; fl < 4; fl++) {
    const y = PARA + 12 + fl * 22
    f.hline(60, y - 4, 186, "2")
    for (let i = 0; i < 9; i++) {
      const x = 68 + i * 20, q = hsh(i, fl + 40)
      const k = q < 0.35 ? "P" : q < 0.45 ? "C" : q < 0.52 ? "Q" : "1"
      f.rect(x, y, 10, 12, "k"); f.rect(x + 1, y + 1, 8, 10, k)
      if (k === "P" || k === "Q") { f.rect(x + 1, y + 1, 8, 2, "O"); f.px(x + 2 + Math.floor(q * 50) % 6, y + 8, "k") }   // a blind half down, a thing on the sill
      if (k === "C") f.rect(x + 3, y + 4, 4, 3, "v")                                                                      // a TV
      f.hline(x - 1, y + 12, 12, "4")                                                                                     // the sill
    }
  }
  for (let y = ty(PARA + 6); y < H; y++) for (let x = tx(60); x < tx(246); x++) if (c.is(x, y, "3") && bay(x, y) < ((y - PARA) / (H - PARA)) * 0.3) c.px(x, y, x < tx(150) ? "n" : "c")
  f.rect(148, 140, 12, 8, "4"); f.rect(149, 141, 10, 6, "5"); f.hline(149, 143, 10, "4")                           // an AC box
  f.vline(240, PARA + 5, YB - PARA - 5, "2"); f.vline(241, PARA + 5, YB - PARA - 5, "4")                                 // the drain pipe
  for (const [x0, x1, y0, sag] of [[62, 246, 128, 4], [62, 200, 150, 3]]) for (let x = x0; x <= x1; x++) { const k = (x - x0) / (x1 - x0); f.px(x, y0 + Math.round(4 * sag * k * (1 - k)), "k") }
  // the ladder she came up by, down the facade at her right, over the parapet's top
  for (const lx of [218, 227]) f.vline(lx, PARA - 6, YB - PARA + 6, "5")
  for (let y = PARA - 4; y < YB; y += 6) f.hline(218, y, 10, "4")
  juno(c)
  // two cables across, close to the camera (at their own size: they are near)
  for (let x = 0; x < W; x++) { c.px(x, 132 + Math.round(10 * Math.sin(x / 102)), "k"); c.px(x, 6 + Math.round(x * 0.12 + 6 * Math.sin(x / 70)), "k") }
}

// the game's picture (art/mock/heimweg.px.js builds it): the view alone, a frame for each step of the camera moving back; the game
// pours the rain over it, flickers the signs and flies the traffic past
anim("mock_heimweg_gegen", { w: W, h: H, frames: STEPS, fps: 1 }, (c) => { c.rect(0, 0, W, H, "k"); setK(ZOOM[0] + ((ZOOM[1] - ZOOM[0]) * c.frame) / (STEPS - 1)); view(c) })

// the mock: the view in the downpour, two layers of streaks (far: short and dim; near: long, slanting, brighter before the lights)
scene("heimweg_gegen_blocks", { w: W, h: H, bg: "k" }, (c) => {
  setK(ZOOM[1]); view(c)
  for (let i = 0; i < 260; i++) {
    const near = i < 90, x0 = Math.floor(hsh(i, 11) * (W + 30)) - 15, y0 = Math.floor(hsh(i, 12) * H), len = near ? 7 : 3
    for (let d = 0; d < len; d++) { const x = x0 + Math.floor(d / 3), y = y0 + d; if (y < H && x >= 0 && x < W) c.px(x, y, near && (c.is(x, y, "m") || c.is(x, y, "P") || c.is(x, y, "Q")) ? "W" : near ? "u" : "5") }
  }
})
