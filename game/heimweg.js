// Nagiwa: the way home, the beginning of Chapter 2 (kapitel2-design §2.1), a draft to look at (the user's idea, 2026-12-01). After
// the night in cam31 Juno can't stand it in the flat; instead of her wandering through the Ninth (which the rooms can't tell), she
// sits on the roof at their old place and looks out, and the camera behind her flies forward over her head into the city, down the
// lit lane between the towers, and at its end up into the sky (the user's correction and sketch of 2026-12-02: into it, not away,
// and through the street, not only a zoom). The music is Juno's theme gone quiet (game/music.js: "heimweg").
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

// ---- the street: from the roof the camera flies on down the lit lane between the towers (the user's sketch of 2026-12-02), low
// between the facades, past the lamps, the signs and the cars, and at its end it rises and turns up into the sky, and the picture
// goes black. Drawn in perspective as the intro's float is: X across, Y up, Z along the street; the camera's path in path(p).
//   heimweg_strasse   the facades, the road and the sky pixel by pixel into an image (each column sees one point of its side's
//                     facade, so the walls need no sorting), then the lamps, signs, cars and rain over it
(function () {
  const W = 320, H = 180, F = 160, HALF = 12, ROAD = 8, ROOFS = 22, TRAVEL = 560, ZMAX = 900, LEN = 1700, STEPS = 6;
  const { rnd, bay } = Nagiwa.intro;
  const hex = (/** @type {string} */ s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const pack = (/** @type {number[]} */ [r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  const css = (/** @type {number} */ u) => `rgb(${u & 255},${(u >> 8) & 255},${(u >> 16) & 255})`;
  const FOG = hex("#35214c");
  /** a colour and its steps into the smog, near to far */
  const ramp = (/** @type {string} */ c) => { const a = hex(c); return Array.from({ length: STEPS + 1 }, (_, i) => pack(a.map((v, j) => Math.round(v + ((FOG[j] - v) * i) / STEPS)))); };
  const R = {
    wall: ramp("#1a2337"), wall2: ramp("#232f47"), edge: ramp("#41547a"), dark: ramp("#0c0e1a"), pane: ramp("#131a2a"),
    amber: ramp("#b0602a"), hot: ramp("#eea040"), warm: ramp("#ffd58a"), cyan: ramp("#1f88a4"), cyanLit: ramp("#62def0"), magenta: ramp("#a8238a"), pink: ramp("#ff4fd3"),
    road: ramp("#0f151f"), wet: ramp("#1c2738"), walk: ramp("#151d2b"), lane: ramp("#552b1c"), roof: ramp("#131a2a"),
  };
  const LIT = [R.amber, R.amber, R.hot, R.amber, R.cyan, R.magenta, R.warm, R.amber];
  const SHOP = [R.cyanLit, R.pink, R.hot, R.cyan, R.magenta, R.warm];
  // the sky: the smog lit from the streets at the horizon, dark higher up
  const SKY = ["#47275a", "#35214c", "#261d3e", "#1b1a33", "#131a2a", "#0c0e1a"].map((c) => pack(hex(c)));

  // the two rows of houses: each metre of the street knows its house (its start, its height); deterministic
  const HT = [new Float32Array(LEN), new Float32Array(LEN)], SEG = [new Int32Array(LEN), new Int32Array(LEN)], START = [new Float32Array(LEN), new Float32Array(LEN)];
  for (let side = 0; side < 2; side++) for (let z = 0, n = 0; z < LEN; n++) {
    const len = 10 + Math.floor(rnd(n, 40 + side) * 24), h = 24 + Math.pow(rnd(n, 50 + side), 1.4) * 70;
    for (let i = z; i < Math.min(LEN, z + len); i++) { HT[side][i] = h; SEG[side][i] = n; START[side][i] = z; }
    z += len;
  }
  // the signs hanging out over the street: [side, Z, from Y, to Y, colour]
  const SIGNS = [];
  for (let i = 0; i < 40; i++) SIGNS.push([i % 2, 30 + i * 21 + Math.floor(rnd(i, 61) * 14), 5 + Math.floor(rnd(i, 62) * 6), 13 + Math.floor(rnd(i, 63) * 12), rnd(i, 64) < 0.55 ? 0 : 1]);

  const smooth = (/** @type {number} */ k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  /** where the camera is at p: high over the lane at first (as from the roof), down between the facades, at the end up and into the sky */
  const path = (/** @type {number} */ p) => {
    const down = smooth(p / 0.3), up = smooth((p - 0.7) / 0.3);
    return { Z: TRAVEL * p, Y: 40 - 27 * down + 46 * up, hz: 44 + 30 * down + 300 * up * up };
  };

  let off = /** @type {HTMLCanvasElement | null} */ (null), img = /** @type {ImageData | null} */ (null), buf = new Uint32Array(0);

  Cutaway.room("heimweg_strasse", { name: "Die Straße", color: "#06080f", float: "heimweg_strasse",
    ambience: ["city_far", { sfx: "feed_rain", gain: 0.6 }] });

  Nagiwa.intro.shots.heimweg_strasse = (ctx, p, t) => {
    if (!off) {
      off = document.createElement("canvas"); off.width = W; off.height = H;
      img = /** @type {CanvasRenderingContext2D} */ (off.getContext("2d")).createImageData(W, H); buf = new Uint32Array(img.data.buffer);
    }
    const { Z: camZ, Y: camY, hz } = path(p);
    const fogAt = (/** @type {number} */ z, /** @type {number} */ x, /** @type {number} */ y) => Math.min(STEPS, Math.floor(Math.min(1, z / 520) * STEPS + bay(x, y)));
    const farBase = hz + (camY * F) / ZMAX;
    for (let x = 0; x < W; x++) {
      const dx = x + 0.5 - 160, side = dx < 0 ? 0 : 1;
      let zf = Math.abs(dx) > 0.01 ? (HALF * F) / Math.abs(dx) : Infinity, top = farBase, bot = farBase, Zf = 0, h = 0, seg = 0, st = 0;
      if (zf < ZMAX) {
        Zf = camZ + zf; const i = Math.min(LEN - 1, Math.floor(Zf));
        h = HT[side][i]; seg = SEG[side][i]; st = START[side][i];
        top = hz + ((camY - h) * F) / zf; bot = hz + (camY * F) / zf;
      }
      // the far city over the street's end and the roofs: a silhouette against the smog, a few windows
      const fh = 6 + Math.floor(rnd(Math.floor((x + 3) / 7), 71) * 26) + Math.floor(rnd(Math.floor(x / 3), 72) * 4);
      for (let y = 0; y < H; y++) {
        const yc = y + 0.5;
        let c;
        if (yc < top) {
          if (yc > hz + 0.5 && camY > ROOFS + 1) {
            // below the horizon over the facades: the roofs of the blocks behind them, in squares, a few lamps and vents lit
            const zr = ((camY - ROOFS) * F) / (yc - hz), Xr = (dx * zr) / F, Zr = camZ + zr, fog = fogAt(zr, x, y);
            const bx = Math.floor(Xr / 13), bz = Math.floor(Zr / 13), q = rnd(bx * 131 + 7, bz);
            const ex = Xr / 13 - bx, ez = Zr / 13 - bz;
            c = zr > ZMAX ? R.roof[STEPS] : ex < 0.08 || ez < 0.08 ? R.dark[fog] : rnd(Math.floor(Xr / 2.5), Math.floor(Zr / 2.5) + 900) < 0.04 ? LIT[Math.floor(q * LIT.length)][fog] : (q < 0.5 ? R.roof : R.wall)[fog];
          } else if (yc >= farBase - fh) {
            const win = rnd(x * 977 + Math.floor((y - hz) / 3) * 31, 73) < 0.05 && (y & 1) === 0;
            c = win ? R.amber[5] : yc >= hz && yc > farBase ? R.roof[5] : R.roof[STEPS];
          } else {
            const k = Math.max(0, (hz - yc) / 34) + (bay(x, y) - 0.5) * 0.9;
            c = SKY[Math.max(0, Math.min(SKY.length - 1, Math.floor(k)))];
          }
        } else if (yc < bot) {
          // the facade: floors of 3.2 m, windows every 2.6 m, the shops at the street lit
          const Y = camY - ((yc - hz) * zf) / F, fz = Zf / 2.6, wi = Math.floor(fz), j = Math.floor(Y / 3.2), fy = Y / 3.2 - j, fx = fz - wi;
          const fog = fogAt(zf, x, y);
          if (Zf - st < 0.5) c = R.dark[fog];
          else if (h - Y < 0.5) c = R.edge[fog];
          else if (j === 0) c = fy > 0.25 && fy < 0.85 && rnd(seg * 13 + Math.floor(fz / 3), 81 + side) < 0.7 ? SHOP[Math.floor(rnd(seg, 82 + side) * SHOP.length)][fog] : R.wall2[fog];
          else if (fy > 0.3 && fy < 0.78 && fx > 0.18 && fx < 0.72) {
            const q = rnd(seg * 977 + wi * 31 + j * 7, 90 + side);
            c = q < 0.32 ? LIT[Math.floor(rnd(seg * 31 + wi, 91 + j) * LIT.length)][fog] : R.pane[fog];
          } else c = (j & 1 ? R.wall : R.wall2)[fog];
        } else {
          // the road, wet: its lanes, the kerbs, the pavement under the facades
          const zg = (camY * F) / Math.max(0.01, yc - hz), Xg = (dx * zg) / F, Zg = camZ + zg, fog = fogAt(zg, x, y), ax = Math.abs(Xg);
          if (zg > ZMAX) c = R.road[STEPS];
          else if (ax < ROAD) c = ax < 0.2 && Zg % 9 < 4.5 ? R.lane[fog] : rnd(Math.floor(Xg * 0.5) + 40, Math.floor(Zg / 7)) < 0.14 ? R.wet[fog] : R.road[fog];
          else c = ax < ROAD + 0.35 ? R.edge[fog] : R.walk[fog];
        }
        buf[y * W + x] = c;
      }
    }
    /** @type {CanvasRenderingContext2D} */ (off.getContext("2d")).putImageData(/** @type {ImageData} */ (img), 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 0, 0);

    const proj = (/** @type {number} */ X, /** @type {number} */ Y, /** @type {number} */ Z) => { const z = Z - camZ; return [160 + (X * F) / z, hz + ((camY - Y) * F) / z, z]; };
    const dot = (/** @type {number[]} */ r, /** @type {number} */ z, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s = 1, /** @type {number} */ hgt = s) => {
      ctx.fillStyle = css(r[Math.min(STEPS, Math.floor(Math.min(1, z / 520) * STEPS))]); ctx.fillRect(Math.round(x), Math.round(y), s, hgt);
    };
    // the street lamps every 18 m on both sides, far ones first, each with its light's streak on the wet road
    const firstLamp = Math.ceil((camZ + 3) / 18);
    for (let n = firstLamp + 40; n >= firstLamp; n--) for (const sx of [-1, 1]) {
      const Z = n * 18 + (sx > 0 ? 9 : 0), [x, y, z] = proj(sx * (ROAD + 0.6), 6.5, Z), [, gy] = proj(sx * (ROAD + 0.6), 0, Z), [, ry] = proj(sx * (ROAD + 0.6), -6.5, Z);
      if (z < 2 || z > ZMAX || x < -4 || x > W + 4) continue;
      const s = Math.max(1, Math.round(10 / z));
      dot(R.dark, z, x, y, Math.max(1, Math.round(1.5 / z * 4)), gy - y);
      for (let yy = Math.round(gy) + 1; yy < Math.min(H, ry); yy++) if (bay(Math.round(x), yy) < 0.55 * (1 - (yy - gy) / (ry - gy + 1))) dot(R.amber, z, x, yy, s, 1);
      dot(z < 60 ? R.warm : R.hot, z, x - (s >> 1), y, s, s);
    }
    // the signs hanging out over the street, far ones first: a lit board, two lines brighter on it
    for (const [side, Z, y0, y1, col] of SIGNS.slice().sort((a, b) => b[1] - a[1])) {
      const sx = side ? 1 : -1, [xa, ya, z] = proj(sx * HALF, y1, Z), [xb, yb] = proj(sx * (HALF - 2.6), y0, Z);
      if (z < 2 || z > ZMAX) continue;
      const l = Math.round(Math.min(xa, xb)), w = Math.max(1, Math.round(Math.abs(xb - xa))), t0 = Math.round(ya), hh = Math.max(1, Math.round(yb - ya));
      if (l > W || l + w < 0) continue;
      const [base, lit] = col ? [R.cyan, R.cyanLit] : [R.magenta, R.pink];
      dot(base, z, l, t0, w, hh);
      dot(R.dark, z, l, t0, w, 1); dot(R.dark, z, l, t0 + hh - 1, w, 1);                       // its frame, top and bottom
      const lines = Math.max(1, Math.floor(hh / Math.max(3, Math.round(w * 0.9))));             // the letters as bright strokes, English art left unread
      for (let k = 0; k < lines; k++) dot(lit, z, l + Math.max(1, Math.round(w * 0.2)), t0 + Math.round(((k + 0.5) * hh) / lines) - 1, Math.max(1, Math.round(w * 0.6)), Math.max(1, Math.round(w * 0.35)));
      if (Math.floor(t / 700 + Z) % 9 === 0) dot(R.dark, z, l, t0 + Math.round(hh * 0.5), w, Math.max(1, Math.round(hh * 0.15)));   // a tube failing
    }
    // the cars: tail lights going away in the right lane, headlights coming in the left
    for (let i = 0; i < 14; i++) {
      const away = i % 2 === 0, v = away ? 11 : -16, X = away ? 3.5 : -3.5;
      const rel = ((((rnd(i, 101) * 600 + (v * t) / 1000) % 600) + 600) % 600) + 4, Z = camZ + rel;
      for (const o of [-0.8, 0.8]) {
        const [x, y, z] = proj(X + o, 0.9, Z);
        if (z < 3 || x < -2 || x > W + 2 || y > H) continue;
        const s = Math.max(1, Math.round(6 / z));
        dot(away ? [0, 1, 2, 3, 4, 5, 6].map(() => pack(hex("#ff3a3a"))) : R.warm, z * (away ? 0 : 1), x, y, s, s);
      }
    }
    // the rain, near the eye: long when the camera is fast
    ctx.fillStyle = "rgba(168, 184, 208, 0.4)";
    for (let i = 0; i < 60; i++) {
      const x = Math.floor(rnd(i, 1) * W), y = Math.floor((rnd(i, 2) * (H + 30) + t * 0.2 * (0.8 + rnd(i, 3) * 0.4)) % (H + 30)) - 15;
      ctx.fillRect(x, y, 1, 4 + Math.floor(rnd(i, 4) * 4));
    }
    ctx.restore();
  };
})();
