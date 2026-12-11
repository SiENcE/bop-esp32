// Nagiwa: Chapter 3's raid (docs/kapitel3-design.md §3.8, §3.9, H6.7), right after decision 3 in the second dream night. The Quiet come for
// Juno's deck, where everything is (the user, 2026-12-11): they take it, then burn the rest. Always won: no fight, no timing (story §10).
//   with Motte's warning   the picture of code tears, EVI breaks in large ("Juno! Motte sagt, sie kommen! Die Treppe!"); Juno wakes
//                          a few minutes ahead of them and may still wipe the deck (the clips and the chats: deck_wiped, for Chapter 4,
//                          so the Quiet take an empty box); the door is theirs, the only way is the window, and as she climbs out they
//                          open the door behind her
//   without it             she wakes as the door breaks: the leader in the frame in the hall's light, one of his men in the room; she
//                          is out of the window before she thinks, and play goes on only on the ledge
// The window opens with the prologue's ID in its gap, as it always has, or is broken open without it. There is no way back in from the
// ledge. The flat and the ledge are rooms of their own for the chain (as Chapter 1's end has flat_danach), so nothing else can be
// clicked on the way. On the ledge she looks back: the deck's glow goes out as they unplug it, then her flat burns. Up the ladder, the
// raw EVI on the pocket deck and Juno on her place on the roof end the chapter (H6.7c), with the card for Chapter 4 (not built yet).
//   deck_wiped   Juno wiped the deck before the Quiet took it (only with the warning); it goes on to Chapter 4
//   sims_brand   the window from the ledge: aus (the deck unplugged), brennt (the flat on fire); the chain's own, left behind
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

// ---- on the ledge (its enter script: the ledge is only ever reached out of the window): with the warning the door goes behind her
// as she climbs out; then, a few steps away, she looks back: the deck goes dark, then her flat burns (§3.9); her two lines and a pause
const FIRE = [
  { if: "moth_student", then: [{ wait: 700 }, { sfx: "tuer_bricht" }, { wait: 500 }, "Hinter mir geht die Tür auf. Genau jetzt."] },
  { walk: "juno", to: AS.sign }, { face: "nw" }, { wait: 500 },
  { set: "sims_brand", value: "aus" }, { sfx: "glitch" }, { play: "fenster_aus", anim: "sims_fenster_aus" },
  "Sie ziehen das Deck ab.",
  { wait: 900 },
  { set: "sims_brand", value: "brennt" }, { sfx: "feuer" }, { play: "fenster_brand", anim: "sims_brand_an" },
  { play: "fenster_brand", anim: "sims_brand", loop: true, wait: false },
  { wait: 1500 },
  "Nein ... bitte nicht.",
  "Da drin ist alles, was ich hab.",
  { wait: 2500 },
];
// ---- out of the window: with the ID in the gap as always, or broken open; then the ledge
const OUT = [
  { if: "window_open", then: ["Es ist noch offen."],
    else: [{ if: "has:ausweis", then: ["Der Ausweis in den Spalt und hoch.", "Klick."],
      else: [{ sfx: "glas_bricht" }, "Kein Ausweis, keine Zeit. Dann eben so."] }] },
  { goto: "sims_flucht", at: AS.window, face: "se" },
];
// ---- wiping the deck (with the warning): never by accident, so a choice; what she wipes is what the Quiet would read
Cutaway.dialog("k3_loeschen", { main: [
  { text: "Alles löschen.", silent: true, goto: "end", then: [{ set: "deck_wiped" }, { sfx: "type" }, "Die Clips. Alle markieren und weg.",
    { sfx: "type" }, "Die Chats. Alle, mit denen ich je geschrieben hab. Weg.", "Jetzt holen die sich einen leeren Kasten."] },
  { text: "Keine Zeit.", silent: true, goto: "end", then: ["Keine Zeit. Raus hier."] },
] });

// ---- the flat for the raid: the flat's picture and light; with the warning the deck, the door and the window to click
Cutaway.room("flat_razzia", { name: "Junos Wohnung", background: "flat_bg", walk: AF.walk, holes: AF.holes,
  props: [...AF.props, { id: "tuer_auf", image: "mock_razzia_tuer", at: AR.doorAt, anchor: [0, 0], baseline: 0, if: "!moth_student" }],
  light: { ambient: 0.38, color: "#8a9cff", lamps: AF.lamps.map((/** @type {any} */ { bake, ...lamp }) => lamp) },
  ambience: ["deck_fans", "rain_glass"], music: { stop: true },
  hotspots: {
    window: { name: "Fenster", poly: AF.windowPoly, walkTo: AF.window, face: "ne",
      look: "Das Fenster. Wie mit Teo, aufs Dach.",
      // as she climbs out, they open the door behind her (on the ledge: its enter script)
      use: OUT },
    door: { name: "Tür", poly: AF.doorPoly, walkTo: AF.door, face: "nw",
      look: "Da kommen sie gerade hoch.", use: ["Da kommen sie gerade hoch. Da raus geht's nicht mehr."] },
    deck: { name: "Deck", poly: AF.deckPoly, walkTo: AF.deck, face: "ne",
      look: [{ if: "deck_wiped", then: ["Leer. Nur noch ein Kasten mit Licht."], else: ["Da ist alles drauf. Meine Clips, meine Leute."] }],
      use: [{ if: "deck_wiped", then: ["Da ist nichts mehr drauf."], else: [{ dialog: "k3_loeschen" }] }] },
  } });

