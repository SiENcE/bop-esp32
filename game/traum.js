// Nagiwa: the dream, the third mode beside street and feed (docs/kapitel3-design.md §3.5, style guide §9a, the mockups
// docs/mockups/mock_g_traum_*_x3.gif from art/mockups/mock_g_traum.px.js, whose ways of drawing this follows). Step H6.2 of
// docs/PLAN.md, a spike: one picture reached through all three states.
//   the data room (`traum`): the city's camera pictures hang in a void over a grid running to a horizon, where the Witness's eye
//     rises like a sun; a thread from every picture to it, pulses running along; Lull's beat falls in columns like code. A click on
//     a picture flies into it.
//   the tunnel (`traum_tunnel`): walls of camera pictures, flown through toward the eye ({ float: [0, 1], ms }, game/intro.js).
//   the picture made of code (`traum_<cam>`): the place built only from the falling beat, and in it what Juno looks for (Teo on CAM 33's rim).
// Each is a room the game draws itself (`dream: "<shot>"`, the shot's progress the intro's `float`) with no actor drawn (`observe`): Juno is the one cyan thing, an outline from
// behind. The pictures are the cameras' own (one place, one picture), read once into the dream's ramp. Only the dream's ramp and
// Juno's cyan, no phosphor, no OSD. The Witness speaks in lowercase, white, with voices offset behind him in magenta (drawn here
// behind the line the engine draws). The clock stands while `dreaming` holds (game/kapitel3.js).
//   dreaming   Juno is in the dream (set going in, unset waking): the clock stands, the hint is the dream's
"use strict";

(function () {
const W = 320, H = 180, FRAMES = 24, A = Nagiwa.at.traum, F = A.focal, HZ = A.horizon;
// the dream's ramp, black-violet to magenta to white (0..9), and Juno's cyan (10..13: shadow, line, bright, lit)
const RAMP = ["#030006", "#0b0213", "#170520", "#260830", "#3e0c45", "#62125c", "#92207f", "#d23fb4", "#ff8fe0", "#fff1fb"];
const CYAN = ["#0b3340", "#1a8fa0", "#3ff2ff", "#dafcff"];
const RGB = [...RAMP, ...CYAN].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const [cw, cu, cU, cV] = [10, 11, 12, 13];

/** a hash of three integers, 0..1 (the mockup's, so the same columns fall in the same places) */
const ih = (/** @type {number} */ a, b = 0, s = 0) => {
  let h = (a * 374761393 + b * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
// Lull's beat over the loop: long, short, short, long, pause (style guide §6)
const BEAT = "111111001100110011111100";
const beat = (/** @type {number} */ f) => BEAT[((f % FRAMES) + FRAMES) % FRAMES] === "1";
const dk = (/** @type {number} */ k) => Math.max(0, Math.min(9, Math.round(k)));

// ---- the surface: one index a pixel, drawn into an ImageData and onto the screen; made at the first frame (never in the Node tools)
/** @type {{cv: HTMLCanvasElement, cx: CanvasRenderingContext2D, img: ImageData, buf: Uint8Array} | null} */
let S = null;
function surface() {
  if (!S) {
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const cx = /** @type {CanvasRenderingContext2D} */ (cv.getContext("2d"));
    S = { cv, cx, img: cx.createImageData(W, H), buf: new Uint8Array(W * H) };
  }
  return S;
}
const B = () => /** @type {Uint8Array} */ (S?.buf);
const put = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ i) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) B()[y * W + x] = i; };
const key = (/** @type {number} */ x, /** @type {number} */ y) => B()[(y | 0) * W + (x | 0)];
const brighter = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ n) => {
  x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = key(x, y); if (i < 10) put(x, y, dk(i + n));
};
// the dream's passes over the picture, drawn as it goes onto the screen (k: how much of the pass is left, or done, for "out"):
//   in     coming in from the bed's black: dark by whole steps of the ramp, bent in waves, rows slipping, clearing slowly
//   flash  the tunnel's end: white, falling back by steps into the picture that comes
//   out    waking: the picture made of code falls out of the screen column by column, Juno's outline stays a moment, then goes
const pass = { kind: "", k: 0 };
const dim = (/** @type {number} */ i, /** @type {number} */ n) => (i < 10 ? dk(i - n) : i - 10 - Math.round(n / 2.5) >= 0 ? i - Math.round(n / 2.5) : 0);
const lift = (/** @type {number} */ i, /** @type {number} */ n) => (i < 10 ? dk(i + n) : n > 4 ? 9 : n > 1 ? cV : i);
const PASS = /** @type {Record<string, (b: Uint8Array, x: number, y: number, t: number, k: number) => number>} */ ({
  in(b, x, y, t, k) {
    let sx = x + Math.round((Math.sin(y * 0.09 + t * 0.004) * 14 + Math.sin(y * 0.37 - t * 0.013) * 4) * k);
    const sy = y + Math.round(Math.sin(x * 0.045 + t * 0.003) * 7 * k);
    if (ih(y >> 1, Math.floor(t / 90), 41) < 0.1 * k) sx += Math.round((ih(y >> 1, Math.floor(t / 90), 42) - 0.5) * 50 * k);
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) return 0;
    return dim(b[sy * W + sx], k * 10);
  },
  flash(b, x, y, t, k) {
    const sy = Math.max(0, Math.min(H - 1, y + Math.round(Math.sin(x * 0.07 + t * 0.01) * 3 * k)));
    return lift(b[sy * W + x], k * 11);
  },
  out(b, x, y, t, k) {
    const i = b[y * W + x];
    if (i >= 10) return k < 0.8 ? i : k < 0.92 && ih(Math.floor(t / 60), 1, 43) < 0.5 ? cu : 0;   // she stays, then flickers out
    const c = Math.floor(x / 3), dl = ih(c, 31) * 0.45, fall = Math.max(0, Math.min(1, (k - dl) / 0.5));
    const off = fall * fall * (H + 40), sy = Math.floor(y - off);
    if (sy >= 0) { const j = b[sy * W + x]; return j < 10 ? dk(j - fall * 3) : 0; }
    const tail = off - y;                                                // above the falling column: its trail, brightest at its top edge
    return fall > 0 && tail < 8 ? dk(7 - tail) : 0;
  },
});
function blit(/** @type {CanvasRenderingContext2D} */ ctx) {
  const s = surface(), d = s.img.data, b = s.buf, t = Cutaway.clock.time, run = pass.k > 0 && PASS[pass.kind];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const c = RGB[run ? run(b, x, y, t, pass.k) : b[i]];
    d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255;
  }
  s.cx.putImageData(s.img, 0, 0);
  ctx.drawImage(s.cv, 0, 0);
}
// { dream: "in" | "flash" | "out", ms, ease, wait } runs a pass; "in" takes over the bed's black (the engine's fade) at once
Cutaway.script.action("dream", (s) => {
  const kind = String(s.dream), from = kind === "out" ? 0 : 1, to = 1 - from;
  pass.kind = kind; pass.k = from;
  if (kind === "in") Cutaway.fx.fade(0, 0);
  const done = Cutaway.tween.to({ key: "dream", ms: Cutaway.script.fast ? 0 : Number(s.ms) || 0, ease: s.ease ?? "linear", step: (k) => { pass.k = from + (to - from) * k; } });
  return Cutaway.script.goOn(s, done);
});
// waking leaves the picture fallen away: a dream room entered again (a save) begins clear
Cutaway.events.on("room.enter", () => { if (pass.kind === "out") pass.k = 0; });
// in the dream nobody's voice sounds: the lines stand without blips (a provider that speaks them silently)
Cutaway.voice.use(() => (/** @type {any} */ (Cutaway.scene.room)?.dream ? { stop() {} } : null));

