// Solve one act alone, from its start (the whole game would multiply every act by what the ones before leave):
//   node tools/solve-act.mjs kapitel1 [--full] [--max N] [--set flag,flag] [--from graph files] [--hold f,g] [--vary f,g] [--only f,g] [--workers N] [--json path.json]
// --set: flags for its start: one kept from the act before (with its value: k1a=lied), or off_<thread> to shut a side story (CLAUDE.md, checks);
// --from: the runs of the act before (build/graph/<act>_<run>.js, comma between them; sh tools/graph.sh makes them): the act begun from
// every way they end, as it keeps them, and searched from all at once (the engine's C15); with --full each start must be won;
// --hold, --vary, --only narrow those starts for a run about a part of the act (the engine's startsFrom): flags no start takes over (Ines'
// stick, in a run that shuts the main way), the only flags that make starts of their own (the run's own answers), the only ends that count;
// --workers: threads that search, default one less than the cores, at most 12.
// --starts-only (with --from): the hand-over alone, without searching the act (the engine's checkStarts): each start begun, nothing it
// was handed overwritten by the act's start, a move to make and a hint that holds there. Cheap, so it takes every way the act before ends.
import { writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { makeSolver, loadFor, describe, setSteps } from "../lib/cutaway/tools/lib/solver.mjs";
import { startsFromArgs, STARTS_OPTIONS } from "../lib/cutaway/tools/lib/starts.mjs";
import { startsVerdict } from "../lib/cutaway/tools/lib/verdict.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const act = args.find((a, i) => !a.startsWith("--") && !["--max", "--set", "--workers", "--json", ...STARTS_OPTIONS].includes(args[i - 1]));
if (!act) { console.error("usage: node tools/solve-act.mjs <act> [--full] [--max N] [--set flag] [--json out.json]"); process.exit(2); }
const kept = opt("--set");

// alone: going on to the next act ends the search there, as a demo ends after its last act
// (flag, or flag=value: an answer kept from the act before, k1a=lied; read as the engine's tools read it)
const setup = { page: "index.html", options: { act, demo: { acts: [act] } }, start: setSteps(kept) };
const starts = await startsFromArgs("index.html", act, args);
const only = args.includes("--starts-only");
if (only && !starts) { console.error("--starts-only needs --from: the runs of the act before"); process.exit(2); }
const solver = await makeSolver(loadFor(setup), { workers: only ? 0 : Number(opt("--workers", String(Math.min(12, availableParallelism() - 1)))), setup, starts: starts?.map((s) => s.flags) });
if (only) { if (startsVerdict(await solver.checkStarts())) process.exitCode = 1; process.exit(); }
const t0 = Date.now();
let shown = 0;
const progress = (text) => { if (Date.now() - shown > 30000) { shown = Date.now(); process.stderr.write(`  ... ${text}\n`); } };
const r = await solver.search({ full: args.includes("--full"), maxStates: Number(opt("--max", "1000000")), progress });
console.log(`${r.states} states in ${Date.now() - t0} ms${r.complete ? "" : " (stopped at the limit)"}`);
if (!r.solved) { console.log("UNSOLVABLE: no way to the end found"); process.exitCode = 1; }
else {
  console.log(`solved in ${r.path.length} moves:`);
  r.path.forEach((m, i) => console.log(`  ${String(i + 1).padStart(2)}. ${describe(m)}`));
  const out = opt("--json");
  if (out) { writeFileSync(out, JSON.stringify(r.path, null, 1)); console.log("wrote " + out); }
}
if (args.includes("--full")) {
  if (r.starts) {
    const bad = r.starts.map((s, i) => ({ ...s, i })).filter((s) => !s.solved || s.softlocks || s.hints);
    console.log(`starts: ${r.starts.length}, ${bad.length ? `${bad.length} with a problem` : "every one can be won"}`);
    for (const s of bad.slice(0, 10)) console.log(`  start ${s.i} ${JSON.stringify(s.flags)}: ${s.solved ? "can be won" : "CAN'T BE WON"}, ${s.softlocks} soft-locks, ${s.hints} states without a fitting hint`);
  }
  if (!r.complete) { console.log("soft-lock check incomplete: raise --max"); process.exitCode = 1; }   // nothing is proved then
  else if (r.softlocks.length) {
    console.log(`SOFT-LOCKS: ${r.softlocks.length} states can't reach the end. Shortest ways into one:`);
    for (const p of r.softlocks.slice(0, 5)) console.log("  " + p.map(describe).join(" > "));
    process.exitCode = 1;
  } else console.log("no soft-locks");
  if (r.hints) {
    if (r.hints.problems.length) {
      process.exitCode = 1;
      console.log(`HINTS: ${r.hints.problems.length} states without a fitting hint, by kind:`);
      /** @type {Map<string, any[]>} */
      const kinds = new Map();
      for (const p of r.hints.problems) { const k = `hint ${p.hint}: ${p.problem}`; if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(p); }
      for (const [k, l] of kinds) console.log(`  ${l.length}x ${k}\n     after: ${l[0].path.slice(-6).map(describe).join(" > ") || "(the start)"}`);
    } else console.log("hints: every state on the way has one");
  }
}
