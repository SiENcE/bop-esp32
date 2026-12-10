// The raid's broken door as blocks for the game until it is painted (game/kapitel3_razzia.js, the room flat_razzia without Motte's
// warning): the approved mockup's door (art/mockups/mock_h_razzia.px.js, mock_h_tuer): the frame full of the hall's tube light, brightest
// high up, the leaf thrown inward against the room, the light spilling in across the floor, splinters on it. Laid over the flat's picture
// at (10, 78), behind everyone. tools/build_art.sh mock builds it into assets/mock.js.
pal({ k: "#0c0e1a", 2: "#1a2337", 3: "#232f47", 4: "#2f3e5a", 5: "#41547a", 6: "#617aa0", F: "#f2f4f5", E: "#c4cad0", e: "#8e98a6" })

const OX = 10, OY = 78
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16
const inPoly = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r }
// in the flat's coordinates, as the mockup has them
const DOOR = [12, 92, 43, 79, 43, 140, 12, 154], LEAF = [43, 79, 72, 93, 72, 154, 43, 140], SPILL = [12, 154, 43, 140, 170, 185, 80, 185]
const at = (p) => p.map((v, i) => v - (i % 2 ? OY : OX))

sprite("mock_razzia_tuer", { w: 170, h: 102 }, (c) => {
  // the light spilling in: a dither on the floor, thinner the further from the door (only pixels, the floor shows between them)
  for (let y = 0; y < 102; y++) for (let x = 0; x < 170; x++) {
    const X = x + OX, Y = y + OY
    if (!inPoly(SPILL, X, Y)) continue
    const v = 0.75 - Math.hypot(X - 28, Y - 147) / 190
    if (v > 0 && bay(X, Y) < v * 0.55) c.px(x, y, v > 0.5 ? "e" : v > 0.3 ? "6" : "5")
  }
  // the frame full of the hall's light, brightest high up
  c.poly(at(DOOR), "e")
  for (let y = 0; y < 102; y++) for (let x = 0; x < 40; x++) {
    const X = x + OX, Y = y + OY
    if (!inPoly(DOOR, X, Y)) continue
    const v = 1 - (Y - 80) / 90
    if (bay(X, Y) < v) c.px(x, y, v > 0.6 ? "F" : "E")
  }
  // the leaf thrown inward, its edges, its handle
  c.poly(at(LEAF), "4"); c.poly(at([45, 84, 70, 96, 70, 150, 45, 138]), "3")
  c.line(43 - OX, 79 - OY, 43 - OX, 140 - OY, "6"); c.line(72 - OX, 93 - OY, 72 - OX, 154 - OY, "2")
  c.px(66 - OX, 120 - OY, "6"); c.px(67 - OX, 120 - OY, "6")
  // splinters of the frame on the floor
  for (const [x, y] of [[48, 158], [57, 163], [66, 156], [75, 167], [45, 166], [86, 171]]) { c.px(x - OX, y - OY, "F"); c.px(x + 1 - OX, y - OY, "e"); c.px(x + 1 - OX, y + 1 - OY, "4") }
})