// ---- the cameras' pictures, read once into the dream's ramp (0..9 by their step on the phosphor ramp): the background and what lies over it
/** @type {Record<string, Float32Array>} */
const PIC = {};
/** the people in a picture, by the picture: a ramp step a pixel where someone is (0 their rim), -1 elsewhere
 * @type {WeakMap<Float32Array, Int8Array>} */
const PEOPLE = new WeakMap();
// a pixel's step on the phosphor ramp the pictures are painted in (0..9, between two steps in between), as the mockup reads them
const LUM = Nagiwa.PHOSPHOR.map((h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return 0.299 * r + 0.587 * g + 0.114 * b; });
const step = (/** @type {number} */ l) => {
  if (l <= LUM[0]) return 0;
  for (let i = 1; i < LUM.length; i++) if (l <= LUM[i]) return i - 1 + (l - LUM[i - 1]) / (LUM[i] - LUM[i - 1]);
  return 9;
};
/** A picture: a camera's background and what lies over it (names drawn at its corner), or a place with a crop and figures put into it
 * (`sprites`: [name, x, y] by their anchor, in the place's pixels).
 * @param {string[] | {bg: string[], crop?: number[], sprites?: any[][]}} spec */
function pic(spec) {
  if (spec === "station") return station();
  const o = Array.isArray(spec) ? { bg: spec } : spec, id = JSON.stringify(o);
  if (PIC[id]) return PIC[id];
  if (![...o.bg, ...(o.sprites ?? []).map((sp) => sp[0])].every((n) => Cutaway.assets.has(n))) return null;
  const a = Cutaway.assets.get(o.bg[0]), im = Cutaway.assets.img(a?.frames?.[0]?.image ?? a?.image);
  if (im && !im.complete) return null;                                      // not decoded yet: next frame
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const cx = /** @type {CanvasRenderingContext2D} */ (cv.getContext("2d", { willReadFrequently: true }));
  const [ox, oy] = o.crop ?? [0, 0];
  for (const n of o.bg) Cutaway.assets.draw(cx, n, -ox, -oy, { anchor: [0, 0], frame: 0 });
  const d = cx.getImageData(0, 0, W, H).data, v = new Float32Array(W * H);
  let lit = 0;
  for (let i = 0; i < W * H; i++) { v[i] = step(0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]); lit += v[i]; }
  if (!lit) return null;                                                    // all dark: the atlas wasn't ready, try again
  if (!o.sprites) return (PIC[id] = v);
  // a place with people in it (not painted on the phosphor ramp as the cameras are): its light stretched over the whole ramp; the people
  // apart (PEOPLE), drawn solid over the code as the mockup draws Teo on the rim: who is there stays a figure, not a stream
  const sorted = Array.from(v).sort((a, b) => a - b), lo = sorted[Math.floor(W * H * 0.03)], hi = sorted[Math.floor(W * H * 0.995)];
  for (let i = 0; i < W * H; i++) v[i] = Math.max(0, Math.min(7, ((v[i] - lo) / Math.max(0.5, hi - lo)) * 7));
  cx.clearRect(0, 0, W, H);
  for (const [n, x, y] of o.sprites) Cutaway.assets.draw(cx, n, x - ox, y - oy, { frame: 0 });
  const m = cx.getImageData(0, 0, W, H).data, on = (/** @type {number} */ i) => m[i * 4 + 3] > 0, ppl = new Int8Array(W * H).fill(-1);
  for (let i = 0; i < W * H; i++) {
    if (on(i)) ppl[i] = dk(5 + step(0.299 * m[i * 4] + 0.587 * m[i * 4 + 1] + 0.114 * m[i * 4 + 2]) * 0.45);
    else if ((i % W > 0 && on(i - 1)) || (i % W < W - 1 && on(i + 1)) || (i >= W && on(i - W)) || (i < W * H - W && on(i + W))) ppl[i] = 0;
  }
  PEOPLE.set(v, ppl);
  return (PIC[id] = v);
}
// ---- the station in the Fifth (kapitel3-design §9.2): no camera of Juno's has it, so it is built as the mockup built it, rows of beds
// in white light seen from one of its cameras, cast once into the dream's ramp (at its first frame)
/** @type {Float32Array | null} */
let STATION = null;
function station() {
  if (STATION) return STATION;
  const C = A.station, pos = C.cam, cp = Math.cos((C.pitch * Math.PI) / 180), sp = Math.sin((C.pitch * Math.PI) / 180);
  /** @type {{a: number[], b: number[], top: number}[]} */
  const boxes = [], plates = [];
  /** @type {{c: number[], r: number}[]} */
  const heads = [];
  for (let row = 0; row < C.rows; row++) for (const bx of C.cols) {
    const bz = 1.8 + row * 3.2;
    boxes.push({ a: [bx - 0.48, 0, bz - 1], b: [bx + 0.48, 0.55, bz + 1], top: 8.6 });           // the bed, the white blanket
    boxes.push({ a: [bx - 0.4, 0.55, bz + 0.55], b: [bx + 0.4, 0.68, bz + 0.95], top: 9.4 });    // the pillow
    heads.push({ c: [bx, 0.74, bz + 0.62], r: 0.17 });
    plates.push({ a: [bx - 0.22, 0.25, bz - 1.02], b: [bx + 0.22, 0.42, bz - 1.0], top: 9.6 });
  }
  const img = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ux = (x + 0.5 - W / 2) / F, uy = -(y + 0.5 - H / 2) / F;
    const d = [ux, uy * cp - sp, uy * sp + cp], n = Math.hypot(d[0], d[1], d[2]);
    d[0] /= n; d[1] /= n; d[2] /= n;
    let best = 1e9, val = 0;
    const hitBox = (/** @type {{a: number[], b: number[], top: number}} */ Bx, /** @type {number} */ front) => {
      let t0 = -1e9, t1 = 1e9, ax = -1;
      for (let k = 0; k < 3; k++) {
        const inv = 1 / d[k], ta = (Bx.a[k] - pos[k]) * inv, tb = (Bx.b[k] - pos[k]) * inv, lo = Math.min(ta, tb), hi = Math.max(ta, tb);
        if (lo > t0) { t0 = lo; ax = k; } if (hi < t1) t1 = hi;
      }
      if (t0 < t1 && t0 > 0 && t0 < best) { best = t0; val = ax === 1 ? Bx.top : ax === 2 ? front : front - 1.5; }
    };
    for (const Bx of boxes) hitBox(Bx, 6.4);
    for (const Bx of plates) hitBox(Bx, Bx.top);
    for (const Sp of heads) {
      const o = [pos[0] - Sp.c[0], pos[1] - Sp.c[1], pos[2] - Sp.c[2]];
      const b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], cc = o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - Sp.r * Sp.r, disc = b * b - cc;
      if (disc > 0) { const t = -b - Math.sqrt(disc); if (t > 0 && t < best) { best = t; val = 1.2; } }
    }
    if (d[1] < 0) {                                                     // the floor: pale, with the lamps' pools down the aisles
      const t = -pos[1] / d[1];
      if (t < best) {
        const px = pos[0] + d[0] * t, pz = pos[2] + d[2] * t;
        const pool = Math.max(0, 1 - Math.abs(((pz + 1.6) % 3.2) - 1.6) / 1.6) * (Math.abs(Math.abs(px) - 0.85) < 0.3 ? 1 : 0.3);
        best = t; val = 2.6 + pool * 2;
      }
    }
    if (best > 1e8) val = 5;                                            // the far wall, lit
    img[y * W + x] = Math.max(0, Math.min(9, val - Math.max(0, best - 6) * 0.12));
  }
  return (STATION = img);
}
/** where Teo's bed lands on the screen, plate to pillow (his brackets, its hotspot): cheap, so it is known when the rooms are made */
const bedBox = (/** @type {number[]} */ [col, row]) => {
  const C = A.station, pos = C.cam, cp = Math.cos((C.pitch * Math.PI) / 180), sp = Math.sin((C.pitch * Math.PI) / 180);
  const toScreen = (/** @type {number[]} */ P) => {
    const rel = [P[0] - pos[0], P[1] - pos[1], P[2] - pos[2]], zc = rel[1] * -sp + rel[2] * cp, yc = rel[1] * cp + rel[2] * sp;
    return [W / 2 + (F * rel[0]) / zc, H / 2 - (F * yc) / zc];
  };
  const bx = C.cols[col], bz = 1.8 + row * 3.2, p = toScreen([bx - 0.52, 0.6, bz - 1.05]), q = toScreen([bx + 0.52, 0.8, bz + 1.0]);
  return [Math.min(p[0], q[0]) - 2, Math.min(p[1], q[1]) - 2, Math.max(p[0], q[0]) + 2, Math.max(p[1], q[1]) + 2].map(Math.round);
};
const TEO_BED = bedBox(A.station.teo), RAYA_BED = bedBox(A.station.raya);
const sample = (/** @type {Float32Array} */ p, /** @type {number} */ u, /** @type {number} */ v) =>
  p[Math.max(0, Math.min(H - 1, Math.floor(v * H))) * W + Math.max(0, Math.min(W - 1, Math.floor(u * W)))];

