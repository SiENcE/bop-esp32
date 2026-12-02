// Nagiwa: the way home, the beginning of Chapter 2 (kapitel2-design §2.1), a draft to look at (the user's idea, 2026-12-01). After
// the night in cam31 Juno can't stand it in the flat; instead of her wandering through the Ninth (which the rooms can't tell), she
// sits on the roof at their old place and looks out: the camera behind her moves in a little, then a cut to the reverse shot from
// outside, in the pouring rain, and the camera rises into the clouds (the user's ideas of 2026-12-02). The music is Juno's theme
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
    put(ctx, far, 0, SEAT, W, H - SEAT, sn);
    put(ctx, juno, 0, 0, juno.f.w, juno.f.h, sn, JX, JY);
    // the rain, near the eye: longer as the camera moves
    ctx.fillStyle = "rgba(168, 184, 208, 0.45)";
    const { rnd } = Nagiwa.intro, v = 6 * e * (1 - e), len = Math.round(3 + v * 8), speed = 0.12 + v * 0.1;
    for (let i = 0; i < DROPS; i++) {
      const x = Math.floor(rnd(i, 1) * W), y = Math.floor((rnd(i, 2) * (H + 20) + t * speed * (0.8 + rnd(i, 3) * 0.4)) % (H + 20)) - 10;
      ctx.fillRect(x, y, 1, len);
    }
    ctx.restore();
  };
})();

// ---- the reverse shot (the user's idea of 2026-12-02): a cut, and the camera is outside, turned round, north of the block at the
// roof's height, looking back at her on the parapet in the pouring rain; after ten seconds it is pulled up into the clouds, and the
// picture dissolves into her room. The view is the mock's blocks for now (mock_heimweg_gegen, art/mockups/heimweg_gegen_blocks.px.js);
// the rain, the clouds and the rise are drawn here.
//   heimweg_gegen   p 0: the view as it stands; p 1: the camera high up in the clouds (the view sunk under the picture), dark
(function () {
  const W = 320, H = 180, RISE = 220, CW = 160, CH = 90;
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
  let off = /** @type {HTMLCanvasElement | null} */ (null), img = /** @type {ImageData | null} */ (null), buf = new Uint32Array(0);

  Cutaway.room("heimweg_gegen", { name: "Über dem Dach", color: "#06080f", float: "heimweg_gegen",
    ambience: ["city_far", { sfx: "feed_rain", gain: 1 }] });

  Nagiwa.intro.shots.heimweg_gegen = (ctx, p, t) => {
    const e = smooth(p), rise = Math.round(RISE * e * e), dense = smooth((p - 0.12) / 0.75);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#131a2a";
    ctx.fillRect(0, 0, W, H);
    Cutaway.assets.draw(ctx, "mock_heimweg_gegen", 0, rise, { anchor: [0, 0] });
    // the clouds the camera rises into: two octaves of noise at half the resolution, drifting, thicker the higher it is
    if (dense > 0) {
      if (!off) {
        off = document.createElement("canvas"); off.width = CW; off.height = CH;
        img = /** @type {CanvasRenderingContext2D} */ (off.getContext("2d")).createImageData(CW, CH); buf = new Uint32Array(img.data.buffer);
      }
      const drift = t * 0.0006, lift = rise / 2;
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        const n = 0.65 * noise(x / 22 + drift, (y + lift) / 14) + 0.35 * noise(x / 9 - drift * 1.7, (y + lift) / 6 + 40);
        const edge = n - (1 - dense * 1.05);
        if (edge < 0 || (edge < 0.08 && bay(x, y) > edge / 0.08)) { buf[y * CW + x] = 0; continue; }
        const lit = (y / CH) * 0.6 + n * 0.6;                                                    // lit from the city below
        buf[y * CW + x] = CLOUD[Math.min(CLOUD.length - 1, Math.floor(lit * CLOUD.length * 0.8 + bay(x, y) * 0.9))];
      }
      /** @type {CanvasRenderingContext2D} */ (off.getContext("2d")).putImageData(/** @type {ImageData} */ (img), 0, 0);
      ctx.drawImage(off, 0, 0, W, H);
    }
    // the downpour: far streaks short and dim, near ones long and slanting; faster as the camera rises, thinner in the clouds
    const speed = 1 + e * 1.5, thin = 1 - dense * 0.8;
    for (const [n, len, sp, col, seed] of [[150, 4, 0.22, `rgba(65, 84, 122, ${0.9 * thin})`, 1], [70, 9, 0.42, `rgba(168, 184, 208, ${0.55 * thin})`, 5]]) {
      ctx.fillStyle = /** @type {string} */ (col);
      for (let i = 0; i < /** @type {number} */ (n); i++) {
        const x0 = rnd(i, /** @type {number} */ (seed)) * (W + 40) - 20, y = ((rnd(i, /** @type {number} */ (seed) + 1) * (H + 30) + t * /** @type {number} */ (sp) * speed * (0.8 + rnd(i, 9) * 0.4)) % (H + 30)) - 15;
        for (let d = 0; d < /** @type {number} */ (len); d += 3) ctx.fillRect(Math.round(x0 + (y + d) * 0.12), Math.round(y + d), 1, Math.min(3, /** @type {number} */ (len) - d));
      }
    }
    // deep in the clouds it goes dark: the dissolve into her room begins from the room's colour (the engine keeps only the room's
    // own picture for it, not what a shot draws over it), so the clouds are dark by then and the dissolve takes over from them
    const dark = smooth((p - 0.78) / 0.22);
    if (dark > 0) { ctx.fillStyle = `rgba(6, 8, 15, ${dark})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  };
})();