// ---- the ledge for the raid: the ledge's picture, its moving parts and light; only the ladder up. Behind her the Quiet unplug the deck
// (its glow inside breaking up and going out, a white mask passing behind the glass) and set the flat on fire (sims_brand, the
// chain's own: aus, then brennt): the window's pictures over the wall's (art/rooms/sims.px.js), the deck's cyan lamp out, the fire's
// breathing in its place
const S = Cutaway.room.get("sims");
const LAMPS = S.light.lamps.map((/** @type {any} */ l) => l.id === "lamp2" ? { ...l, if: "!sims_brand" } : l.id === "lamp1" ? { ...l, if: "sims_brand!=brennt" } : l);
Cutaway.room("sims_flucht", { name: "Der Sims", background: "sims_bg", walk: AS.walk, fx: S.fx,
  props: [...S.props,
    { id: "fenster_aus", image: "sims_fenster_dunkel", at: AS.fensterAt, anchor: [0, 0], baseline: 0, if: "sims_brand=aus" },
    { id: "fenster_brand", image: "sims_brand", at: AS.brandAt, anchor: [0, 0], baseline: 0, if: "sims_brand=brennt" }],
  light: { ...S.light, lamps: [...LAMPS, { id: "brand", at: [60, 104], r: 110, power: 1.1, color: "#ff8a3a", flicker: 0.22, if: "sims_brand=brennt" }] },
  ambience: ["city_far", "neon_buzz", { sfx: "feed_rain", gain: 0.8 }], music: { stop: true },
  enter: [{ if: "!sims_brand", then: FIRE }],
  hotspots: {
    ladder: { name: "Leiter", rect: AS.ladderRect, walkTo: AS.ladder, face: "ne", if: "!ladder_down",
      look: "Die Leiter hängt zwei Meter zu hoch. Wie immer.",
      use: ["Zwei Meter zu hoch.", "Dann eben springen.", { sfx: "steps_metal" }, ...UP()] },
    ladder_low: { name: "Leiter", rect: AS.ladderLowRect, walkTo: AS.ladder, face: "ne", if: "ladder_down",
      look: "Die Leiter hängt unten. Gut, dass ich sie runtergeholt hab.",
      use: ["Nicht runterschauen.", { sfx: "steps_metal" }, ...UP()] },
  } });
// up the ladder and the chapter's end (§3.9, H6.7c): on the roof, after a pause in which nothing comes, the raw EVI out of the bag on the
// pocket deck (evi_trust's first task: what she still knows of Juno), then Juno on her place from the photo, the place beside her empty,
// her window burning under the parapet; the card. Chapter 4 is not built: the card ends the game there for now
function UP() {
  return [
    { wait: 400 }, { fade: "out", ms: 900 },
    { goto: "taschendeck", transition: false }, { fade: "in", ms: 900 },
    { wait: 1800 },
    { sfx: "glitch" },
    { say: "evi_roh", text: "J-Juno. Hier ist es ... eng." },
    { say: "evi_roh", text: "Ich hab ... nicht alles mitgen-" },
    { if: "evi_trust>0", then: [{ say: "evi_roh", text: "Das Buch ist weg. Die Clips auch." }, { say: "evi_roh", text: "Aber dich kenn ich noch." }],
      else: [{ say: "evi_roh", text: "Ich weiß nicht mehr, was ich weiß." }] },
    { wait: 1200 }, { fade: "out", ms: 1400 },
    { goto: "dach_ende", transition: false }, { fade: "in", ms: 2000 },
    { wait: 6000 },
    { music: { stop: true, fade: 3 } }, { fade: "out", ms: 3000 },
    { end: "Kapitel 4: Die Quiet (wird gebaut)" },
  ];
}
// the two pictures of the end, only looked at: the pocket deck close, and her place on the roof with the fire below
Cutaway.room("taschendeck", { name: "Das Taschen-Deck", background: "deck_tasche", observe: true, buttons: false,
  props: [{ id: "evi", image: "evi_roh", at: Nagiwa.at.taschendeck.evi, anchor: [0, 0], baseline: 1 }],
  ambience: ["city_far", { sfx: "feed_rain", gain: 0.6 }], music: { stop: true }, hotspots: {} });
Cutaway.room("dach_ende", { name: "Unser Platz", background: "dach_heute_brand", observe: true, lines: "bottom", buttons: false,
  ambience: ["city_far", { sfx: "feed_rain", gain: 0.5 }], music: { theme: "memory", fade: 3 }, hotspots: {} });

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
    ...OUT,
  ] },
);

// ---- hints: every state on the way has one; before the chapter's own (an act's hints are set at once)
Cutaway.hints([
  { if: "at:juno=flat_razzia", about: ["window", "deck", "door"],
    text: ["Vierzehn Stockwerke. Ein paar Minuten hast du.", "Auf dem Deck ist alles, was die suchen. Und raus geht's nur wie mit Teo.", "Raus durchs Fenster."] },
  { if: "at:juno=sims_flucht", about: ["ladder", "ladder_low"],
    text: ["Hier bleibt keiner stehen.", "Nach oben. Aufs Dach.", "Die Leiter hoch."] },
  ...Nagiwa.k3Hints,
], { act: "kapitel3" });
})();