// ---- the dream camera
const proj = (/** @type {number[]} */ P, /** @type {number} */ cy) => [W / 2 + (F * P[0]) / P[2], cy - (F * P[1]) / P[2]];
/** a picture's four corners on the screen (bob: its drift, in the dream's units) @param {any} p @param {number} bob */
function corners(p, bob) {
  const r = [Math.cos(p.yaw), 0, Math.sin(p.yaw)], y = p.y + bob;
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => proj([p.x + (r[0] * sx * p.w) / 2, y + (sy * p.h) / 2, p.z + (r[2] * sx * p.w) / 2], HZ));
}
// a picture hanging in space, drawn by casting every pixel of its box onto its plane
function panel(/** @type {any} */ p, /** @type {number} */ f) {
  const th = p.yaw, r = [Math.cos(th), 0, Math.sin(th)], n = [-Math.sin(th), 0, Math.cos(th)];
  const P0 = [p.x, p.y + Math.sin((f / FRAMES) * Math.PI * 2 + p.ph) * 0.04, p.z];
  const cs = corners(p, P0[1] - p.y), xs = cs.map((q) => q[0]), ys = cs.map((q) => q[1]);
  const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  const nd = P0[0] * n[0] + P0[1] * n[1] + P0[2] * n[2], fade = Math.max(0, Math.min(2.5, (p.z - 3) * 0.3)), img = pic(p.img);
  for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
    const d = [(x + 0.5 - W / 2) / F, -(y + 0.5 - HZ) / F, 1], dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2];
    const t = nd / dn, L = [d[0] * t - P0[0], d[1] * t - P0[1], d[2] * t - P0[2]];
    const u = (L[0] * r[0] + L[2] * r[2]) / p.w + 0.5, v = 0.5 - L[1] / p.h;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
    const edge = u < 0.012 || u > 0.988 || v < 0.02 || v > 0.98;
    let k = edge ? 8 : img ? sample(img, u, v) * 0.95 + 0.9 : 2;
    if (!edge && (y + f) % 4 === 0) k -= 0.7;                           // the dream's own scanlines, drifting
    put(x, y, dk(k - fade));
  }
  p.box = [x0, y0, x1, y1];
}
// four small corners round a box: the sleepers' marks (white), Juno's brackets (cyan)
function marks(/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1, /** @type {number} */ k, n = 2) {
  for (let i = 0; i < n; i++) {
    put(x0 + i, y0, k); put(x0, y0 + i, k); put(x1 - i, y0, k); put(x1, y0 + i, k);
    put(x0 + i, y1, k); put(x0, y1 - i, k); put(x1 - i, y1, k); put(x1, y1 - i, k);
  }
}

