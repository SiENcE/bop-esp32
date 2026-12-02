// Nagiwa: Chapter 2 "Aufnahme" (docs/kapitel2-design.md): the frame. Three evenings on game days 5 to 7
// (Saturday 10 to Monday 12 November), the way home at the start, Teo's last visit awake on Monday, the clock that stops on
// Monday at 00:45 until everything is ready, decision 2 as far as it is built. The end: game/kapitel2_ende.js.
//   e2              Entscheidung 2: sable | vesper | morrow | lantern | kept (Sable in her booth: game/auftrag_varga.js; Morrow in Jade Row
//                   at 00:30 on Saturday and Sunday: here and game/auftrag_tide.js; Lantern in his talk: game/kapitel2_lantern.js)
//   quiet_dryer     the clip went out whole (to Sable, Vesper or Morrow), so Nagi·wa heard Ines' whisper: from the next evening a man in
//                   white waits in the laundromat (CAM 23), the stick can't be put back, and Lantern, who sees him from the water, no
//                   longer comes (game/kapitel2_stick.js). Cut out (cache_clip_ines_cut, the clip editor or when she gives it), nobody hears it
//   led_quiet       Juno rode out to Lantern while the Quiet stood before her house (19:00 to 23:00, once it knows her): it saw where
//                   she went, and in Chapter 4 it finds him (story §7); not a bar, EVI says so beforehand (game/kapitel2_quiet.js)
//   (the forgery and PRÜFEN: game/kapitel2_faelschung.js)
//   (Ines' stick, the key to her wallet, without which Lantern can't send: Juno has it (stick_ines, kept from Chapter 1), it lies in
//   dryer 6 again (stick_dryer), or Lantern has it, which needs no flag of its own: game/kapitel2_stick.js)
// (what Chapter 1 hands on: `keep` of the act, kapitel2-design §2.1)
"use strict";

