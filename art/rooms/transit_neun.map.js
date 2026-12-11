// transit_neun: the checkpoint at the foot of the Transitachse (docs/kapitel3-design.md §3.3, §9.2), as a map (art/lib/isomap.js has the
// format), made by tools/new-room.mjs. Every length in meters. BLOCKS (art/kit/transit_neun.kit.px.js), on the lines of the long hall the
// user approved (art/mockups/transit_neun_blocks.px.js, scene transit_neun_lang; docs/mockups/transit_neun_lang_x1.png, 2026-11-24):
// 24 x 7 m, the walls 7 m high, bigger than the screen both ways, scrolling right. In through the glass doors in the left back wall (the
// street's), the first check right behind them: four gates, cyan for a permit, red for none, the guard's booth. With a permit the narrow
// lane behind a glass wall along the right back wall (the tower's) to the arches and the tubes; without, the waiting hall: rows of
// benches, at its far end the application counters behind posts and a belt. Who waits changes by the day and the hour: the props whose id
// begins with a group's letter (game/rooms/transit_neun.js says when each is there): a 18:00-20:00, b 20:00-23:00, c from 23:00,
// w Wednesday until 23:00, l in the lane until 23:00; board_<day>_<a|b> the board's numbers.
"use strict";

(function () {
  const U = 24, V = 7, WH = 7, GL = 2.2
  const nu = U / 0.5, nv = V / 0.5
  // the benches: three rows, four each
  const BENCH_U = [5, 7.6, 10.2, 12.8], BENCH_V = [3.4, 4.9, 6.3]
  const benches = BENCH_V.flatMap((v, r) => BENCH_U.map((u, c) => ({ id: `bench${r}${c}`, kit: "tn_bench", at: [u, v], foot: [2.2, 0.5], h: 0.45 })))
  // a place on a bench: row r, bench c, seat s (0..2); who sits there stands as a prop in front of the bench (its feet on the floor),
  // drawn sitting on it (the kit's figure takes the bench's v)
  const seat = (r, c, s) => ({ u: BENCH_U[c] + 0.25 + s * 0.7, bench: BENCH_V[r] })
  // who waits: [id, kit pose, at, options] (pose: sit, sleep, stand; the options go to the kit's figure)
  const P = (id, pose, at, o = {}) => at.bench !== undefined
    ? { id, kit: "tn_person", at: [at.u, at.bench + 0.5], foot: [0.4, 0.3], h: 1.3, block: false, pose, bench: at.bench, ...o }
    : { id, kit: "tn_person", at, foot: [0.4, 0.35], h: 1.75, block: false, pose, ...o }
  const people = [
    // a: after the day shift, the most of them: workers from the pumps with their papers, a mother with her child, an old man with a case
    P("a_w1", "sit", seat(0, 0, 0), { coat: "4", paper: true }), P("a_w2", "sit", seat(0, 0, 2), { coat: "g", paper: true }),
    P("a_w3", "sit", seat(0, 2, 1), { coat: "5", paper: true }), P("a_w4", "sit", seat(1, 1, 0), { coat: "3" }),
    P("a_w5", "sit", seat(1, 3, 2), { coat: "4", paper: true }), P("a_w6", "sleep", seat(2, 0, 1), { coat: "g" }),
    P("a_w7", "sit", seat(2, 2, 0), { coat: "5", paper: true }), P("a_w8", "sit", seat(2, 3, 1), { coat: "3" }),
    P("a_mother", "sit", seat(1, 2, 1), { coat: "u" }), P("a_child", "sit", seat(1, 2, 2), { coat: "U", small: true }),
    P("a_old", "sit", seat(0, 3, 0), { coat: "2", case: true }),
    P("a_q1", "stand", [21.3, 4.45], { coat: "4", paper: true }), P("a_q2", "stand", [20.2, 4.5], { coat: "5" }),
    // b: numbers called, the hall emptying; one at a counter, one coming back
    P("b_w1", "sit", seat(0, 1, 1), { coat: "4", paper: true }), P("b_w2", "sit", seat(1, 0, 2), { coat: "g" }),
    P("b_w3", "sleep", seat(2, 1, 0), { coat: "3" }), P("b_old", "sit", seat(0, 3, 0), { coat: "2", case: true }),
    P("b_counter", "stand", [20.4, 4.4], { coat: "5", paper: true }), P("b_back", "stand", [15.6, 4.4], { coat: "4", paper: true, away: true }),
    // c: those who stay the night, asleep on Lull, and the cleaning robot
    P("c_s1", "sleep", seat(0, 1, 0), { coat: "4" }), P("c_s2", "sleep", seat(1, 2, 2), { coat: "g" }), P("c_s3", "sleep", seat(2, 3, 1), { coat: "3" }),
    { id: "c_robot", kit: "tn_robot", at: [14.6, 5.6], foot: [0.5, 0.5], h: 0.5, block: false },
    // w: Wednesday, after the news of the new station: sleepers' relatives, come to ask for a visit; a woman with a photo
    P("w_photo", "stand", [17.1, 4.6], { coat: "n", photo: true }), P("w_rel1", "sit", seat(0, 2, 0), { coat: "u" }), P("w_rel2", "sit", seat(0, 2, 2), { coat: "2" }),
    // l: in the lane behind the glass, with a permit
    P("l_p1", "stand", [9.5, 1.1], { coat: "4", permit: true, case: true }), P("l_p2", "stand", [14.4, 0.45], { coat: "5", permit: true }),
    // the guard at the arches, in the lane (Morrow's thread: game/kapitel3_tochter.js)
    { id: "l_guard", kit: "tn_guard", at: [16.3, 0.35], foot: [0.4, 0.3], h: 1.8, block: false },
  ]

  ISO_MAPS.transit_neun = {
    size: [U, V], cell: 0.5, at: [232, 140], screen: [1008, 650], margin: 0.2,
    // "p" the hall's tiles, "l" the permit lane's (its cyan stripe)
    floor: Array.from({ length: nv }, (_, j) => Array.from({ length: nu }, (_, i) => (j < GL / 0.5 && i >= 3.5 / 0.5 ? "l" : "p")).join("")),
    walls: [
      { from: [0, 0], to: [U, 0], h: WH, kit: "transit_neun_wall" },        // 0: the right back wall, the tower's
      { from: [0, 0], to: [0, V], h: WH, kit: "transit_neun_wall" },        // 1: the left back wall, the street's
      { from: [0, V], to: [U, V], h: WH, kit: "transit_neun_wall", stub: true },
      { from: [U, 0], to: [U, V], h: WH, kit: "transit_neun_wall", stub: true },
    ],
    openings: [
      { id: "doors", wall: 1, from: 3.4, to: 6.2, h: [0, 2.8], kit: "tn_doors" },
      { id: "tube1", wall: 0, from: 17.0, to: 19.2, h: [0, WH], kit: "tn_tube", lift: true },
      { id: "tube2", wall: 0, from: 20.2, to: 22.4, h: [0, WH], kit: "tn_tube" },
      { id: "ringsign", wall: 0, from: 10, to: 16.6, h: [3.0, 3.6], kit: "tn_band" },
      { id: "ad", wall: 0, from: 4.5, to: 8.5, h: [3.8, 6.4], kit: "tn_ad" },
      { id: "board", wall: 0, from: 10, to: 15, h: [4.0, 6.4], kit: "tn_board" },
    ],
    // where Juno may not walk: behind the booth, the gates' posts, the lane behind the glass, behind the counters
    nowalk: [
      [0, 0, 3.2, 2.0], [3.2, 0, 0.3, 2.85], [3.2, 3.65, 0.3, 0.6], [3.2, 5.05, 0.3, 0.6], [3.2, 6.45, 0.3, 0.55],
      [3.5, 0, 20.5, GL + 0.1], [16.4, 0, 7.6, 3.35],
    ],
    props: [
      { id: "booth", kit: "tn_booth", at: [0.4, 0.3], foot: [1.6, 1.4], h: 1.1 },
      ...[[1.0, "cyan"], [2.6, "red"], [4.0, "red"], [5.4, "red"]].map(([v, light], i) => ({ id: `gate${i + 1}`, kit: "tn_gate", at: [3.2, v], foot: [0.3, 1.3], h: 2.1, block: false, light })),
      { id: "permit", kit: "tn_permit", at: [3.52, 4.25], foot: [0.05, 0.1], h: 2.9, block: false },
      // Nagi·wa's camera over the first check, on the sign's arm: CAM 09 (game/kapitel3_tochter.js)
      { id: "kamera", kit: "tn_cam", at: [3.53, 4.25], foot: [0.05, 0.1], h: 3.3, block: false },
      { id: "glass", kit: "tn_glass", at: [3.6, GL - 0.05], foot: [12.8, 0.1], h: 2.6 },
      ...[[17.0, 19.2], [20.2, 22.4]].map(([a, b], i) => ({ id: `arch${i + 1}`, kit: "tn_arch", at: [a + 0.3, 0.8], foot: [b - a - 0.6, 0.3], h: 2.8 })),
      ...[17.6, 19.6, 21.6].map((u, i) => ({ id: `counter${i + 1}`, kit: "tn_counter", at: [u, 3.3], foot: [1.6, 0.7], h: 1.6 })),
      ...[17.6, 19.6, 21.6].map((u, i) => ({ id: `guard${i + 1}`, kit: "tn_guard", at: [u + 0.6, 2.75], foot: [0.4, 0.3], h: 1.8, block: false })),
      { id: "belt", kit: "tn_belt", at: [17.4, 4.95], foot: [6.0, 0.1], h: 1.0 },
      ...benches,
      ...people,
      ...[["8", "a"], ["8", "b"], ["9", "a"], ["9", "b"]].map(([d, t]) => ({ id: `board_${d}_${t}`, kit: "tn_numbers", at: [10, 0.02], foot: [5, 0.05], h: 6.4, block: false, day: d, part: t })),
    ],
    spots: {
      arrive: [0.7, 4.8, "se"], doors: [0.4, 4.8, "nw"],
      gate: [2.7, 4.65, "se"], counter: [18.4, 4.45, "ne"], wache: [18.4, 2.9, "sw"],
      booth: [2.4, 2.4, "nw"], glass: [9.0, 2.6, "ne"], tubes: [16.0, 2.6, "ne"],
      mother: [11.1, 4.55, "sw"], old: [13.1, 4.2, "ne"], sleeper: [11.8, 4.55, "sw"], robot: [14.0, 5.9, "se"], photo: [16.5, 4.7, "se"],
      bench: [13.9, 4.45, "sw"], belt: [16.9, 4.45, "se"],
      // Morrow on Tuesday at 20:00, in the lane behind the glass: from where she is first seen, to the guard at the arch, into the lift
      morrowFrom: [12.3, 1.1, "se"], morrowArch: [16.9, 1.1, "ne"], morrowLift: [18.1, 0.3, "ne"], kamera: [2.6, 3.9, "ne"],
    },
    lights: [
      // the hall's cold light from far up, the red of the first check, the lane's cyan and the tubes'
      { id: "hall1", at: [5, 4.5, 6.5], r: 220, power: 0.7, color: "#c8d8f0", bake: { family: "cold", reach: 8, power: 0.8 } },
      { id: "hall2", at: [12, 4.5, 6.5], r: 220, power: 0.7, color: "#c8d8f0", bake: { family: "cold", reach: 8, power: 0.8 } },
      { id: "hall3", at: [19.5, 4.5, 6.5], r: 220, power: 0.7, color: "#c8d8f0", bake: { family: "cold", reach: 8, power: 0.8 } },
      { id: "gates", at: [3.4, 4.2, 2.1], r: 90, power: 0.8, color: "#ff3a3a", bake: { reach: 2.6, power: 1.0 } },
      { id: "lane", at: [10, 1.1, 2.4], r: 120, power: 0.6, color: "#62def0", bake: { reach: 4, power: 0.9 } },
      { id: "tubes", at: [19.7, 0.4, 2.6], r: 150, power: 0.8, color: "#62def0", bake: { reach: 4.5, power: 1.1 } },
      { id: "doors", at: [0.3, 4.8, 2.2], r: 80, power: 0.5, color: "#62def0", bake: { reach: 2.4, power: 0.8 } },
    ],
  }
})();