// ---- Lull's beat falling like code: a long dash, two short, a long, a pause; the head white, the tail fading; never letters
const GLYPH = [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 0, 0];
function rain(/** @type {number} */ f, /** @type {any} */ o = {}) {
  const step = o.step ?? 4, len = o.len ?? 34, where = o.where ?? (() => true);
  for (let x = 1; x < W; x += step) {
    const r = ih(x, 7), s = r < 0.45 ? 5 : r < 0.8 ? 10 : 15, P = s === 15 ? 360 : 240;
    if (ih(x, 11) < (o.sparse ?? 0.35)) continue;
    const head0 = (Math.floor(ih(x, 3) * P) + f * s) % P;
    for (const head of [head0 - P, head0, head0 + P]) for (let i = 0; i < len; i++) {
      const y = head - i;
      if (y < 0 || y >= H || !where(x, y) || !GLYPH[(i + Math.floor(ih(x, 5) * 14)) % 14]) continue;
      const k = i === 0 ? 9 : i < 3 ? 8 : 7 - Math.floor((i / len) * 5);
      if (k >= 2 && k > key(x, y)) put(x, y, k);
    }
  }
}

// ---- the Witness's eye: an almond lit from inside, the iris in rings, the pupil wider on the beat
function eye(/** @type {number} */ ex, /** @type {number} */ ey, /** @type {number} */ rx, /** @type {number} */ ry, /** @type {number} */ f, /** @type {any} */ o = {}) {
  const pr = (beat(f) ? 0.34 : 0.26) * ry * 2;
  for (let y = Math.floor(ey - ry - 3); y <= ey + ry + 3; y++) for (let x = Math.floor(ex - rx - 3); x <= ex + rx + 3; x++) {
    if (o.clip && y >= o.clip) continue;                                // a sun on the horizon: under it is the grid
    const nx = (x - ex) / rx, ny = (y - ey) / ry, lid = 1 - nx * nx;
    if (Math.abs(ny) >= lid) { if (Math.abs(ny) < lid + 0.18 && Math.abs(nx) < 1) put(x, y, 6); continue; }
    if (o.cut && y > ey && (y - ey) % 3 === 0) { put(x, y, 3); continue; }  // the cuts of a horizon's sun
    const dr = Math.hypot(x - ex, (y - ey) * 1.05);
    let k = 8 - Math.abs(ny) * 2;
    if (dr < ry * 0.95) k = 6 + Math.sin(dr * 1.7 + f * 0.5) * 0.8;
    if (dr < ry * 0.95 && dr > ry * 0.85) k = 4;
    if (dr < pr) k = dr > pr - 1 ? 8 : 0;
    if (dr < pr && Math.hypot(x - ex + pr * 0.35, y - ey + pr * 0.35) < 1.3) k = 9;
    put(x, y, dk(k));
  }
}

// ---- Juno from behind: an outline in cyan, scanned (hood, shoulders, the slicker to its hem, the strap, the bag on her left hip)
const JUNO_HALF = [2, 4, 5, 6, 7, 7, 8, 8, 8, 8, 8, 8, 8, 8, 9, 10, 11, 12, 13, 14, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19, 19, 20, 20, 20, 20, 21];
function juno(/** @type {number[]} */ at, /** @type {number} */ f) {
  const [cx, by] = at, h = JUNO_HALF.length, top = by - h + 1 + Math.round(Math.sin((f / FRAMES) * Math.PI * 2));
  const bag = (/** @type {number} */ x, /** @type {number} */ y) => x >= cx - 23 && x <= cx - 15 && y >= top + 34 && y <= top + 42;
  const body = (/** @type {number} */ x, /** @type {number} */ y) => { const j = y - top; if (j < 0 || j >= h) return false; const w = JUNO_HALF[j]; return x >= cx - w && x <= cx + w - 1; };
  const inside = (/** @type {number} */ x, /** @type {number} */ y) => body(x, y) || bag(x, y);
  for (let y = top - 1; y <= by + 1; y++) for (let x = cx - 25; x <= cx + 25; x++) {
    if (!inside(x, y)) continue;
    const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
    put(x, y, edge && !inside(x, y - 1) ? cV : edge ? cU : (y + f) % 4 === 0 ? cw : 1);
  }
  for (let j = 1; j < 15; j++) put(cx, top + j, cu);                                                   // the hood's seam
  for (let j = 18; j < h; j++) { put(cx - 11 - (j > 30 ? 1 : 0), top + j, cu); put(cx + 10 + (j > 30 ? 1 : 0), top + j, cu); }   // the arms
  for (let j = 0; j < 22; j++) put(cx + 13 - j, top + 16 + Math.floor(j * 0.85), cU);                  // the strap
  for (let x = cx - 23; x <= cx - 15; x++) put(x, top + 37, cU);                                       // the bag's flap
}

// a glitch: rows slip sideways now and then
function glitch(/** @type {number} */ f, n = 2) {
  const b = B(), row = new Uint8Array(W);
  for (let i = 0; i < n; i++) {
    if (ih(f, i, 21) > 0.4) continue;
    const y0 = Math.floor(ih(f, i, 22) * H), h = 1 + Math.floor(ih(f, i, 23) * 4), dx = Math.round((ih(f, i, 24) - 0.5) * 10);
    for (let y = y0; y < Math.min(H, y0 + h); y++) {
      row.set(b.subarray(y * W, y * W + W));
      for (let x = 0; x < W; x++) b[y * W + x] = row[Math.max(0, Math.min(W - 1, x - dx))];
    }
  }
}

