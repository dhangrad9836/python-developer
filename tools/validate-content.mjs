/* Content validator: loads every module file with a fake `window` and checks the schema.
   Run: bun tools/validate-content.mjs
*/
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = "assets/js/content";
const files = readdirSync(dir).filter((f) => /^module-\d+\.js$/.test(f)).sort();

const BLOCKS = new Set(["p", "h", "h3", "code", "list", "callout", "table"]);
const KINDS = new Set(["tip", "warn", "note", "gotcha"]);

let errors = 0;
let warnings = 0;
const seen = new Set();
const win = { COURSE: { title: "x", modules: [] } };

function err(file, msg) {
  errors++;
  console.log(`  ERROR [${file}] ${msg}`);
}
function warn(file, msg) {
  warnings++;
  console.log(`  warn  [${file}] ${msg}`);
}

for (const file of files) {
  const src = readFileSync(join(dir, file), "utf8");
  const codeOnly = src.replace(/`[\s\S]*?`/g, "``"); // ignore code strings (they contain `import sys`)
  if (/^\s*(import|export)\s+[\w{*]/m.test(codeOnly)) err(file, "ES module syntax found; files must be plain scripts");
  try {
    // eslint-disable-next-line no-new-func
    new Function("window", "document", src)(win, {});
  } catch (e) {
    err(file, "failed to evaluate: " + e.message);
  }
}

const mods = win.COURSE.modules;
console.log(`Loaded ${mods.length} modules from ${files.length} files.`);

const expected = Number(files.length);
if (mods.length !== expected) err("all", `expected ${expected} modules, got ${mods.length}`);

mods.sort((a, b) => a.id - b.id);

let lessonTotal = 0;
let exTotal = 0;
let qTotal = 0;
let words = 0;

const countWords = (s) => (typeof s === "string" ? s.trim().split(/\s+/).filter(Boolean).length : 0);

mods.forEach((m, mi) => {
  const tag = `module ${m.id}`;
  if (typeof m.id !== "number") err(tag, "id must be a number");
  if (m.id !== mi + 1) err(tag, `id ${m.id} is out of order (expected ${mi + 1})`);
  if (seen.has("m" + m.id)) err(tag, "duplicate module id");
  seen.add("m" + m.id);
  ["title", "tagline", "summary"].forEach((k) => {
    if (!m[k] || typeof m[k] !== "string") err(tag, `missing string field "${k}"`);
  });
  if (!Array.isArray(m.objectives) || m.objectives.length < 3) err(tag, "needs 3+ objectives");
  if (!["Core", "Advanced"].includes(m.level)) err(tag, `level must be Core or Advanced, got ${m.level}`);
  if (!Array.isArray(m.lessons) || m.lessons.length < 3) err(tag, "needs 3+ lessons");

  (m.lessons || []).forEach((l, li) => {
    lessonTotal++;
    const ltag = `${tag} lesson ${l.id}`;
    if (!l.title) err(ltag, "missing title");
    if (!l.about) warn(ltag, "missing about");
    else if (String(l.about).length > 100) warn(ltag, `about is ${l.about.length} chars (aim < 96)`);
    if (typeof l.minutes !== "number") err(ltag, "missing minutes");
    if (!Array.isArray(l.objectives) || l.objectives.length < 2) err(ltag, "needs 2+ objectives");
    if (!Array.isArray(l.blocks) || l.blocks.length < 6) err(ltag, "needs 6+ blocks");

    const bodyWords = (l.blocks || []).reduce((n, b) => {
      return n + countWords(b.text) + countWords(b.title) + (b.items || []).reduce((x, i) => x + countWords(i), 0);
    }, 0);
    words += bodyWords;
    if (bodyWords < 320) warn(ltag, `only ${bodyWords} words of prose (aim 500-800)`);
    if (bodyWords > 1600) warn(ltag, `${bodyWords} words of prose is long; trim toward ~900`);

    let codeCount = 0;
    (l.blocks || []).forEach((b, bi) => {
      const btag = `${ltag} block ${bi}`;
      if (!b || !BLOCKS.has(b.type)) return err(btag, `bad block type "${b && b.type}"`);
      if (b.type === "code") {
        codeCount++;
        if (typeof b.code !== "string" || b.code.trim().length < 5) err(btag, "code block needs code");
        if (/\t/.test(b.code)) warn(btag, "literal tab character in code (use \\\\t or spaces)");
        if (/^\s*```/m.test(b.code)) err(btag, "code block contains a markdown fence");
      }
      if ((b.type === "p" || b.type === "h" || b.type === "h3") && !b.text) err(btag, "missing text");
      if (b.type === "list" && (!Array.isArray(b.items) || !b.items.length)) err(btag, "list needs items");
      if (b.type === "callout") {
        if (!KINDS.has(b.kind)) err(btag, `bad callout kind "${b.kind}"`);
        const t = Array.isArray(b.text) ? b.text : [b.text];
        if (!t.length || t.some((x) => typeof x !== "string" || !x.trim())) err(btag, "callout needs text");
      }
      if (b.type === "table") {
        if (!Array.isArray(b.head) || !b.head.length) err(btag, "table needs head");
        if (!Array.isArray(b.rows) || !b.rows.length) err(btag, "table needs rows");
        (b.rows || []).forEach((r, ri) => {
          if (r.length !== b.head.length) err(btag, `row ${ri} has ${r.length} cells, head has ${b.head.length}`);
        });
      }
    });
    if (codeCount < 3) warn(ltag, `only ${codeCount} code blocks (aim 4+)`);

    const exs = l.exercises || [];
    if (exs.length < 3) err(ltag, `needs 3+ exercises, has ${exs.length}`);
    exTotal += exs.length;
    exs.forEach((ex, ei) => {
      const etag = `${ltag} exercise ${ei + 1}`;
      if (!ex.title) err(etag, "missing title");
      if (!ex.prompt) err(etag, "missing prompt");
      if (!Array.isArray(ex.tasks) || ex.tasks.length < 1) err(etag, "needs tasks");
      if (!Array.isArray(ex.hints) || !ex.hints.length) warn(etag, "no hints");
      if (!ex.solution) err(etag, "missing solution");
      else {
        const elided =
          /^\s*\.\.\.\s*$/m.test(ex.solution) || // a line that is only ...
          /=\s*\.\.\.\s*$/m.test(ex.solution); // x = ...
        if (elided) err(etag, "solution looks elided (...)");
        if (/\t/.test(ex.solution)) warn(etag, "literal tab in solution");
      }
      if (!ex.explanation) err(etag, "missing explanation");
      if (![1, 2, 3].includes(ex.difficulty)) warn(etag, "difficulty must be 1-3");
    });

    const quiz = l.quiz || [];
    if (quiz.length < 2) err(ltag, `needs 2+ quiz questions, has ${quiz.length}`);
    qTotal += quiz.length;
    quiz.forEach((q, qi) => {
      const qtag = `${ltag} quiz ${qi + 1}`;
      if (!q.question) err(qtag, "missing question");
      if (!Array.isArray(q.options) || q.options.length !== 4) err(qtag, "needs exactly 4 options");
      if (typeof q.answer !== "number" || q.answer < 0 || q.answer > 3) err(qtag, "answer must be an index 0-3");
      if (!q.why) err(qtag, "missing why");
    });

    if (!Array.isArray(l.checklist) || l.checklist.length < 2) warn(ltag, "needs a checklist");
  });
});

// unescaped-escape sanity: any single backslash followed by n/t that reached JS as a control char
mods.forEach((m) => {
  (m.lessons || []).forEach((l) => {
    (l.blocks || []).forEach((b) => {
      if (b.type === "code" && /[\u000b\u0007]/.test(b.code)) err(`module ${m.id}`, "control characters in code");
    });
  });
});

console.log("");
console.log(`Lessons: ${lessonTotal}   Exercises: ${exTotal}   Quiz questions: ${qTotal}`);
console.log(`Approx reading words: ${words}  (~${Math.round(words / 200)} min at 200 wpm)`);
console.log(errors ? `\n${errors} error(s), ${warnings} warning(s)` : `\nOK — 0 errors, ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
