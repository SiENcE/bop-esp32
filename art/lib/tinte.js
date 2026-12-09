"use strict"
// Tinte large, the old pump octopus behind the basin's glass (kapitel3-design §9.3, story §4): a big shadow, eight arms each doing something
// else, suckers on the glass, her speech collar. Drawn into any pxl canvas (c.px) in the glass's own px, as becken_raum's kit lays it out
// (176 x 80, y down; her eye at about 106, 31), so the room's glass (art/kit/becken_raum.kit.px.js) and her review sheet
// (art/characters/tinte.px.js) are one drawing. Her keys: J the darkest (her rim against the water), B shadow, D skin, p skin the light
// from the surface reaches, F her colour (#b0b8ff): only the brightest glints, the suckers' rims and the collar's lights; Q her eye's
// amber, k its pupil. Deep in green water she is mostly shadow: the light falls only on her top. Include with { palette: true } where they aren't defined yet.
//   TINTE.draw(c, { talk: 0..1 })       talk: how bright the collar glows (she speaks through it)
pal({ J: "#15182e", B: "#2a2f52", D: "#464c80", p: "#6c73b0", F: "#b0b8ff" })
ramps("JBDpF")

const TINTE = (() => {
  const W = 176, H = 80, R = Math.round
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
  const bez = (p, t) => {                                         // a cubic through four points
    const u = 1 - t
    return [u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
      u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]]
  }
  // the eight arms: their curve, how thick at the root, whether behind her (darker) and what each does
  const ARMS = [
    { p: [[100, 44], [84, 36], [64, 40], [46, 37]], r: 4.5, press: true },              // pressed to the glass toward whoever stands there
    { p: [[99, 48], [78, 62], [48, 62], [27, 52]], r: 4.5, coil: [24, 49] },              // round the knotted cable, at a knot
    { p: [[124, 42], [152, 42], [158, 22], [168, 5]], r: 3.5 },                           // up toward the light of the surface
    { p: [[122, 47], [140, 57], [158, 62], [168, 55]], r: 4, curl: 1 },                   // resting, its tip rolled up
    { p: [[109, 49], [108, 62], [100, 72], [86, 77]], r: 4.5 },                           // down along the basin's floor
    { p: [[118, 49], [126, 64], [138, 74], [154, 77]], r: 4.5, blunt: true },             // down to the right, its tip lost long ago
    { p: [[103, 40], [88, 30], [96, 14], [82, 6]], r: 3, back: true },                    // behind her, feeling along the back wall
    { p: [[114, 47], [124, 58], [120, 66], [112, 64]], r: 3.5, back: true, curl: -1 },    // curled under her
  ]

  function draw(c, o = {}) {
    const talk = o.talk ?? 0
    const buf = new Map(), key = (x, y) => y * W + x
    const put = (x, y, k) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < W && y < H) buf.set(key(x, y), k) }
    const disc = (cx, cy, r, f) => { for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) if (dx * dx + dy * dy <= r * r + 0.3) put(cx + dx, cy + dy, f(dx, dy, r)) }
    // the light comes from the surface above: lit along the top, shadow along the bottom
    const skin = (back) => (dx, dy, r) => (back ? (dy < -r * 0.5 ? "B" : "J") : dy < -r * 0.6 ? "p" : dy < r * 0.2 ? "D" : "B")

    const arm = (a) => {
      const n = 60, pts = []
      for (let i = 0; i <= n; i++) pts.push(bez(a.p, i / n))
      if (a.curl) {                                               // the tip rolled into a small spiral
        const [ex, ey] = pts[n], [px, py] = pts[n - 3], ang0 = Math.atan2(ey - py, ex - px)
        for (let i = 1; i <= 16; i++) { const an = ang0 + a.curl * i * 0.42, rr = 3.2 - i * 0.16; pts.push([ex + Math.cos(an) * rr - Math.cos(ang0) * 0, ey + Math.sin(an) * rr - 3.2 * a.curl * 0]) }
      }
      if (a.coil) {                                               // the tip wound once round the cable
        const [cx, cy] = a.coil
        for (let i = 0; i <= 14; i++) { const an = Math.PI * 0.2 + (i / 14) * Math.PI * 2.1; pts.push([cx + Math.cos(an) * 3, cy + Math.sin(an) * 1.6 - i * 0.25]) }
      }
      const N = pts.length
      pts.forEach(([x, y], i) => {
        const t = i / (N - 1), r = Math.max(a.blunt && t > 0.9 ? 1.4 : 0.7, a.r * (1 - t * 0.88))
        disc(x, y, r, skin(a.back))
      })
      // suckers along its underside: pale rims, every few px; on the pressed arm flat against the glass, rows of them seen whole
      for (let i = 4; i < N - 3; i += a.press ? 3 : 5) {
        const t = i / (N - 1), r = a.r * (1 - t * 0.88), [x, y] = pts[i], [x1, y1] = pts[Math.min(N - 1, i + 1)]
        const nx = -(y1 - y), ny = x1 - x, l = Math.hypot(nx, ny) || 1, side = ny / l > 0 ? 1 : -1
        if (a.back || r < 1.2) continue
        if (a.press) { disc(x, y + 0.5, Math.max(1, r * 0.45), () => "F"); put(x, y + 0.5, "B") }
        else put(x + (nx / l) * side * (r - 0.6), y + (ny / l) * side * (r - 0.6), "F")
      }
    }

    // the arms behind her first, then her body, then the arms in front
    ARMS.filter((a) => a.back).forEach(arm)
    // her body as one shape: the mantle, an egg leaning back and up to the right, the head with the eyes under its front end and the
    // web between the arms' roots; lit by how far a pixel lies below its top edge, shadowed by how near it lies to its bottom edge
    const ang = -0.5, ca = Math.cos(ang), sa = Math.sin(ang), body = new Set()
    const inBody = (x, y) => {
      const X = x - 129, Y = y - 20, u = (X * ca + Y * sa) / 22, v = (-X * sa + Y * ca) / 14.5
      if (u * u + v * v <= 1) return true
      const hx = (x - 111) / 14, hy = (y - 34) / 9.5
      if (hx * hx + hy * hy <= 1) return true
      const wx = (x - 111) / 13, wy = (y - 45) / 5.5
      if (wx * wx + wy * wy <= 1) return true
      const nx = (x - 118) / 12, ny = (y - 27) / 9                                            // the neck joining head and mantle
      return nx * nx + ny * ny <= 1
    }
    for (let y = 0; y < 52; y++) for (let x = 94; x < 160; x++) if (inBody(x, y)) body.add(key(x, y))
    for (const k of body) {
      const x = k % W, y = (k - x) / W
      let up = 0; while (up < 40 && body.has(key(x, y - up - 1))) up++
      let dn = 0; while (dn < 40 && body.has(key(x, y + dn + 1))) dn++
      const f = up / (up + dn + 1), j = (hash(x, y) - 0.5) * 0.12
      let c = up < 1 ? "p" : f + j < 0.2 ? "p" : f + j < 0.5 ? "D" : f + j < 0.78 ? "B" : "J"
      if (c === "D" && hash(x * 3, y) < 0.06) c = "p"                                         // pale papillae
      if (c === "B" && hash(x, y * 5) < 0.12) c = "J"
      if (up < 1 && hash(x, y * 7) < 0.25) c = "F"                                            // the surface's light on her top
      put(x, y, c)
    }
    // old scars across the mantle, pale
    for (let i = 0; i < 9; i++) put(132 + i, 13 + R(i * 0.45), "p")
    for (let i = 0; i < 6; i++) put(141 + i, 22 - R(i * 0.5), hash(i, 7) < 0.4 ? "D" : "p")
    // the eyes: on raised lids, amber with the long dark pupil; the far one half hidden by the head's curve
    for (const [ex, ey, far] of [[104, 30, false], [118, 29, true]]) {
      for (let dx = -3; dx <= 3; dx++) put(ex + dx, ey - 2, "p")
      for (let dx = -3; dx <= 3; dx++) for (let dy = -1; dy <= 1; dy++) if (Math.abs(dx) < 3 || dy === 0) put(ex + dx, ey + dy, Math.abs(dx) === 3 || (Math.abs(dx) === 2 && dy) ? "B" : "Q")
      for (let dx = -2; dx <= (far ? 0 : 2); dx++) put(ex + dx, ey, "k")
      if (far) { put(ex + 2, ey, "B"); put(ex + 3, ey, "D") }
    }
    ARMS.filter((a) => !a.back).forEach(arm)
    // the speech collar round her neck, where the arms begin (story §4: the flood program's, made to give them orders, and she has
    // spoken through it since): a thin steel band, and at its front the box with the speaker's grille and its light, which glows
    // her colour when she speaks
    for (let x = 96; x <= 126; x++) {
      const y = R(41 + Math.sin(((x - 96) / 30) * Math.PI) * 2)
      put(x, y, "5"); put(x, y + 1, "3")
    }
    const bx = 107, by = 42
    for (let y = by; y < by + 6; y++) for (let x = bx; x < bx + 9; x++) put(x, y, y === by ? "5" : y === by + 5 || x === bx || x === bx + 8 ? "2" : "4")
    for (let y = by + 2; y < by + 5; y++) for (let x = bx + 2; x < bx + 6; x += 2) put(x, y, "2")                 // the grille
    put(bx + 6, by + 2, talk > 0 ? "!F" : "J"); put(bx + 6, by + 3, talk > 0 ? "!p" : "2")                        // its light
    if (talk > 0) for (const [dx, dy] of [[5, 2], [7, 2], [6, 1], [6, 4]]) put(bx + dx, by + dy, "!p")

    // her rim against the water, then everything into the canvas
    const out = new Map(buf)
    for (const k of buf.keys()) {
      const x = k % W, y = (k - x) / W
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = key(x + dx, y + dy); if (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H && !buf.has(n)) out.set(n, "J") }
    }
    for (const [k, v] of out) { const x = k % W; c.px(x, (k - x) / W, v) }
  }
  return { W, H, draw }
})()
