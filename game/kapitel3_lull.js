// Nagiwa: Chapter 3, OBS-4 and Lull (docs/kapitel3-design.md §3.4, §3.5; step H6.4 of docs/PLAN.md). Before the first dream night Juno
// needs two things, in either order, on Tuesday:
//   know_obs4  at the deck, PRÜFEN lays the head of Ines' protocols over her old observer's handbook in the CACHE: the firmware's line
//              and the handbook's protocol are the same, OBS-4, only without the wake layer. So she can take Lull and stay awake in it
//   lull       a card of patches: free from Marit at the clinic (from seven, and she sees the implant), or grey from Sable for 100
// The bed takes both (game/kapitel3.js). Lull without know_obs4 she takes along but doesn't stick on: a reason in the world, not a click.
"use strict";

(function () {
const t = Nagiwa.t;
const E = (/** @type {string} */ text) => ({ say: "evi", text });

// ---- the item, and Sable's line in the Kassenbuch
Cutaway.item("lull", { name: "Lull", icon: "inv_lull",
  look: ["Eine Karte Lull. Ein Pflaster hinters Ohr, und man schläft.", "Auf der Rückseite steht klein: NOT FOR USE OVER 4 HOURS."] });
Nagiwa.ledger.sable_lull = { to: "SABLE", what: { paid: "Lull, grau" }, chits: { paid: -100 } };

// ---- OBS-4: the protocols' head and the handbook, two pieces of text laid over each other. Each row is the protocols' (0) or the
// handbook's (1); a row with a key is set on the colon. One row is both: there the two say the same, and that is the find
const ROWS = /** @type {{who: 0 | 1 | 2, key?: string, keys?: string[], v: string}[]} */ ([
  { who: 0, v: "INES CALDER // REM" },
  { who: 1, v: "ZIVILE BEOBACHTUNG" },
  { who: 0, key: "SECTOR:", v: "LOWER NINTH" },
  { who: 1, key: "SITZ:", v: "HINTER DEM OHR" },
  { who: 2, keys: ["FIRMWARE:", "PROTOKOLL:"], v: "OBS-4" },
  { who: 0, key: "WAKE LAYER:", v: "REMOVED" },
  { who: 1, key: "WACH-EBENE:", v: "AKTIV" },
  { who: 0, key: "SYNC:", v: "0.98" },
  { who: 1, key: "HANDSHAKE:", v: "ANLAGE C" },
]);
Cutaway.i18n.declare("deck", ["OBS-4", "PROTOKOLLE", "HANDBUCH", ...ROWS.flatMap((r) => [r.v, ...(r.key ? [r.key] : r.keys ?? [])])]);
// where the rows stand: laid over, every row in its place; alone, a piece's own rows one under the other
const OVER = { colon: 84, top: 13, step: 9 }, ALONE = { colon: 48, top: 13, step: 10 };
const INK = ["#8ef5d8", "#eea040"];                             // the protocols on a screen, the handbook in print

/** @param {CanvasRenderingContext2D} ctx @param {0 | 1 | 2} which @param {number} x @param {number} y @param {number} w @param {number} h */
function picture(ctx, which, x, y, w, h) {
  const G = Nagiwa.deckDraw;
  G.rect(ctx, "#2f3e5a", x, y, w, h); G.rect(ctx, "#0a1020", x + 1, y + 1, w - 2, h - 2);
  const at = which === 2 ? OVER : ALONE, rows = which === 2 ? ROWS : ROWS.filter((r) => r.who === which || r.who === 2);
  rows.forEach((r, i) => {
    const ry = y + at.top + i * at.step, cx = x + at.colon;
    if (r.who === 2) {
      // both pieces have this row: each its own word before the colon, the same after it
      const keys = which === 2 ? [0, 1] : [which];
      for (const k of keys) G.small(ctx, t(/** @type {string[]} */ (r.keys)[k]), cx, ry, INK[k], "right");
      if (which === 2) {
        G.rect(ctx, "#123c4e", cx + 2, ry - 2, 24, 9);
        G.small(ctx, t(r.v), cx + 4, ry, "#ffffff");
      } else G.small(ctx, t(r.v), cx + 4, ry, INK[which]);
      return;
    }
    const ink = INK[r.who];
    if (r.key) { G.small(ctx, t(r.key), cx, ry, ink, "right"); G.small(ctx, t(r.v), cx + 4, ry, ink); }
    else G.small(ctx, t(r.v), x + w / 2, ry, ink, "center");
  });
}
const SPOT = [OVER.colon + 14, OVER.top + ROWS.findIndex((r) => r.who === 2) * OVER.step + 2];

Nagiwa.checks.obs4 = { kind: "layers", title: "OBS-4", if: ["day>7", "cache_note_obs_handbook"], done: "know_obs4", clip: "",
  lanes: ["PROTOKOLLE", "HANDBUCH"], name: "OBS-4", spots: [SPOT], picture,
  alone: ["Lauter Kennungen. Für sich sagt mir das nichts."],
  laid: ["Ich leg den Kopf der Protokolle über mein Handbuch.", "Eine Zeile liegt genau auf der anderen."],
  miss: ["Das liegt nur übereinander. Es passt nicht."],
  found: [
    "OBS-4. Das ist mein Protokoll.",
    "Lull ist mein Implantat. Nur ohne die Wach-Ebene.",
    { evi: "neugierig" }, E("Dann hast du dasselbe wie Teo? Nur wach?"),
    "Wenn ich Lull nehme und das hier wach bleibt, dann seh ich, was er sieht.",
    { set: "know_obs4" },
  ],
  again: ["OBS-4. Mein Protokoll, nur ohne die Wach-Ebene."] };

// the handbook in the CACHE opens it, while there is something to find (after that it only says what it is)
Nagiwa.deckParts.push((hs) => {
  const h = hs.cache_note_obs_handbook;
  if (h) h.use = [{ if: Nagiwa.checkAwake("obs4"), then: ["Ines' Protokolle haben oben einen Kopf. Den leg ich neben mein Handbuch.",
    { set: "deck_app", value: "pruef_obs4" }, { sfx: "type" }], else: h.use }];
});

// ---- Lull from Marit: free, from seven. She knows the false name, she has to look behind the ear this time, and she sees the implant
const M = (/** @type {string} */ text) => ({ say: "marit", text });
Nagiwa.talkTree("k3_marit", [
  ["„Ich kann nicht schlafen.“", [
    M("Name?"),
    "Ada Novak.",
    M("Ada Novak, nicht wahr?"),
    "Ja.",
    M("Diesmal muss ich hinters Ohr. Sonst sitzt das Pflaster nicht."),
    "Ich zieh die Kapuze runter. Sie beugt sich durch die Klappe im Glas.",
    "...",
    M("Da sitzt schon was."),
    "Ein altes. Das durfte ich behalten.",
    M("..."),
    M("Ich hab nichts gesehen."),
    { give: "lull" },
    M("Nicht länger als vier Stunden. Das sagen wir allen. Keiner hält sich dran."),
  ], undefined, "!has:lull"],
], "„Schon gut.“");
const pflegerin = Cutaway.room.get("klinik").hotspots.pflegerin;
pflegerin.use = [{ if: "day>7", then: [{ dialog: "k3_marit" }], else: pflegerin.use }];

// ---- Lull from Sable: her question stands with all of hers (game/sable.js), its line in the Kassenbuch above
})();
