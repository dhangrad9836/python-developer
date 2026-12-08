/* Python, Properly — static course app (hash router, no dependencies) */
(function () {
  "use strict";

  var COURSE = window.COURSE || { title: "Python, Properly", modules: [] };
  var MODULES = COURSE.modules || [];
  var STORAGE_KEY = "python-properly.progress.v1";

  var state = { done: {} };

  /* ---------- storage ---------- */
  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed.done === "object" && parsed.done) state.done = parsed.done;
      }
    } catch (e) { /* private mode: progress simply does not persist */ }
  }
  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ done: state.done })); } catch (e) {}
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Inline markup: `code`, **bold**, *italic*. Code spans are extracted first so that
  // Python's ** operator inside `code` can never be mistaken for bold markers.
  function md(s) {
    var spans = [];
    var out = esc(s).replace(/`([^`]+)`/g, function (_, code) {
      spans.push(code);
      return "\u0000" + (spans.length - 1) + "\u0000";
    });
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/(^|[\s(>])\*([^*\n]+)\*(?=[\s.,;:!?)]|$)/g, "$1<em>$2</em>");
    out = out.replace(/\u0000(\d+)\u0000/g, function (_, i) {
      return "<code>" + spans[Number(i)] + "</code>";
    });
    return out;
  }

  function lessonKey(mod, index) { return "m" + mod.id + ".l" + (index + 1); }
  function isDone(key) { return !!state.done[key]; }

  function allLessons() {
    var out = [];
    MODULES.forEach(function (m) {
      (m.lessons || []).forEach(function (l, i) {
        out.push({ mod: m, lesson: l, index: i, key: lessonKey(m, i) });
      });
    });
    return out;
  }

  function moduleLessonsDone(m) {
    return (m.lessons || []).filter(function (l, i) { return isDone(lessonKey(m, i)); }).length;
  }

  function totalStats() {
    var lessons = 0, minutes = 0, exercises = 0;
    MODULES.forEach(function (m) {
      lessons += (m.lessons || []).length;
      (m.lessons || []).forEach(function (l) {
        minutes += l.minutes || 0;
        exercises += (l.exercises || []).length;
      });
    });
    return { lessons: lessons, minutes: minutes, exercises: exercises, modules: MODULES.length };
  }

  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }

  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 1800);
  }

  function findModule(id) {
    id = String(id);
    for (var i = 0; i < MODULES.length; i++) {
      if (String(MODULES[i].id) === id) return MODULES[i];
    }
    return null;
  }

  /* ---------- block rendering ---------- */
  function codeFigure(code, caption) {
    var label = caption || "python";
    return '<figure class="code"><figcaption><span>' + esc(label) +
      '</span><button class="copy" type="button" data-copy>Copy</button></figcaption>' +
      "<pre><code>" + esc(String(code).replace(/^\n/, "").replace(/\s+$/, "")) + "</code></pre></figure>";
  }

  // Rich text: inline markup plus optional fenced code blocks inside a single string.
  // A few quiz questions and prompts legitimately show a multi-line snippet.
  function rich(text) {
    var s = String(text == null ? "" : text);
    if (s.indexOf("```") < 0) return md(s);
    var out = "";
    var re = /```[a-zA-Z0-9]*\n?([\s\S]*?)```/g;
    var last = 0;
    var m;
    while ((m = re.exec(s))) {
      var before = s.slice(last, m.index).trim();
      if (before) out += "<p>" + md(before) + "</p>";
      out += codeFigure(m[1]);
      last = m.index + m[0].length;
    }
    var tail = s.slice(last).trim();
    if (tail) out += "<p>" + md(tail) + "</p>";
    return out;
  }

  function renderBlock(b) {
    if (!b || !b.type) return "";
    switch (b.type) {
      case "h":
        return "<h2>" + md(b.text) + "</h2>";
      case "h3":
        return "<h3>" + md(b.text) + "</h3>";
      case "p":
        return "<p>" + md(b.text) + "</p>";
      case "code":
        return codeFigure(b.code, b.caption);
      case "list": {
        var tag = b.ordered ? "ol" : "ul";
        var items = (b.items || []).map(function (it) { return "<li>" + md(it) + "</li>"; }).join("");
        return "<" + tag + ">" + items + "</" + tag + ">";
      }
      case "callout": {
        var kind = ["tip", "warn", "note", "gotcha"].indexOf(b.kind) >= 0 ? b.kind : "note";
        var title = b.title || { tip: "Tip", warn: "Watch out", note: "Note", gotcha: "Common mistake" }[kind];
        var paras = Array.isArray(b.text) ? b.text : [b.text];
        return '<div class="callout ' + kind + '"><span class="ct">' + md(title) + "</span>" +
          paras.map(function (t) { return "<p>" + md(t) + "</p>"; }).join("") + "</div>";
      }
      case "table": {
        var head = (b.head || []).map(function (h) { return "<th>" + md(h) + "</th>"; }).join("");
        var rows = (b.rows || []).map(function (r) {
          return "<tr>" + r.map(function (c) { return "<td>" + md(c) + "</td>"; }).join("") + "</tr>";
        }).join("");
        return '<div class="table-wrap"><table><thead><tr>' + head + "</tr></thead><tbody>" + rows + "</tbody></table></div>";
      }
      default:
        return "";
    }
  }

  /* ---------- sidebar ---------- */
  function renderSidebar() {
    var host = document.getElementById("sidebarInner");
    if (!host) return;
    var html = '<p class="side-title">Course contents</p>';
    html += '<div class="mod-group"><a class="mod-link" href="#/" data-route="home">' +
      '<span class="mod-num" style="background:#fff"><span>◎</span></span><span>Syllabus &amp; start here</span></a></div>';
    MODULES.forEach(function (m, mi) {
      var doneCount = moduleLessonsDone(m);
      var complete = doneCount === (m.lessons || []).length && (m.lessons || []).length > 0;
      html += '<div class="mod-group" data-mod-group="' + m.id + '">';
      html += '<a class="mod-link' + (complete ? " done" : "") + '" href="#/module/' + m.id + '" data-mod="' + m.id + '">' +
        '<span class="mod-num"><span>' + (mi + 1) + "</span></span>" +
        "<span>" + md(m.title) + "</span></a>";
      html += '<ul class="lessons">';
      (m.lessons || []).forEach(function (l, li) {
        var k = lessonKey(m, li);
        html += '<li><a class="lesson-link' + (isDone(k) ? " done" : "") + '" href="#/lesson/' + m.id + "/" + li + '" data-lesson="' + k + '">' +
          "<span>" + md(l.title) + '</span><span class="tick">✓</span></a></li>';
      });
      html += "</ul></div>";
    });
    host.innerHTML = html;
  }

  function markSidebar(route) {
    var groups = document.querySelectorAll(".mod-group");
    for (var i = 0; i < groups.length; i++) groups[i].classList.remove("open");
    var links = document.querySelectorAll(".mod-link, .lesson-link");
    for (var j = 0; j < links.length; j++) links[j].classList.remove("active");

    if (route.name === "module" || route.name === "lesson") {
      var g = document.querySelector('[data-mod-group="' + route.moduleId + '"]');
      if (g) g.classList.add("open");
      var sel = route.name === "module"
        ? '[data-mod="' + route.moduleId + '"]'
        : '[data-lesson="m' + route.moduleId + ".l" + (route.lessonIndex + 1) + '"]';
      var el = document.querySelector(sel);
      if (el) el.classList.add("active");
    } else {
      var home = document.querySelector('[data-route="home"]');
      if (home) home.classList.add("active");
    }
  }

  function updateTopbar() {
    var s = totalStats();
    var done = 0;
    allLessons().forEach(function (x) { if (isDone(x.key)) done++; });
    var p = pct(done, s.lessons);
    var fill = document.getElementById("tpFill");
    var label = document.getElementById("tpLabel");
    if (fill) fill.style.width = p + "%";
    if (label) label.textContent = done + " / " + s.lessons + " lessons";
  }

  /* ---------- home ---------- */
  function renderHome() {
    var s = totalStats();
    var done = 0;
    allLessons().forEach(function (x) { if (isDone(x.key)) done++; });
    var next = null;
    var list = allLessons();
    for (var i = 0; i < list.length; i++) {
      if (!isDone(list[i].key)) { next = list[i]; break; }
    }
    var hours = Math.round((s.minutes / 60) * 10) / 10;

    var h = "";
    h += '<section class="hero">';
    h += '<p class="eyebrow">Computer science · Python track</p>';
    h += "<h1>A Python course that stops at nothing important.</h1>";
    h += '<p class="lede">Read a focused explanation, work the problems in VS Code, then check your answer. '
      + "Twelve modules take you from <code>print()</code> to objects, algorithms, SQLite databases, and a finished project you actually built.</p>";
    h += '<div class="hero-path"><b>Syntax</b><span class="sep">→</span>conditions<span class="sep">→</span>'
      + 'functions<span class="sep">→</span>loops<span class="sep">→</span>data structures'
      + '<span class="sep">→</span>OOP<span class="sep">→</span>algorithms<span class="sep">→</span>'
      + '<b>databases &amp; capstone</b></div>';
    h += '<div class="btn-row">';
    if (next) {
      h += '<a class="btn" href="#/lesson/' + next.mod.id + "/" + next.index + '">'
        + (done ? "Continue: " + esc(next.lesson.title) : "Start module 1") + "</a>";
    } else {
      h += '<a class="btn" href="#/module/12">You finished — revisit the capstone</a>';
    }
    h += '<a class="btn ghost" href="#/module/1">See the full syllabus</a></div>';
    h += "</section>";

    h += '<ul class="stat-row">'
      + '<li class="stat"><b>' + s.modules + "</b><span>Modules</span></li>"
      + '<li class="stat"><b>' + s.lessons + "</b><span>Lessons</span></li>"
      + '<li class="stat"><b>' + s.exercises + "</b><span>Problems</span></li>"
      + '<li class="stat"><b>' + hours + "</b><span>Guided hours</span></li>"
      + "</ul>";

    h += '<div class="section-head"><h2>How to work through this</h2>'
      + '<span class="muted small">' + done + " of " + s.lessons + " lessons complete</span></div>";
    h += '<div class="method">'
      + '<div class="card"><span class="n">1</span><h3>Read once, slowly</h3><p>Each lesson is short on purpose: the idea, one or two examples, and the traps. No textbook wall.</p></div>'
      + '<div class="card"><span class="n">2</span><h3>Type the examples in VS Code</h3><p>Never copy-paste while learning. Type, run, then break it deliberately to see what the error says.</p></div>'
      + '<div class="card"><span class="n">3</span><h3>Attempt before revealing</h3><p>Solutions are hidden behind a click. Give each problem ten real minutes before you look.</p></div>'
      + '<div class="card"><span class="n">4</span><h3>Mark it complete</h3><p>Progress is stored in this browser only. Tick a lesson when you can rebuild its examples from a blank file.</p></div>'
      + "</div>";

    h += '<div class="note-panel"><h3>Everything you need is free</h3>'
      + "<p>Python 3.11+, VS Code with the Python extension, the built-in <code>sqlite3</code> module, and a folder for your work. "
      + "Module 1 sets this up step by step — nothing else is required, and no libraries need installing until the capstone.</p></div>";

    h += '<div class="section-head"><h2>The syllabus</h2><span class="muted small">12 modules · core → advanced</span></div>';
    h += '<div class="mod-list">';
    MODULES.forEach(function (m, mi) {
      var total = (m.lessons || []).length;
      var md_ = moduleLessonsDone(m);
      var complete = md_ === total && total > 0;
      var ex = 0;
      (m.lessons || []).forEach(function (l) { ex += (l.exercises || []).length; });
      h += '<a class="mod-card' + (complete ? " complete" : "") + '" href="#/module/' + m.id + '">'
        + '<span class="badge">' + (complete ? "✓" : (mi + 1)) + "</span>"
        + "<div><h3>" + md(m.title) + "</h3><p>" + md(m.tagline || m.summary || "") + "</p>"
        + '<div class="meta"><span class="chip ' + (m.level === "Advanced" ? "adv" : "core") + '">' + esc(m.level || "Core") + "</span>"
        + '<span class="chip">' + total + " lessons</span>"
        + '<span class="chip">' + ex + " problems</span></div></div>"
        + '<div class="ring"><b>' + md_ + "/" + total + "</b>complete</div></a>";
    });
    h += "</div>";

    h += '<div class="card"><h2 style="margin:0 0 8px;font-size:22px">What you will be able to do at the end</h2>'
      + '<ul style="margin:0;padding-left:20px;font-size:15px">'
      + "<li>Write clean Python from a blank file: types, control flow, functions, comprehensions, classes.</li>"
      + "<li>Choose the right data structure and explain why with Big-O reasoning.</li>"
      + "<li>Model a real problem as a set of collaborating objects instead of a 400-line script.</li>"
      + "<li>Persist data in SQLite with parameterised queries, joins and transactions.</li>"
      + "<li>Ship a layered capstone application that combines OOP, data structures and a database.</li>"
      + "</ul></div>";

    h += '<footer class="site-foot"><p><strong>Python, Properly</strong> — a self-paced refresher. Progress lives in your browser.</p>'
      + '<p>Deployed as a static site on GitHub Pages. No accounts, no tracking, no build step.</p></footer>';

    return h;
  }

  /* ---------- module page ---------- */
  function renderModule(m) {
    var total = (m.lessons || []).length;
    var done = moduleLessonsDone(m);
    var h = "";
    h += '<div class="crumbs"><a href="#/">Syllabus</a> / Module ' + m.id + "</div>";
    h += '<section class="module-head">';
    h += '<p class="eyebrow">Module ' + m.id + " · " + esc(m.level || "Core") + "</p>";
    h += "<h1>" + md(m.title) + "</h1>";
    h += '<p class="lede">' + md(m.summary || m.tagline || "") + "</p>";
    h += '<div class="btn-row" style="margin-top:18px">'
      + '<span class="chip">' + (m.minutes || total * 25) + " min</span>"
      + '<span class="chip">' + total + " lessons</span>"
      + '<span class="chip">' + done + " / " + total + " complete</span></div>";
    h += "</section>";

    if (m.objectives && m.objectives.length) {
      h += '<div class="objectives"><h2>By the end of this module</h2><ul>'
        + m.objectives.map(function (o) { return "<li>" + md(o) + "</li>"; }).join("")
        + "</ul></div>";
    }

    h += '<ul class="lesson-list">';
    (m.lessons || []).forEach(function (l, i) {
      var k = lessonKey(m, i);
      h += '<li><a class="lesson-row' + (isDone(k) ? " is-done" : "") + '" href="#/lesson/' + m.id + "/" + i + '">'
        + '<span class="idx">' + m.id + "." + (i + 1) + "</span>"
        + "<span><h3>" + md(l.title) + "</h3><p>" + md(l.about || (l.objectives && l.objectives[0]) || "") + "</p></span>"
        + '<span class="state">' + (isDone(k) ? "✓ done" : (l.minutes ? l.minutes + " min" : "")) + "</span></a></li>";
    });
    h += "</ul>";

    var firstUndone = -1;
    (m.lessons || []).forEach(function (l, i) { if (firstUndone < 0 && !isDone(lessonKey(m, i))) firstUndone = i; });
    if (firstUndone < 0) firstUndone = 0;
    h += '<div class="btn-row"><a class="btn" href="#/lesson/' + m.id + "/" + firstUndone + '">'
      + (done ? "Continue" : "Begin module") + '</a></div>';

    h += '<div class="pager" style="margin-top:34px">';
    var prev = findModule(Number(m.id) - 1);
    var nxt = findModule(Number(m.id) + 1);
    if (prev) h += '<a href="#/module/' + prev.id + '"><span>Previous</span>Module ' + prev.id + "</a>";
    if (nxt) h += '<a href="#/module/' + nxt.id + '" class="next"><span>Next</span>Module ' + nxt.id + ": " + md(nxt.title) + "</a>";
    h += "</div>";

    return h;
  }

  /* ---------- lesson page ---------- */
  function renderExercise(ex, i, modId) {
    var level = Math.max(1, Math.min(3, ex.difficulty || 2));
    var dots = "";
    for (var d = 1; d <= 3; d++) dots += '<i class="' + (d <= level ? "on" : "") + '"></i>';

    var h = '<article class="ex" id="ex-' + i + '">';
    h += '<div class="ex-top"><span class="ex-num">Problem ' + (i + 1) + "</span><h3>" + md(ex.title || "") + "</h3>"
      + '<span class="dots" title="Difficulty ' + level + ' of 3">' + dots + "</span></div>";

    if (ex.prompt) h += '<div class="ex-prompt">' + rich(ex.prompt) + "</div>";

    if (ex.tasks && ex.tasks.length) {
      h += '<ul class="ex-tasks">' + ex.tasks.map(function (t) { return "<li>" + md(t) + "</li>"; }).join("") + "</ul>";
    }

    if (ex.starter) {
      h += '<p class="small muted" style="margin:0 0 8px">Starter file (copy into VS Code):</p>' + codeFigure(ex.starter, "starter.py");
    }

    if (ex.hints && ex.hints.length) {
      h += "<details><summary class=\"hint\">Hints (" + ex.hints.length + ")</summary><ol>"
        + ex.hints.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + "</ol></details>";
    }

    if (ex.solution) {
      h += '<details><summary>Show solution</summary>' + codeFigure(ex.solution, "solution.py") + "</details>";
    }

    if (ex.explanation) {
      h += '<div class="ex-explain" style="margin-top:14px">' + rich(ex.explanation) + "</div>";
    }
    h += "</article>";
    return h;
  }

  function renderQuiz(quiz) {
    if (!quiz || !quiz.length) return "";
    var h = '<section class="quiz"><h2>Check your understanding</h2>'
      + '<p class="muted small" style="margin:0 0 16px">Answer from memory before scrolling back.</p>';
    quiz.forEach(function (q, qi) {
      h += '<div class="q" data-q="' + qi + '"><div class="q-text">' + rich(qi + 1 + ". " + q.question) + "</div>";
      h += '<div class="q-opts">';
      (q.options || []).forEach(function (o, oi) {
        h += '<button class="q-opt" type="button" data-answer="' + oi + '" data-correct="' + (oi === q.answer ? "1" : "0") + '">'
          + esc(String.fromCharCode(65 + oi)) + ". " + md(o) + "</button>";
      });
      h += '</div><p class="q-why">' + md(q.why || "") + "</p></div>";
    });
    return h + "</section>";
  }

  function renderLesson(m, index) {
    var l = m.lessons[index];
    var key = lessonKey(m, index);
    var total = m.lessons.length;
    var h = "";

    h += '<div class="crumbs"><a href="#/">Syllabus</a> / <a href="#/module/' + m.id + '">Module ' + m.id + ": "
      + md(m.title) + "</a></div>";

    h += '<header class="lesson-head">';
    h += '<p class="eyebrow">Lesson ' + m.id + "." + (index + 1) + "</p>";
    h += "<h1>" + md(l.title) + "</h1>";
    h += '<div class="lesson-meta"><span class="chip">' + (l.minutes || 25) + " min</span>"
      + '<span class="chip">' + esc(l.kind || "Concept + practice") + "</span>"
      + '<span class="chip">' + ((l.exercises || []).length) + " problems</span>"
      + (isDone(key) ? '<span class="chip core">✓ Completed</span>' : "") + "</div>";
    h += "</header>";

    if (l.objectives && l.objectives.length) {
      h += '<div class="callout note" style="margin-bottom:26px"><span class="ct">What you will learn</span><ul style="margin:6px 0 0;padding-left:20px;font-size:15px">'
        + l.objectives.map(function (o) { return "<li>" + md(o) + "</li>"; }).join("") + "</ul></div>";
    }

    h += '<div class="lesson-body">' + (l.blocks || []).map(renderBlock).join("") + "</div>";

    if (l.exercises && l.exercises.length) {
      h += '<div class="ex-head"><h2>Practice</h2><span class="muted small">Work in VS Code first</span></div>';
      h += '<p class="ex-intro">Write each answer in its own file, run it, and only then open the solution. If yours works and differs, that is fine — compare the trade-offs.</p>';
      l.exercises.forEach(function (ex, i) { h += renderExercise(ex, i, m.id); });
    }

    h += renderQuiz(l.quiz);

    if (l.checklist && l.checklist.length) {
      h += '<div class="callout tip" style="margin-top:32px"><span class="ct">Before moving on</span>'
        + '<ul style="margin:6px 0 0;padding-left:20px;font-size:15px">'
        + l.checklist.map(function (c) { return "<li>" + md(c) + "</li>"; }).join("") + "</ul></div>";
    }

    h += '<div class="lesson-foot">';
    h += '<button class="btn' + (isDone(key) ? " done" : "") + '" id="completeBtn" data-key="' + key + '" type="button">'
      + (isDone(key) ? "✓ Marked complete" : "Mark lesson complete") + "</button>";
    h += '<div class="pager">';
    if (index > 0) {
      h += '<a href="#/lesson/' + m.id + "/" + (index - 1) + '"><span>Previous</span>' + md(m.lessons[index - 1].title) + "</a>";
    }
    if (index < total - 1) {
      h += '<a class="next" href="#/lesson/' + m.id + "/" + (index + 1) + '"><span>Next lesson</span>' + md(m.lessons[index + 1].title) + "</a>";
    } else {
      var nextMod = findModule(Number(m.id) + 1);
      if (nextMod) {
        h += '<a class="next" href="#/module/' + nextMod.id + '"><span>Next module</span>' + md(nextMod.title) + "</a>";
      } else {
        h += '<a class="next" href="#/"><span>Finished the course</span>Back to the syllabus</a>';
      }
    }
    h += "</div></div>";

    return h;
  }

  /* ---------- routing ---------- */
  function parseHash() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    if (!raw || raw === "/") return { name: "home" };
    var parts = raw.split("/").filter(Boolean);
    if (parts[0] === "module" && parts[1]) return { name: "module", moduleId: parts[1] };
    if (parts[0] === "lesson" && parts[1] != null && parts[2] != null) {
      return { name: "lesson", moduleId: parts[1], lessonIndex: parseInt(parts[2], 10) || 0 };
    }
    return { name: "home" };
  }

  function route() {
    var r = parseHash();
    var main = document.getElementById("main");
    var html = "";
    var m = null;

    if (r.name === "module") {
      m = findModule(r.moduleId);
      html = m ? renderModule(m) : notFound();
    } else if (r.name === "lesson") {
      m = findModule(r.moduleId);
      if (m && m.lessons && m.lessons[r.lessonIndex]) {
        html = renderLesson(m, r.lessonIndex);
      } else {
        html = notFound();
      }
    } else {
      html = renderHome();
    }

    main.innerHTML = html;
    document.body.classList.remove("nav-open");
    var mb = document.getElementById("menuBtn");
    if (mb) mb.setAttribute("aria-expanded", "false");
    markSidebar(r);
    updateTopbar();
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    document.title = (r.name === "home" ? "Python, Properly — A University-Style Python Course"
      : r.name === "module" ? "Module " + r.moduleId + " — Python, Properly"
      : "Lesson " + (m ? m.id + "." + (r.lessonIndex + 1) : "") + " — Python, Properly");
  }

  function notFound() {
    return '<h1>Not found</h1><p>That lesson does not exist. <a href="#/">Back to the syllabus</a>.</p>';
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button, a") : null;
    if (!t) return;

    if (t.hasAttribute("data-copy")) {
      var fig = t.closest("figure.code");
      var codeEl = fig ? fig.querySelector("code") : null;
      if (!codeEl) return;
      var text = codeEl.textContent;
      var done = function () {
        t.textContent = "Copied";
        t.classList.add("ok");
        setTimeout(function () { t.textContent = "Copy"; t.classList.remove("ok"); }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { toast("Select and copy manually"); });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { toast("Select and copy manually"); }
        document.body.removeChild(ta);
      }
      return;
    }

    if (t.id === "completeBtn") {
      var key = t.getAttribute("data-key");
      if (isDone(key)) {
        delete state.done[key];
        t.classList.remove("done");
        t.textContent = "Mark lesson complete";
        toast("Marked as not complete");
      } else {
        state.done[key] = Date.now();
        t.classList.add("done");
        t.textContent = "✓ Marked complete";
        toast("Lesson complete");
      }
      saveProgress();
      renderSidebar();
      updateTopbar();
      return;
    }

    if (t.classList.contains("q-opt")) {
      var wrap = t.closest(".q");
      var opts = wrap.querySelectorAll(".q-opt");
      for (var i = 0; i < opts.length; i++) opts[i].classList.remove("correct", "wrong");
      if (t.getAttribute("data-correct") === "1") {
        t.classList.add("correct");
      } else {
        t.classList.add("wrong");
        for (var j = 0; j < opts.length; j++) {
          if (opts[j].getAttribute("data-correct") === "1") opts[j].classList.add("correct");
        }
      }
      var why = wrap.querySelector(".q-why");
      if (why) why.classList.add("show");
      return;
    }

    if (t.id === "menuBtn") {
      var open = document.body.classList.toggle("nav-open");
      t.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }

    if (t.id === "scrim") {
      document.body.classList.remove("nav-open");
      return;
    }

    if (t.classList.contains("mod-link") || t.classList.contains("lesson-link") || t.classList.contains("lesson-row")) {
      document.body.classList.remove("nav-open");
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") document.body.classList.remove("nav-open");
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") {
      var r = parseHash();
      if (r.name === "lesson") {
        var m = findModule(r.moduleId);
        if (m && m.lessons[r.lessonIndex + 1]) location.hash = "#/lesson/" + r.moduleId + "/" + (r.lessonIndex + 1);
      }
    }
    if (e.key === "ArrowLeft") {
      var r2 = parseHash();
      if (r2.name === "lesson" && r2.lessonIndex > 0) location.hash = "#/lesson/" + r2.moduleId + "/" + (r2.lessonIndex - 1);
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    var scrim = document.getElementById("scrim");
    if (scrim) scrim.id = "scrim";
    loadProgress();
    renderSidebar();
    route();
    updateTopbar();

    var reset = document.getElementById("resetBtn");
    if (reset) {
      reset.addEventListener("click", function () {
        if (!Object.keys(state.done).length) { toast("No progress to reset"); return; }
        if (confirm("Clear all lesson progress in this browser?")) {
          state.done = {};
          saveProgress();
          renderSidebar();
          route();
          updateTopbar();
          toast("Progress cleared");
        }
      });
    }
  });

  window.addEventListener("hashchange", route);
})();
