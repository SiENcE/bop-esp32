// Chapter 3's thing in the bag, `lull`, "eine Packung Pflaster" (kapitel3-design §3.5), painted as an icon three ways for the user's
// choice before it goes into art/ui/items.px.js: 18x13 and the ink outline round it, 20x15 as the bar draws them (style guide §8), as
// the sets of Chapters 1 and 2. The patch itself is always Teo's (the title picture, lullPatch in art/portraits/portraits.px.js): an
// oval pale disc with a darker rim and a brighter stripe, in Lull's pale blue. Light from the upper left; never yellow.
//   lull_a   a blister card: two patches in their pressed bubbles, the left one taken (its foil torn), the card's print a few grey lines
//            and Nagi·wa's small magenta ring (the clinic's; Sable's grey one has none)
//   lull_b   a flat sachet, sealed along its edges, an oval window in it showing the patch, a notch to tear it open
//   lull_c   a strip of patches on their backing, three in a row, the first peeled half off and curling up
//   inventar_k3_blocks   the sheet: the three in a row, beside two of the earlier icons for the look
pal({
  k: "#0c0e1a", 1: "#131a2a", 2: "#1a2337", 3: "#232f47", 4: "#2f3e5a", 5: "#41547a", 6: "#617aa0", 7: "#8aa2c4",
  L: "#c8d0dc", G: "#8e96a8", g: "#565e70",                                      // steel (the satchel's greys)
  W: "#e8eef6", w: "#aab6c8", x: "#78849a",                                      // the card's cold white
  p: "#3d6690", l: "#c8e8ff", s: "#dafcff",                                      // the patch: its rim, its face, its stripe (Teo's)
  M: "#a8238a", m: "#ff4fd3",                                                    // magenta: Nagi·wa
})

const ICON = (/** @type {string} */ name, /** @type {string} */ rows) => sprite(name, { w: 18, h: 13, outline: "k" }, grid(0, 0, rows))

ICON("lull_a", `
  ..................
  .WWWWWWWWWWWWWWWw.
  .WWWpppWWWWxxxWWwx
  .WWpsllpWWxwWWxWwx
  .WWpsllpWWxWwWxWwx
  .WWpsllpWWxWWwxWwx
  .WWpsllpWWxwWWxWwx
  .WWWpppWWWWxxxWWwx
  .WWWWWWWWWWWWWWWwx
  .WxxxxxxWWWWWWmMwx
  .WxxxxWWWWWWWWMmwx
  .wwwwwwwwwwwwwwwwx
  ..xxxxxxxxxxxxxxxx`)

ICON("lull_b", `
  ..................
  .xwxwxwxwxwxwxwxw.
  .wWWWWWWWWWWWWWWw.
  .wWWWWWWpppWWWWWw.
  .wWWWWWpsllpWWWWw.
  ..WWWWWpsllpWWWWw.
  .wWWWWWpsllpWWWWw.
  .wWWWWWpsllpWWWWw.
  .wWWWWWpsllpWWWWw.
  .wWWWWWWpppWWWWWw.
  .wWWWWWWWWWWWWWWw.
  .xwxwxwxwxwxwxwxw.
  ..................`)

ICON("lull_c", `
  ..ppp.............
  .psllp............
  .psllp.wpppwwwpppw
  ..psllppsllpwpsllp
  ...ppp.psllpwpsllp
  ....wwwpsllpwpsllp
  ...wwwwpsllpwpsllp
  ...wwwwwpppwwwpppw
  ...wwwwwwwwwwwwwwx
  ...xxxxxxxxxxxxxx.
  ..................
  ..................
  ..................`)

include("../lib/text.js")
// the sheet at 3x: the three, and the satchel's bar colour behind them as in the game
sprite("inventar_k3_blocks", { w: 3 * 26 + 4, h: 24 }, (c) => {
  c.rect(0, 0, 3 * 26 + 4, 24, "2")
  ;["lull_a", "lull_b", "lull_c"].forEach((n, i) => { c.stamp(n, 4 + i * 26, 3); TXT.draw(c, 4 + i * 26 + 9, 18, "ABC"[i], "6", { font: "hud", align: "center" }) })
})