(function () {
const AF = Nagiwa.at.flat, AJ = Nagiwa.at.jade_row, AG = Nagiwa.at.gasse;

// The Quiet knows who Juno is (kapitel2-design §4): she sold the place in Chapter 1, the clip went to Sable, Vesper or Morrow (at once, not
// the next evening), or it is Monday, when it has found her anyway. Then from 19:00 to 23:00 it stands before her house (game/kapitel2_quiet.js),
// and whoever rides out to Lantern in that time leads it to him (led_quiet). It reads only e1, e2 and the day: no flag of its own
Nagiwa.quietKnown = { or: ["e1=sold", "e2=sable", "e2=vesper", "e2=morrow", "day=7"] };
Nagiwa.quietOut = ["day>4", "time>=19:00", "time<23:00", Nagiwa.quietKnown];

// Saturday's evening has no card of its own: the chapter's card is it (as in Chapter 1)
// overnight the day's moments are forgotten (whether one was watched no longer matters, and each would double what follows: a moment
// unset here happens again unseen at once, so every way of having got there becomes the same)
const FORGET = (/** @type {string[]} */ ids) => ids.map((id) => ({ unset: `~moment.${id}` }));
Object.assign(Nagiwa.nights, {
  6: { date: "Sonntag, 11. November", evening: "Abend 2", passes: FORGET(["nachbar_sat", "lantern_sat"]) },
  7: { date: "Montag, 12. November", evening: "Abend 3", last: true, passes: FORGET(["nachbar_sun", "lantern_sun", "quiet_flat"]) },
});

// ---- the clock: on Monday it stops at 00:45 until everything is ready (kapitel2-design §3.7): Juno has been in Ines' flat, Lantern has the
// stick, and decision 2 has fallen (the deck asks itself, with what can be done at the deck)
const [WHO_SHE_WAS, STILL_THE_KEY] = Cutaway.i18n.declare("waiting", ["Ich weiß immer noch nicht, wer sie war.", "Ich hab noch ihren Schlüssel. Ohne den ist alles umsonst."]);
Nagiwa.holds.push((/** @type {number} */ to) => {
  const S = Cutaway.state;
  if (Cutaway.time.now.day !== 7 || S.flag("end_beat2") || !(to > Cutaway.time.parse("00:45"))) return null;
  if (!S.flag("evi_knows")) return WHO_SHE_WAS;
  if (S.flag("stick_ines") || S.flag("stick_dryer")) return STILL_THE_KEY;
  return S.flag("e2") || S.flag("off_main") ? null : { dialog: "k2_clip" };     // (off_main: the run of the way to Lantern alone)
});
// the bed opens at 01:00 on Saturday and Sunday: the clock stops there (Monday has no bed, the end comes at 01:00)
Cutaway.moment("one_sat", { room: "deck", day: 5, from: "00:45", to: "01:00", if: "~never", unseen: [] });
Cutaway.moment("one_sun", { room: "deck", day: 6, from: "00:45", to: "01:00", if: "~never", unseen: [] });

// ---- decision 2 (kapitel2-design §3.6): Vesper in the chat (always there for it, also with off_vesper), Sable in her booth, Morrow at
// her patrol car in Jade Row (Saturday and Sunday, 00:30), Lantern in his caravan, or keeping it, which the deck asks on Monday at 00:45.
// The prices are the user's (2026-11-21, §14): Sable 3000, with the proof 4000, after k1a=warned 1000 less; Vesper 5000; the viewers the
// morning after
const CLIP_LINE = "Die Aufnahme aus CAM 31 senden.";
const SOLD_VESPER = [{ set: "e2", value: "vesper" }, { ledger: "vesper_ines", value: "sold" },
  "Fünftausend. Für das, was ich nicht verhindert hab.", { evi: "besorgt" }, { say: "evi", text: "Ist das jetzt gut?" }, "Nein."];
const KEEP = [{ set: "e2", value: "kept" }, { ledger: "cam31", value: "kept" }, "Der bleibt bei mir. Da weiß keiner was davon.", "Ich auch nicht, wenn ich ehrlich bin."];
Object.assign(Nagiwa.ledger, {
  vesper_ines: { to: "VESPER", what: { sold: "Ines Calder, CAM 31" }, chits: { sold: 5000 } },
  cam31: { to: "CAM 31", what: { kept: "behalten" } },
  sable_ines: { to: "SABLE", what: { sold: "die Aufnahme aus CAM 31", proof: "die Aufnahme aus CAM 31", warned: "die Aufnahme aus CAM 31", proof_warned: "die Aufnahme aus CAM 31" },
    chits: { sold: 3000, proof: 4000, warned: 2000, proof_warned: 3000 } },
  morrow_ines: { to: "MORROW", what: { given: "die Aufnahme" } },
  lantern_ines: { to: "LANTERN", what: { given: "die Aufnahme" } },
});
Nagiwa.cache.clip_ines_cut = { kind: "clip", name: "CAM 31, 23:03, GESCHNITTEN", about: "Die alte Metro, ohne ihr Flüstern. Wo der Schlüssel liegt, hört keiner." };
// before the whole clip goes to Sable, Vesper or Morrow, EVI asks about the whisper in it (kapitel2-design §3.1); cut, nobody hears it
const WHISPER = [{ evi: "besorgt" }, { say: "evi", text: "Im Clip ist das Flüstern. Willst du, dass das jemand hört?" }];
// (cutting changes nothing but who learns of the dryer, which only matters on the way to Lantern: the runs with that way shut,
// off_lantern, leave it out, or it would double every state of theirs; the clicks check it, tools/paths/kapitel2_main.json)
const CUT_NOW = [{ cache: "clip_ines_cut" }, { sfx: "glitch" }, "Ich schneid das Flüstern raus. Dann weiß keiner von der Sechs."];
// Morrow at her patrol car in Jade Row, Saturday and Sunday at 00:30 (her round as in Chapter 1; game/auftrag_tide.js puts her there).
// She says Sie and wants nothing; the clip disappears into Revier 9, and from now on the Quiet knows who Juno is
const MO = (/** @type {string} */ text) => ({ say: "morrow", text });
const GIVE_MORROW = [{ set: "e2", value: "morrow" }, { ledger: "morrow_ines", value: "given" },
  MO("Beweisstück. Kein Geschäft. Ich kümmer mich."),
  { if: "forgery_proven", then: ["Die im Glass ist gefälscht. Da fehlt eine Minute.", MO("Dann jagen wir den Falschen.")] },
  "Sie sieht sich mein Gesicht an. Lange.", "Jetzt kennt sie mich. Und Revier 9 auch."];
Cutaway.dialog("morrow_k2", { main: {
  enter: [MO("Revier 9. Gehen Sie weiter.")],
  choices: [
    { text: "„Ich hab eine Aufnahme aus der alten Metro.“", if: ["cache_clip_ines_death", "!e2"], goto: "clip", then: ["Die sollten Sie sehen.", MO("Zeigen.")] },
    { text: "„Nichts. Ich geh schon.“", silent: true, goto: "end" },
  ] },
  clip: { enter: ["Ines auf der Treppe. Bis er hochsieht.", MO("...")],
    choices: [
      { text: "„Nehmen Sie sie.“", if: "cache_clip_ines_cut", goto: "end", then: GIVE_MORROW },
      { text: "„Nehmen Sie sie.“", if: "!cache_clip_ines_cut", goto: "whisper", then: WHISPER },
      { text: "„Doch nicht.“", silent: true, goto: "end", then: [MO("Dann haben Sie mir nichts gezeigt.")] },
    ] },
  whisper: [
    { text: "„Ja. Der Clip geht ganz raus.“", goto: "end", then: GIVE_MORROW },
    { text: "„Nein. Das Flüstern schneid ich vorher raus.“", if: "!off_lantern", goto: "end", then: [...CUT_NOW, ...GIVE_MORROW] },
    { text: "„Doch nicht.“", silent: true, goto: "end", then: [MO("Dann haben Sie mir nichts gezeigt.")] },
  ] });
Cutaway.dialog("k2_whisper_vesper", { main: { enter: WHISPER, choices: [
  { text: "„Ja. Der Clip geht ganz raus.“", goto: "end", then: SOLD_VESPER },
  { text: "„Nein. Das Flüstern schneid ich vorher raus.“", if: "!off_lantern", goto: "end", then: [...CUT_NOW, ...SOLD_VESPER] },
  { text: "„Doch nicht.“", goto: "end", then: ["Dann eben noch nicht."] },
] } });
Nagiwa.replies.vesper.push({ id: "ines", text: CLIP_LINE, if: ["day>4", "cache_clip_ines_death", "!e2", "!off_main"],
  use: [{ if: "cache_clip_ines_cut", then: SOLD_VESPER, else: [{ dialog: "k2_whisper_vesper" }] }] });
// overnight: a clip that went out whole has told Nagi·wa where the key lay, and the Quiet sits there from the next evening (not in the
// runs with the way to Lantern shut, off_lantern: there it changes nothing, and it would tell a clip sold on Saturday from one sold on
// Sunday, doubling their states)
for (const night of [6, 7]) (Nagiwa.nights[night].passes ??= []).push(
  { if: [{ or: ["e2=sable", "e2=vesper", "e2=morrow"] }, "!cache_clip_ines_cut", "!off_lantern"], then: [{ set: "quiet_dryer" }] });
Nagiwa.threads.vesper.push(
  { from: "vesper", if: "day>4", at: "18:05", text: "Man spricht von einer Aufnahme aus der alten Metro. Ich zahle, was sie wert ist." },
  { from: "juno", if: ["e2=vesper", "!cache_clip_ines_cut"], clip: Nagiwa.cache.clip_ines_death.name },
  { from: "juno", if: ["e2=vesper", "cache_clip_ines_cut"], clip: Nagiwa.cache.clip_ines_cut.name },
  { from: "vesper", if: "e2=vesper", text: "Das ist das Echteste, was ich je gesehen habe. 5000." },
);
// Monday, 00:45: the deck asks, if nothing has been decided (at most four answers)
Cutaway.dialog("k2_clip", { main: {
  enter: ["Es ist Viertel vor eins. Und der Clip ist immer noch nur bei mir.", "Was mach ich damit?"],
  choices: [
    { text: "„Ich verkauf ihn an Vesper.“", if: ["cache_clip_ines_death", "cache_clip_ines_cut"], goto: "end", then: SOLD_VESPER },
    { text: "„Ich verkauf ihn an Vesper.“", if: ["cache_clip_ines_death", "!cache_clip_ines_cut"], goto: "whisper", then: WHISPER },
    { text: "„Ich behalt ihn.“", goto: "end", then: KEEP },
    { text: "„Noch nicht. Noch ist Zeit.“", goto: "end" },
  ] },
  whisper: [
    { text: "„Ja. Der Clip geht ganz raus.“", goto: "end", then: SOLD_VESPER },
    { text: "„Nein. Das Flüstern schneid ich vorher raus.“", if: "!off_lantern", goto: "end", then: [...CUT_NOW, ...SOLD_VESPER] },
    { text: "„Doch nicht.“", goto: "main" },
  ] });

// ---- Saturday, 18:00: Juno comes home (kapitel2-design §2.1). She couldn't stand it in the flat and sat on the roof at their old
// place, the night and the day, until it was evening again (the user's decision, 2026-12-02). A draft (the user's idea, 2026-12-01, game/heimweg.js): she sits on the roof at their old place, seen
// from behind, the camera still; a cut, and the camera is outside, turned round, looking back at her in the rain, moving back slowly
// while vehicles fly past in the air lane before the house; then it rises
// into the clouds and the picture dissolves into her room (the user's ideas, 2026-12-02); Juno's theme gone quiet under it. There
// she says her one line
Cutaway.sequence("k2_heimweg", {
  steps: [
    { music: { stop: true, fade: 0.5 } },
    { fade: 1, ms: 600 },
    { letterbox: false, ms: 0 },
    { music: { theme: "heimweg", fade: 3 } },
    { float: [0, 0], ms: 0 },
    { goto: "heimweg_dach", transition: false },
    { wait: 1200 },
    { fade: 0, ms: 3000 },
    { wait: 8000 },
    { float: [0, 0], ms: 0 },
    { goto: "heimweg_gegen", transition: false },
    { float: [0, 0.5], ms: 12000 },
    { float: [0.5, 1], ms: 10000, ease: "in" },
    { music: { stop: true, fade: 5 } },
    { place: "juno", room: "flat", at: AF.doorSide, face: "se" },
    { goto: "flat", transition: "dissolve", dissolve: 3000 },
    { wait: 3500 },
  ],
  after: [{ place: "juno", room: "flat", at: AF.doorSide, face: "se" }],
});
// home, and EVI does something ordinary: the fixed scene, word for word (dialog-style-guide §8, story §10b)
// (only once the act's start has put her into the flat: its `been_to` comes after the clock is set)
Cutaway.moment("heimkehr", { room: "flat", day: 5, from: "18:00", to: "18:15", if: "visited:flat", play: [
  { sequence: "k2_heimweg", restore: false },
  { letterbox: false, ms: 0 },
  { goto: "flat", at: AF.doorSide, face: "se", transition: false },
  { fade: 0, ms: 900 },
  { wait: 800 },
  "Ich hab auf dem Dach gesessen, bis es wieder Abend war.",
  { music: { theme: "juno", intensity: 0.2, fade: 2 } },
  { say: "evi", text: "Willkommen zurück, Juno." },
  "...",
  { say: "evi", text: "Soll ich den Monitor heller machen?" },
  "Ja.",
  { say: "evi", text: "Er ist heller." },
  "Danke.",
  { say: "evi", text: "Gern." },
] });

// ---- Monday, 18:30: Teo's last visit awake (kapitel2-design §7). A knock wherever Juno is waiting, as on Wednesday; then
// up on to the roof, where for the first time someone sits beside her. A scene without choices: it costs the solver its moment only.
// He takes the lift's emergency key, the long hook on the 14th floor (or asks Juno for it, if she took it): if the ladder still hangs up
// there, he pulls it down (the user, 2026-11-19: not a hook from the pump hall, the one by the lift is there). On the roof he sits at her
// right, his head on her shoulder (dach_teo over the picture); the lines are the design's proposals
const T = (/** @type {string} */ text) => ({ say: "teo", text });
// while he sits beside her, the place's own memories keep quiet (only a look: no state for the solver)
Cutaway.state.view("teo_up");
const seat = Cutaway.room.get("dach_sitzen");
seat.enter = [{ if: "!teo_up", then: seat.enter }];
Cutaway.moment("teo_monday", { room: "deck", day: 7, from: "18:00", to: "18:30", if: "~never", unseen: [
  { remember_place: true },
  "Es klopft. Wie am Mittwoch.",
  { goto: "flat", at: AF.deck, face: "ne" },
  { sfx: "knock" },
  T("Ju! Ich bin's."),
  { walk: AF.doorSide },
  { face: "nw" },
  { open: "flat/door_gap" },
  { open: "flat/door_leaf", sfx: "door_open", ms: 400 },
  { place: "teo", room: "flat", at: AF.doorway, face: "se" },
  { walk: "teo", to: AF.visitTeo, free: true, wait: false },
  { walk: "juno", to: AF.visitJuno },
  { face: "nw" },
  { face: "teo", to: "se" },
  "Er sieht müder aus als am Mittwoch. Und das Pflaster blinkt.",
  { if: "k1b=sold", then: [T("Von Bao. Bao hat einen Verband. Gekocht hat er trotzdem.")], else: [T("Von Bao. Er sagt, du siehst aus, als hättest du seit Freitag nichts gegessen.")] },
  { if: "rent=teo", then: ["Danke für die Miete, Teo.", T("Hab gesagt, sag nichts.")] },
  T("Gehen wir rauf, Ju? Wie früher."),
  "Und wie willst du an die Leiter kommen?",
  { if: "got_haken", then: [T("Hast du den Notschlüssel vom Aufzug noch?"), "Ja. Hier."],
    else: [T("Mit dem Notschlüssel vom Aufzug. Der hängt da noch, wie früher.")] },
  { fade: "out", ms: 700 },
  { place: "teo", room: null },
  { close: "flat/door_leaf" },
  { close: "flat/door_gap" },
  { set: "window_open" },
  { if: "ladder_down", then: [T("Die hängt ja schon unten. Du warst ohne mich oben?"), "Einmal."],
    else: [{ set: "ladder_down" }, "Er holt die Leiter mit einer Hand runter. Wie früher."] },
  { set: "teo_up" },
  { goto: "dach_sitzen", transition: false },
  { fade: "in", ms: 900 },
  "Neben mir sitzt jemand. Zum ersten Mal seit Jahren.",
  T("Tinte sagt, ich zuck im Schlaf. Wie die anderen."),
  // Juno has seen her in CAM 33 (game/kapitel2_teo.js), and so him
  { if: "link_cam33", then: ["Die Krake. Ich hab sie gesehen.", T("Du hast mich geglasst?"), "Einmal.", T("Und, hab ich gut ausgesehen?")],
    else: ["Wer ist Tinte?", { if: "teo_talk=papa", then: [T("Die Krake im Filterbecken. Die, die Papa gekannt hat.")], else: [T("Die Krake im Filterbecken. Die ist älter als ich und zählt alles.")] }] },
  // he goes on from what they talked about on Wednesday (teo_talk, kapitel2-design §6.6)
  { if: "teo_talk=papa", then: [T("Ich hab ihm erzählt, dass du wieder Kameras machst. Am Becken."), "Und?", T("Er hätte gelacht. Und dann gesagt, du sollst was essen."),
    T("Ich vermiss die beiden, Ju. Manchmal mehr, wenn ich wach bin.")] },
  { if: "teo_talk=essen", then: [T("Das war schön am Mittwoch. Die fünf Minuten."), "Es waren zehn.", T("Ich weiß. Ich hab gezählt."),
    T("Mama hätte uns rausgeworfen. Zu salzig, zu spät, zu wenig geschlafen.")] },
  { if: "teo_talk=schicht", then: [T("Am Mittwoch hab ich gelogen."), "Ich weiß.", T("Vier Stunden fühlen sich nicht an wie zehn. Die fühlen sich an wie weg."),
    "Papa hat auch gesagt, nur ein Jahr."] },
  T("Wenn ich schlaf, ist alles still. Keine Pumpen. Keine Schulden."),
  "...",
  "Er ist an meiner Schulter eingeschlafen. Wie damals.",
  { wait: 1500 },
  T("Ich muss zur Schicht."),
  T("Schlaf du auch mal, Ju."),
  { fade: "out", ms: 700 },
  { unset: "teo_up" },
  { goto: "flat", at: AF.deck, face: "ne", transition: false },
  { fade: "in", ms: 700 },
  "Er ist weg. Die Leiter hängt jetzt unten.",
  { return_place: true },
] });

// ---- the hints (EVI): Chapter 2's own, only while it is played (game/hints.js has the prologue's and Chapter 1's)
// (waiting has no name a hint could give: on Monday the way on is waiting, then the end's click on the protocols)
const HOME = ["door", "door_juno", "stairs", "kessel_door", "deck", "back"];       // the way back to the deck
const CLIP_WAYS = ["reply_vesper_ines", "contact_vesper", "app_chat", "sable", "morrow", "lantern_k2"];
Cutaway.hints([
  { if: ["day=7", "end_beat2=sent"], about: ["protokolle"],
    text: ["Du hast doch Clips mit Uhrzeit.", "Leg die Protokolle neben deine Aufnahmen.", "Nimm Kesslers Ring. Dienstag, 22:35."] },
  // Ines' flat (game/kapitel2_lerche.js): the house door's code, which door, when it opens, what she left
  { if: ["!evi_knows", "!code_lerche"], about: ["cam_cam24", "thumb_cam24", "rewind", "gate"],
    text: ["Ihr Haus hat ein Zahlenfeld an der Tür.", "Die Klingelkamera hängt direkt daneben.", "Öffne CAM 24 um halb acht. Da kommt ein Nachbar heim."] },
  // which door (the user, 2026-11-19): the clinic knew her and says the house and the floor; the notice on her door says the door and when
  // Civic Rest comes; EVI only knows the time once Juno has read it
  { if: ["!evi_knows", "!know_flat", { not: { or: ["day=7", ["day=6", "time>=21:00"]] } }], about: ["cam_cam25", "thumb_cam25", "door_4b", "gate", "pflegerin"],
    text: ["Wo hat sie gewohnt? Die in der Klinik kannten sie.", "Frag an der Aufnahme nach Dr. Calder. Ab sieben sitzt da eine Pflegerin.", "Im Lerche, vierter Stock. Schau in CAM 25 auf die Türen."] },
  { if: ["!evi_knows", { not: { or: ["day=7", ["day=6", "time>=21:00"]] } }], about: ["door_4b", "fridge", "gate"],
    text: ["Auf dem Zettel stand: Sonntag, acht Uhr.", "Dann räumen die von Civic Rest ihre Wohnung. Danach ist sie offen.", "Warte, bis sie weg sind. Sonntag ab neun ist der Flur frei."] },
  { if: "!evi_knows", about: ["fridge", "door_4b", "gate"],
    text: ["Die haben den Rechner genommen. Ines hat auf Papier geschrieben.", "Wo hebt man Papier auf, das niemand finden soll?", "Geh in ihre Wohnung. Was macht einer, der nur Rechner sucht, nicht auf?"] },
  // the stick (game/kapitel2_stick.js): while Juno has it, Lantern can't send
  // ... or he brings it to Lantern himself (game/kapitel2_lantern.js): the way down, step by step, once Juno is on it (the dryer stays the
  // shorter way, so each names it too)
  // "Auf Sendung" (game/kapitel2_funk.js): thrown out, he talks only with the sender; step by step to the radio and his frequency
  { if: ["lantern_found=out", "!got_funk"], about: ["boot", "wohnwagen", "floss"],
    text: ["Er macht nicht mehr auf. Pike sagt, er redet nur noch mit dem Sender.", "Hinter dem Wagen liegt ein Boot. Da drin liegt was, das senden kann.",
      "Geh nach rechts zum Boot und nimm das Funkgerät."] },
  { if: ["lantern_found=out", "has:funkgeraet", "!reuse_frei"], about: ["reuse", "haken", "floss"],
    text: ["Das Funkgerät hat keinen Strom.", "Pike hat Akkus in seiner Bank. Er hilft dir, wenn du ihm hilfst.", "Mach Pikes Reuse in den Wurzeln mit dem Haken los."] },
  { if: ["lantern_found=out", "has:funkgeraet", "has:akku"], about: ["akku", "funkgeraet"],
    text: ["Ein Funkgerät ohne Strom und ein Akku ohne Gerät.", "Steck das eine ins andere.", "Benutz den Akku mit dem Funkgerät."] },
  { if: ["lantern_found=out", "has:funk"], about: ["antennenmast", "wohnwagen", "funk", "ch_links", "ch_rechts", "welle_links", "welle_rechts", "tx", "pwr"],
    text: ["Jetzt kannst du senden. Auf seiner Frequenz.", "Siebenundachtzig sechs. Und deine Welle muss aussehen wie seine auf dem Schirm am Mast.",
      "Schalt das Funkgerät am Mast ein, stell 87.6 und die Zacken ein, drück TX und sag ihm, dass du noch wach bist."] },
  // the shadow before the house (game/kapitel2_quiet.js): riding out now leads the Quiet to Lantern; not a bar, the way on is the same
  // (only before the first ride: once he is found, the way on is in the swamp, and EVI says it again at Pike's raft)
  { if: [...Nagiwa.quietOut, "!led_quiet", "!off_lantern", "!lantern_found", "stick_ines", { or: ["has:endstufe", "ledger_ratz"] }], about: ["wait", "pike", "datenfloss", "wohnwagen", "dryer6", ...HOME],
    text: ["Der in Weiß steht wieder unten.", "Wenn er dich sieht, sieht er auch, wohin du gehst.", "Er geht um elf. Warte bis dahin, bevor du zu Lantern gehst."] },
  { if: ["stick_ines", "lantern_found"], about: ["lantern_k2", "pike", "datenfloss", "wohnwagen", "dryer6"],
    text: ["Lantern hat seine Wallet. Den Schlüssel hast du.", "Bring ihn ihm. Oder leg ihn in den Trockner, um halb eins holt er ihn.", "Lass dich von Pike rausfahren und gib Lantern den Stick."] },
  { if: ["stick_ines", "ledger_ratz", "!has:endstufe"], about: ["wohnwagen", "pike", "datenfloss", "dryer6"],
    text: ["Pike hat seine Endstufe. Jetzt nimmt er dich mit.", "Bei den Bäumen im Wasser steht ein Wohnwagen.", "Geh in den Wohnwagen. Lantern ist da drin."] },
  { if: ["stick_ines", "has:endstufe"], about: ["pike", "datenfloss", "dryer6"],
    text: ["Pike wartet auf die Endstufe.", "Er liegt mit seinem Floß am Rand.", "Gib Pike die Endstufe."] },
  { if: ["stick_ines", "pike_met"], about: ["ratz", "box_old", "dryer6"],
    text: ["Pike will die Endstufe, und Ratz verkauft ihm nichts.", "Dir verkauft Ratz. Frag ihn, was er dafür will.", "Ratz will deinen alten Ausweis, nur kurz. Der liegt im Karton unter deinem Bett, wenn du ihn nicht dabeihast."] },
  { if: ["stick_ines", "know_pike"], about: ["datenfloss", "haken", "pike", "dryer6"],
    text: ["Pike stakt raus zu den Bäumen. Sein Floß liegt zu weit weg, mit etwas Langem käme man ran.",
      "Zieh es mit dem Haken ran. Und dann lass nicht locker: Er sagt's nicht gleich.",
      "Nimm den Haken aus der Tasche (er hängt sonst neben dem Aufzug), zieh das Floß ran, zeig Pike dein Bild, sag ihm von den Lichtern und woher du's hast."] },
  // Lantern's clip (game/kapitel2_rauschen.js): the swamp under the noise, then Ratz
  { if: ["stick_ines", "know_sumpf"], about: ["ratz", "dryer6"],
    text: ["Bäume im Wasser und grüne Lichter. Das ist draußen, wo die Ringe aufhören.", "Wer kennt die Wege, die unter der Stadt rausgehen?", "Geh zum Drain-Markt und frag Ratz nach den Bäumen."] },
  { if: ["stick_ines", "cache_clip_lantern"], about: ["cache_clip_lantern", "clip_check_clip_lantern", "pruef_rauschen_over", "pruef_rauschen_spot0", "pruef_rauschen_spot1", "dryer6"],
    text: ["Ich hab seine zehn Sekunden aufgenommen. Da ist was im Rauschen.", "Am Anfang und am Ende rauscht es gleich lang. Leg die beiden übereinander.",
      "Öffne den Clip im CACHE, drück PRÜFEN, dann ÜBEREINANDER, und klick auf eins der hellen Lichter."] },
  // the quarter hour while he sends and EVI records (the clip is in the CACHE once its window is over)
  { if: ["stick_ines", "!off_lantern", "!cache_clip_lantern", "day=6", "time>=22:00"], about: ["wait", ...HOME],
    text: ["Auf allen Kanälen rauscht es gerade.", "Ich nehm's auf. Gleich ist es durch.", "Warte eine Viertelstunde."] },
  // the Quiet sits at the dryer (quiet_dryer): only the way to him by hand is left (in the runs with that way shut the dryer stays open)
  { if: ["stick_ines", "quiet_dryer", "!off_lantern"], about: ["wait", "bed", "close", ...HOME],
    text: ["Im Waschsalon sitzt einer in Weiß. In den Trockner kannst du nichts mehr legen.", "Lantern kommt nicht mehr. Du musst ihn finden und ihm den Stick bringen.",
      "Warte bis Sonntagabend. Irgendwann meldet er sich, und dann hören wir genau hin."] },
  { if: ["stick_ines", { or: ["day=7", ["day=6", "time>=22:00"]] }], about: ["dryer6"],
    text: ["Du hast noch ihren Schlüssel. Lantern sucht ihn.", "Er schaut jede Nacht in den Trockner.", "Leg ihn in Trockner sechs zurück. Um halb eins holt er ihn."] },
  { if: ["stick_ines", "day=5"], about: ["dryer6", "bed", "wait", "close", ...HOME],
    text: ["Du hast noch ihren Schlüssel. Der aus der Metro sucht ihn bestimmt.", "Sie hat ihn in den Trockner gelegt. Dort sucht er ihn.", "Leg ihn in Trockner sechs zurück. Um halb eins holt er ihn."] },
  { if: "stick_ines", about: ["dryer6", "bed", "wait", "close", ...HOME],
    text: ["Du hast noch ihren Schlüssel. Lantern sucht ihn bestimmt.", "Sie hat ihn in den Trockner gelegt. Dort sucht er ihn.", "Leg ihn in Trockner sechs zurück. Um halb eins holt er ihn."] },
  // the forgery (game/kapitel2_faelschung.js), only while Juno looks at it (in the clip editor or PRÜFEN) and nothing of the main thread
  // waits but time and the clip: never needed, so its `about` has the ways on as the hints after it
  { if: [{ or: ["deck_app=clip_clip_forgery", "deck_app=clip_clip_ines_death", "deck_app=pruef_faelschung"] }, "!forgery_proven"],
    about: ["clip_check_clip_forgery", "clip_check_clip_ines_death", "pruef_faelschung_zeit", "pruef_faelschung_regen", "pruef_faelschung_licht",
      "bed", "wait", "close", ...CLIP_WAYS, ...HOME],
    text: ["Das ist nicht das, was wir gesehen haben.", "Leg die beiden Clips nebeneinander. PRÜFEN.", "Schau der Reihe nach auf die Uhrzeit, den Regen und das Licht."] },
  // the 24-hour shop (game/kapitel2_laden.js): never needed, so no `about` (as Chapter 1's threads); only while it is under way, and
  // not on Monday, when decision 2 is what EVI talks about
  { if: ["!off_shop24", "day<7", "link_cam26", "!cache_clip_shop24", "!ledger_shop24"],
    text: ["Der Putzroboter hat dich ins Netz vom Laden gebracht.", "Die Kamera über der Kasse hat ein Archiv. Was war letzte Nacht?", "Öffne CAM 26 und drück PUFFER."] },
  { if: ["!off_shop24", "day<7", "cache_clip_shop24", "!ledger_shop24"],
    text: ["Du weißt jetzt, wer im Laden nimmt. Das Schaf weiß es noch nicht.", "Zeig es ihm. Oder leg eine leere Schleife drüber. Oder Sable kauft es.", "Geh zum Schaf auf der Fischermann Street."] },
  // Frau Imai's second part (game/kapitel2_imai.js): the same, only on Saturday and Sunday, when she tells it
  { if: ["!off_imai", "day<7", "imai_told", "!imai2"],
    text: ["Frau Imai hat wieder geschrieben. Sie hat noch etwas gesehen.", "Sie sitzt abends im LUCKY STATIC an ihrem Tisch.", "Geh ins LUCKY STATIC und sprich mit Frau Imai."] },
  // Frau Haldane's son (game/kapitel2_haldane.js): the same, only on Sunday, the day of letters, when she waits awake at her door
  { if: ["!off_haldane", "day=6", "!haldane_ask"],
    text: ["Heute ist Sonntag. Frau Haldane schläft heute nicht.", "Sie sitzt wach in ihrer Tür und wartet auf etwas.", "Sprich mit Frau Haldane im Flur."] },
  { if: ["!off_haldane", "day=6", "haldane_ask", "!link_cam51"],
    text: ["Frau Haldane will wissen, wie es ihrem Sohn geht.", "Im Fünften hast du keine Kamera. Wer verkauft so was?", "Geh zu Sable auf dem Drain-Markt und frag nach dem Wohnheim 5-Süd."] },
  { if: ["!off_haldane", "day=6", "link_cam51", "!cache_clip_najo"],
    text: ["Du bist im Archiv vom Wohnheim.", "Schau nach, was mit Najo passiert ist.", "Öffne CAM 51 und drück PUFFER."] },
  { if: ["!off_haldane", "day=6", "cache_clip_najo", "!haldane"],
    text: ["Du weißt jetzt, was mit Najo ist. Seine Mutter weiß es nicht.", "Sag ihr die Wahrheit. Oder montier ihr einen anderen Morgen. Oder sag, du hast nichts gefunden.", "Geh zu Frau Haldane im Flur."] },
  { if: ["day=7", "time>=00:45", "!e2", "!off_main"], about: ["wait", ...CLIP_WAYS, ...HOME],
    text: ["Was machst du mit dem Clip?", "Vesper zahlt am meisten. Er ist im CHAT.", "Du kannst ihn auch behalten. Drück WARTEN, dann fragt das Deck."] },
  { if: ["day=7", "time>=00:45", { or: ["e2", "off_main"] }], about: ["wait", "protokolle", ...HOME],
    text: ["Gleich ist es eins. Ich weiß nicht, was dann ist.", "Warten geht am Deck und in jedem Feed.", "Drück WARTEN."] },
  { if: ["day=7", "time<00:45"], about: ["wait", "protokolle", ...CLIP_WAYS, ...HOME],
    text: ["Heute Nacht passiert was. Ich weiß nur nicht, was.", "Bis Viertel vor eins musst du wissen, was mit dem Clip passiert.", "Warte bis Viertel vor eins. Oder antworte Vesper im CHAT."] },
  { if: "day<7", about: ["bed", "wait", "close", ...CLIP_WAYS, ...HOME],
    text: ["Was machst du mit dem Clip?", "Vesper will ihn. Er ist im CHAT. Oder du behältst ihn noch.", "Warte bis eins und geh ins Bett. Dann ist der nächste Abend."] },
], { act: "kapitel2" });

// ---- the act. It begins from a clean state, whichever way: what Chapter 1 hands on comes along in `keep` (kapitel2-design §2.1),
// and from the title screen it stands on the plain way through Chapter 1 (WREN told, the stick put back, the rent paid, no jobs)
const KEPT_LEDGER = Object.keys(Nagiwa.ledger).filter((id) => !["vesper_ines", "cam31", "sable_ines", "morrow_ines", "lantern_ines"].includes(id)).map((id) => `ledger_${id}`);
Cutaway.act("kapitel2", {
  title: "Kapitel 2", name: "Aufnahme", room: "flat", actor: "juno", fresh: true,
  keep: ["e1", "stick_ines", "k1a", "k1b", "imai_told", "moth_student", "rent", "chits", "evi_trust", "teo_talk", ...KEPT_LEDGER,
    "cache_clip_ines_death", "cache_clip_kessler_ring", "cache_clip_kessler_cut", "cache_clip_morrow_bribe", "cache_clip_traeger",
    "anon_clip_kessler_ring", "anon_clip_morrow_bribe", "anon_clip_traeger",
    "got_ausweis", "got_haken", "window_open", "ladder_down", "link_cam14", "link_cam15", "link_cam07v"],
  // left behind on purpose (the tools check it, sh tools/handoff.sh): what Chapter 1 needed only for itself, or what follows from the rest
  leave: ["know_meeting", "end_beat", "kessler_gone", "imai_step"],
  start: [
    { time: "18:00", day: 5 }, { give: "evi_bag", to: "juno" },
    // (the Kassenbuch's entries pay as they are written: the money as it stands at the end of that way comes after them)
    { if: "!e1", then: [{ set: "e1", value: "sold" }, { set: "rent", value: "paid" }, { set: "teo_talk", value: "papa" },
      { ledger: "kessler", value: "full" }, { ledger: "wren_advance", value: "paid" }, { ledger: "wren", value: "sold" }, { ledger: "wren_live", value: "paid" }, { ledger: "ines", value: "dead" },
      { set: "chits", value: 1550 }, { set: "cache_clip_kessler_ring" }, { set: "cache_clip_ines_death" }] },
    // what Frau Kessler got on Tuesday: the prologue's answer, which the flat's door, the chat and Sable's contact read, is the Kassenbuch's
    // line kept from it (the same values), so it needs no flag of its own across the chapter line
    ...["full", "cut", "nothing"].map((v) => ({ if: `ledger_kessler=${v}`, then: [{ set: "p1", value: v }] })),
    // what the Kassenbuch writes by itself on Saturday (kapitel2-design §5, game/kapitel2_folgen.js): WREN had it from someone else; the
    // raid on Okonkwo's shop on Friday night; Kessler, whom Varga's people found on Friday night
    { if: "e1=refused", then: [{ ledger: "wren_other", value: "other" }] },
    { if: "k1b=sold", then: [{ ledger: "okonkwo_robbed", value: "robbed" }, { ledger: "bao_hurt", value: "hurt" }] },
    { if: "k1a=sold", then: [{ ledger: "kessler_hurt", value: "begging" }] },
    { if: "k1b=sold", then: [{ place: "bao", room: null }] },                       // Bao away on Saturday and Sunday (game/kapitel2_folgen.js)
    // what she has in her bag (a stick left in the dryer Lantern took on Friday night, kapitel2-design §3.1)
    { if: "got_ausweis", then: [{ give: "ausweis" }] }, { if: "got_haken", then: [{ give: "haken" }] },
    { if: "stick_ines", then: [{ give: "stick" }] },
    { place: "juno", room: "flat", at: AF.doorSide, face: "se" },
    // Juno's old access, Ines' way (CAM 25 is the same house's as CAM 24) and CAM 04, whose code she has known since Tuesday
    ...["cam03", "cam04", "cam07", "cam18", "cam21", "cam22", "cam23", "cam24", "cam25", "cam30"].flatMap((c) => [{ set: `code_${c}` }, { set: `link_${c}` }]),
    { cache: "note_kessler_photo" }, { cache: "note_obs_handbook" },
    { set: "know_ines" }, { set: "saw_varga" }, { set: "read_kessler" },
    { set: "fridge_empty" }, { set: "rent_notice" }, { set: "moth_met" }, { set: "bao_soup" },
    // and the chapter's own rooms: nobody asks whether she has been there, and each would double its states (the arcade's screen did,
    // 2026-11-19); only Ines' flat is left out, her first step in has its own line
    { been_to: ["flat", "deck", "kessel_14", "kessel_lobby", "kowalski", "gasse", "laundromat", "sims", "dach", "dach_blick", "dach_sitzen", "lucky_static", "jade_row", "okonkwo_shop", "drain_market", "sable_booth", "cam15", "signal_lost", "flat_danach", "cam03", "cam04", "cam07", "cam07v", "cam14", "cam18", "cam21", "cam22", "cam23", "cam24", "cam25", "cam30", "cam31", "sumpf", "sumpf_fahrt", "lantern_versteck", "drain_arrival", "weg1", "lerche_eg", "shop24", "lerche_flur", "klinik", "sump_runner", "cam26", "funk", "k2_protokolle"] },
    { solo: true },
  ],
});
})();
