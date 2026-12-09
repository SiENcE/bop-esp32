// Tinte large, her review sheet: the drawing of art/lib/tinte.js on the basin's water, as becken_raum's glass shows her (176 x 80), still
// and speaking. A sketch for the user's approval (kapitel3-design §9.3: "Tinte, groß"); never built into the game.
include("../lib/iso.js", { palette: true })
include("../lib/tinte.js", { palette: true })
pal({ E: "#06140f", b: "#0b261d", d: "#123a2c", l: "#1d5440", L: "#2e7558", K: "#5aa883" })

const water = (c) => {
  for (let y = 0; y < TINTE.H; y++) for (let x = 0; x < TINTE.W; x++) { const depth = y / TINTE.H; c.px(x, y, depth > 0.8 ? "E" : depth > 0.45 ? "b" : depth > 0.15 ? "d" : "l") }
  for (let x = 0; x < TINTE.W; x += 8) { const y = 2 + (Math.floor(x / 8) % 3); c.px(x, y, "K"); c.px(x + 1, y, "L") }
  for (let h = 0; h < TINTE.H; h++) c.px(24 + Math.round(Math.sin(h / 10) * 0.6), h, "6")              // the knotted cable
  for (let k = 0; k < 12; k++) { const y = 10 + k * 6; c.rect(23, y, 3, 2, "6") }
}
const plain = (c) => ({ px: (x, y, k) => c.px(x, y, k.replace("!", "")) })
sprite("tinte_review", { w: TINTE.W, h: TINTE.H }, (c) => { water(c); TINTE.draw(plain(c)) })
sprite("tinte_review_talk", { w: TINTE.W, h: TINTE.H }, (c) => { water(c); TINTE.draw(plain(c), { talk: 1 }) })
