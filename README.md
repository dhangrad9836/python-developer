# Python, Properly

A university-style Python refresher that runs entirely in the browser as a static site.
Read a focused explanation, work the problems in VS Code, then reveal the solution.

Twelve modules: syntax and tooling → conditions → loops → functions → data structures →
files and errors → OOP (two modules) → algorithms and complexity → SQL and SQLite →
a complete capstone project.

- **No build step.** Plain HTML, CSS and JavaScript. Open `index.html` or serve the folder.
- **No backend, no accounts, no tracking.** Progress is stored in `localStorage`.
- **No dependencies.** Only Python 3.11+ and VS Code are needed to do the exercises.

## Run it locally

```bash
python3 -m http.server 8000
# then open http://127.0.0.1:8000
```

Because the site loads content from separate `.js` files, open it over HTTP rather than
`file://`, or some browsers will block the scripts.

## Publish on GitHub Pages

```bash
git init
git add .
git commit -m "Python course"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Then in the repository: **Settings → Pages → Build and deployment → Source: Deploy from a
branch → Branch: `main` / `/ (root)` → Save**. The site appears at
`https://<you>.github.io/<repo>/` within a minute or two.

`.nojekyll` is included so GitHub serves the files as-is. All paths are relative, so the
site works from a subpath (`/repo/`) as well as a custom domain.

## Project layout

```
index.html                       app shell; loads content + app.js
assets/css/style.css             all styling
assets/js/app.js                 hash router, renderers, progress, exercises, quiz
assets/js/content/module-NN.js   the curriculum, one file per module
tools/CONTENT_SPEC.md            how to author or edit a module
tools/validate-content.mjs       schema checker: bun tools/validate-content.mjs
```

## Adding or editing lessons

Content is data, not markup. Edit the relevant `assets/js/content/module-NN.js`, then run:

```bash
bun tools/validate-content.mjs      # or: node tools/validate-content.mjs
```

It checks the schema, reports word counts and flags unescaped escapes in code blocks.
`tools/CONTENT_SPEC.md` documents every field, block type and the backslash rule.

## Routes

Hash-based, so no server rewrites are needed:

- `#/` — syllabus and course dashboard
- `#/module/4` — module overview
- `#/lesson/4/2` — module 4, lesson index 2 (zero-based)

`←` / `→` move between lessons. Each lesson has a **Mark lesson complete** button; ticks
appear in the sidebar and progress is mirrored in the header.
