// Nagiwa: the way home, the beginning of Chapter 2 (kapitel2-design §2.1), a draft to look at (the user's idea, 2026-12-01). After
// the night in cam31 Juno can't stand it in the flat; instead of her wandering through the Ninth (which the rooms can't tell), she
// sits on the roof at their old place and looks out, the camera still behind her; then a cut to the reverse shot from outside, the
// camera moving back slowly while small vehicles pass far behind the house, and it rises into the clouds (the user's ideas of 2026-12-02). The music is Juno's theme
// gone quiet (game/music.js: "heimweg").
//   heimweg_dach   the roof's view in two planes that part: the city (dach_heute_leer, the view without her) comes closer slowly,
//                  the near plane (the parapet and Juno, dach_juno) fast, so she slides out under the picture's edge as the camera
//                  passes over her; below the parapet's edge opens the drop to the street. At p 1 the city fills the screen at 2x.
"use strict";

(function () {
  const W = 320, H = 180, SEAT = 136, FAR = 2, NEARK = 3;       // SEAT: the parapet's top in the picture; the near plane's scale is the far one's ^NEARK
  const [CX, CY] = Nagiwa.at.heimweg.toward, [JX, JY] = Nagiwa.at.heimweg.juno;
  const DROPS = 46;

  Cutaway.room("heimweg_dach", { name: "Das Dach", color: "#06080f", float: "heimweg_dach",
    ambience: ["city_far", { sfx: "feed_rain", gain: 0.5 }] });

  /** an image's frame at time t (its loop at 10 fps) */
  const frameOf = (name, t) => {
    const a = Cutaway.assets.get(name), fs = a?.frames;
    if (!fs?.length) return null;
    const f = fs[Math.floor(t / 100) % fs.length], img = Cutaway.assets.img(f.image ?? a.image);
    return img ? { f, img } : null;
  };
  /** a rect of the picture drawn at scale s round the point CX, CY */
  const put = (ctx, { f, img }, x, y, w, h, s, dx = 0, dy = 0) =>
    ctx.drawImage(img, f.x + x, f.y + y, w, h, CX + (dx + x - CX) * s, CY + (dy + y - CY) * s, w * s, h * s);

  Nagiwa.intro.shots.heimweg_dach = (ctx, p, t) => {
    const far = frameOf("dach_heute_leer", t), juno = frameOf("dach_juno", 0);
    if (!far || !juno) return;
    const e = p * p * (3 - 2 * p), s = 1 + (FAR - 1) * e, sn = s ** NEARK;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#06080f";
    ctx.fillRect(0, 0, W, H);
    put(ctx, far, 0, 0, W, SEAT, s);
    // the drop under the roof's edge, between the city's foot and the parapet that slides away: the street far below, dark,
    // a few lit windows going down
    const top = CY + (SEAT - CY) * s, edge = CY + (SEAT - CY) * sn;
    if (edge > top) {
      for (let y = Math.floor(top); y < Math.min(edge, H); y++) {
        const k = (y - top) / Math.max(1, edge - top);
        ctx.fillStyle = `rgba(28, 39, 56, ${0.8 * (1 - k)})`;
        ctx.fillRect(0, y, W, 1);
      }
      ctx.fillStyle = "#b0602a";
      for (let i = 0; i < 14; i++) {
        const x = CX + ((Nagiwa.intro.rnd(i, 7) * W) - CX) * s, y = top + Nagiwa.intro.rnd(i, 8) * (edge - top) * 0.8;
        if (y < H) ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
    }
    // the rain falls out over the city, beyond the parapet: Juno sits under a roof, so none falls between her and the camera
    // (the near plane, the parapet and Juno, is drawn over it); longer as the camera moves
    ctx.fillStyle = "rgba(168, 184, 208, 0.45)";
    const { rnd } = Nagiwa.intro, v = 6 * e * (1 - e), len = Math.round(3 + v * 8), speed = 0.12 + v * 0.1;
    for (let i = 0; i < DROPS; i++) {
      const x = Math.floor(rnd(i, 1) * W), y = Math.floor((rnd(i, 2) * (H + 20) + t * speed * (0.8 + rnd(i, 3) * 0.4)) % (H + 20)) - 10;
      // (nor before the roof over her: a streak begins under its front edge, which drops to the right in the picture)
      const px = CX + (x - CX) / s, roof = Math.ceil(CY + ((px < 180 ? 25 : 25 + (px - 180) * 0.09) - CY) * s), y0 = Math.max(y, roof);
      if (y + len > y0) ctx.fillRect(x, y0, 1, y + len - y0);
    }
    put(ctx, far, 0, SEAT, W, H - SEAT, sn);
    put(ctx, juno, 0, 0, juno.f.w, juno.f.h, sn, JX, JY);
    ctx.restore();
  };
})();

// ---- the reverse shot (the user's ideas of 2026-12-02): a cut, and the camera is outside, turned round, north of the block at the
// roof's height, looking back at her on the parapet in the rain; it moves back slowly while it looks, small vehicles pass far off
// in an air lane behind the house, over the roofs beyond her (none in front of the house); the signs flicker. Then the camera is
// pulled up into the clouds, and the picture dissolves into her room. The view is the mock's blocks for now (mock_heimweg_gegen,
// art/mockups/heimweg_gegen_blocks.px.js: a frame for each step of the camera moving back); the rest is drawn here.
//   heimweg_gegen   p 0 to 0.5: the camera moves back (the view's frames); 0.5 to 1: it rises into the clouds, dark at the end
(function () {
  const W = 320, H = 180, RISE = 220, CW = 160, CH = 90, PARA = 104, OX = 158, ZOOM = [0.9, 0.78];
  const { rnd, bay } = Nagiwa.intro;
  const hex = (/** @type {string} */ s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const pack = (/** @type {number[]} */ [r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  // the clouds' tones, dark to lit from below (the smog's, then the steel's)
  const CLOUD = ["#1b1a33", "#261d3e", "#35214c", "#2f3e5a", "#41547a"].map((c) => pack(hex(c)));
  const smooth = (/** @type {number} */ k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  /** value noise, 0..1, on a grid of 1 */
  const noise = (/** @type {number} */ x, /** @type {number} */ y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = rnd(xi * 7919 + yi, 301), b = rnd((xi + 1) * 7919 + yi, 301), c = rnd(xi * 7919 + yi + 1, 301), d = rnd((xi + 1) * 7919 + yi + 1, 301);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  // the signs in the view, as the mock sets them (its board(): the place before the camera moves back, the word): they flicker
  const SIGNS = /** @type {[number, number, string, number][]} */ ([[6, 64, "SUDS & SPIN", 0.05], [115, 62, "PHO PUMP", 0.12], [262, 50, "LULL CLINIC", 0.03], [286, 130, "REPAIR", 0.08]]);
  // the air lane behind the house, over the roofs beyond her: [screen y at the house, scale, speed px/s, direction, how many]
  // (the lanes in front of the house, their vehicles crossing the facade below her, are gone: the user, 2026-12-02)
  const LANES = /** @type {[number, number, number, number, number][]} */ ([[66, 0.5, 70, -1, 5]]);
  let off = /** @type {HTMLCanvasElement | null} */ (null), img = /** @type {ImageData | null} */ (null), buf = new Uint32Array(0);

  Cutaway.room("heimweg_gegen", { name: "Über dem Dach", color: "#06080f", float: "heimweg_gegen",
    ambience: ["city_far", { sfx: "feed_rain", gain: 0.8 }] });

  /** a flying car at x, y (its middle), size s, going dir: a dark body, a lit canopy, its lights front and back, the glow under it */
  function car(/** @type {CanvasRenderingContext2D} */ ctx, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, /** @type {number} */ dir, /** @type {number} */ kind) {
    const w = Math.max(4, Math.round(12 * s)), h = Math.max(2, Math.round(3 * s)), l = Math.round(x - w / 2), t = Math.round(y - h / 2);
    const fill = (/** @type {string} */ c, /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ ww, /** @type {number} */ hh) => { ctx.fillStyle = c; ctx.fillRect(a, b, Math.max(1, ww), Math.max(1, hh)); };
    // the light it leaves in the wet air behind it
    for (let k = 1; k <= 3; k++) fill(`rgba(255, 58, 58, ${0.25 / k})`, dir > 0 ? l - Math.round(6 * s * k) : l + w + Math.round(6 * s * (k - 1)), t + Math.round(h / 2), Math.round(6 * s), 1);
    fill(kind === 2 ? "#3e1240" : "#1a2337", l, t, w, h);
    fill("#2f3e5a", l + 1, t, w - 2, 1);
    fill(kind === 1 ? "#62def0" : "#41547a", dir > 0 ? l + Math.round(w * 0.55) : l + Math.round(w * 0.2), t - Math.max(1, Math.round(s)), Math.round(w * 0.25), Math.max(1, Math.round(s)));   // the canopy
    fill("#fff4d8", dir > 0 ? l + w - 1 : l, t + Math.round(h / 3), 1, Math.max(1, Math.round(h / 2)));                                                                   // headlight
    fill("#ff3a3a", dir > 0 ? l : l + w - 1, t + Math.round(h / 3), 1, Math.max(1, Math.round(h / 2)));                                                                   // tail light
    fill(kind === 2 ? "#ff4fd3" : "#1f88a4", l + 1, t + h, w - 2, 1);                                                                                                     // the glow under it
  }

  Nagiwa.intro.shots.heimweg_gegen = (ctx, p, t) => {
    const back = smooth(Math.min(1, p / 0.5)), up = Math.max(0, (p - 0.5) / 0.5), e = smooth(up), rise = Math.round(RISE * e * e), dense = smooth((up - 0.12) / 0.75);
    const a = Cutaway.assets.get("mock_heimweg_gegen"), n = a?.frames.length ?? 1, frame = Math.round(back * (n - 1)), K = ZOOM[0] + ((ZOOM[1] - ZOOM[0]) * frame) / Math.max(1, n - 1);
    const tx = (/** @type {number} */ x) => Math.round(OX + (x - OX) * K), ty = (/** @type {number} */ y) => Math.round(PARA + (y - PARA) * K) + rise;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#131a2a";
    ctx.fillRect(0, 0, W, H);
    Cutaway.assets.draw(ctx, "mock_heimweg_gegen", 0, rise, { anchor: [0, 0], frame });
    // the signs flicker: each now and then goes out for a moment, PHO PUMP's tube is dying
    const hud = Cutaway.font.get("hud");
    SIGNS.forEach(([sx, sy, word, often], i) => {
      const tick = Math.floor(t / 70), off1 = rnd(tick * 13 + i * 977, 401) < often, off2 = rnd(Math.floor(t / 1300) * 7 + i, 402) < often * 2 && tick % 3 !== 0;
      if (!off1 && !off2) return;
      const x = tx(sx), y = ty(sy), w = hud.measure(word.toUpperCase()) + 4;
      ctx.fillStyle = off1 ? "rgba(12, 14, 26, 0.85)" : "rgba(12, 14, 26, 0.5)";
      ctx.fillRect(x - 3, y - 3, w + 6, 13);
    });
    // the air lane: small vehicles passing far off behind the house
    LANES.forEach(([ly, s0, v, dir, count], li) => {
      const s = s0 * (0.9 + K * 0.12), y = PARA + (ly - PARA) * K + rise, span = W + 120;
      for (let i = 0; i < count; i++) {
        const gap = span / count, base = i * gap + rnd(i, 410 + li) * gap * 0.6, lap = Math.floor((t * v / 1000 + base) / span);
        if (rnd(lap * 31 + i, 420 + li) < 0.3) continue;                                                     // now and then a gap in the traffic
        const pos = ((t * v) / 1000 + base) % span - 60, x = dir > 0 ? pos : W - pos;
        car(ctx, x, y + Math.round((rnd(i, 430 + li) - 0.5) * 6 * s), s, dir, Math.floor(rnd(lap + i * 5, 440 + li) * 3));
      }
    });
    // the clouds the camera rises into: two octaves of noise at half the resolution, drifting, thicker the higher it is
    if (dense > 0) {
      if (!off) {
        off = document.createElement("canvas"); off.width = CW; off.height = CH;
        img = /** @type {CanvasRenderingContext2D} */ (off.getContext("2d")).createImageData(CW, CH); buf = new Uint32Array(img.data.buffer);
      }
      const drift = t * 0.0006, lift = rise / 2;
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        const nz = 0.65 * noise(x / 22 + drift, (y + lift) / 14) + 0.35 * noise(x / 9 - drift * 1.7, (y + lift) / 6 + 40);
        const edge = nz - (1 - dense * 1.05);
        if (edge < 0 || (edge < 0.08 && bay(x, y) > edge / 0.08)) { buf[y * CW + x] = 0; continue; }
        const lit = (y / CH) * 0.6 + nz * 0.6;                                                    // lit from the city below
        buf[y * CW + x] = CLOUD[Math.min(CLOUD.length - 1, Math.floor(lit * CLOUD.length * 0.8 + bay(x, y) * 0.9))];
      }
      /** @type {CanvasRenderingContext2D} */ (off.getContext("2d")).putImageData(/** @type {ImageData} */ (img), 0, 0);
      ctx.drawImage(off, 0, 0, W, H);
    }
    // the rain, the same all through (as on the roof): thin streaks, slanting a little
    ctx.fillStyle = "rgba(168, 184, 208, 0.4)";
    for (let i = 0; i < 60; i++) {
      const x0 = rnd(i, 1) * (W + 30) - 15, y = ((rnd(i, 2) * (H + 20) + t * 0.12 * (0.8 + rnd(i, 3) * 0.4)) % (H + 20)) - 10;
      ctx.fillRect(Math.round(x0 + y * 0.1), Math.round(y), 1, 4);
    }
    // deep in the clouds it goes dark: the dissolve into her room begins from the room's colour (the engine keeps only the room's
    // own picture for it, not what a shot draws over it), so the clouds are dark by then and the dissolve takes over from them
    const dark = smooth((up - 0.78) / 0.22);
    if (dark > 0) { ctx.fillStyle = `rgba(6, 8, 15, ${dark})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  };
})();
