// Nagiwa: the way home, the beginning of Chapter 2 (kapitel2-design §2.1), a draft to look at (the user's idea, 2026-12-01). After
// the night in cam31 Juno can't stand it in the flat; instead of her wandering through the Ninth (which the rooms can't tell), she
// sits on the roof at their old place and looks out, and the camera behind her flies forward over her head into the city (the
// user's correction of 2026-12-02: into it, not away). The music is Juno's theme gone quiet (game/music.js: "heimweg").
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
