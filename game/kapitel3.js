// Nagiwa: Chapter 3 "Lull" (docs/kapitel3-design.md): the frame, step H6.1 of docs/PLAN.md. Two evenings on game days 8 and 9
// (Tuesday 13 and Wednesday 14 November); Teo already lies on the station. What there is so far: the act with what Chapter 2 hands on
// (§2.1), the start (the card, the line on black, CIVIC REST in the CHAT, EVI), the two dream nights from 01:00 on Tuesday and Wednesday
// (H6.5, H6.6) with decision 3 at the end of the second; the raid follows it (game/kapitel3_razzia.js, H6.7).
//   e3   what Juno answers the Witness: help | brother | same (§3.7); it goes on to the finale (story §8)
// Its start rebuilds what earlier code reads (p1 from the Kassenbuch, the CACHE's notes), as Chapter 2's does.
"use strict";

(function () {
const AF = Nagiwa.at.flat;

// Tuesday has no card of its own (the chapter's card is it); Wednesday is the last evening: nobody sleeps through it (the raid comes then)
Object.assign(Nagiwa.nights, {
  9: { date: "Mittwoch, 14. November", evening: "Abend 2", last: true, passes: [], wake: ["Vier Stunden, sagen sie. Das war ein ganzer Tag."] },
});
// the bed opens at 01:00 on Tuesday: the clock stops there
Cutaway.moment("one_tue", { room: "deck", day: 8, from: "00:45", to: "01:00", if: "~never", unseen: [] });

// ---- Tuesday, 18:00 (§2.1): what happened in the night, on black; then the deck, Civic Rest's message, and EVI does something
// ordinary that lands differently (dialog-style-guide §8)
Cutaway.moment("k3_anfang", { room: "flat", day: 8, from: "18:00", to: "18:15", if: "visited:flat", play: [
  { fade: "out", ms: 0 },
  { letterbox: false, ms: 0 },
  "Um vier stand ich am Tor vom Flutwerk. Keiner hat aufgemacht.",
  { wait: 900 },
  { goto: "flat", at: AF.deck, face: "ne", transition: false },
  { fade: "in", ms: 1200 },
  { notify: "civic_rest" },
  { wait: 900 },
  { say: "evi", text: "Teos Status hat sich seit gestern nicht geändert." },
  "Ich weiß.",
  { say: "evi", text: "Soll ich dir Bescheid sagen, wenn er sich ändert?" },
  "...",
  "Ja.",
  { wait: 700 },
  { notify: "becken3" },
] });

// CIVIC REST: Nagi·wa's voice, always kind, always formal, saying nothing (dialog-style-guide §6); no answer goes through
Object.assign(Nagiwa.contacts, { civic_rest: { name: "CIVIC REST", color: "#e8f0ff", status: "online", if: "day>7", unread: "!read_civic_rest",
  open: [{ if: "!read_civic_rest", then: [{ set: "read_civic_rest" }, "Station 5-Mitte. Ruhe-Erschöpfung.", "Und antworten kann man nicht. Da steht NICHT ZUSTELLBAR."] }] } });
Cutaway.state.view("read_civic_rest");
Nagiwa.threads.civic_rest = [
  { from: "civic_rest", if: "day>7", at: "05:40", text: "Ihr Angehöriger TEO REYES wurde heute um 05:40 wegen Ruhe-Erschöpfung in die Obhut von Civic Rest übernommen." },
  { from: "civic_rest", if: "day>7", at: "05:40", text: "Station 5-Mitte. Besuche sind derzeit nicht vorgesehen. Wir benachrichtigen Sie." },
  { from: "civic_rest", if: "day>7", text: "NICHT ZUSTELLBAR" },
];

// ---- Tuesday night: the dream (game/traum.js). The bed leads into it from 01:00 with Lull behind the ear, and only once Juno knows
// that her implant is the same and keeps her awake (OBS-4, game/kapitel3_lull.js); on Wednesday from 01:00 again, once she knows where
// Teo looks (know_teo_cam). While she dreams the clock stands
const bed = Cutaway.room.get("flat").hotspots.bed;
const DREAM = [
  "Mit Lull schlafen.",
  "Ich kleb es mir hinters Ohr. Neben das andere.",
  // the screen goes black slowly, and the music already turns into the dream's while it does; the dream comes in bent and dark
  { music: { stop: true, fade: 3 } }, { music: { theme: "glass", intensity: 0.15, fade: 5 } },
  { fade: "out", ms: 3500 },
  { set: "dreaming" },
  { goto: "traum", transition: false },
  { wait: 700 },
  { dream: "in", ms: 4500, ease: "out" },
  "Lang, kurz, kurz, lang. Das Pflaster klopft hinterm Ohr.",
  "Und überall Bilder. Die Kameras der Stadt, alle auf einmal.",
];
// ---- the first night (§3.5, H6.5): an arrival, led and without a branch. Her own street through the sleepers' eyes, herself in it
// marked; the Witness notices her and says her name in every voice, shows her the murder in CAM 31 as he shows it to the sleepers, and
// last she drifts over the station in the Fifth, where Teo's body lies and doesn't answer. Then the four hours are up
const WAKE = [
  // waking: the picture made of code falls out of the screen, Juno's outline a moment longer, then black and the evening's card
  { music: { stop: true, fade: 3 } }, { sfx: "traum_fall" },
  { dream: "out", ms: 3200, ease: "in" },
  { wait: 900 },
  { fade: "out", ms: 0 },
  { unset: "dreaming" },
  { night_passes: true }, { unset: "deck_woke" },
  { goto: "flat", at: AF.bed, face: "se", transition: false },
  { time: "18:00", day: "+1" },
  { evening_card: true },
  { fade: "in", ms: 700 },
  { wake: true },
];
Cutaway.room.get("traum_kowalski").hotspots.selbst.use = [
  "Das bin ich. Am Sonntag, vor dem Haus.",
  "Vier kleine Ecken um mein Gesicht. Weiße, nicht meine.",
  "Die haben mich markiert. Alle, die schlafen.",
  { wait: 800 },
  { say: "zeuge", text: "juno." },
  "Das hab ich schon mal gehört. Auf meinem Schirm.",
  { say: "zeuge", text: "wir zeigen dir was." },
  { sfx: "traum_blitz" }, { dream: "flash", ms: 1800, ease: "out", wait: false }, { goto: "traum_cam31", transition: false }, { wait: 1500 },
  "Die alte Metro. Ines.",
  { say: "zeuge", text: "um drei. jede nacht." },
  "Das hat keiner. Außer mir.",
  { say: "zeuge", text: "wir haben es gesehen. jede nacht." },
  { wait: 900 },
  { goto: "traum_station", transition: "dissolve" }, { wait: 1200 },
  "Betten. Reihen von Betten, in weißem Licht.",
  "Das ist die Station im Fünften, und da liegt er.",
];
Cutaway.room.get("traum_station").hotspots.teo_bett.use = [{ if: "day=8", then: [
  "Teo.",
  "Teo, ich bin's. Ich bin hier.",
  "...",
  "Er hört nicht. Hier hört keiner.",
  ...WAKE,
], else: ["Da liegt er. Aber er selbst sitzt in CAM 33, am Rand."] }];
// ---- the second night (§3.6, §3.7, H6.6): Juno can move now. In CAM 33 Teo sits on the rim and wants her to stay; then the Witness wants
// the same and what the sleepers want doesn't fit together, and Juno answers him: decision 3 (e3). The raid that follows is H6.7's
const DREAM2 = [
  "Mit Lull schlafen. Noch einmal.",
  { music: { stop: true, fade: 3 } }, { music: { theme: "glass", intensity: 0.15, fade: 5 } },
  { fade: "out", ms: 3500 },
  { set: "dreaming" },
  { goto: "traum", transition: false },
  { wait: 700 },
  { dream: "in", ms: 4500, ease: "out" },
  "Wieder die Bilder. Diesmal treib ich nicht.",
];
const T = (/** @type {string} */ text) => ({ say: "teo", text });
const Z = (/** @type {string} */ text) => ({ say: "zeuge", text });
Nagiwa.talkTree("k3_teo", [
  ["„Komm mit. Bitte.“", [T("Wohin? Zur Schicht?"), T("Ich bin nicht krank, Ju. Ich bin nur nicht mehr müde.")]],
  ["„Ich bleib ein bisschen.“", ["Er rückt zur Seite, wie auf dem Dach.", T("Da. Unser Platz.")]],
  ["„...“", [T("Du musst nichts sagen. Hier muss keiner was.")]],
], "„Ich kann nicht bleiben, Teo.“");
// decision 3, never by accident (story §5): three answers, no way back; each with what the Witness does (the user, 2026-11-24)
Cutaway.dialog("k3_zeuge", { main: [
  { text: "„Ich helfe dir.“", goto: "end", then: [{ set: "e3", value: "help" }, { dream_mood: "warm" }, { wait: 1400 }, Z("wach."),
    "Die Bilder stehen still. Und sie sind warm."] },
  { text: "„Gib mir meinen Bruder zurück.“", goto: "end", then: [{ set: "e3", value: "brother" }, { wait: 600 },
    { say: "teo", text: "ich will nicht, ju." }, "Das war Teo. Unter all den anderen.", "Er hält ihn nicht fest. Teo will bleiben."] },
  { text: "„Du bist genau wie die.“", goto: "end", then: [{ set: "e3", value: "same" }, { dream_mood: "out" }, { wait: 4200 },
    "Ein Bild nach dem anderen geht aus. Wie damals in der Halle."] },
] });
Cutaway.room.get("traum_cam33").hotspots.teo.use = [
  T("Ju. Du bist ja wach."),
  T("Hier ist es still. Hörst du? Keine Pumpen."),
  { if: "teo_talk=papa", then: [T("Papa ist nicht hier. Ich hab gesucht. Aber die Halle ist hier, und von oben ist sie schön.")] },
  { if: "teo_talk=essen", then: [T("Hier hat keiner Hunger. Das ist das Beste.")] },
  { if: "teo_talk=schicht", then: [T("Hier gibt's keine Schicht. Und keiner fragt, ob ich wach bin.")] },
  { dialog: "k3_teo" },
  // the Witness takes her back into the room of pictures: he wants what Teo wants, and the sleepers' two wishes don't fit
  { sfx: "traum_blitz" }, { dream: "flash", ms: 1800, ease: "out", wait: false }, { goto: "traum", transition: false }, { wait: 1200 },
  Z("bleib. wie er."),
  Z("wir sagen nichts über die nachbarn."),
  Z("wir wollen nicht mehr aufwachen."),
  "Ihr wollt beides. Das geht nicht.",
  Z("bleib."),
  { dialog: "k3_zeuge" },
  // the raid follows (game/kapitel3_razzia.js puts its steps here)
];
bed.use = [{ if: ["day=8", "time>=01:00", "!bed_closed"], then: [
  { if: "!has:lull", then: ["Ich lieg da und denk an Teo. So schlaf ich heute nicht."],
    else: [{ if: "!know_obs4", then: ["Ich nehm das nicht. Dann lieg ich da wie die anderen."], else: DREAM }] },
], else: [{ if: ["day=9", "time>=01:00"], then: [
  // Wednesday is the last evening (its bed is closed for sleeping through), but the dream is no sleep: it needs to know where Teo looks
  { if: "!know_teo_cam", then: ["Tausend Bilder, und ich weiß nicht, in welchem er ist.", "Tinte weiß, wohin er schaut."], else: DREAM2 },
], else: bed.use }] }];
Nagiwa.holds.push(() => (Cutaway.state.flag("dreaming") ? "Im Traum gibt es keine Uhr." : null));
// the bed opens at 01:00 on Wednesday too: the clock stops there
Cutaway.moment("one_wed", { room: "deck", day: 9, from: "00:45", to: "01:00", if: "~never", unseen: [] });

// ---- hints (EVI's): every state on the way needs one
const HOME = ["door", "door_juno", "stairs", "kessel_door", "deck", "back"];       // the way back to the deck
// (a list of its own, so the raid, game/kapitel3_razzia.js, can put its own before it: an act's hints are set at once)
Nagiwa.k3Hints = [
  // the first night is led: wherever Juno is, her brackets show where it goes on
  { if: ["dreaming", "day=8"], about: ["p_kowalski", "selbst", "teo_bett"],
    text: ["Hier schläft alles. Nur deine Klammern sind wach.", "Deine Klammern sind cyan. Sie zeigen, wo es weitergeht.", "Klick, was in deinen Klammern steht."] },
  { if: "dreaming", about: ["p_cam33", "teo", "zurueck"],
    text: ["Teo ist in einem dieser Bilder.", "Tinte hat gesagt, wohin er schaut. In die Pumpenhalle.", "Flieg in CAM 33 und sprich mit Teo."] },
  // the pump hall and Tinte (game/kapitel3_flutwerk.js, §12): the gate, then Tinte, on either evening until she has told where Teo looks
  { if: ["!know_flutwerk", "!know_teo_cam"], about: ["steg", "keypad", "photo_stamp", "pad_2", "pad_0", "pad_7", "pad_4"],
    text: ["Tinte hat geschrieben. Die Tür will Teos Zahl.", "Das Jahr vom Dach. Welches Dach meint er?", "Mach das Foto am Deck ganz auf. Unten rechts steht das Jahr."] },
  { if: "!know_teo_cam", about: ["steg", "door", "tinte"],
    text: ["Tinte war dabei, als er umfiel.", "Sie ist im Becken-Raum der Pumpenhalle. Vom Drain-Markt aus, rechts am Wasser.", "Geh durchs Tor zum Becken-Raum und sprich mit Tinte."] },
  // OBS-4 and Lull (game/kapitel3_lull.js, §12): both before the first night, in either order
  { if: ["day=8", "!know_obs4"], about: ["app_cache", "cache_note_obs_handbook", "pruef_obs4_over", "pruef_obs4_spot0", "close", ...HOME],
    text: ["Ines' Tabellen haben oben eine Kopfzeile. Die hast du noch nicht gelesen.", "Das Wort darin kennst du. Aus deinem Handbuch.", "Leg die Protokolle mit PRÜFEN neben das Beobachter-Handbuch."] },
  { if: ["day=8", "!has:lull"], about: ["pflegerin", "steg", "alley", "curtain", "sable", "door", "door_juno", "stairs", "kessel_door", "back"],
    text: ["Lull kostet nichts. Das sagen alle.", "In der Klinik sitzt ab sieben Marit. Oder Sable hat welches.", "Hol dir Lull in der Klinik und kleb es dir ab eins im Bett hinters Ohr."] },
  { if: ["day=8", "time>=01:00"], about: ["bed", "close", ...HOME],
    text: ["Es ist spät. Du hast seit gestern nicht geschlafen.", "Das Bett ist ab eins offen.", "Geh ins Bett."] },
  { if: "day=8", about: ["wait", "bed", "close", ...HOME],
    text: ["Teo liegt auf der Station. Besuchen darf man nicht.", "Heute Nacht passiert hier nichts mehr.", "Warte bis eins und geh ins Bett."] },
  { if: ["day=9", "time>=01:00"], about: ["bed", "close", ...HOME],
    text: ["Teo ist da drin. Und jetzt weißt du, wo.", "Mit Lull kommst du zu ihm.", "Geh ins Bett und schlaf mit Lull."] },
  { if: "day=9", about: ["wait", "bed", "close", ...HOME],
    text: ["Die in Weiß sind jetzt im Haus.", "Ab eins geht das Bett auf. Dann zu Teo.", "Warte bis eins und geh ins Bett."] },
];
Cutaway.hints(Nagiwa.k3Hints, { act: "kapitel3" });

// ---- the act. It begins from a clean state, whichever way: what Chapter 2 hands on comes along in `keep` (§2.1), and from the title
// screen it stands on the plain way through Chapter 2 (its main click path: the clip sold to Vesper) and through Chapter 1 before it
const CLIPS = Object.keys(Nagiwa.cache).filter((id) => id.startsWith("clip_"));
Cutaway.act("kapitel3", {
  title: "Kapitel 3", name: "Lull", room: "flat", actor: "juno", fresh: true,
  // what this chapter reads, what only passes through for Chapter 4 (forgery_proven, k1b), and the Kassenbuch with the clips
  keep: ["e2", "lantern_found", "led_quiet", "moth_student", "teo_talk", "evi_trust", "chits", "forgery_proven", "k1b",
    ...Object.keys(Nagiwa.ledger).map((id) => `ledger_${id}`), ...CLIPS.map((id) => `cache_${id}`),
    "anon_clip_kessler_ring", "anon_clip_morrow_bribe", "anon_clip_traeger",          // the clips the editor can anonymise (only while Vesper buys)
    "got_ausweis", "got_haken"],
  // left behind on purpose (sh tools/handoff.sh): Tinte opens CAM 33 to everyone here, and the flight is a chain that needs neither
  leave: ["link_cam33", "window_open", "ladder_down"],
  start: [
    { time: "18:00", day: 8 }, { give: "evi_bag", to: "juno" },
    // (the Kassenbuch's entries pay as they are written: the money as it stands at the end of that way comes after them)
    { if: "!e2", then: [{ set: "e2", value: "vesper" }, { set: "teo_talk", value: "papa" },
      { ledger: "kessler", value: "full" }, { ledger: "wren_advance", value: "paid" }, { ledger: "wren", value: "sold" }, { ledger: "wren_live", value: "paid" }, { ledger: "ines", value: "dead" },
      { ledger: "vesper_ines", value: "sold" },
      { set: "chits", value: 6550 }, { set: "cache_clip_kessler_ring" }, { set: "cache_clip_ines_death" }] },
    // the prologue's answer, which the flat's door, the chat and Sable's contact read, from the Kassenbuch's line (as Chapter 2's start):
    // without it the door holds her in the flat ("Erst kommt der Auftrag")
    ...["full", "cut", "nothing"].map((v) => ({ if: `ledger_kessler=${v}`, then: [{ set: "p1", value: v }] })),
    { if: "got_ausweis", then: [{ give: "ausweis" }] }, { if: "got_haken", then: [{ give: "haken" }] },
    { place: "juno", room: "flat", at: AF.deck, face: "ne" },
    // Juno's old access and the codes she has had since Chapter 1 and 2
    ...["cam03", "cam04", "cam07", "cam18", "cam21", "cam22", "cam23", "cam24", "cam25", "cam30"].flatMap((c) => [{ set: `code_${c}` }, { set: `link_${c}` }]),
    { cache: "note_kessler_photo" }, { cache: "note_obs_handbook" },
    // Ines' file from the freezer, which every way through Chapter 2 finds (Monday's clock waits for it), and the forgery's note with its proof
    { cache: "note_civic_rest" }, { if: "forgery_proven", then: [{ cache: "note_forgery" }] },
    { set: "know_ines" }, { set: "saw_varga" }, { set: "read_kessler" },
    { set: "fridge_empty" }, { set: "rent_notice" }, { set: "moth_met" }, { set: "bao_soup" },
    // the rooms she knows: nobody asks whether she has been there, and each would double its states
    { been_to: ["flat", "deck", "kessel_14", "kessel_lobby", "kowalski", "gasse", "laundromat", "sims", "dach", "dach_blick", "dach_sitzen", "lucky_static", "jade_row", "okonkwo_shop", "drain_market", "sable_booth", "cam15", "signal_lost", "flat_danach", "cam03", "cam04", "cam07", "cam07v", "cam14", "cam18", "cam21", "cam22", "cam23", "cam24", "cam25", "cam30", "cam31", "sumpf", "sumpf_fahrt", "lantern_versteck", "drain_arrival", "weg1", "lerche_eg", "shop24", "lerche_flur", "klinik", "sump_runner", "cam26", "funk", "k2_protokolle", "transit_neun", "cam09"] },
    { solo: true },
  ],
});
})();
