// Mock of the way home's second shot (Chapter 2's beginning, game/heimweg.js; the user's idea of 2026-12-02): after the roof seen
// from behind her (dach_heute), the camera is outside, turned round 180°, hanging in the air a little away from the Kessel Block,
// and looks back at Juno sitting on its parapet, small, her face to us; all round her the Ninth: neon, windows, screens, the
// Ring's underside overhead. Blocks and flat colour, to decide the composition before anything is painted. Not in the game.
//   PXL build art/mockups/heimweg_gegen_blocks.px.js --out build/blocks/heimweg_gegen
// What stands where (the roof as dach_heute shows it, seen from the other side): the parapet runs across the middle; behind
// Juno the roof's back with the stair hut, the water tank and the antennas; the ladder she came up by runs down the facade at
// the right, seen from this side (it comes from outside the wall); the facade below her, three floors of the 14 and up, windows lit and dark, an AC
// box, cables; behind the roof the Ninth to the south as the city's plan has it (below), and over everything the next Ring's floor.
// She is lit from the city ahead of her, which is behind the camera: the cyan of the big screen and the magenta of the signs.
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

const W = 320, H = 180, PARA = 104                                  // PARA: the parapet's top, where she sits
const hsh = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16

// a tower: its body, a lit edge on the side the street's light comes from, windows on a grid, lit by chance
function tower(c, x, top, w, base, body, edge, lit, p, seed, cw = 3, ch = 4) {
  c.rect(x, top, w, base - top, body)
  c.rect(x, top, 1, base - top, edge)
  for (let y = top + 3; y < base - 2; y += ch) for (let xx = x + 2; xx < x + w - 2; xx += cw) {
    const q = hsh(xx + seed, y)
    if (q < p) c.px(xx, y, q < p * 0.12 ? "v" : q < p * 0.2 ? "m" : lit)
    else if (q < p + 0.15) c.px(xx, y, "1")
  }
}
// a sign hanging out: a lit board in a dark frame, its letters one under the other
function vsign(c, x, y, word, board, letters, dim) {
  const h = word.length * 7 + 3
  c.rect(x - 1, y - 1, 9, h + 2, "k"); c.rect(x, y, 7, h, board)
  for (let i = 0; i < word.length; i++) TXT.draw(c, x + 4, y + 2 + i * 7, word[i], letters, { font: "hud", align: "center" })
  // its glow on the wet air round it
  for (let yy = y - 3; yy < y + h + 3; yy++) for (let xx = x - 4; xx < x + 11; xx++) if ((xx < x - 1 || xx > x + 7 || yy < y - 1 || yy > y + h) && bay(xx, yy) < 0.18) c.px(xx, yy, dim)
}

// Juno on the parapet, small, her face to us under the hood, her knees up, her boots on the ledge; lit cyan and magenta from
// the city ahead of her (behind the camera). The satchel's strap across her.
sprite("_juno_front", `
    ....kkkkk.....
    ...kyYYYyk....
    ..kyYyyyyjk...
    ..kyk111kjk...
    ..kyk1S1kjk...
    ..kyyk11kjk...
    .kyyyykkyjjk..
    kyYyyyyyyyjjk.
    kyyykyyyyy1jk.
    kyyyykyyyyjjk.
    kjyyyyk2yyjjk.
    .kjyyyy22yjk..
    .k222222222k..
    ..k22k.k22k...
    ..k21k.k21k...
    ..k22k.k22k...
    ..kkkk.kkkk...`)
const JX = 148, JY = PARA - 12

