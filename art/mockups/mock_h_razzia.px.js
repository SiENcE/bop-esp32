// Mocks of H6.7, the raid and the fire (docs/kapitel3-design.md §3.8, §3.9), for the user to look at before anything is built or painted.
// Each is the game's own picture of the place (rendered once into h67_src/: the flat, the ledge, the roof, Teo's dream, the Quiet, Juno,
// EVI's faces) with what is new laid over it as blocks and flat colour:
//   mock_h_warnung    with Motte's warning (moth_student): EVI tears Juno out of the dream, her card breaking in over the picture of code
//   mock_h_tuer       without it: the door broken in, two white masks in the hall's light, Juno already at the window
//   mock_h_sims       from the ledge, looking back: her window burning, smoke up the wall under the KESSEL sign
//   mock_h_tasche     the pocket deck in her hands: the raw EVI, throttled, her lines cut up
//   mock_h_ende       on the roof, her place from the photo, the place beside her empty; from below the parapet the light of her window
//   PXL build art/mockups/mock_h_razzia.px.js --out build/mockups/h67
const PAL = {
  k: "#0c0e1a", 1: "#131a2a", 2: "#1a2337", 3: "#232f47", 4: "#2f3e5a", 5: "#41547a", 6: "#617aa0",
  M: "#a8238a", m: "#ff4fd3", N: "#ffc0f2",
  o: "#22161f", z: "#36201f", O: "#552b1c", P: "#b0602a", Q: "#eea040", R: "#ffd58a", W: "#fff4d8",
  c: "#123c4e", C: "#1f88a4", v: "#62def0", V: "#dafcff",
  r: "#7e1420", q: "#ff3a3a", y: "#fff070",
  x: "#8ef5d8", X: "#3d8f7c",                                       // EVI's mint, and its shadow
  A: "#1b1a22", B: "#2a2630", D: "#3b3540", G: "#55463f", H: "#7a5236",   // smoke, from dark to lit from below
  u: "#7d8db0",                                                     // rain
  F: "#f2f4f5", E: "#c4cad0", e: "#8e98a6",                         // the hall's white light
  j: "#e8b820", J: "#9a7414",                                       // Juno's coat, lit and shaded
}
pal(PAL)
include("../lib/text.js")

const W = 320, H = 180
const hsh = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16
const lumHex = (h) => { const n = parseInt(h.slice(1), 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) }
const lumAt = (c, x, y) => { const v = c.get(x, y); return 0.3 * ((v >>> 24) & 255) + 0.59 * ((v >>> 16) & 255) + 0.11 * ((v >>> 8) & 255) }

for (const n of ["traum_cam33", "flat", "sims", "dach_heute", "quiet_a", "quiet_b", "juno_ne", "evi_glitch", "evi_besorgt_x2"])
  sprite(`_${n}`, { png: `h67_src/${n}.png` })
sprite("_juno_nw", { base: "_juno_ne", flip: "x" })

// a line said, as the game sets it: the main font, its outline dark
const say = (c, s, key, y = 6) => TXT.draw(c, W / 2, y, s, key, { align: "center", outline: "k" })
// light falling on things, dithered: a(x, y) 0..1 how much, ramp the keys from faint to strong; it only brightens, never darkens what is lit
function shine(c, x0, y0, x1, y1, a, ramp) {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) {
    const v = a(x, y); if (v <= 0) continue
    const i = Math.min(ramp.length - 1, Math.floor(v * ramp.length + bay(x, y) - 0.5)); if (i < 0) continue
    if (lumAt(c, x, y) < lumHex(PAL[ramp[i]]) - 6) c.px(x, y, ramp[i])
  }
}
const inPoly = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r }
// flames in a box: tongues from its foot, white-yellow at their root, red at their tips, ragged
function flames(c, x0, y0, x1, y1, seed = 0) {
  const h = y1 - y0
  for (let x = x0; x < x1; x++) {
    const e = Math.min(x - x0, x1 - 1 - x) / Math.max(1, (x1 - x0) / 2)   // lower toward the ends
    const t = (0.15 + 0.85 * Math.pow(Math.abs(Math.sin((x + seed) * 0.53) * Math.cos((x + seed * 3) * 0.17)), 0.7) + hsh(x, seed) * 0.25) * (0.35 + 0.65 * Math.sqrt(e))
    const top = y1 - Math.max(1, Math.round(h * Math.min(1, t)))
    for (let y = top; y < y1; y++) {
      const d = (y - top) / Math.max(1, y1 - top)
      if (d < 0.2 && hsh(x, y + seed) < 0.45) continue
      c.px(x, y, d < 0.2 ? "r" : d < 0.45 ? "q" : d < 0.75 ? "Q" : hsh(x, y) < 0.5 ? "R" : "Q")
    }
  }
}
// smoke rising: a column that widens and leans, ragged at its edge, its foot lit by the fire under it
// one tone of smoke: v 0 (dark, cold) .. 1 (lit by the fire under it), dithered, so the column runs smoothly from its foot to its top
const SMOKE = ["A", "B", "D", "G", "H", "P"]
const smokeAt = (c, x, y, v) => c.px(x, y, SMOKE[Math.max(0, Math.min(SMOKE.length - 1, Math.floor(v * SMOKE.length + bay(x, y) - 0.5)))])
// smoke rising: a column that widens and leans, ragged at its edge, lit from its foot (lit: how far up the fire's light reaches, px)
function smokeRise(c, x, y, h, w0, w1, lean, lit = 0) {
  for (let j = 0; j < h; j++) {
    const f = j / h, w = Math.round(w0 + (w1 - w0) * Math.sqrt(f)), cx = Math.round(x + lean * f * f + Math.sin(j * 0.19) * 2)
    for (let i = -w; i <= w; i++) {
      const e = Math.abs(i) / Math.max(1, w)
      if (hsh(cx + i, y - j) < 0.1 + e * e * 0.6 + f * 0.25) continue
      const glow = lit ? Math.exp(-j / lit) : 0
      smokeAt(c, cx + i, y - j, 0.38 * (1 - e * 0.6) * (1 - f * 0.5) + 0.62 * glow * (1 - e * 0.4))
    }
  }
}