// ---- A: the data room
function roomA(/** @type {number} */ f) {
  const scroll = (f % FRAMES) / FRAMES;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (y < HZ) {                                                       // the void, a haze of magenta down at the horizon
      let k = 3.2 - ((HZ - y) / HZ) * 3.4;
      if ((x * 7 + y * 13) % 17 === 0 && ih(x, y, 2) < 0.06) k = 5;     // far sleepers' points of light
      put(x, y, dk(k + (ih(x, y, 3) < 0.5 ? 0.25 : -0.25)));
      continue;
    }
    const dy = (y + 0.5 - HZ) / F, Z = 1.6 / dy, X = ((x + 0.5 - W / 2) / F) * Z, fw = (Z / F) * 0.9;
    const gz = Z * 0.9 + scroll, gx = X * 0.9;
    let k = 1 + Math.max(0, 3 - (y - HZ) * 0.12) * 0.8;
    if (Math.abs(gz - Math.round(gz)) < fw || Math.abs(gx - Math.round(gx)) < fw * 1.2) k = Math.max(k, 7.4 - Z * 0.12);
    put(x, y, dk(k));
  }
}
/** the pictures hanging now (the station only from the second night) */
const SHOWN = () => A.panels.filter((/** @type {any} */ p) => !p.if || Cutaway.state.test(p.if));
function threads(/** @type {number} */ f) {                     // from every picture a thread to the eye, a pulse running along it
  const ex = W / 2, ey = HZ - 20;
  SHOWN().forEach((/** @type {any} */ p, /** @type {number} */ i) => {
    if (!p.box) return;
    const sx = (p.box[0] + p.box[2]) / 2, sy = p.box[3], n = Math.ceil(Math.hypot(ex - sx, ey - sy));
    for (let s = 0; s <= n; s++) {
      const x = Math.round(sx + ((ex - sx) * s) / n), y = Math.round(sy + ((ey - sy) * s) / n);
      if ((s / n + f / FRAMES + i * 0.13) % 1 < 0.06) put(x, y, 9); else if (s % 2 === 0) brighter(x, y, 2);
    }
  });
}
// the picture Juno can fly into has her brackets; the others the sleepers' marks on what they show. The first night it is her own street,
// the second CAM 33 (H6.6)
const TARGET = () => (Cutaway.state.test("day>8") ? "cam33" : "kowalski");
function drawA(/** @type {number} */ f) {
  const still = mood.kind === "warm", gone = mood.kind === "out" ? Math.floor((Cutaway.clock.time - mood.since) / 420) : -1;
  const fp = still ? 0 : f;                                            // still: the pictures stop drifting, the beat stops falling
  roomA(fp);
  eye(W / 2, HZ - 20, 44, 19, f, { cut: true, clip: HZ });
  if (!still) rain(f, { where: (/** @type {number} */ x, /** @type {number} */ y) => y < HZ + 30 });
  // out: one after another, nearest first; a picture gone leaves its box dark and no thread
  const order = [...SHOWN()].sort((a, b) => a.z - b.z), out = (/** @type {any} */ p) => gone >= 0 && order.indexOf(p) < gone;
  for (const p of [...SHOWN()].sort((a, b) => b.z - a.z)) { panel(p, fp); if (out(p)) { const [x0, y0, x1, y1] = p.box; for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) if (key(x, y) < 10) put(x, y, dk(key(x, y) - 7)); } }
  if (still) for (let i = 0; i < W * H; i++) { const k = B()[i]; if (k > 1 && k < 9) B()[i] = k + 1; }
  if (!still && gone < SHOWN().length) threads(f);
  SHOWN().forEach((/** @type {any} */ p, /** @type {number} */ i) => {
    const [x0, y0, x1, y1] = p.box;
    if (p.cam === TARGET()) { if (!mood.kind) marks(x0 - 2, y0 - 2, x1 + 2, y1 + 2, cU, 5); }   // once he has her answer, nothing more to fly into
    else if (ih(i, 1) < 0.8) { const x = Math.round(x0 + (x1 - x0) * 0.42), y = Math.round(y0 + (y1 - y0) * 0.4); marks(x, y, x + 4, y + 6, 9, 1); }
  });
  juno(A.juno.raum, f);
  glitch(f);
}

// ---- B: the tunnel of cameras, flown through as the shot's progress p goes from 0 to 1
const TW = 1.3, TH = 0.85, SEG = 1.5, TUNNEL = A.panels.filter((/** @type {any} */ p) => p.cam !== "station").map((/** @type {any} */ p) => p.img);
// which picture hangs in each of the tunnel's 64 places (eight segments that repeat, four walls, two halves each)
const TUNNEL_AT = Array.from({ length: 64 }, (_, k) => TUNNEL[Math.floor(ih(k >> 3, k & 7, 4) * TUNNEL.length)]);
function drawB(/** @type {number} */ f, /** @type {number} */ p) {
  const cy = H / 2 - 4, scroll = p * SEG * 8 + ((f % FRAMES) / FRAMES) * SEG * 0.5;
  // the pictures looked up once a frame, not once a pixel (the flight draws every frame anew: on a phone that was its cost)
  const imgs = TUNNEL_AT.map((names) => pic(names));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - W / 2) / F, dy = -(y + 0.5 - cy) / F;
    const tx = dx ? TW / Math.abs(dx) : 1e9, ty = dy ? TH / Math.abs(dy) : 1e9;
    const t = Math.min(tx, ty), wall = tx < ty ? (dx < 0 ? 0 : 1) : dy < 0 ? 2 : 3;
    if (t > 26) { put(x, y, 0); continue; }
    const z = t + scroll, across = wall < 2 ? (dy * t + TH) / (2 * TH) : (dx * t + TW) / (2 * TW);
    const seg = Math.floor(z / SEG), along = z / SEG - seg, fade = Math.min(8, t * 0.55);
    const gap = along < 0.06 || across < 0.04 || across > 0.96 || Math.abs(across - 0.5) < (wall < 2 ? 0.02 : 0.015);
    let k;
    if (gap) k = (along < 0.02 || across < 0.012 || across > 0.988 ? 6 : 2.2) - fade * 0.4;
    else {
      const half = across < 0.5 ? 0 : 1, ua = (across - half * 0.5) * 2, va = (along - 0.06) / 0.94;
      const img = imgs[(seg & 7) * 8 + wall * 2 + half];
      const u = wall < 2 ? va : ua, v = wall < 2 ? 1 - ua : va;
      k = (img ? sample(img, wall === 0 ? 1 - u : u, wall === 3 ? 1 - v : v) : 2) + 0.8 - fade;
      if ((y + f) % 3 === 0) k -= 0.8;
    }
    put(x, y, dk(k));
  }
  const cx = W / 2;                                                     // at the end of the tunnel: the eye, white light round it
  for (let y = cy - 16; y <= cy + 16; y++) for (let x = cx - 26; x <= cx + 26; x++) { const d = Math.hypot((x - cx) / 1.6, y - cy); if (d < 16) brighter(x, y, Math.round(4 - d / 4)); }
  eye(cx, cy, 15 + p * 30, 7 + p * 14, f);
  rain(f, { step: 6, len: 26, sparse: 0.55, where: (/** @type {number} */ x, /** @type {number} */ y) => Math.abs(x - W / 2) > 24 || Math.abs(y - H / 2) > 14 });
  juno(A.juno.tunnel, f);
  glitch(f, 3);
}

