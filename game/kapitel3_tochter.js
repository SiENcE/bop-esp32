// Nagiwa: Chapter 3's thread of Morrow's daughter (docs/kapitel3-design.md §6.1, H6.9a), a thread of its own (off_tochter). On Tuesday at
// 20:00 Lt. Morrow goes up the permit lane in Transit 9 behind the glass, as every Tuesday; the guard at the arch: "Grüßen Sie Raya."
// Juno sees it in the hall itself, or through Nagi·wa's camera over the first check (CAM 09, her old access opens it, the user's choice
// of 2026-12-11), live or from its buffer that night. In the second dream night the station hangs in the room of pictures (the user's
// choice the same day): among its beds, with the name she finds Raya, who has seen her mother take the envelope in Jade Row every night
// and gives Juno the name only the two of them know.
//   know_raya    Juno has heard Raya's name (the hall, CAM 09 live or its buffer)
//   link_cam09   CAM 09 is on the deck (her old access, at the camera in the hall)
//   morrow_kind  Raya's message for her mother, "Kiesel sieht sie." (§6.1 M3); it goes on to Chapter 4
"use strict";

(function () {
const AT = Nagiwa.at.transit_neun, L = Nagiwa.layouts.transit_neun;
const OPEN = "!off_tochter";

// ---- where the lane's scene is seen: the hall's camera moves there, and CAM 09 frames the same (one place, one picture)
const VIEW = /** @type {[number, number]} */ ([520, 272]);
const onView = (/** @type {number[]} */ p) => /** @type {[number, number]} */ ([p[0] - VIEW[0], p[1] - VIEW[1]]);
// the guard at the arch: a voice, its line over the figure (the hall's prop l_guard) as both frames show it
const G = L.props.l_guard.at;
Cutaway.actor("tn_bogen", { name: "Wache", color: "#d8dee8", voice: { pitch: 44, range: 2, wave: "square", syllable: 80, speed: 1.0 },
  lineBox: { x: G[0] - VIEW[0], y: G[1] - VIEW[1] - 58, w: 170, align: "center" } });
const MO = (/** @type {string} */ text) => ({ say: "morrow", text });
const MC = (/** @type {string} */ text) => ({ say: "morrow_cam", text });
const B = (/** @type {string} */ text) => ({ say: "tn_bogen", text });

// ---- in the hall itself: the camera goes to the lane while she passes, and back to Juno
Cutaway.moment("morrow_halle", { room: "transit_neun", day: 8, from: "20:00", to: "20:15", if: OPEN, play: [
  { camera: VIEW, ms: 1600 },
  { place: "morrow", room: "transit_neun", at: AT.morrowFrom, face: "se" },
  "Hinter dem Glas kommt jemand im Trenchcoat die Spur entlang, ganz allein.",
  { if: "e2=morrow", then: [{ face: "morrow", to: "sw" }, MO("Sie."), MO("Gehen Sie nach Hause."), "Das ist Morrow. Sie hat mich gesehen."],
    else: ["Das ist Morrow. Sie schaut nicht rüber."] },
  { walk: "morrow", to: AT.morrowArch, free: true },
  B("Wie jeden Dienstag, Lieutenant. Grüßen Sie Raya."),
  MO("Sie schläft. Wie immer."),
  { walk: "morrow", to: AT.morrowLift, free: true },
  { place: "morrow", room: null },
  { sfx: "motor" },
  { set: "know_raya" },
  "Raya schläft also, da oben auf einer Station.",
  "Das muss ihre Tochter sein. Sie liegt da oben wie Teo.",
  { camera: "follow" },
] });

// ---- CAM 09: the hall seen from over the first check, the lane and the arches in its picture
Nagiwa.cams.cam09 = { id: "09", place: "TRANSIT 9, KONTROLLE", owner: "NAGI·WA", map: [120, 110], if: ["link_cam09", OPEN] };
Cutaway.actor("morrow_cam", { name: "Lt. Morrow", color: "#a8b8d0", costume: Cutaway.actors.get("morrow")?.def.costume,
  voice: { pitch: 50, range: 3, wave: "triangle", syllable: 80 },
  look: ["Das ist Morrow. Sie geht, wo nur die mit Erlaubnis gehen."] });
Cutaway.moment("morrow_cam09", { room: "cam09", day: 8, from: "20:00", to: "20:15", if: OPEN, play: [
  { place: "morrow_cam", room: "cam09", at: onView(AT.morrowFrom), face: "se" },
  "Das ist Morrow. Sie geht hinter dem Glas die Spur entlang.",
  { walk: "morrow_cam", to: onView(AT.morrowArch), free: true },
  B("Wie jeden Dienstag, Lieutenant. Grüßen Sie Raya."),
  MC("Sie schläft. Wie immer."),
  { walk: "morrow_cam", to: onView(AT.morrowLift), free: true },
  { place: "morrow_cam", room: null },
  { set: "know_raya" },
  "Raya schläft also, da oben auf einer Station.",
  "Das muss ihre Tochter sein. Sie liegt da oben wie Teo.",
] });
const LANE = Nagiwa.transit.props.map((/** @type {any} */ p) => ({ ...p, at: onView(p.at), ...(p.front ? { front: p.front.map((v, i) => v - VIEW[i % 2]) } : {}),
  ...(p.baseline !== undefined ? { baseline: p.baseline - VIEW[1] } : {}) }));
Nagiwa.camRoom("cam09", { background: undefined, color: Nagiwa.PHOSPHOR[0], mic: { at: onView(AT.morrowArch), clear: 60, lost: 200 },
  post: [{ exposure: 1.4 }, ...Nagiwa.FEED_POST],
  props: [{ id: "halle", image: "transit_neun_bg", at: [-VIEW[0], -VIEW[1]], anchor: [0, 0], baseline: -1000 }, ...LANE],
  hotspots: {
    rewind: { name: "Puffer", z: 5, if: ["day=8", "moment:morrow_cam09", "!seen:morrow_cam09", "!know_raya"],
      use: [{ rewind: "20:00" }, { replay: "morrow_cam09" }, { live: true }] },   // (the buffer rewound: game/puffer.js)
    lane: { name: "Spur", poly: L.props.glass.shape.map((v, i) => v - VIEW[i % 2]),
      look: [{ if: "know_raya", then: ["Das ist die Spur für die mit Erlaubnis. Da ist Morrow raufgefahren."],
        else: ["Hinter dem Glas läuft die Spur für die mit Erlaubnis bis zu den Bögen."] }] },
  } });

// ---- in the hall: the camera over the first check; her old access goes here too
Object.assign(Cutaway.room.get("transit_neun").hotspots, {
  kamera: { name: "Kamera", poly: AT.kameraPoly, walkTo: AT.kamera, face: "ne",
    look: ["Über der Kontrolle hängt eine Kamera, und die gehört Nagi·wa.", "Sie schaut auf die Spur und die Bögen."],
    use: [{ if: ["!link_cam09", OPEN], then: ["Mein alter Zugang geht hier noch.", { set: "code_cam09" }, { set: "link_cam09" }, { sfx: "link" }, "CAM 09 ist auf dem Deck."],
      else: [{ if: "link_cam09", then: ["Die hab ich schon auf dem Deck."], else: ["Was soll ich mit der?"] }] }] },
});

// ---- the second dream night: the station's picture in the room of pictures (game/traum.js shows it from Wednesday), and Raya among
// the beds once Juno knows her name (§6.1 M2, M3)
const R = (/** @type {string} */ text) => ({ say: "raya", text });
Cutaway.actor("raya", { name: "Raya", color: "#ffc0f2", voice: { pitch: 66, range: 4, wave: "sine", syllable: 85, speed: 0.85 } });
const station = Cutaway.room.get("traum_station");
station.hotspots.raya_bett.look = [{ if: "know_raya", then: ["Auf dem Schild steht RAYA · 5M-0219. Sie ist neunzehn und liegt seit April hier."], else: ["Hier liegt eine von vielen."] }];
station.hotspots.raya_bett.use = [{ if: "!know_raya", then: ["An jedem Bett steht ein Vorname. Ich weiß nicht, wen ich hier suche."],
  else: [{ if: "morrow_kind", then: [R("Sag es ihr."), "Mach ich, Raya."], else: [
    "Raya?",
    R("Du bist wach. Hier ist nie einer wach."),
    "Deine Mutter fährt jeden Dienstag zu dir.",
    R("Ich weiß. Ich seh sie, durch die Kameras, wie alle hier."),
    R("Mama hält jede Nacht in der Jade Row. Ein Junge gibt ihr einen Umschlag."),
    "Schmiergeld.",
    R("Ich hab sie nie markiert. Ich kann nicht. Sie ist meine Mama."),
    R("Sag ihr: Kiesel sieht sie. Sie soll aufhören. Für mich muss sie das nicht."),
    "Kiesel?",
    R("So hat sie mich genannt. Weil ich Steine aus dem Abfluss geholt hab."),
    { set: "morrow_kind" },
    "Ich sag's ihr. Versprochen.",
  ] }] }];
})();
