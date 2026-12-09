// Nagiwa: Chapter 3's pump hall and Tinte (docs/kapitel3-design.md §3.2, P1 to P5), step H6.3 of docs/PLAN.md. On Tuesday BECKEN 3 writes
// that the gate wants Teo's number, the year of the roof; the old photo opened whole has the year in its corner ('74); the walkway to the
// Flutwerk goes off the Drain Market at its right edge under Data 1C/GB (the user's choice, 2026-12-09); the staff door's keypad takes
// Teo's PIN, typed digit by digit, and only at the end shows whether it was right; below, in the basin room, Tinte behind the glass tells
// what happened and where Teo looked when he slept, and opens CAM 33 to everyone over her node.
//   know_flutwerk   the staff door opened with Teo's PIN (it opens with the number from then on)
//   know_teo_cam    Tinte told where Teo looks in his sleep: CAM 33 (the second dream night needs it, §3.6)
//   code_cam33, link_cam33   CAM 33 open to everyone over BECKEN 3 (Chapter 2's were Sable's code; Chapter 3 leaves those behind)
//   steg_pin        how far the PIN is typed while the keypad is open: 1 to 3 right so far, x1 to x3 with a wrong digit among them
// Both rooms are blocks for now (art/rooms/flutwerk_steg.map.js, art/rooms/becken_raum.map.js), painted in H6.11.
"use strict";

