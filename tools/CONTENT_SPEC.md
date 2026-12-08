# Content format — required reading before writing a module file

Each module lives in its own file: `assets/js/content/module-NN.js`.
Files are plain browser scripts — **no imports, no modules, no build step**. They push one
object onto `window.COURSE.modules`, and `app.js` renders it.

```js
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 7,                       // number, matches the file
  slug: "files-errors",
  title: "Files, Errors & Data Formats",
  tagline: "One sentence shown in the syllabus card and nowhere else.",
  level: "Core",               // "Core" or "Advanced"
  minutes: 150,                // total guided minutes for the module
  summary: "Two or three sentences for the module page (2-4 sentences, plain prose).",
  objectives: ["...", "...", "..."],   // 4-6 module outcomes
  lessons: [ /* 4-5 lesson objects */ ]
});
```

## Lesson object

```js
{
  id: "7.1",                  // "module.lesson", human display only
  title: "Reading a file safely",
  about: "One line shown in the module's lesson list.",  // <= 95 chars
  kind: "Concept + practice",  // short label: "Concept + practice", "Skill drill", "Workshop", "Reference"
  minutes: 30,
  objectives: ["...", "..."],  // 3-4 bullets: "What you will learn"
  blocks: [ /* reading content, see below */ ],
  exercises: [ /* 3-4 items, see below */ ],
  quiz: [ /* 2-3 items, see below */ ],
  checklist: ["...", "..."]    // 3-4 "before moving on" statements
}
```

## Blocks (the reading)

Only these `type` values are supported. Anything else renders as nothing.

| type | fields | notes |
| --- | --- | --- |
| `p` | `text` | A paragraph. Inline markup allowed. |
| `h` | `text` | Section heading (renders `h2`). Use 2-4 per lesson. |
| `h3` | `text` | Sub-heading inside a section. Use sparingly. |
| `code` | `code`, `caption` (optional) | A code block with a Copy button. `caption` is the filename or `"terminal"`. |
| `list` | `items: []`, `ordered: true/false` | Ordered or bulleted list. |
| `callout` | `kind`, `title`, `text` | `kind` is `tip`, `warn`, `note` or `gotcha`. `text` is a string **or an array of strings** (one per paragraph). |
| `table` | `head: []`, `rows: [[..],[..]]` | For comparisons, error tables, method references. |

Inline markup inside every string (`p.text`, list items, table cells, exercise text,
quiz text, callout text): `` `code` ``, `**bold**`, `*italic*`. Nothing else — no HTML,
no links, no images.

### Writing rules

- **Volume per lesson:** 500–800 words of prose. Tight, no filler, no "in this section we will".
  A student should finish the reading in 12–18 minutes.
- **Every abstraction gets a concrete code block immediately after it.** Never two
  paragraphs of theory in a row without code.
- **Code must be runnable and correct.** Prefer realistic runnable snippets (a small
  function plus calls) over fragments. If output matters, show it in a comment or a
  `"terminal"` code block.
- **Beginner-accurate.** Do not use syntax not yet taught in the same or an earlier module.
  A short forward-reference is fine if you say "we cover this properly in module N".
- **No emoji, no exclamation-heavy tone, no gushing.** Calm, precise, second person.
- **Spelling:** British or American is fine, but be consistent within a file.
- 3–4 exercise items per lesson, covering easy → stretch. At least one must be
  "fix/refactor real-looking code" rather than "write from scratch".

## Exercises

```js
{
  title: "Parse a CSV line",
  difficulty: 1,              // 1 = warm-up, 2 = standard, 3 = stretch
  prompt: "One or two sentences stating the problem and its constraints.",
  tasks: ["Concrete requirement.", "Another."],   // 2-4 bullets
  hints: ["Nudge, not the answer.", "Second nudge."],  // 1-3
  starter: `# optional starting file content`,   // omit if not useful
  solution: `# full, correct, runnable answer`,
  explanation: "**Why / what to notice.** 2-4 sentences. This is where teaching happens."
}
```

- `solution` must be complete and runnable on its own — not a diff, not elided with `...`.
- `explanation` must mention at least one pitfall, trade-off, or "why this and not that".
- Prompts must be answerable without the internet.

## Quiz

```js
{
  question: "…?",
  options: ["…", "…", "…", "…"],   // exactly 4
  answer: 2,                       // index of the correct option
  why: "1-3 sentences explaining why the answer is right and the tempting wrong one is wrong."
}
```

## HARD RULE: backslashes in JS strings

Code lives inside **template literals** (backticks). JavaScript interprets escapes inside
them, so a literal backslash in the Python source must be written **doubled**.

```js
starter: `print("a\\tb")        // displays: print("a\tb")`
```

- `\\n`, `\\t`, `\\d`, `\\w`, `\\"`, `\\\\` in the *displayed* code → write `\\\\n`, `\\\\t`, `\\\\d`, `\\\\w`, `\\\\"`, `\\\\\\\\`… in the file.
  (Count characters: two in the file always produce one on screen.)
- A real newline inside a template literal is a real newline — that is how multi-line code works.
  Never write `\\n` to mean a line break in source code; press Enter.
- Avoid backticks inside code strings entirely (Python rarely needs them). If unavoidable,
  escape as `` \` ``.
- Avoid `${` inside code strings. If unavoidable, escape as `\${`.
- Regex examples with `\d` / `\w` are the usual trap. Double-check them.
- `\\x` escapes: to show a Windows path like `C:\Users`, write `C:\\Users` in the file.

Guard against tabs: never paste a literal tab character into a string. Use `\\t` in the
Python source so the reader sees `\t`, or spaces for indentation.

## File checklist

1. `window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };` first line.
2. Exactly one `push` per file.
3. `id` matches the file number, and lesson ids are `"N.1"`, `"N.2"`, … in order.
4. Run `bun tools/validate-content.mjs` — it must print `OK` for your modules.