scene("heimweg_gegen_blocks", { w: W, h: H, bg: "k" }, (c) => {
  // the smog between the Rings, lit from the streets below: lighter towards the roofs
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = Math.max(0, Math.min(3.99, (y - 14) / 22 + (bay(x, y) - 0.5)))
    c.px(x, y, "ABDG"[Math.floor(v)])
  }
  // the next Ring's floor overhead: steel panels, a row of lamps along its rim, cables hanging in sags
  c.rect(0, 0, W, 16, "1"); for (let x = 0; x < W; x += 24) c.rect(x, 0, 1, 16, "2")
  c.rect(0, 16, W, 2, "2"); c.hline(0, 18, W, "k")
  for (let x = 6; x < W; x += 13) { c.px(x, 17, x % 3 ? "R" : "W"); if (bay(x, 19) < 0.5) c.px(x, 19, "O") }
  for (const [x0, x1, sag] of [[20, 110, 7], [140, 230, 5], [250, 320, 6]]) for (let x = x0; x <= x1; x++) { const k = (x - x0) / (x1 - x0); c.px(x, 18 + Math.round(4 * sag * k * (1 - k)), "k") }

  // The view south, as the city's plan has it (docs/plan, the user's arrow of 2026-12-02): the camera hangs north of the Kessel
  // Block, over the open plot by the transit checkpoint, and looks back south over Juno. Behind the block lie Kowalski Street (only
  // its light rises over the roof), then the Gasse's block with SUDS & SPIN on the left and Pho Pump in the middle, Jade Row's lane
  // on the right with Okonkwo's shop beside it, the Lull clinic behind them on the right, and at the horizon the Flood, its water
  // full of lights. Left of the block the empty plot. Screen left is east, screen right west.
  const HZ = 56                                                    // the camera's eye, at the roof's height: everything south is lower
  // the Flood at the horizon: dark water, lights of huts and rafts on it, each with a short streak under it
  c.rect(0, HZ, W, 30, "e"); c.hline(0, HZ, W, "f")
  for (let i = 0; i < 110; i++) {
    const x = Math.floor(hsh(i, 21) * W), y = HZ + 1 + Math.floor(Math.pow(hsh(i, 22), 1.4) * 22), q = hsh(i, 23)
    c.px(x, y, q < 0.55 ? "P" : q < 0.75 ? "Q" : q < 0.88 ? "R" : q < 0.95 ? "6" : "m")
    if (y > HZ + 6 && bay(x, y + 1) < 0.6) c.px(x, y + 1, "O")
  }
  // the Gasse's block and its neighbours south of Kowalski Street, five to eight floors: below the eye, so their roofs show
  for (const [x, top, w, lit, p] of [[0, 80, 36, "P", 0.4], [34, 86, 38, "Q", 0.32], [70, 82, 28, "P", 0.36], [96, 90, 44, "P", 0.3], [138, 78, 30, "O", 0.36], [166, 86, 38, "P", 0.34], [202, 80, 30, "Q", 0.3], [232, 76, 26, "P", 0.34], [258, 84, 62, "P", 0.34]]) {
    tower(c, x, top, w, PARA + 4, "3", "4", lit, p, x * 7 + 3, 3, 4)
    c.rect(x, top - 3, w, 3, "4"); c.hline(x, top - 3, w, "5")                                                     // its roof, seen from above
    if (w > 28) { c.rect(x + 4, top - 6, 6, 4, "2"); c.px(x + 6, top - 6, "R") }                                    // a tank, a lamp on it
  }
  // Kowalski Street's light rising behind the roof: the noodle bar's magenta, the lamps' amber, in the wet air
  for (let y = 86; y < PARA; y++) for (let x = 56; x < 250; x++) if (bay(x, y) < ((y - 86) / 18) * 0.45) c.px(x, y, x % 90 < 50 ? "M" : "P")
  // the signs back there: SUDS & SPIN in cyan on the left, PHO PUMP on its pole over the roofs, the Lull clinic's sign on the right
  // in the patch's pale blue
  const board = (x, y, word, b, lt, glow) => {
    const w = TXT.measure(word, "hud") + 4
    c.rect(x - 1, y - 1, w + 2, 9, "k"); c.rect(x, y, w, 7, b); TXT.draw(c, x + 2, y + 1, word, lt, { font: "hud" })
    for (let yy = y - 3; yy < y + 10; yy++) for (let xx = x - 3; xx < x + w + 3; xx++) if ((yy < y - 1 || yy > y + 7 || xx < x - 1 || xx > x + w) && bay(xx, yy) < 0.16) c.px(xx, yy, glow)
  }
  c.vline(24, 72, 10, "2"); board(6, 64, "SUDS & SPIN", "c", "v", "C")
  c.vline(127, 70, 20, "2"); board(115, 62, "PHO PUMP", "n", "m", "M")
  c.vline(290, 66, 18, "2"); board(266, 50, "LULL CLINIC", "l", "L", "l")
  c.rect(287, 60, 9, 6, "L"); c.rect(290, 59, 3, 8, "W"); c.rect(288, 62, 7, 2, "W")                                 // the clinic's cross, lit white
  // below the camera, beside the block: the ground far down. Left the empty plot (a fence, a lamp, its light in the puddles);
  // right Jade Row's lane between the block and Okonkwo's shop, its lanterns strung across, the shop's light spilling into it
  c.rect(0, PARA + 4, 60, H - PARA - 4, "1")
  for (let y = PARA + 8; y < H; y += 9) c.hline(0, y, 60, "2")
  for (let x = 4; x < 60; x += 7) c.vline(x, PARA + 30, 6, "4"); c.hline(0, PARA + 30, 60, "4")
  c.vline(22, PARA + 40, 22, "4"); c.px(22, PARA + 39, "R")
  for (let y = PARA + 56; y < H; y++) for (let x = 0; x < 60; x++) { const d = Math.hypot((x - 22) / 2, y - (PARA + 66)); if (d < 14 && bay(x, y) < 0.5 * (1 - d / 14)) c.px(x, y, d < 6 ? "P" : "O") }
  for (const [px0, py, pw] of [[34, PARA + 60, 12], [6, PARA + 70, 9]]) { c.hline(px0, py, pw, "f"); c.px(px0 + 3, py, "O") }
  c.rect(246, PARA + 4, 74, H - PARA - 4, "2")
  c.rect(276, PARA + 18, 44, H - PARA - 18, "3"); c.hline(276, PARA + 18, 44, "5")                                    // Okonkwo's roof, lower
  for (let y = PARA + 22; y < H; y++) for (let x = 248; x < 276; x++) if (bay(x, y) < 0.22) c.px(x, y, "O")            // the shop's light in the lane
  for (const [y0, y1] of [[PARA + 10, PARA + 16], [PARA + 30, PARA + 34], [PARA + 52, PARA + 58]]) for (let x = 246; x <= 300; x++) {
    const k = (x - 246) / 54, y = Math.round(y0 + (y1 - y0) * k + 6 * k * (1 - k)); c.px(x, y, "k"); if (x % 5 === 1) c.px(x, y + 1, x % 3 ? "Q" : "m")
  }
  board(284, PARA + 26, "REPAIR", "O", "R", "P")
  // a pod crossing high in the smog
  c.rect(160, 30, 5, 1, "6"); c.px(165, 30, "W")
  // the Kessel Block: the roof's back behind her (the stair hut, the water tank, two antennas, the drone)
  c.rect(176, 84, 26, 20, "3"); c.rect(176, 84, 26, 2, "4"); c.rect(186, 92, 6, 12, "k"); c.px(189, 90, "Q")   // the stair hut, its door, its lamp
  c.rect(110, 80, 20, 18, "2"); c.rect(110, 80, 20, 1, "4"); for (const lx of [111, 127]) c.rect(lx, 98, 2, 6, "2")   // the water tank on its legs
  c.vline(214, 62, 42, "4"); c.hline(209, 68, 11, "4"); c.hline(211, 74, 7, "4"); c.px(214, 61, "q")                 // antenna, its red light
  c.vline(98, 76, 28, "3"); c.hline(95, 80, 7, "3")
  c.rect(226, 76, 7, 3, "4"); c.px(229, 79, "q"); c.hline(225, 75, 9, "3")                                            // the camera drone
  // the parapet, lit from ahead of her (behind the camera): cyan from the big screen there
  c.rect(60, PARA, 186, 5, "4"); c.hline(60, PARA, 186, "6"); c.hline(60, PARA + 4, 186, "3")
  for (let x = 60; x < 246; x++) if (bay(x, PARA + 1) < 0.3) c.px(x, PARA + 1, "C")
  // the facade below: three floors, windows lit and dark, an AC box, the cables, a drain pipe
  c.rect(60, PARA + 5, 186, H - PARA - 5, "3"); c.rect(60, PARA + 5, 2, H - PARA - 5, "4")
  for (let fl = 0; fl < 3; fl++) {
    const y = PARA + 12 + fl * 22
    c.hline(60, y - 4, 186, "2")
    for (let i = 0; i < 9; i++) {
      const x = 68 + i * 20, q = hsh(i, fl + 40)
      const k = q < 0.35 ? "P" : q < 0.45 ? "C" : q < 0.52 ? "Q" : "1"
      c.rect(x, y, 10, 12, "k"); c.rect(x + 1, y + 1, 8, 10, k)
      if (k === "P" || k === "Q") { c.rect(x + 1, y + 1, 8, 2, "O"); c.px(x + 2 + Math.floor(q * 50) % 6, y + 8, "k") }   // a blind half down, someone's thing on the sill
      if (k === "C") c.rect(x + 3, y + 4, 4, 3, "v")                                                                      // a TV
      c.hline(x - 1, y + 12, 12, "4")                                                                                     // the sill
    }
  }
  for (let y = PARA + 6; y < H; y++) for (let x = 60; x < 246; x++) if (c.is(x, y, "3") && bay(x, y) < ((y - PARA) / (H - PARA)) * 0.3) c.px(x, y, x < 150 ? "n" : "c")
  c.rect(148, 140, 12, 8, "4"); c.rect(149, 141, 10, 6, "5"); c.hline(149, 143, 10, "4")                           // an AC box
  c.vline(240, PARA + 5, H - PARA - 5, "2"); c.vline(241, PARA + 5, H - PARA - 5, "4")                                   // the drain pipe
  for (const [x0, x1, y0, sag] of [[62, 246, 128, 4], [62, 200, 150, 3]]) for (let x = x0; x <= x1; x++) { const k = (x - x0) / (x1 - x0); c.px(x, y0 + Math.round(4 * sag * k * (1 - k)), "k") }
  // the ladder she came up by, down the facade at the left, over the parapet's top
  for (const lx of [218, 227]) c.vline(lx, PARA - 6, H - PARA + 6, "5")
  for (let y = PARA - 4; y < H; y += 6) c.hline(218, y, 10, "4")

}, stamp("_juno_front", JX, JY), (c) => {
  c.px(JX + 2, JY + 2, "v"); c.px(JX + 1, JY + 7, "v"); c.px(JX + 1, JY + 8, "v"); c.px(JX + 11, JY + 8, "m")                                     // the light on her from ahead
  // the foreground: two cables across, close to the camera
  for (let x = 0; x < W; x++) { c.px(x, 126 + Math.round(10 * Math.sin(x / 102)), "k"); c.px(x, 6 + Math.round(x * 0.12 + 6 * Math.sin(x / 70)), "k") }

  // the rain, near the camera: thin streaks slanting a little, brighter before the lights
  for (let i = 0; i < 140; i++) {
    const x0 = Math.floor(hsh(i, 11) * (W + 20)) - 10, y0 = Math.floor(hsh(i, 12) * H)
    for (let d = 0; d < 4; d++) { const x = x0 + (d >> 1), y = y0 + d; if (y < H && x >= 0 && x < W) c.px(x, y, c.is(x, y, "m") || c.is(x, y, "P") ? "W" : "u") }
  }
})