(function () {
const AS = Nagiwa.at.flutwerk_steg, AB = Nagiwa.at.becken_raum, AM = Nagiwa.at.drain_market, AP = Nagiwa.at.steg_pad;
const TI = (/** @type {string} */ text) => ({ say: "tinte", text });
const MAIN = ["day>7", "!off_main"];        // the main thread of Chapter 3 (its threads' runs shut it)

// ---- P1: BECKEN 3 on Tuesday, as short as Tinte talks. The contact is Chapter 2's (game/kapitel2_ende.js); Chapter 3 begins fresh,
// so it shows there from the chapter on, with Monday's message
const becken3 = Nagiwa.contacts.becken3;
becken3.if = { or: [becken3.if, "day>7"] };
for (const m of Nagiwa.threads.becken3) m.if = { or: [m.if, "day>7"] };
Nagiwa.threads.becken3.push(
  { from: "becken3", if: "day>7", at: "18:00", text: "Tor drei. Die Tür will seine Zahl. Jeder hat eine eigene." },
  { from: "becken3", if: "day>7", at: "18:00", text: "Er hat sie mir nie gesagt. Nur: das Jahr vom Dach." },
);

// ---- P2: the old photo, opened whole, has the date an old camera stamped into its corner (art/ui/deck_wallpaper.px.js). A click on it,
// not a look: what Juno says is no flag (the player knows the number from then on, or knew it)
Nagiwa.deckParts.push((/** @type {any} */ hs) => {
  hs.photo_stamp = { name: "Datum", rect: Nagiwa.at.deck.photoStamp, if: "deck_app=photo", z: 10,
    look: "Unten rechts in der Ecke steht ein Datum, orange, wie es alte Kameras ins Bild gedruckt haben.",
    use: ["Vierundsiebzig.", "Papa hat das gemacht. Das Jahr vom Dach."] };
});

// ---- the way there: off the Drain Market at its right edge, under Data 1C/GB, along the water
Cutaway.room.get("drain_market").hotspots.steg = { name: "Zum Flutwerk", rect: AM.stegRect, walkTo: AM.steg, face: "right", if: "day>7",
  look: "Da geht ein Steg am Wasser entlang. Zum Flutwerk, zu Teos Halle.",
  use: [{ goto: "flutwerk_steg", at: AS.arrive, face: "ne" }] };

const steg = Cutaway.room.get("flutwerk_steg");
const PIPES = "Die Rohre gehen bis ins Meer. Da schäumt das Wasser raus, das die Halle aus der Stadt pumpt. Teos Arbeit, Tag für Tag.";
Object.assign(steg, { ambience: ["kanal_wasser"] });
Object.assign(steg.hotspots, {
  back: { name: "Zum Markt", poly: AS.backPoly, walkTo: AS.back, face: "sw", use: [{ goto: "drain_market", at: AM.steg, face: "left" }] },
  letters: { name: "Flutwerk", poly: AS.lettersPoly, look: "FLUTWERK, so groß, dass man es vom Wasser aus liest. Das Salz frisst die Farbe." },
  sign: { name: "Schild", poly: AS.signPoly, look: "PUMP HALL 3. NO ENTRY. Hier hab ich um vier gestanden. Keiner hat aufgemacht." },
  door: { name: "Personaltür", poly: AS.doorPoly, walkTo: AS.door, face: "ne", look: "Die Tür für die Schicht. Teo ist hier jeden Abend rein.",
    use: [{ if: "know_flutwerk", then: [{ goto: "becken_raum", at: AB.arrive, face: "se" }], else: ["Zu. Daneben ist ein Zahlenfeld."] }] },
  keypad: { name: "Zahlenfeld", poly: AS.keypadPoly, walkTo: AS.keypad, face: "ne",
    look: "Ein Zahlenfeld. Jeder in der Schicht hat seine eigene Nummer, schreibt Tinte.",
    use: [{ if: "know_flutwerk", then: ["Die Tür kennt jetzt seine Zahl. Sie geht auf, wenn ich komme."],
      else: [{ if: MAIN, then: [{ sfx: "zoom" }, { goto: "steg_pad", transition: false }], else: ["Was soll ich da?"] }] }] },
  pipe1: { name: "Rohr", poly: AS.pipe1Poly, look: PIPES }, pipe2: { name: "Rohr", poly: AS.pipe2Poly, look: PIPES },
});

// ---- P3: the keypad, close. Juno types Teo's number like the beat at CAM 31, digit by digit; only the end says whether it was right.
// The digits typed are shown (steg_typed, a view); what counts is steg_pin. Leaving the pad forgets what was typed
const PIN = "2074";
const OPEN = [{ unset: "steg_pin" }, { steg_shows: "open" }, { sfx: "link" }, { wait: 700 },
  "REYES, T. – SHIFT B. Das ist er.", "Er hat sich das Jahr vom Dach ausgesucht.",
  { set: "know_flutwerk" }, { steg_shows: "" }, { sfx: "door_open" }, { goto: "becken_raum", at: AB.arrive, face: "se" }, "Die Treppe runter. Ganz nach unten."];
const WRONG = [{ unset: "steg_pin" }, { steg_shows: "wrong" }, { sfx: "glitch" }, "Rot. Das war nicht seine Zahl.", { steg_shows: "" }];
/** the steps of a key: how far the PIN is right after it @param {string} d */
const key = (d) => [{ sfx: "type" }, { steg_shows: `+${d}` },
  { if: "!steg_pin", then: [{ set: "steg_pin", value: d === PIN[0] ? "1" : "x1" }],
    else: [{ if: "steg_pin=1", then: [{ set: "steg_pin", value: d === PIN[1] ? "2" : "x2" }],
      else: [{ if: "steg_pin=x1", then: [{ set: "steg_pin", value: "x2" }],
        else: [{ if: "steg_pin=2", then: [{ set: "steg_pin", value: d === PIN[2] ? "3" : "x3" }],
          else: [{ if: "steg_pin=x2", then: [{ set: "steg_pin", value: "x3" }],
            else: [{ if: "steg_pin=3", then: d === PIN[3] ? OPEN : WRONG, else: WRONG }] }] }] }] }] }];
const [K0, KY, KW, KH, KG] = AP.keys;
/** a key's rect: 1 to 9 in rows of three, 0 under the 8 @param {string} d */
const keyRect = (d) => { const i = d === "0" ? 10 : Number(d) - 1; return [K0 + (i % 3) * (KW + KG), KY + Math.floor(i / 3) * (KH + KG), KW, KH]; };
/** @type {Record<string, any>} */
const keys = {};
for (const d of "1234567890") keys[`pad_${d}`] = { name: d, rect: keyRect(d), z: 5, use: key(d) };
Cutaway.room("steg_pad", { name: "Zahlenfeld", color: "#06140f", buttons: false, observe: true, lines: "top",
  hotspots: { ...keys,
    back: { name: "Zurück", rect: AP.back, z: 5, use: [{ unset: "steg_pin" }, { steg_shows: "" }, { goto: "flutwerk_steg", at: AS.keypad, face: "ne", transition: false }] } } });

// what the display shows: the digits typed (a view: only shown), the door's answer while it says it
Cutaway.state.view("steg_typed");
Cutaway.script.action("steg_shows", (s) => {
  const S = Cutaway.state, v = String(s.steg_shows);
  if (v.startsWith("+")) S.set("steg_typed", String(S.flag("steg_typed") || "") + v.slice(1));
  else if (v) S.set("steg_typed", v); else S.unset("steg_typed");
});
const [BACK, SHIFT] = Cutaway.i18n.declare("steg_pad", ["ZURÜCK", "REYES, T. - SHIFT B"]);
Cutaway.events.on("frame.screen", (/** @type {CanvasRenderingContext2D} */ ctx) => {
  if (Cutaway.scene.room?.id !== "steg_pad") return;
  const t = Nagiwa.t, hud = Cutaway.font.get("hud"), typed = String(Cutaway.state.flag("steg_typed") || "");
  const C = { ink: "#0c0e1a", panel: "#1a2337", key: "#2f3e5a", edge: "#617aa0", text: "#dafcff", amber: "#eea040", red: "#ff3a3a", cyan: "#62def0" };
  const box = (/** @type {number[]} */ [x, y, w, h], /** @type {string} */ c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  box([0, 0, 320, 180], "#06140f");
  const [px, py, pw, ph] = AP.panel;
  box([px - 2, py - 2, pw + 4, ph + 4], C.edge); box([px, py, pw, ph], C.panel);
  const [dx, dy, dw, dh] = AP.display;
  box([dx, dy, dw, dh], C.ink);
  const shown = typed === "open" ? "OK" : typed === "wrong" ? "----" : [0, 1, 2, 3].map((i) => typed[i] ?? "_").join(" ");
  hud.draw(ctx, shown, dx + dw / 2, dy + 6, { color: typed === "wrong" ? C.red : typed === "open" ? C.cyan : C.amber, align: "center" });
  for (const d of "1234567890") {
    const [x, y, w, h] = keyRect(d);
    box([x, y, w, h], C.key); box([x, y, w, 1], C.edge);
    hud.draw(ctx, d, x + w / 2, y + h / 2 - 2, { color: C.text, align: "center" });
  }
  if (typed === "open") hud.draw(ctx, t(SHIFT), AP.name[0], AP.name[1], { color: C.cyan, align: "center" });
  const [bx, by, bw, bh] = AP.back;
  box([bx, by, bw, bh], C.key); hud.draw(ctx, t(BACK), bx + bw / 2, by + bh / 2 - 2, { color: C.text, align: "center" });
});

// ---- P4, P5: the basin room. Tinte at the glass; above, the shift works from 20:00 and sleeps from 23:00; down here it is quiet
const becken = Cutaway.room.get("becken_raum");
Object.assign(becken, { ambience: ["kanal_wasser"] });
Object.assign(becken.hotspots, {
  door: { name: "Treppe", poly: AB.doorPoly, walkTo: AB.door, face: "nw", use: [{ goto: "flutwerk_steg", at: AS.door, face: "sw" }] },
  tinte: { name: "Tinte", poly: AB.glassPoly, walkTo: AB.glass, face: "ne",
    look: ["Hinter dem Glas ist das Filterbecken. Und Tinte, größer als mein Zimmer.", "Ihr Kragen glimmt, wenn sie redet."],
    use: [{ once: [TI("Du bist die Schwester."), "Ja. Bist du Tinte?", TI("Ja. Komm näher. Das Glas ist dick.")] }, { dialog: "k3_tinte" }] },
  lockers: { name: "Spinde", poly: AB.lockersPoly, walkTo: AB.lockers, face: "nw",
    look: ["Die Spinde der Schicht, jeder mit einem kleinen Namensschild. Auf einem steht REYES.", "Sein Gehörschutz hängt noch dran. Er hat ihn nie vergessen."],
    use: "Abgeschlossen. Und ich will gar nicht wissen, was drin ist." },
  console: { name: "Pult", poly: AB.consolePoly, walkTo: AB.console, face: "ne",
    look: "Ein Pult für die Pumpen. Auf dem Schirm steht B3. Tintes Knoten, über den sie schreibt." },
});

// her talk (Nagiwa.talkTree, dialog-style-guide §6: slow, dry, very short sentences; she counts and says what she has counted)
Nagiwa.talkTree("k3_tinte", [
  ["„Wo ist er jetzt?“", [TI("Sein Körper ist oben im Fünften. Er selbst nicht."),
    TI("Wenn er geschlafen hat, hat er gezuckt und nach oben geschaut. Zur Kamera am Rand. Immer dahin."), "CAM 33.",
    TI("Die Kamera hängt an meinem Knoten. Ich mach sie auf. Für jeden."), { sfx: "link" },
    { set: "know_teo_cam" }, { set: "code_cam33" }, { set: "link_cam33" }, "CAM 33 ist offen. Ohne Code."]],
  ["„Was ist passiert?“", [], [
    ["„Erzähl mir, was passiert ist.“", [TI("Pause um elf. Alle schlafen. Um drei wachen sie auf."), TI("Er nicht."),
      TI("Ich hab den Arm ans Glas gelegt. Er hat nicht hergesehen."), TI("Der Vorarbeiter hat angerufen. Um halb sechs kamen zwei in Weiß."),
      TI("Freundlich.")]],
    ["„Wie viele waren es vor ihm?“", ["Sie hebt ein Kabel aus dem Wasser. Es ist voller Knoten.", TI("Zwölf Knoten. Er ist der zwölfte."),
      TI("Ich zähl, seit sie Lull gebracht haben.")]],
    ["„Wie ist das, wenn sie schlafen?“", [TI("Sie schlafen. Dann zucken sie. Alle. Im selben Moment."),
      TI("Wie ein Schwarm. Wie Fische, wenn ein Schatten übers Wasser geht.")]],
  ]],
  ["„Ich hol ihn zurück.“", [TI("..."), TI("Er wollte nicht mehr wach sein. Das hat er gesagt. Mir, nicht dir."), "Wann?", TI("Oft.")]],
], "„Ich komm wieder.“");

// ---- Wednesday night needs to know where Teo is (§3.6): the clock stops at 00:45 until Tinte has told it. (A stand-in until H6.6 builds
// the second dream night, which finds Teo only with know_teo_cam)
const [WHERE] = Cutaway.i18n.declare("waiting", ["Ich weiß nicht, wo ich Teo heute Nacht suchen soll. Tinte weiß es."]);
Nagiwa.holds.push((/** @type {number} */ to) => {
  const S = Cutaway.state;
  if (Cutaway.time.now.day !== 9 || S.flag("know_teo_cam") || S.flag("off_main") || !(to > Cutaway.time.parse("00:45"))) return null;
  return WHERE;
});
})();