// ---------------------------------------------------------------- with the warning: EVI pulls her out of the dream
scene("mock_h_warnung", { w: W, h: H, bg: "k" },
  (c) => {
    c.stamp("_traum_cam33", 0, 0)
    // the picture of code tears: dark bands across it, their edges in EVI's mint and the alarm's red
    for (const [y, h] of [[18, 2], [37, 4], [58, 1], [71, 3], [96, 2], [139, 3], [166, 1]]) {
      c.rect(0, y, W, h, "k")
      for (let x = 0; x < W; x++) if (hsh(x >> 3, y) < 0.7) c.px(x, y, y % 2 ? "q" : "x")
    }
    // her card over the dream, the message card of every mode as large as it gets
    c.rect(10, 12, 164, 64, "k"); c.box(10, 12, 164, 64, "x"); c.rect(11, 13, 162, 9, "X")
    TXT.draw(c, 14, 15, "EVI  //  MOTTE", "k", { font: "hud" })
    c.stamp("_evi_besorgt_x2", 14, 24)
    TXT.draw(c, 68, 30, "Juno!", "x")
    TXT.draw(c, 68, 42, "Motte sagt,", "x")
    TXT.draw(c, 68, 52, "sie kommen!", "x")
    TXT.draw(c, 68, 64, "Die Treppe!", "x")
  },
)

// ---------------------------------------------------------------- without it: the door broken in
const DOOR = [12, 92, 43, 79, 43, 140, 12, 154], LEAF = [43, 79, 72, 93, 72, 154, 43, 140], SPILL = [12, 154, 43, 140, 170, 185, 80, 185]
scene("mock_h_tuer", { w: W, h: H, bg: "k" },
  (c) => {
    c.stamp("_flat", 0, 0)
    // the hall's tube light filling the frame, brightest high up; the leaf thrown inward against the room
    c.poly(DOOR, "e"); shine(c, 12, 79, 44, 155, (x, y) => inPoly(DOOR, x, y) ? 1 - (y - 80) / 90 : 0, ["E", "F"])
    c.poly(LEAF, "4"); c.poly([45, 84, 70, 96, 70, 150, 45, 138], "3")
    c.line(43, 79, 43, 140, "6"); c.line(72, 93, 72, 154, "2")
    c.px(66, 120, "6"); c.px(67, 120, "6")                                       // its handle
    // the light spilling in across the floor, past the bed's foot; splinters of the frame on it
    shine(c, 10, 136, 180, 180, (x, y) => inPoly(SPILL, x, y) ? 0.75 - Math.hypot(x - 28, y - 147) / 190 : 0, ["5", "6", "e"])
    for (const [x, y] of [[48, 158], [57, 163], [66, 156], [75, 167], [45, 166], [86, 171]]) { c.px(x, y, "F"); c.px(x + 1, y, "e"); c.px(x + 1, y + 1, "4") }
    // the two in the light: one still in the frame, one already in the room
    c.stamp("_quiet_a", 15, 99)
    c.stamp("_quiet_b", 70, 117)
    c.stamp("_juno_ne", 252, 104)
    say(c, "Kein Riegel. Keine Zeit.", "y", 162)
  },
)

