// transit_neun: the checkpoint at the foot of the Transitachse (docs/kapitel3-design.md §3.3, §9.2, H6.8), baked from its map
// (art/rooms/transit_neun.map.js, BLOCKS until H6.11): the long hall, 24 x 7 m, scrolling right. Juno comes in from Fischermann Street,
// down the stairs past the old fish market (weg1's gate, open from Chapter 3 on). Her gate at the first check is red: she is in the
// waiting hall, not in the lane behind the glass; at its far end the guard at the application counters turns her away. Never needed, no
// flag: only words, and who waits changes with the day and the hour (props by the clock, looks only).
"use strict";

(function () {
  const A = Nagiwa.at.transit_neun, L = Nagiwa.layouts.transit_neun;
  // when each group of the map's props is there (art/rooms/transit_neun.map.js: the id's first letter)
  /** @type {Record<string, any>} */
  const WHEN = {
    a: "time<20:00", b: ["time>=20:00", "time<23:00"], c: "time>=23:00", w: ["day=9", "time<23:00"], l: "time<23:00",
    guard2: "time<23:00", guard3: "time<23:00",
    board_8_a: ["day=8", "time<20:00"], board_8_b: ["day=8", "time>=20:00"], board_9_a: ["day=9", "time<20:00"], board_9_b: ["day=9", "time>=20:00"],
  };
  const when = (/** @type {string} */ id) => WHEN[id] ?? (/^[abcwl]_/.test(id) ? WHEN[id[0]] : undefined);
  const props = A.props.map((/** @type {any} */ p) => (when(p.id) ? { ...p, if: when(p.id) } : p));
  // (CAM 09 over the first check sees the same hall: game/kapitel3_tochter.js)
  Nagiwa.transit = { props };
  // the voices (a voice only: the figure is the map's prop): each line over the one who speaks, on the screen as the camera stands when Juno
  // talks from her place (it follows her: her feet 20 px under the middle, kept inside the hall's picture)
  const SW = 320, SH = 180, [RW, RH] = [1008, 650];
  const box = (/** @type {string} */ id, /** @type {number[]} */ spot, up = 26) => {
    const cx = Math.max(0, Math.min(RW - SW, Math.round(spot[0] - SW / 2))), cy = Math.max(0, Math.min(RH - SH, Math.round(spot[1] - 20 - SH / 2)));
    const [x, y] = L.props[id].at;
    return { x: x - cx, y: y - cy - up, w: 170, align: /** @type {"center"} */ ("center") };
  };
  for (const [id, name, color, lineBox, voice] of /** @type {[string, string, string, any, any][]} */ ([
    ["tn_wache", "Wache", "#d8dee8", box("guard1", A.counter, 58), { pitch: 46, range: 2, wave: "square", syllable: 80, speed: 1.0 }],
    ["tn_mutter", "Mutter", "#c8b0e0", box("a_mother", A.mother, 42), { pitch: 62, range: 5, wave: "triangle", syllable: 72, speed: 1.0 }],
    ["tn_alter", "Alter Mann", "#c0b8a8", box("a_old", A.old, 42), { pitch: 40, range: 3, wave: "triangle", syllable: 90, speed: 0.85 }],
    ["tn_foto", "Frau mit Foto", "#e0c0c8", box("w_photo", A.photo, 58), { pitch: 60, range: 7, wave: "triangle", syllable: 70, speed: 1.1 }],
  ])) Cutaway.actor(id, { name, color, voice, lineBox });
  const W = (/** @type {string} */ text) => ({ say: "tn_wache", text });
  const M = (/** @type {string} */ text) => ({ say: "tn_mutter", text });
  const O = (/** @type {string} */ text) => ({ say: "tn_alter", text });
  const F = (/** @type {string} */ text) => ({ say: "tn_foto", text });

  // the guard at the first counter (§3.3): her old ID is no good, and there is no way up without a permit
  Nagiwa.talkTree("k3_wache", [
    ["„Ich will meinen Bruder besuchen. Teo Reyes, Station 5-Mitte.“", [W("Besuche auf den Stationen sind nicht vorgesehen."), W("Die Angehörigen werden benachrichtigt."),
      "Ich bin benachrichtigt worden.", W("Dann ist ja alles in Ordnung.")]],
    ["„Wie kommt man da hoch, wenn man keine hat?“", [W("Gar nicht."), W("Einen schönen Abend noch.")]],
  ], "„Nein. Hab ich nicht.“");
  const WACHE = [
    W("Ausweis, bitte."),
    { if: "has:ausweis", then: [
      "Ich leg meinen alten auf das Lesegerät.", { sfx: "glitch" }, "CIVIC MONITOR, J. REYES. UNGÜLTIG.",
      W("Dieser Ausweis ist ungültig. Haben Sie eine Arbeitserlaubnis?"), { dialog: "k3_wache" },
    ], else: ["Hab ich nicht dabei.", W("Dann kann ich nichts für Sie tun.")] },
    "Hinauf komm ich nicht. Aber hinein vielleicht.",
  ];

  // coming in: the camera starts up on the ad and the board, how few go up today, and comes down to her at the doors
  const ENTER = [
    { camera: [430, 60], ms: 1 }, { wait: 600 },
    "Die Tafel zählt, wie viele heute hochdürfen. Und wie viele nicht.",
    { camera: [0, 118], ms: 2200, ease: "inOut" }, { camera: "follow" },
  ];

  Cutaway.room("transit_neun", {
    name: "Transit 9", background: "transit_neun_bg", size: /** @type {[number, number]} */ ([1008, 650]),
    walk: A.walk, holes: A.holes, props,
    light: { ambient: 0.8, lamps: A.lamps.map((/** @type {any} */ { bake, zone, ...lamp }) => lamp) },
    ambience: ["neon_buzz", "city_far"], music: { theme: "juno", intensity: 0.25 },
    enter: ENTER,
    hotspots: {
      doors: { name: "Glastüren", poly: A.doorsPoly, walkTo: A.doors, face: "nw", look: "Draußen regnet es. Da geht's zurück zum Fischmarkt.",
        use: [{ goto: "weg1", at: Nagiwa.at.weg1.fish, face: "right" }] },
      booth: { name: "Kabine", poly: A.boothPoly, walkTo: A.booth, face: "nw",
        look: ["In der Kabine sitzt eine Wache und schaut nicht mal hoch.", "Muss er auch nicht. Das Tor sagt es für ihn."],
        use: "Mit dem red ich nicht. Der ist nur zum Aufpassen da." },
      gate: { name: "Tor", poly: A.gate3Poly, walkTo: A.gate, face: "ne",
        look: ["Das Tor leuchtet rot, wenn ich davorsteh.", "Rot heißt keine Erlaubnis. Für die mit Erlaubnis leuchtet es cyan, und es geht auf die Spur hinterm Glas."],
        use: "Durch das rote komm ich nur in den Wartesaal." },
      glass: { name: "Glaswand", poly: A.glassPoly, walkTo: A.glass, face: "ne",
        look: [{ if: "time<23:00", then: ["Hinter dem Glas die Spur für die mit Erlaubnis. Fast leer.", "Wer da geht, schaut nicht rüber."],
          else: ["Hinter dem Glas die Spur für die mit Erlaubnis. Um die Zeit geht da keiner mehr."] }] },
      arch: { name: "Röhren", poly: A.arch1Poly, walkTo: A.tubes, face: "ne",
        look: ["Die Bögen, dahinter die Röhren. Die Aufzüge rauf in den Schacht.", "In so einem bin ich runtergefahren. An meinem letzten Tag da oben."] },
      bench: { name: "Bänke", poly: A.bench13Poly, walkTo: A.bench, face: "sw",
        look: ["Bänke aus Blech, am Boden festgeschraubt. Hier wartet man im Sitzen oder gar nicht.", "Hinten in jeder Reihe schläft einer."] },
      belt: { name: "Absperrung", poly: A.beltPoly, walkTo: A.belt, face: "se",
        look: "Pfosten und ein rotes Band. Dahinter die Schlange zu den Schaltern, wenn es eine gibt." },
      wache: { name: "Wache", poly: A.guard1Poly, walkTo: A.counter, face: "ne", z: 5,
        look: ["Eine Wache in Weiß und Grau. Ein rotes Licht an der Kappe.", "Kein Name. Die haben hier keine Namen."],
        talk: WACHE },
      mother: { name: "Mutter mit Kind", poly: A.a_motherPoly, walkTo: A.mother, face: "sw", if: WHEN.a, z: 5,
        look: "Eine Mutter mit ihrem Kind. Das Kind schläft fast, sie hält die Nummer.",
        talk: ["Warten Sie schon lange?", M("Seit sechs. Sein Vater arbeitet oben, im Fünften."), M("Einmal im Monat dürfen wir ihn sehen. Heute wär der Tag."),
          "Ich hoffe, sie rufen Sie auf."] },
      old: { name: "Alter Mann", poly: A.a_oldPoly, walkTo: A.old, face: "ne", if: "time<23:00", z: 5,
        look: "Ein alter Mann mit einem Koffer. Er hält ihn fest, als ob er gleich losgeht.",
        talk: [O("Ich hab eine Erlaubnis gehabt. Vierzig Jahre."), O("Dann haben sie mich ausgemustert. Meine Sachen sind noch oben."),
          "Und jetzt?", O("Jetzt frag ich jeden Abend, ob ich sie holen darf."), O("Morgen vielleicht.")] },
      photo: { name: "Frau mit Foto", poly: A.w_photoPoly, walkTo: A.photo, face: "se", if: WHEN.w, z: 5,
        look: "Eine Frau hält jedem, der vorbeigeht, ein Foto hin.",
        talk: [F("Haben Sie ihn gesehen? Mein Sohn. Er ist auf der neuen Station."), F("Sie sagen, er schläft gut. Sie sagen, besuchen kann man ihn nicht."),
          "Das sagen sie mir auch."] },
      sleeper: { name: "Schläfer", poly: A.c_s2Poly, walkTo: A.sleeper, face: "sw", if: WHEN.c, z: 5,
        look: ["Der schläft im Sitzen. Hinterm Ohr ein Pflaster von Lull.", "LULL WHILE YOU WAIT. Machen sie also."],
        talk: "Den weck ich nicht. Der ist ganz woanders." },
      robot: { name: "Putzroboter", poly: A.c_robotPoly, walkTo: A.robot, face: "se", if: WHEN.c, z: 4,
        look: "Ein Putzroboter. Er wischt um die Schlafenden herum." },
    },
  });
})();
