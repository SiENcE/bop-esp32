// The Quiet's leader (art/characters/quiet.px.js, quiet_a_idle_se): his eye slits (2026-12-10: "das Gesicht sieht komisch aus (die
// Augen)"). His mask is six pixels wide (x 12 to 17 of the 25x55 frame, row 6 the eyes). The user took the slits as they are (1), but
// the near one runs into the collar's dark outline beside it and looks long; three ways to keep white between them:
//   1   today             ee.ee, the near slit against the outline
//   1A  far one narrower  the far slit a pixel, the near one two, a white pixel after it: the face turned
//   1B  near one narrower the far slit two, the near one a pixel, a white pixel after it
//   1C  mask wider        both as they are, the mask a pixel wider at the eyes, the outline a pixel further out
//   PXL build art/test/quiet_augen.px.js --out build/test/quiet_augen
pal({ k: "#0c0e1a", 3: "#232f47", 6: "#617aa0", M: "#ffffff", m: "#dfe8f2", W: "#fbfdff", e: "#141824" })
include("../lib/text.js")
sprite("_qa", { png: "../mockups/h67_src/quiet_a.png" })

// (2026-12-10, the user took 1, but its near slit runs into the collar's dark outline beside it and looks long; three ways to keep
// a white pixel of mask between them: [row, x from 12, keys]; "k" the outline)
const FIX = {
  "1": [],
  "1a": [[6, 0, "meMeeM"]],                                   // the far slit a pixel, the near one two: the face turned
  "1b": [[6, 0, "meeMeM"]],                                   // the far slit two, the near one a pixel
  "1c": [[5, 6, "Mk"], [6, 6, "Mk"], [7, 6, "Wk"]],           // both as they are, the mask a pixel wider at the eyes
}
scene("quiet_augen", { w: 4 * 34 + 6, h: 78, bg: "3" },
  (c) => {
    Object.keys(FIX).forEach((v, n) => {
      const x = 6 + n * 34
      c.stamp("_qa", x, 4)
      for (const [row, at, s] of FIX[v]) [...s].forEach((ch, i) => c.px(x + 12 + at + i, 4 + row, ch))
      TXT.draw(c, x + 12, 64, v.toUpperCase(), "6", { font: "hud", align: "center" })
    })
  },
)
