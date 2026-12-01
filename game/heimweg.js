// Nagiwa: the way home, the beginning of Chapter 2 (kapitel2-design §2.1), a draft to look at (the user's idea, 2026-12-01). After
// the night in cam31 Juno can't stand it in the flat; instead of her wandering through the Ninth (which the rooms can't tell), she
// sits on the roof at their old place and looks out, and the view pulls back: first from her back to the whole roof's view, then out
// over the water until Nagi·wa stands whole in the picture. The music is Juno's theme gone quiet (game/music.js: "heimweg").
//   heimweg_dach   the roof's picture (dach_heute), close on her back at p 0, the whole view at p 1; the rain over it
//   intro_a2       the float over the sea (game/intro_sea.js), flown backwards: away from the city
"use strict";

(function () {
  const W = 320, H = 180, [FX, FY] = Nagiwa.at.dach_sitzen.juno, NEAR = 3.2;
  const DROPS = 46;

  Cutaway.room("heimweg_dach", { name: "Das Dach", color: "#06080f", float: "heimweg_dach",
    ambience: ["city_far", { sfx: "feed_rain", gain: 0.5 }] });

  /** the roof's picture at a zoom, the point FX,FY kept where it is on the screen */
  Nagiwa.intro.shots.heimweg_dach = (ctx, p, t) => {
    const a = Cutaway.assets.get("dach_heute"), f = a?.frames[0], img = f && Cutaway.assets.img(f.image ?? a.image);
    if (!img || !f) return;
    const e = p * p * (3 - 2 * p), s = NEAR + (1 - NEAR) * e;              // smooth at both ends
    const sw = W / s, sh = H / s, sx = FX - FX / s, sy = FY - FY / s;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, f.x + sx, f.y + sy, sw, sh, 0, 0, W, H);
    // the rain, near the eye: bigger and faster the closer the picture is
    ctx.fillStyle = "rgba(168, 184, 208, 0.45)";
    const { rnd } = Nagiwa.intro, len = Math.round(2 + s * 1.5), speed = 0.09 + s * 0.03;
    for (let i = 0; i < DROPS; i++) {
      const x = Math.floor(rnd(i, 1) * W), y = Math.floor((rnd(i, 2) * (H + 20) + t * speed * (0.8 + rnd(i, 3) * 0.4)) % (H + 20)) - 10;
      ctx.fillRect(x, y, 1, len);
    }
    ctx.restore();
  };
})();