// ---- C: the picture made of code: each column a stream, its glyphs as bright as the picture under them, flaring where a head passes;
// `after` draws what lies on it (brackets, marks) before Juno's outline
function drawC(/** @type {Float32Array | null} */ img, /** @type {number} */ f, /** @type {() => void} */ after, junoAt = A.juno.code) {
  for (let x = 0; x < W; x += 3) {
    const s = ih(x, 7) < 0.5 ? 5 : 10, P = 240, head = (Math.floor(ih(x, 3) * P) + f * s) % P;
    for (let y = 0; y < H; y++) {
      const on = GLYPH[(y + Math.floor(ih(x, 5) * 14)) % 14];
      const v = img ? (img[y * W + x] + img[y * W + Math.min(W - 1, x + 1)]) / 2 : 1;
      const dist = (head - y + P) % P, lit = dist < 3 ? 3 : dist < 10 ? 1.5 : dist < 24 ? 0.6 : 0;
      const k = on ? v + 0.4 + lit : lit > 1 ? v * 0.4 : 0;
      put(x, y, dk(k)); put(x + 1, y, dk(on ? k - 1.5 : 0)); put(x + 2, y, 0);
    }
  }
  const ppl = img && PEOPLE.get(img);
  if (ppl) for (let i = 0; i < W * H; i++) if (ppl[i] >= 0) B()[i] = (i + f) % W % 4 === 0 && ppl[i] > 0 ? ppl[i] - 1 : ppl[i];
  after();
  juno(junoAt, f);
  glitch(f);
}

// ---- Teo on the rim of CAM 33 (the mockup's C1): the rim solid across the bottom, Teo from behind in the dream's colours, his legs over
// the edge, the patch behind his left ear on Lull's beat; drawn at twice his grid, he is what the picture is about.
// d hair, e its light, s skin, g/G the ear defenders round his neck, w the shirt, v the orange vest, V its reflective band, P the patch
const TEO = [
  ".......dddddd.......",
  ".....dddddddddd.....",
  "....ddddddeddddd....",
  "....dddddddddddd....",
  "...sdddddddddddds...",
  "...sdddddddddddds...",
  "...Pdddddddddddd....",
  ".....dddddddddd.....",
  "......ssssssss......",
  "....gggggggggggg....",
  "...gGGGGGGGGGGGGg...",
  "..wwvvvvvvvvvvvvww..",
  ".wwwvvvvvvvvvvvvwww.",
  ".wwwvvvvvvvvvvvvwww.",
  "wwwwvvvvvvvvvvvvwwww",
  "wwwwvvvvvvvvvvvvwwww",
  "wwwwvvvvvvvvvvvvwwww",
  "wwwwVVVVVVVVVVVVwwww",
  "wwwwvvvvvvvvvvvvwwww",
  "wwwwvvvvvvvvvvvvwwww",
  ".wwwvvvvvvvvvvvvwww.",
  ".sssvvvvvvvvvvvvsss.",
  "..ssvvvvvvvvvvvvss..",
  "....vvvvvvvvvvvv....",
];
const TEO_K = /** @type {Record<string, number>} */ ({ d: 2, e: 3, s: 8, g: 5, G: 6, w: 4, v: 7, V: 9 });
function teo(/** @type {number[]} */ [x0, y0], /** @type {number} */ f, S = 2) {
  const m = (/** @type {number} */ i, /** @type {number} */ j) => j >= 0 && j < TEO.length && i >= 0 && i < TEO[j].length && TEO[j][i] !== ".";
  const at = (/** @type {number} */ X, /** @type {number} */ Y) => m(Math.floor((X - x0) / S), Math.floor((Y - y0) / S));
  for (let Y = y0 - 1; Y < y0 + TEO.length * S + 1; Y++) for (let X = x0 - 1; X < x0 + 20 * S + 1; X++) {
    const i = Math.floor((X - x0) / S), j = Math.floor((Y - y0) / S);
    if (!m(i, j)) { if (at(X - 1, Y) || at(X + 1, Y) || at(X, Y - 1) || at(X, Y + 1)) put(X, Y, 0); continue; }
    const k = TEO[j][i];
    put(X, Y, k === "P" ? (beat(f) ? 9 : 6) : TEO_K[k]);
  }
}
function rim(/** @type {number} */ top) {                          // the shaft's rim: a ledge across the bottom, its edge lit
  for (let y = top; y < H; y++) for (let x = 0; x < W; x++) {
    const e = y - top - Math.round(Math.sin(x / 40) * 1.5);
    if (e >= 0) put(x, y, e === 0 ? 7 : e === 1 ? 6 : (x + y * 3) % 11 === 0 ? 4 : 3);
  }
}

// ---- what the Witness does at Juno's answer (decision 3, kapitel3-design §3.7), in the data room; only a look, no state:
//   warm  the pictures stand still and glow warmer
//   out   they go out one after another, as in the observation hall when she was dismissed
const mood = { kind: "", since: 0 };
Cutaway.events.on("room.enter", () => { mood.kind = ""; });
Cutaway.script.action("dream_mood", (s) => { mood.kind = String(s.dream_mood); mood.since = Cutaway.clock.time; });
const panelPic = (/** @type {string} */ cam) => { const p = A.panels.find((/** @type {any} */ q) => q.cam === cam); return p ? pic(p.img) : null; };
/** where Juno's face is in Kowalski Street's picture: the sleepers' marks go round it, and her own click */
const FACE = () => {
  const [jx, jy] = A.kowalski.juno, h = Cutaway.assets.get("juno_idle_se")?.frames?.[0]?.h ?? 40;
  return [jx - 12, jy - h - 2, jx + 14, jy - h + 19];                         // round the hood, a little off it (white on her pale shape)
};

