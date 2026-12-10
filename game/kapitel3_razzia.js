// Nagiwa: Chapter 3's raid (docs/kapitel3-design.md §3.8, H6.7a), right after decision 3 in the second dream night. A chain like the
// ends of Chapter 1 and 2, branching only on moth_student, and always won: no fight, no timing (story §10).
//   with Motte's warning   the picture of code tears, EVI breaks in large ("Juno! Motte sagt, sie kommen! Die Treppe!"); Juno wakes
//                          before the door breaks and goes out of the window without haste; on the ledge she hears the door go
//   without it             she wakes as the door breaks: the leader in the frame in the hall's light, one of his men in the room; she
//                          is at the window before she thinks
// Both go on over the ledge and up the ladder. The flat and the ledge are rooms of their own for the chain (as Chapter 1's end has
// flat_danach), so nothing else can be clicked on the way. The fire, the raw EVI and the roof come after (H6.7b, H6.7c); a stand-in
// ends the chapter at the ladder until then.
"use strict";

(function () {
const AF = Nagiwa.at.flat, AS = Nagiwa.at.sims, AR = Nagiwa.at.razzia;
const [ALARM, FROM] = Cutaway.i18n.declare("razzia", ["Juno! Motte sagt, sie kommen! Die Treppe!", "Motte"]);

// ---- the two who come in without the warning: the leader and one of his men, as on Kowalski Street (art/characters/quiet.px.js)
const MAN = { idle: { se: "quiet_b_idle_se", ne: "quiet_b_idle_ne" } }, LEADER = { idle: { se: "quiet_a_idle_se", ne: "quiet_a_idle_ne" } };
for (const [id, costume, look] of /** @type {[string, any, string[]][]} */ ([
  ["razzia_chef", LEADER, ["Der mit den Schlitzen in der Maske. Der von der Straße."]],
  ["razzia_mann", MAN, ["Einer in Weiß. In meiner Wohnung."]],
])) Cutaway.actor(id, { name: "In Weiß", color: "#f0f0f0", lit: false, costume, look, talk: ["Nein."] });

// ---- the flat for the raid: the flat's picture and light, only the window to click
Cutaway.room("flat_razzia", { name: "Junos Wohnung", background: "flat_bg", walk: AF.walk, holes: AF.holes,
  props: [...AF.props, { id: "tuer_auf", image: "mock_razzia_tuer", at: AR.doorAt, anchor: [0, 0], baseline: 0, if: "!moth_student" }],
  light: { ambient: 0.38, color: "#8a9cff", lamps: AF.lamps.map((/** @type {any} */ { bake, ...lamp }) => lamp) },
  ambience: ["deck_fans", "rain_glass"], music: { stop: true },
  hotspots: {
    window: { name: "Fenster", poly: AF.windowPoly, walkTo: AF.window, face: "ne",
      look: [{ if: "moth_student", then: ["Das Fenster. Wie mit Teo, aufs Dach."], else: ["Das Fenster. Sonst ist da nichts mehr."] }],
      use: [
        { if: "window_open", then: ["Es ist noch offen."],
          else: [{ if: "moth_student", then: ["Der Riegel klemmt. Ich drück, bis er nachgibt."],
            else: [{ sfx: "glas_bricht" }, "Kein Riegel. Keine Zeit."] }] },
        { goto: "sims_flucht", at: AS.window, face: "se" },
        // with the warning the door goes only now, behind her
        { if: "moth_student", then: [{ wait: 700 }, { sfx: "tuer_bricht" }, { wait: 500 }, "Da sind sie. Genau jetzt."] },
      ] },
  } });

// ---- the ledge for the raid: the ledge's picture, its moving parts and light; only the ladder up
const S = Cutaway.room.get("sims");
Cutaway.room("sims_flucht", { name: "Der Sims", background: "sims_bg", walk: AS.walk, props: S.props, light: S.light, fx: S.fx,
  ambience: ["city_far", "neon_buzz", { sfx: "feed_rain", gain: 0.8 }], music: { stop: true },
  hotspots: {
    ladder: { name: "Leiter", rect: AS.ladderRect, walkTo: AS.ladder, face: "ne", if: "!ladder_down",
      look: "Die Leiter hängt zwei Meter zu hoch. Wie immer.",
      use: ["Zwei Meter zu hoch.", "Dann eben springen.", { sfx: "steps_metal" }, ...UP()] },
    ladder_low: { name: "Leiter", rect: AS.ladderLowRect, walkTo: AS.ladder, face: "ne", if: "ladder_down",
      look: "Die Leiter hängt unten. Gut, dass ich sie runtergeholt hab.",
      use: ["Nicht runterschauen.", { sfx: "steps_metal" }, ...UP()] },
  } });
// up the ladder: the rest of the chapter is still to be built (H6.7b, H6.7c); a stand-in ends it here
function UP() {
  return [{ wait: 600 }, { music: { stop: true, fade: 2 } }, { fade: "out", ms: 1500 }, { end: "Kapitel 3: Lull (wird gebaut)" }];
}

// ---- after decision 3, in the data room (game/kapitel3.js, the hotspot teo in traum_cam33): the raid begins
const WAKE_INTO = [
  { music: { stop: true, fade: 1 } }, { sfx: "traum_fall" },
  { dream: "out", ms: 1400, ease: "in" },
  { fade: "out", ms: 0 },
  { unset: "dreaming" },
];
Cutaway.room.get("traum_cam33").hotspots.teo.use.push(
  { wait: 900 },
  { if: "moth_student", then: [
    // Motte on his bench saw them come up the stairs, and his Tideboy knows the pocket deck since the backup: EVI tears her out
    { sfx: "glitch" }, { dream_tear: true }, { wait: 1100 },
    { evi: "besorgt" }, { sfx: "evi_alarm" }, { evi_alarm: ALARM, from: FROM }, { wait: 3400 }, { evi_alarm: false },
    ...WAKE_INTO,
    { goto: "flat_razzia", at: AF.bed, face: "se", transition: false },
    { fade: "in", ms: 600 },
    "Die Treppe. Vierzehn Stockwerke, dann sind sie hier.",
    "Ich hab ein paar Minuten. Nicht mehr.",
  ], else: [
    // she wakes as the door goes: the leader in the frame, one of his men already in, white masks in the deck's light
    ...WAKE_INTO,
    { place: "razzia_chef", room: "flat_razzia", at: AR.chef, face: "se" },
    { place: "razzia_mann", room: "flat_razzia", at: AR.mann, face: "se" },
    { goto: "flat_razzia", at: AR.juno, face: "ne", transition: false },
    { sfx: "tuer_bricht" },
    { fade: "in", ms: 200 },
    { wait: 700 },
    "Weiße Masken. In meiner Wohnung.",
    "Ich bin am Fenster, bevor ich denke.",
  ] },
);

// ---- hints: every state on the way has one; before the chapter's own (an act's hints are set at once)
Cutaway.hints([
  { if: ["at:juno=flat_razzia", "moth_student"], about: ["window"],
    text: ["Vierzehn Stockwerke. Das dauert, aber nicht lange.", "Raus wie mit Teo: übers Dach.", "Raus durchs Fenster."] },
  { if: "at:juno=flat_razzia", about: ["window"],
    text: ["Die Tür ist hin.", "Es bleibt nur ein Weg.", "Raus durchs Fenster."] },
  { if: "at:juno=sims_flucht", about: ["ladder", "ladder_low"],
    text: ["Hier bleibt keiner stehen.", "Nach oben. Aufs Dach.", "Die Leiter hoch."] },
  ...Nagiwa.k3Hints,
], { act: "kapitel3" });
})();