// ---------------------------------------------------------------- from the ledge: her window burns
scene("mock_h_sims", { w: W, h: H, bg: "k" },
  (c) => {
    c.stamp("_sims", 0, 0)
    // the wall round the window lit, the more the nearer, only what is darker than the fire's light
    shine(c, 0, 40, 160, 160, (x, y) => 0.95 * Math.max(0, 1 - Math.hypot((x - 60) / 1.3, y - 104) / 60) ** 2, ["o", "z", "O", "P"])
    // the upper pane full of smoke, lit from below; the fire in the lower one, its tongues licking past the cross bar
    for (let y = 80; y < 98; y++) for (let x = 42; x < 80; x++) smokeAt(c, x, y, 0.25 + 0.65 * Math.exp(-(98 - y) / 8))
    c.rect(42, 100, 38, 20, "O"); flames(c, 42, 88, 80, 120, 3)
    c.rect(42, 98, 38, 2, "4"); c.hline(42, 98, 38, "5")
    // the sill catches it
    for (let x = 38; x < 84; x++) if (hsh(x, 7) < 0.7) c.px(x, 122, "Q")
    // smoke out of the window's top, up the wall, bent right by the wind
    smokeRise(c, 58, 79, 74, 7, 26, 22, 10)
    c.stamp("_juno_nw", 157, 99)                                                  // her feet on the ledge's top, y 148 as in the game
    say(c, "Nein ... bitte nicht.", "y", 162)
  },
)

// ---------------------------------------------------------------- the pocket deck: the raw EVI
scene("mock_h_tasche", { w: W, h: H, bg: "k" },
  (c) => {
    // the night over the roofs and the rain; far below, an orange glow
    for (let i = 0; i < 110; i++) { const x = Math.floor(hsh(i, 13) * W), y = Math.floor(hsh(i, 17) * H), n = 2 + Math.floor(hsh(i, 19) * 4); c.vline(x, y, n, "2") }
    shine(c, 0, 110, W, H, (x, y) => ((y - 110) / 70) ** 2 * 0.8, ["o", "z", "O"])
    // the small deck in her hands, close: a scratched case, a little screen, a crack across it
    c.rect(96, 58, 128, 94, "3"); c.rect(98, 60, 124, 90, "4"); c.hline(98, 58, 124, "5")
    c.rect(110, 66, 100, 62, "k")
    for (const [x, y] of [[106, 138], [116, 138], [200, 138], [210, 138]]) c.rect(x, y, 5, 3, "2")
    c.line(112, 68, 140, 96, "2"); c.line(140, 96, 131, 126, "2"); c.line(140, 96, 150, 102, "2")
    // her hands round it, the coat's sleeves
    c.poly([60, 180, 78, 120, 104, 110, 110, 132, 96, 180], "J"); c.poly([66, 180, 82, 124, 102, 116, 104, 130, 92, 180], "j")
    c.poly([260, 180, 242, 120, 216, 110, 210, 132, 224, 180], "J"); c.poly([254, 180, 238, 124, 218, 116, 216, 130, 228, 180], "j")
    // throttled: half her rows gone, the rest in the mint's shadow
    c.stamp("_evi_glitch", 148, 82)
    for (let y = 82; y < 106; y++) for (let x = 148; x < 172; x++) if (lumAt(c, x, y) > 120) c.px(x, y, y % 2 ? "k" : "X")
    TXT.draw(c, 114, 119, "EVI 0.3  SAFE MODE", "X", { font: "hud" })
    // her lines, cut up, each with a ghost of itself in magenta
    TXT.draw(c, W / 2 + 1, 17, "J-Juno. Hier ist es ... eng.", "M", { align: "center" })
    say(c, "J-Juno. Hier ist es ... eng.", "x", 16)
    TXT.draw(c, W / 2 - 1, 30, "Ich hab ... nicht alles mitgen-", "M", { align: "center" })
    say(c, "Ich hab ... nicht alles mitgen-", "x", 29)
  },
)

// ---------------------------------------------------------------- the end: her place on the roof, beside her empty; below, her window
scene("mock_h_ende", { w: W, h: H, bg: "k" },
  (c) => {
    c.stamp("_dach_heute", 0, 0)
    // the fire's light from below on the city's lower edge and the rain, then the smoke in front of it, its foot lit, bent right by the wind
    shine(c, 80, 60, 300, 137, (x, y) => 0.7 * Math.max(0, 1 - Math.hypot((x - 182) / 2.2, (137 - y) * 1.3) / 70) ** 1.6, ["o", "z", "O"])
    smokeRise(c, 176, 137, 120, 8, 36, 38, 40)
    for (let x = 60; x < 300; x++) { const a = 1 - Math.abs(x - 178) / 110; if (a > 0 && bay(x, 0) < a) c.px(x, 137, a > 0.6 ? "Q" : "P") }
    for (let i = 0; i < 26; i++) { const x = 160 + Math.floor(hsh(i, 23) * 70) + Math.floor(i / 3), y = 40 + Math.floor(hsh(i, 29) * 95); c.px(x, y, hsh(i, 31) < 0.5 ? "R" : "Q") }   // sparks
  },
)