// ---- the shots: drawn at the dream's 10 frames a second, each frame kept until the next
let last = "";
/** @type {Record<string, (ctx: CanvasRenderingContext2D, p: number, t: number) => void>} */
const SHOTS = {};
/** @param {string} id @param {(f: number, p: number) => void} draw @param {(ctx: CanvasRenderingContext2D) => void} [over] */
function shot(id, draw, over) {
  SHOTS[id] = (ctx, p, t) => {
    const f = Math.floor(t / 100), k = `${id}:${f}:${p.toFixed(3)}`;
    surface();
    if (k !== last) { draw(f, p); last = k; }
    blit(ctx);
    if (!(pass.k > 0.2)) over?.(ctx);
  };
}
// (loaded before the intro's files: its `float` moves Nagiwa.intro.p, read here only while drawing)
Cutaway.events.on("frame.screen", (/** @type {CanvasRenderingContext2D} */ ctx) => {
  const r = /** @type {any} */ (Cutaway.scene.room), draw = r?.dream && SHOTS[r.dream];
  if (draw) draw(ctx, Nagiwa.intro?.p ?? 0, Cutaway.clock.time);
  if (draw && tear >= 0) tearDraw(ctx, Cutaway.clock.time - tear);
});
// ---- the dream torn open from outside (the raid with Motte's warning, kapitel3-design §3.8, the approved mockup mock_h_warnung): dark
// bands cut across the picture one after another, their edges dashed in EVI's mint and the alarm's red; `{ dream_tear: true }`, only a
// look, gone with the room
let tear = -1;
Cutaway.events.on("room.enter", () => { tear = -1; });
Cutaway.script.action("dream_tear", (s) => { tear = s.dream_tear ? Cutaway.clock.time : -1; });
const TEAR = [[96, 2], [37, 4], [139, 3], [71, 3], [18, 2], [58, 1], [166, 1]];
const dash = (/** @type {number} */ a, /** @type {number} */ b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function tearDraw(/** @type {CanvasRenderingContext2D} */ ctx, /** @type {number} */ age) {
  const n = Math.min(TEAR.length, Math.floor(age / 160) + 1), wob = Math.floor(age / 100);
  for (let i = 0; i < n; i++) {
    const [y, h] = TEAR[i], dy = dash(i, wob) < 0.2 ? 1 : 0;
    ctx.fillStyle = "#0c0e1a"; ctx.fillRect(0, y + dy, W, h);
    ctx.fillStyle = y % 2 ? "#ff3a3a" : "#8ef5d8";
    for (let x = 0; x < W; x += 8) if (dash(x >> 3, y) < 0.7) ctx.fillRect(x, y + dy, 8, 1);
  }
}
const hud = (/** @type {CanvasRenderingContext2D} */ ctx, /** @type {string} */ s, /** @type {number} */ x, /** @type {number} */ y, align = "left") =>
  Cutaway.font.get("hud").draw(ctx, s, x, y, { color: CYAN[2], outline: RAMP[0], align });
const [TEO_NAME, STREET, TEO_BED_NAME, RAYA_BED_NAME, STATION_NAME] = Cutaway.i18n.declare("dream", ["TEO", "KOWALSKI", "T. REYES", "RAYA · 5M-0219", "STATION 5-MITTE"]);
const dt = (/** @type {string} */ s) => Nagiwa.t(s, { part: "dream" });
shot("traum_raum", (f) => drawA(f), (ctx) => {
  for (const p of A.panels) if (p.cam === TARGET() && p.box && !mood.kind)
    hud(ctx, Nagiwa.cams[p.cam] ? `CAM ${Nagiwa.cams[p.cam].id}` : dt(p.cam === "station" ? STATION_NAME : STREET), p.box[2] + 2, p.box[1] - 9, "right");
});
shot("traum_tunnel", (f, p) => drawB(f, p));
// the second night: Teo on the rim of CAM 33, in Juno's brackets; she herself marked by the sleepers
const C33 = A.cam33;
shot("traum_cam33", (f) => drawC(panelPic("cam33"), f, () => {
  rim(C33.rim); teo(C33.teo, f);
  const [x0, y0, x1, y1] = C33.teoBox, [m0, n0, m1, n1] = C33.marked;
  marks(x0, y0, x1, y1, cU, 5); marks(m0, n0, m1, n1, 9, 3);
}, C33.juno), (ctx) => hud(ctx, dt(TEO_NAME), C33.teoBox[0], C33.teoBox[1] - 8));
// the first night: her street with her in it, marked by the sleepers (white); CAM 31 as the Witness shows it; the station, Teo's bed hers
shot("traum_kowalski", (f) => drawC(panelPic("kowalski"), f, () => { const [x0, y0, x1, y1] = FACE(); marks(x0, y0, x1, y1, 9, 3); }));
// the sleepers' marks over the people in a picture: a box round each figure, from its frame and its anchor (bottom centre)
const markPeople = (/** @type {any[][]} */ sprites) => {
  for (const [n, x, y] of sprites) {
    const fr = Cutaway.assets.get(n)?.frames?.[0];
    if (fr) marks(Math.round(x - fr.w / 2) - 3, y - fr.h - 3, Math.round(x + fr.w / 2) + 2, y + 2, 9, 2);
  }
};
shot("traum_cam31", (f) => drawC(pic({ bg: ["cam31_bg"], sprites: A.cam31.sprites }), f, () => markPeople(A.cam31.sprites)));
// (the second night: with her name Juno finds Raya's bed among them, her brackets round it and its sign read; Morrow's daughter)
const RAYA = () => Cutaway.state.test(["day>8", "know_raya"]);
shot("traum_station", (f) => drawC(station(), f, () => {
  const [x0, y0, x1, y1] = TEO_BED; marks(x0, y0, x1, y1, cU, 4);
  if (RAYA()) { const [r0, s0, r1, s1] = RAYA_BED; marks(r0, s0, r1, s1, cU, 4); }
}), (ctx) => { hud(ctx, dt(TEO_BED_NAME), TEO_BED[2] + 4, TEO_BED[1]); if (RAYA()) hud(ctx, dt(RAYA_BED_NAME), RAYA_BED[0] - 4, RAYA_BED[1], "right"); });

// ---- the Witness: lowercase, white; behind his line the dream dims and the other voices say it too, offset, in magenta
let speaker = "";
Cutaway.events.on("say", (/** @type {{actor: string}} */ e) => { speaker = e.actor; });
Cutaway.events.on("frame.screen", (/** @type {CanvasRenderingContext2D} */ ctx) => {
  const at = speaker === "zeuge" && Cutaway.ui.linePlacement?.();
  if (!at) return;
  const fo = Cutaway.ui.font(), lh = fo.lineHeight, f = Math.floor(Cutaway.clock.time / 100), jit = (/** @type {number} */ i) => (ih(f >> 1, i, 9) < 0.3 ? 1 : 0);
  at.lines.forEach((/** @type {string} */ s, /** @type {number} */ n) => {
    const y = at.y + n * lh, w = fo.measure(s);
    ctx.fillStyle = "rgba(3, 0, 6, 0.72)";
    ctx.fillRect(Math.round(at.x - w / 2 - 8), y - 3, Math.round(w + 16), lh + 4);
    fo.draw(ctx, s, at.x - 3 - jit(1), y + 1, { color: RAMP[4], align: "center" });
    fo.draw(ctx, s, at.x + 3 + jit(2), y - 1, { color: RAMP[5], align: "center" });
    fo.draw(ctx, s, at.x + jit(3), y + 2, { color: RAMP[6], align: "center" });
  });
});
Cutaway.actor("zeuge", { name: "Der Zeuge", color: RAMP[9], voice: { pitch: 50, range: 10, wave: "sine", syllable: 90, speed: 0.8 } });

// ---- the rooms. Nothing in them is a state of its own: the way in and out are plain steps
const ROOM = { color: RAMP[0], observe: true, lines: "top", ambience: ["feed_hiss"], music: { theme: "glass", intensity: 0.15 } };
const IN_33 = [{ sfx: "link" }, { goto: "traum_tunnel", transition: "dissolve" }, { sfx: "traum_flug" }, { float: [0, 1], ms: 5200, ease: "in" },
  { sfx: "traum_blitz" }, { dream: "flash", ms: 1800, ease: "out", wait: false }, { goto: "traum_cam33", transition: false }, { wait: 1500 },
  { say: "zeuge", text: "wenn ich schlaf, ist alles still." }];
const IN_STATION = [{ sfx: "link" }, { goto: "traum_tunnel", transition: "dissolve" }, { sfx: "traum_flug" }, { float: [0, 1], ms: 5200, ease: "in" },
  { sfx: "traum_blitz" }, { dream: "flash", ms: 1800, ease: "out", wait: false }, { goto: "traum_station", transition: false }, { wait: 1500 },
  "Da ist wieder die Station, und an jedem Bett hängt ein Schild.",
  { if: "know_raya", then: ["Eine von denen ist Raya."], else: ["Hier liegt Teo. Aber Teo ist nicht hier, er sitzt in CAM 33."] }];
const IN_STREET = [{ sfx: "link" }, { goto: "traum_tunnel", transition: "dissolve" }, { sfx: "traum_flug" }, { float: [0, 1], ms: 5200, ease: "in" },
  { sfx: "traum_blitz" }, { dream: "flash", ms: 1800, ease: "out", wait: false }, { goto: "traum_kowalski", transition: false }, { wait: 1500 },
  "Keine Kamera hängt so tief. Das sehen die, die schlafen."];
/** @type {Record<string, any>} */
const hotspots = {};
for (const p of A.panels) {
  const cs = corners(p, 0).map((q) => q.map(Math.round)).flat(), id = Nagiwa.cams[p.cam]?.id;
  const name = id ? `CAM ${id}` : p.cam === "station" ? "Station 5-Mitte" : "Kowalski-Straße";
  if (p.cam === "station") { hotspots.p_station = { name, poly: cs, if: p.if, look: ["Das ist die Station im Fünften, gesehen von einer ihrer Kameras.", "Da liegt Teo."], use: IN_STATION }; continue; }
  hotspots[`p_${p.cam}`] = { name, poly: cs, ...(p.if ? { if: p.if } : {}),
    look: p.cam === "cam33" ? ["CAM 33. Die Pumpenhalle, von oben.", "Teo hat da gearbeitet."]
      : p.cam === "kowalski" ? ["Meine Straße. Aber von keiner Kamera, die ich kenne."] : ["Ein Bild von vielen. Alle schlafen darin."],
    use: p.cam === "cam33" ? [{ if: "day>8", then: IN_33, else: ["Da will ich hin. Aber ich komm nicht hin.", "Ich treib nur."] }]
      : p.cam === "kowalski" ? IN_STREET : ["Da drin ist keiner, den ich suche."] };
}
Cutaway.room("traum", { ...ROOM, name: "Traum", dream: "traum_raum", hotspots });
Cutaway.room("traum_tunnel", { ...ROOM, name: "Traum", dream: "traum_tunnel" });
Cutaway.room("traum_cam33", { ...ROOM, name: "CAM 33", dream: "traum_cam33", hotspots: {
  teo: { name: "Teo", poly: C33.teoPoly, look: ["Teo, auf dem Rand. Die Beine über dem Schacht.", "Hinterm linken Ohr das Pflaster. Es klopft im Takt."] } } });
// the first night's rooms: what is said in them is the chapter's (game/kapitel3.js); here only where they can be clicked
const [fx0, fy0, fx1, fy1] = [A.kowalski.juno[0] - 9, A.kowalski.juno[1] - 44, A.kowalski.juno[0] + 9, A.kowalski.juno[1] + 1];
Cutaway.room("traum_kowalski", { ...ROOM, name: "Kowalski-Straße", dream: "traum_kowalski", hotspots: {
  selbst: { name: "Die im gelben Mantel", poly: [fx0 + 3, fy0, fx1 - 3, fy0, fx1, fy0 + 14, fx1, fy1, fx0, fy1, fx0, fy0 + 14],
    look: "Eine im gelben Mantel, vor dem Kessel-Block." } } });
Cutaway.room("traum_cam31", { ...ROOM, name: "CAM 31", dream: "traum_cam31" });
const [tx0, ty0, tx1, ty1] = TEO_BED, [rx0, ry0, rx1, ry1] = RAYA_BED;
// the second night: the beds can be read (Raya's with her name, game/kapitel3_tochter.js), and the light above leads back to the pictures
Cutaway.room("traum_station", { ...ROOM, name: "Station 5-Mitte", dream: "traum_station", hotspots: {
  teo_bett: { name: "T. Reyes", poly: [tx0, ty0, tx1, ty0, tx1, ty1, tx0, ty1], look: "Hier liegt einer von vielen. Auf dem Schild steht REYES." },
  raya_bett: { name: "Bett", poly: [rx0, ry0, rx1, ry0, rx1, ry1, rx0, ry1], if: "day>8" },
  zurueck: { name: "Zurück zu den Bildern", rect: [0, 0, W, 22], if: "day>8", look: "Oben ist ein Licht. Da geht's zurück zu den Bildern.",
    use: [{ sfx: "traum_blitz" }, { dream: "flash", ms: 1800, ease: "out", wait: false }, { goto: "traum", transition: false }, { wait: 1200 }] } } });
})();
