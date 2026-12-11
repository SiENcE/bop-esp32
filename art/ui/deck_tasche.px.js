// The pocket deck in Juno's hands on the roof, close (kapitel3-design §3.9, H6.7c; the approved mockup
// docs/mockups/mock_h_tasche_x3.png): the night over the roofs and the rain, far below the orange of her window burning; the small
// deck held in both hands, its case scratched, its screen cracked across, dark but for the raw EVI (the prop evi_roh, art/ui/deck.px.js,
// laid over the screen at game/places.js taschendeck.evi) and her state in the hud font. Her lines are the game's (EVI's raw voice).
//   deck_tasche   320x180, a loop of 12 frames: the rain falls the picture's height once a loop, the glow from below breathes
include("../lib/text.js")
pal({
  k: "#0c0e1a", 1: "#131a2a", 2: "#1a2337", 3: "#232f47", 4: "#2f3e5a", 5: "#41547a", 6: "#617aa0",
  0: "#22161f", T: "#36201f", O: "#552b1c", P: "#b0602a",               // the fire's light from below
  j: "#9a7406", y: "#eec414", Y: "#fff070",                             // Juno's slicker: shade, lit, the light on its edge
  s: "#93583f", S: "#d79676",                                           // her thumbs
  X: "#3d8f7c", x: "#8ef5d8",                                           // EVI's mint shadow, her mint (the LED)
})

{
  const W = 320, H = 180, FRAMES = 12
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
  const ramp = (keys, v, x, y) => keys[Math.max(0, Math.min(keys.length - 1, Math.floor(v * keys.length + bay(x, y) - 0.5)))]
  const inPoly = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r }
  const CASE = { x: 96, y: 58, w: 128, h: 94 }, SCREEN = { x: 110, y: 66, w: 100, h: 62 }

  anim("deck_tasche", { w: W, h: H, frames: FRAMES, fps: 10 }, (c) => {
    const f = c.frame ?? 0, breath = 0.94 + 0.06 * Math.sin(f / FRAMES * Math.PI * 4)
    // the night, the roofs far off as a darker band, the glow coming up from below them
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let k = "k"
      const roof = 112 + Math.round(4 * Math.sin(x * 0.05) + 3 * hash(Math.floor(x / 14), 3))
      if (y >= roof) k = "1"
      const g = breath * ((y - 108) / 72) ** 2 * 0.85
      if (y > 108 && g > 0.05) { const e = ramp(["k", "0", "T", "O"], g, x, y); if (e !== "k") k = e }
      c.px(x, y, k)
    }
    // the rain: thin streaks slanting a little, 15 px a frame, each drop falling the picture's height once a loop
    for (let i = 0; i < 110; i++) {
      const y0 = (Math.floor(hash(i, 17) * H) + 15 * f) % H, x0 = Math.floor(hash(i, 13) * W), n = 2 + Math.floor(hash(i, 19) * 4)
      for (let d = 0; d < n; d++) { const y = y0 + d; if (y < H) c.px(x0 + (y >> 4), y, y > 120 ? "T" : "2") }
    }
    // the case: steel, its edge catching the night above and the fire below, scratched, rounded at its corners
    const { x: cx, y: cy, w: cw, h: ch } = CASE
    c.rect(cx, cy, cw, ch, "3")
    c.rect(cx + 2, cy + 2, cw - 4, ch - 4, "4")
    c.rect(cx + 1, cy, cw - 2, 1, "5"); c.rect(cx, cy + 1, 1, ch - 2, "4"); c.rect(cx + cw - 1, cy + 1, 1, ch - 2, "2"); c.rect(cx + 1, cy + ch - 1, cw - 2, 1, "2")
    for (const [px, py] of [[cx, cy], [cx + cw - 1, cy], [cx, cy + ch - 1], [cx + cw - 1, cy + ch - 1]]) c.px(px, py, "k")
    for (let x = cx + 2; x < cx + cw - 2; x++) if (bay(x, 0) < 0.5) c.px(x, cy + ch - 2, "O")             // the fire's light on its lower lip
    for (const [x0, y0, l, dx] of [[cx + 8, cy + 6, 14, 1], [cx + 96, cy + 84, 9, -1], [cx + 112, cy + 10, 6, 1], [cx + 20, cy + 80, 5, 1]])
      for (let i = 0; i < l; i++) c.px(x0 + i, y0 + Math.floor(i * dx / 4), i % 4 === 3 ? "4" : "5")      // scratches
    // the screen: a bezel, black glass, a crack across it with a lit edge where it catches the glow
    const { x: sx, y: sy, w: sw, h: sh } = SCREEN
    c.rect(sx - 1, sy - 1, sw + 2, sh + 2, "2"); c.rect(sx, sy, sw, sh, "k")
    for (const [x0, y0, x1, y1] of [[112, 68, 140, 96], [140, 96, 131, 126], [140, 96, 150, 102]]) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
      for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); c.px(x, y, "2"); if (i % 3 !== 1) c.px(x + 1, y, "1") }
    }
    TXT.draw(c, 114, 119, "EVI 0.3  SAFE MODE", "X", { font: "hud" })
    // its buttons, pressed in, and the LED that says she is there
    for (const [x, y] of [[106, 138], [116, 138], [200, 138], [210, 138]]) { c.rect(x, y, 5, 3, "2"); c.rect(x, y, 5, 1, "1"); c.px(x + 4, y + 2, "3") }
    c.px(cx + cw - 9, cy + 5, f % 6 < 4 ? "x" : "X")
    // her hands round it: the slicker's sleeves from below, their folds and cuffs, her thumbs over the case's front
    const LS = [60, 180, 78, 120, 104, 110, 110, 132, 96, 180], RS = [260, 180, 242, 120, 216, 110, 210, 132, 224, 180]
    const LI = [66, 180, 82, 124, 102, 116, 104, 130, 92, 180], RI = [254, 180, 238, 124, 218, 116, 216, 130, 228, 180]
    for (let y = 100; y < H; y++) for (let x = 40; x < 280; x++) {
      if (inPoly(LI, x, y) || inPoly(RI, x, y)) {
        c.px(x, y, y > 166 && bay(x, y) < (y - 166) / 40 ? "j" : "y")
      } else if (inPoly(LS, x, y) || inPoly(RS, x, y)) c.px(x, y, "j")
    }
    for (const [x0, y0, x1, y1] of [[93, 124, 80, 180], [97, 126, 88, 152], [227, 124, 240, 180], [223, 126, 232, 152]]) {            // a crease down each sleeve
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
      for (let i = 0; i <= n; i++) c.px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), "j")
    }
    for (const [x0, y0, x1, y1] of [[78, 120, 104, 110], [242, 120, 216, 110]]) {                       // the cuffs' edges, lit
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
      for (let i = 0; i <= n; i++) c.px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), "Y")
    }
    for (const [x, y, d] of [[102, 111, 1], [217, 111, -1]]) {                                            // the thumbs over the case's front
      ["..SSs...", ".SSSSss.", "sSSSSSss", ".ssssss.", "..kkkk.."].forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ".") c.px(x + (d > 0 ? i : -i), y + j, ch === "k" ? "2" : ch) }))
    }
  })
}
