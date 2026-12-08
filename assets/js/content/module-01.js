/* Module 1 — reference module for content format. See tools/CONTENT_SPEC.md */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 1,
  slug: "foundations",
  title: "Foundations & Tooling",
  tagline: "Install Python, run real files in VS Code, and learn to read errors instead of fearing them.",
  level: "Core",
  minutes: 120,
  summary:
    "Before syntax comes workflow. This module gets Python 3 and VS Code talking to each other, shows how a file becomes a running program, and teaches the single most valuable skill in programming: reading a traceback calmly. Everything later assumes you can do these steps without thinking.",
  objectives: [
    "Install Python 3.11+ and verify it from a terminal (not just a text editor).",
    "Create and run a `.py` file in VS Code, both with the Run button and from the terminal.",
    "Explain the difference between the REPL and a script, and when each is useful.",
    "Create a virtual environment and understand why projects need one.",
    "Read `SyntaxError`, `NameError`, `TypeError` and `ValueError` messages and act on them.",
    "Set a breakpoint in VS Code and step through a program."
  ],
  lessons: [
    {
      id: "1.1",
      title: "Install Python and set up VS Code",
      about: "A working environment in 20 minutes, including virtual environments and the debugger.",
      kind: "Setup",
      minutes: 25,
      objectives: [
        "Have Python 3.11+ available on your PATH, checked from a terminal.",
        "Have VS Code installed with the official Python extension.",
        "Run a script two ways: the Run button and the terminal.",
        "Create a virtual environment and use its interpreter."
      ],
      blocks: [
        {
          type: "p",
          text: "You need three things and nothing else: a Python interpreter, an editor, and one folder to keep your work in. Do this setup once, properly, and the next twelve modules are frictionless."
        },
        { type: "h", text: "1. Install Python 3.11 or newer" },
        {
          type: "p",
          text: "Go to python.org/downloads and install the latest 3.x release. On **Windows**, the installer's first screen has a checkbox — *Add python.exe to PATH* — that must be ticked. If you miss it, re-run the installer and choose *Modify*."
        },
        {
          type: "p",
          text: "Then confirm the interpreter exists. Open a terminal (macOS: Terminal, Windows: Git Bash or PowerShell, Linux: your shell) and run the version command for your platform:"
        },
        {
          type: "code",
          code:
`# macOS / Linux
python3 --version
# Windows
py --version
# Some Windows setups also accept:
python --version`
        },
        {
          type: "callout",
          kind: "note",
          title: "python vs python3 vs py",
          text: [
            "On macOS and Linux the command is usually `python3`, because `python` may be an old Python 2 or missing entirely. On Windows the launcher `py` always works.",
            "Throughout this course the terminal examples use `python3`. If `python3` is not recognised on your machine, type `python` or `py` in its place. Everything else is identical."
          ]
        },
        {
          type: "p",
          text: "You want to see something like `Python 3.12.4`. If instead you get *command not found*, the interpreter is not on your PATH yet — fix that now rather than fighting it in module 8."
        },
        { type: "h", text: "2. Install VS Code and the Python extension" },
        {
          type: "list",
          ordered: true,
          items: [
            "Install VS Code from code.visualstudio.com.",
            "Open the Extensions panel (`Ctrl+Shift+X` / `Cmd+Shift+X`) and install the extension named **Python** by Microsoft. It brings linting, formatting, debugging, and the *Run Python File* button.",
            "Open the Command Palette (`Ctrl+Shift+P`) and run `Python: Select Interpreter`. Pick the 3.11+ interpreter you just installed.",
            "Optional but recommended: install the **Pylance** extension (usually installed automatically) for real type-aware completions."
          ]
        },
        {
          type: "callout",
          kind: "tip",
          title: "Pick the interpreter once per folder",
          text:
            "The interpreter is chosen per workspace folder and stored in `.vscode/settings.json`. If VS Code says a module is missing even though you just installed it, the wrong interpreter is selected nine times out of ten."
        },
        { type: "h", text: "3. Make one folder for the whole course" },
        {
          type: "p",
          text: "Keep every exercise inside a single folder with one subfolder per module. When we reach the database module you will be glad your files were never scattered across the Desktop."
        },
        {
          type: "code",
          caption: "terminal",
          code:
`mkdir -p ~/python-course/module-01
cd ~/python-course
code .        # opens this folder in VS Code`
        },
        { type: "h", text: "4. Write and run your first script" },
        {
          type: "p",
          text: "Create a file named `hello.py` inside `module-01` — not `hello.txt`. The `.py` extension is what makes VS Code treat it as Python."
        },
        {
          type: "code",
          caption: "module-01/hello.py",
          code:
`print("Hello, Python.")
print("This line runs second.")

name = "Ada"
print(f"Signed, {name}")`
        },
        {
          type: "p",
          text: "Run it two ways, because both matter. **Way one:** click the ▷ *Run Python File* button in the top-right of the editor. **Way two:** type the command in the integrated terminal (open it with `Ctrl` plus the backtick key), because that is how the rest of this course and every real project runs:"
        },
        { type: "code", caption: "terminal", code: `python3 hello.py` },
        {
          type: "p",
          text: "Output should be three lines. If nothing happens, or the terminal shows a different folder, check that you are in `module-01` — a script runs relative to *your current directory*, not the editor tab."
        },
        { type: "h", text: "5. The REPL: Python without a file" },
        {
          type: "p",
          text: "Type `python3` (or `py`) with no filename and you get the REPL — a prompt where each line is executed immediately. It is the fastest way to test one idea, and it is where you should check syntax you are unsure about."
        },
        {
          type: "code",
          caption: "REPL session",
          code:
`>>> 2 + 2
4
>>> "py" * 3
'pypypy'
>>> exit()`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Nothing in the REPL is saved",
          text:
            "The REPL is a scratchpad; close the window and it is gone. Problems in this course are written in `.py` files so you can re-run and debug them. Use the REPL to answer questions, use files to keep answers."
        },
        { type: "h", text: "6. Virtual environments (do this now, thank yourself later)" },
        {
          type: "p",
          text: "A virtual environment is a private folder of installed packages attached to one project. Without one, every project on your machine shares a single global pile of libraries, and upgrading a library for one project silently breaks another. Create one per course folder:"
        },
        {
          type: "code",
          caption: "terminal",
          code:
`cd ~/python-course
python3 -m venv .venv

# activate it — macOS / Linux
source .venv/bin/activate

# activate it — Windows Git Bash
source .venv/Scripts/activate

# activate it — Windows PowerShell
.venv\\Scripts\\Activate.ps1`
        },
        {
          type: "p",
          text: "Your prompt gains a `(.venv)` prefix. That prefix is the whole point: it tells you which interpreter is in charge. Deactivate with `deactivate`."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "PowerShell refuses to run the activate script",
          text:
            "That is Windows' execution policy, not a broken venv. Fix it for your user account with `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` in PowerShell, then try again. Alternatively use Git Bash, where activation just works."
        },
        {
          type: "p",
          text: "After creating the venv, run `Python: Select Interpreter` again and choose the one whose path contains `.venv`. From module 11 onward you will install nothing (SQLite ships with Python), but the habit is worth having now."
        },
        { type: "h", text: "7. Learn the debugger today" },
        {
          type: "p",
          text: "Print statements are fine; a debugger is better. Click in the gutter to the left of a line number to set a red **breakpoint**, press `F5`, and choose *Python File*. Execution pauses before that line runs, and the left panel shows every variable's current value. `F10` steps over a line, `F11` steps into a function, `Shift+F5` stops."
        },
        {
          type: "p",
          text: "Do it once on `hello.py` with a breakpoint on the last line. Seeing `name = 'Ada'` in the variables panel is worth more than a page of explanation. You will use this in lesson 1.3 and again in module 12, when a 500-line project misbehaves."
        }
      ],
      exercises: [
        {
          title: "Prove your setup works",
          difficulty: 1,
          prompt:
            "Write `setup_check.py` that prints your Python version, the path of the interpreter that is actually running the file, and the operating system. Run it in VS Code's terminal and once more with the Run button.",
          tasks: [
            "Use the `sys` and `platform` modules — `import sys` at the top of the file.",
            "Print three labelled lines, e.g. `Interpreter: /usr/bin/python3`.",
            "The version string lives in `sys.version`; the path in `sys.executable`; the OS name in `platform.system()`."
          ],
          hints: [
            "Modules are imported before you use them, usually at the top of the file.",
            "`sys.version` is long and contains the build date. That is fine — print all of it."
          ],
          starter:
`import sys
import platform

# print three lines: version, interpreter path, operating system`,
          solution:
`import sys
import platform

print(f"Version: {sys.version}")
print(f"Interpreter: {sys.executable}")
print(f"System: {platform.system()}")
print("Setup verified.")`,
          explanation:
            "**Why this matters:** if `Interpreter:` points at something outside your project folder, your `.venv` is not selected, and later `pip install` commands will install into the wrong place. Keep this file — re-run it whenever an import mysteriously fails."
        },
        {
          title: "Run the same file two ways",
          difficulty: 1,
          prompt:
            "Create `two_ways.py` that prints the line `Running...` and then the current working directory (look up `os.getcwd()`). Run it once from inside `module-01` and once from its parent folder using a relative path.",
          tasks: [
            "Run `python3 two_ways.py` from inside the folder.",
            "Run `python3 module-01/two_ways.py` from the parent folder.",
            "Explain in one sentence why the printed directory differs."
          ],
          hints: [
            "`import os` then `os.getcwd()` gives the directory the process started in.",
            "The script's own location and the process's working directory are two different things."
          ],
          solution:
`import os

print("Running...")
print(f"Working directory: {os.getcwd()}")`,
          explanation:
            "The second run still prints the *parent* directory, because the working directory is where you launched Python, not where the script lives. This distinction causes most `FileNotFoundError`s in real projects: a script that opens `data.csv` looks in the working directory, not next to itself."
        },
        {
          title: "Create a virtual environment and prove it is active",
          difficulty: 2,
          prompt:
            "Create `.venv` in your course folder, activate it, and write `venv_check.py` that prints the interpreter path. Run it first with the venv active and then after `deactivate`.",
          tasks: [
            "Compare the two `sys.executable` outputs.",
            "Run `pip list` inside the venv and note how short the list is.",
            "Write down (in a comment) the one command you would use to reactivate it tomorrow."
          ],
          hints: [
            "Activation changes which `python3` the shell resolves — the script itself does not change.",
            "On Windows the path will end in `.venv\\\\Scripts\\\\python.exe`; on macOS and Linux in `.venv/bin/python3`."
          ],
          solution:
`import sys

print(f"Interpreter: {sys.executable}")

# Reactivate tomorrow (macOS / Linux):
#   source .venv/bin/activate
# Reactivate tomorrow (Windows Git Bash):
#   source .venv/Scripts/activate`,
          explanation:
            "Two different paths from the same file is the proof you need: activation does not edit the script, it changes which executable the shell finds. A near-empty `pip list` is also correct — a fresh environment only contains `pip` and `setuptools`."
        },
        {
          title: "Use the debugger to find a planted bug",
          difficulty: 2,
          prompt:
            "Save this program, set a breakpoint on the line `total = total + price`, and use the debugger to work out why the last printed total is not what you expect. Then fix the program.",
          tasks: [
            "Predict the output before running it.",
            "Step through with `F10` and watch `total` in the Variables panel.",
            "State the bug in one sentence, then fix the code."
          ],
          hints: [
            "Look carefully at what the loop body does to `total` on every iteration, not just the first.",
            "The list has four prices; the output should end at 28.5."
          ],
          starter:
`prices = [4.5, 9.0, 6.0, 9.0]
total = 0

for price in prices:
    total = price + 4.0
print(total)`,
          solution:
`prices = [4.5, 9.0, 6.0, 9.0]
total = 0

for price in prices:
    total = total + price
print(total)          # 28.5`,
          explanation:
            "The original line `total = price + 4.0` **overwrites** the running total every iteration instead of adding to it, so the loop ends with the last price plus 4. Debugging shows this instantly: `total` resets each pass. Watch for `=` where you meant `+=` — it is the most common loop bug in existence."
        }
      ],
      quiz: [
        {
          question: "You run `python3 hello.py` and see nothing at all, then try again from the parent folder and it works. What was wrong?",
          options: [
            "The file had a syntax error that the interpreter ignored silently",
            "You were in a folder that did not contain `hello.py`",
            "VS Code had not saved the file yet",
            "Python 3.11 is not installed"
          ],
          answer: 1,
          why:
            "A missing file gives `can't open file 'hello.py': [Errno 2] No such file or directory`. The path is resolved against your **working directory**, so being one folder away is enough to break it."
        },
        {
          question: "What does activating a virtual environment actually do?",
          options: [
            "Installs Python a second time inside the project",
            "Copies your project files into an isolated sandbox",
            "Puts that environment's `python` and `pip` first on your shell's PATH",
            "Locks the installed package versions in a file"
          ],
          answer: 2,
          why:
            "Activation only changes PATH priority for that shell session, which is why the prompt shows `(.venv)` and why `sys.executable` changes. Nothing is copied, and no lock file is written."
        }
      ],
      checklist: [
        "`python3 --version` (or `py --version`) reports 3.11 or newer.",
        "You have run a `.py` file both with the Run button and from the terminal.",
        "`.venv` exists, and you know the command to activate it.",
        "You have paused a program at a breakpoint and read a variable's value."
      ]
    },

    {
      id: "1.2",
      title: "Statements, print, and comments",
      about: "How Python executes a file top to bottom, and how output is really built.",
      kind: "Concept + practice",
      minutes: 25,
      objectives: [
        "Describe how Python executes a file line by line, top to bottom.",
        "Use `print()` with `sep` and `end`, and use escape sequences.",
        "Write comments that explain intent, not restate code.",
        "Explain why indentation is syntax in Python, not decoration."
      ],
      blocks: [
        {
          type: "p",
          text: "A Python file is a list of **statements**. Python executes them in order, one after another, from the first line to the last. That is the entire execution model for now, and most bugs are simply a surprise about the order things happened in."
        },
        {
          type: "code",
          caption: "order.py",
          code:
`print("first")
print("second")
print("third")`
        },
        {
          type: "p",
          text: "There is no entry point to find: the first line runs first. Later, in module 5, you will learn how to package statements into functions so this ordering becomes deliberate."
        },
        { type: "h", text: "print() is a function with options" },
        {
          type: "p",
          text: "`print()` accepts any number of values and separates them with a space. Two keyword arguments change that: `sep` sets the separator and `end` sets what is written after the last value (a newline by default)."
        },
        {
          type: "code",
          caption: "print_options.py",
          code:
`print("2026", "10", "31")                 # 2026 10 31
print("2026", "10", "31", sep="-")        # 2026-10-31
print("Loading", end="")
print("...", end="")
print(" done")                            # Loading... done

# end="" is how progress output stays on one line
for step in range(3):
    print(f"step {step}", end=" ")
print()`
        },
        {
          type: "callout",
          kind: "tip",
          title: "print returns None",
          text:
            "`print()` displays a value; it does not produce one. `x = print(\"hi\")` sets `x` to `None`. If you need the text itself, build a string with an f-string and print that string later."
        },
        { type: "h", text: "Escape sequences" },
        {
          type: "p",
          text: "Inside a string, a backslash starts an escape sequence. You need these constantly when formatting terminal output:"
        },
        {
          type: "table",
          head: ["Sequence", "Meaning", "Example output"],
          rows: [
            ["`\\n`", "newline", "line break"],
            ["`\\t`", "tab", "column jump"],
            ["`\\\\`", "a literal backslash", "`C:\\Users`"],
            ["`\\\"`", "a double quote inside double quotes", "`say \"hi\"`"]
          ]
        },
        {
          type: "code",
          caption: "receipt.py",
          code:
`print("ITEM\\t\\tPRICE")
print("-" * 24)
print("Coffee\\t\\t3.50")
print("Sandwich\\t6.00")
print("-" * 24)
print("TOTAL\\t\\t9.50")`
        },
        {
          type: "callout",
          kind: "warn",
          title: "A raw string disables escapes",
          text:
            "Prefixing a string with `r` (`r\"C:\\new\\table\"`) keeps backslashes literal. That is why Windows paths in real code are written `r\"C:\\data\\file.csv\"`. Forget the `r` and `\\n` becomes a newline in the middle of your path."
        },
        { type: "h", text: "Comments and docstrings" },
        {
          type: "p",
          text: "A `#` starts a comment, which Python ignores. Comments should explain *why* something is the way it is; the code already says *what* it does. Three-string quotes at the top of a file or function are a **docstring** — a description Python keeps, which tools can read."
        },
        {
          type: "code",
          caption: "commented.py",
          code:
`"""Totals a shopping cart. Run: python3 cart.py"""

TAX_RATE = 0.2   # UK VAT; change here, not in five places


def total_with_tax(amount):
    """Return the amount plus tax, rounded to 2 decimals."""
    return round(amount * (1 + TAX_RATE), 2)`
        },
        {
          type: "p",
          text: "Functions arrive in module 5 — the point here is the shape: a docstring describes the unit, and a comment explains a decision a reader could not guess."
        },
        { type: "h", text: "Indentation is structure" },
        {
          type: "p",
          text: "In C or Java, braces group statements. Python uses indentation instead. A line that is indented belongs to the block above it, and the standard is **four spaces** per level. Mixing tabs and spaces produces `TabError`, and inconsistent indentation produces `IndentationError`."
        },
        {
          type: "code",
          caption: "indent.py",
          code:
`temperature = 31

if temperature > 30:
    print("Hot")        # inside the if
    print("Drink water")
print("Done")            # outside — always runs`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Trailing spaces are invisible bugs",
          text:
            "A blank line with four spaces on it is not blank to Python — it can end a block early and produce an `IndentationError` pointing at a line that looks fine. Turn on *View: Render Whitespace* in VS Code (`Ctrl+Shift+P`) so spaces are visible."
        },
        {
          type: "p",
          text: "A related trap: `#` inside a string is just text, and a `#` after code starts a comment. `print(\"a # b\")` prints `a # b`, while `print(\"a\")  # note` prints `a`."
        }
      ],
      exercises: [
        {
          title: "A perfectly aligned receipt",
          difficulty: 1,
          prompt:
            "Print a four-item receipt with a header, a dashed rule, right-hand prices and a total. Columns must line up in a monospace terminal.",
          tasks: [
            "Use `\\t` for the item/price gap and `\"-\" * n` for rules.",
            "Include at least one item name long enough to force two tabs.",
            "Add a blank line before the total using `\\n` inside a string."
          ],
          hints: [
            "`\"-\" * 32` repeats a string; you do not need a loop.",
            "If two tabs push a price too far right, the item name is too long for this layout — shorten it or use one tab consistently."
          ],
          solution:
`print("ITEM\\t\\tPRICE")
print("-" * 30)
print("Coffee\\t\\t3.50")
print("Sandwich\\t6.00")
print("Juice\\t\\t2.25")
print("Cake\\t\\t4.10")
print("-" * 30)
print("TOTAL\\n\\t\\t15.85")`,
          explanation:
            "Tabs align only when the text before them is shorter than the tab stop; that is why `Sandwich` and `Cake` both land on the same column while a longer name would not. Alignment is a formatting concern, and module 2's f-strings give you precise control with `{price:>6.2f}`."
        },
        {
          title: "One line, no newline",
          difficulty: 1,
          prompt:
            "Print a fake 5-step progress line that ends on a single line: `[=====] 5/5 complete`, built without writing the brackets literally.",
          tasks: [
            "Build the bar with string repetition: `\"=\" * 5`.",
            "Print the opening bracket, the bar and the closing part using `end=` so nothing wraps.",
            "Print a final empty `print()` to end the line."
          ],
          hints: [
            "Four separate `print` calls with `end=\"\"` compose one output line.",
            "The counts are literals here; module 4 replaces them with a loop."
          ],
          solution:
`filled = "=" * 5
print("[", end="")
print(filled, end="")
print("] 5/5 complete")`,
          explanation:
            "This is the pattern behind every progress bar you have ever seen: repeated characters plus `end=\"\"`, redrawn with `\\r` at the start of the line in real tools. You will rebuild it properly with a loop in module 4."
        },
        {
          title: "Repair four broken prints",
          difficulty: 2,
          prompt:
            "Each of these four lines fails or prints the wrong thing. Fix them so the program prints exactly `Hello, world!` once, then `100%` once.",
          tasks: [
            "Identify the error type for each line before fixing it.",
            "Keep every fix on one line — no extra statements.",
            "Run the fixed file and confirm the output."
          ],
          hints: [
            "Count the quotation marks and the parentheses on each line.",
            "`print(\"100%\")` is fine; `print(\"100%\")` inside another string is not."
          ],
          starter:
`print("Hello, world!)
print "Hello, world!"
print(Hello, world!)
print("100%"%)`,
          solution:
`print("Hello, world!")
print("Hello, world!")
print("Hello, world!")
print("100%")`,
          explanation:
            "The four failures are: an unterminated string, Python 2 call syntax without parentheses, a missing pair of quotes around a value, and a stray `%`. Note how the messages differ — lesson 1.3 makes you fluent in reading them."
        },
        {
          title: "Comment with intent",
          difficulty: 2,
          prompt:
            "Take this working but badly commented script and rewrite the comments so a reader learns something they could not learn from the code itself. Do not change any behaviour.",
          tasks: [
            "Delete comments that merely restate the line below.",
            "Add a docstring stating what the script does and how to run it.",
            "Add one comment explaining the *reason* for the 0.2 constant."
          ],
          hints: [
            "Bad: `x = 5  # set x to 5`. Good: `x = 5  # 5 retries; API drops ~1 in 20 calls`.",
            "Intent comments often name a source, a limit, or a workaround."
          ],
          starter:
`# define price
price = 20
# define tax
tax = 0.2
# calculate total
total = price * (1 + tax)
# print total
print(total)`,
          solution:
`"""Print the price of one item including VAT.

Run with: python3 price.py
"""

price = 20
VAT = 0.2        # UK standard rate; kept as a name so it changes in one place
total = price * (1 + VAT)
print(total)`,
          explanation:
            "The rewrite adds information instead of volume: the docstring says what the file is for, and the constant's comment says why 0.2 exists. Renaming `tax` to `VAT` at module level also signals *do not reassign this*, a convention module 2 makes explicit."
        }
      ],
      quiz: [
        {
          question: "What is printed by `print(\"a\", \"b\", sep=\"\", end=\"!\")`?",
          options: ["a b!", "ab!", "ab", "a!b!"],
          answer: 1,
          why:
            "`sep` replaces the default space between arguments, and `end` replaces the trailing newline. So the arguments join with no separator and the line ends with `!`."
        },
        {
          question: "Which line causes an `IndentationError`?",
          options: [
            "`    print(\"x\")` as the very first line of a file",
            "`print(\"x\")` at column 0 after an `if` block",
            "A comment indented inside a function",
            "A blank line inside a function"
          ],
          answer: 0,
          why:
            "An unexpected indent at the start of a file has no block to belong to. A statement at column 0 after an `if` block is legal — it simply ends the block. Blank lines and comments are ignored inside blocks."
        }
      ],
      checklist: [
        "You can explain the difference between `sep` and `end` without looking.",
        "You have used `\\t` and `\\n` in a printed string.",
        "You know that four spaces, not tabs, is the Python standard.",
        "You have removed at least one comment that restated its own code."
      ]
    },

    {
      id: "1.3",
      title: "Reading errors and debugging",
      about: "Turn a red traceback into a diagnosis in under a minute.",
      kind: "Skill drill",
      minutes: 30,
      objectives: [
        "Name the five errors beginners hit most and what each one means.",
        "Read a traceback from the bottom up to find the real failing line.",
        "Use `print`, `assert`, and breakpoints as three escalating debugging tools.",
        "Produce a minimal reproducible example when asking for help."
      ],
      blocks: [
        {
          type: "p",
          text: "Every programmer sees errors all day. The difference between a beginner and someone fluent is not that errors stop happening — it is that they are read instead of feared. This lesson is the highest-return 30 minutes in the course."
        },
        { type: "h", text: "The five you will meet this week" },
        {
          type: "table",
          head: ["Error", "What Python is telling you", "Typical cause"],
          rows: [
            ["`SyntaxError`", "This is not valid Python at all", "Missing quote, bracket or colon"],
            ["`IndentationError`", "The block structure is inconsistent", "Tabs mixed with spaces, or a stray indent"],
            ["`NameError`", "That name does not exist yet", "Typo, or used before assignment"],
            ["`TypeError`", "That operation does not work on those types", "`\"5\" + 5`, calling a non-function"],
            ["`ValueError`", "Right type, impossible value", "`int(\"abc\")`"]
          ]
        },
        {
          type: "p",
          text: "The distinction between the last two is worth memorising: **`TypeError` is about the kind of thing, `ValueError` is about the content of the thing.** `int(\"abc\")` has the right type (a string is acceptable input to `int`) but the wrong value."
        },
        { type: "h", text: "Anatomy of a traceback" },
        {
          type: "code",
          caption: "terminal",
          code:
`$ python3 bug.py
Traceback (most recent call last):
  File "/home/ada/bug.py", line 7, in <module>
    print(price + quantity)
          ~~~~~~^~~~~~~~~~
TypeError: unsupported operand type(s) for +: 'str' and 'int'`
        },
        {
          type: "p",
          text: "Read it in this order, which is the opposite of how it is written:"
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Last line** — the error type and message. This is the actual complaint.",
            "**Frame above it** — the file, line number, and the exact source line. The `~~~^~~~` markers even point at the operands involved.",
            "**Everything above** — the call chain that led there. With one file there is only one frame; with ten functions there will be ten."
          ]
        },
        {
          type: "callout",
          kind: "tip",
          title: "Multi-frame tracebacks: read bottom, then walk up",
          text:
            "The innermost failure is at the bottom. Walk upward until you reach code **you** wrote in a way you did not expect. That frame — not necessarily the bottom one — is usually where the fix belongs."
        },
        { type: "h", text: "Tool 1: print the suspicious value" },
        {
          type: "p",
          text: "When you do not know which value is wrong, make it print. Print the value *and* its type, because the bug is often a type you did not expect:"
        },
        {
          type: "code",
          caption: "probe.py",
          code:
`price = "20"          # came from input() -> always a string
quantity = 3

print(repr(price), type(price))     # '20' <class 'str'>
print(repr(quantity), type(quantity))

total = float(price) * quantity
print(total)`
        },
        {
          type: "p",
          text: "`repr()` is the debugging twin of `print`: it shows quotes around strings, so `\"20\"` is visibly a string and `20` visibly a number. `type()` names the class."
        },
        { type: "h", text: "Tool 2: assert what you believe" },
        {
          type: "p",
          text: "An `assert` states something that must be true. If it is not, Python stops immediately with the message you wrote — at the line where your assumption broke, not 40 lines later where the damage surfaces."
        },
        {
          type: "code",
          caption: "assertions.py",
          code:
`def average(values):
    assert len(values) > 0, "average() needs at least one number"
    return sum(values) / len(values)

print(average([2, 4, 9]))

average([])     # AssertionError: average() needs at least one number`
        },
        {
          type: "callout",
          kind: "warn",
          title: "assert is for debugging, not for validating user input",
          text:
            "Running Python with `-O` strips every `assert` out. Use asserts to check *your own* assumptions while developing; handle bad user input with `if` statements (module 3) and exceptions (module 7)."
        },
        { type: "h", text: "Tool 3: breakpoints" },
        {
          type: "p",
          text: "When you cannot tell which of twenty values is wrong, stop guessing. Set a breakpoint, press `F5`, and read the Variables panel. Then step (`F10`) and watch values change. Two minutes of stepping beats twenty print statements, and it is the only tool that works in the capstone's 500-line project."
        },
        { type: "h", text: "Asking for help with a minimal example" },
        {
          type: "p",
          text: "Before you paste a bug anywhere, shrink it. Copy the failing code into a fresh file and delete everything that is not needed. Most bugs vanish at this step — the shrinking *is* the debugging. What remains is a **minimal reproducible example**, and it normally gets answered within minutes."
        },
        {
          type: "list",
          items: [
            "The smallest code that still fails, inside one file.",
            "The exact error text, copied — not retyped.",
            "What you expected instead.",
            "What you already tried."
          ]
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "\"It doesn't work\" is not a bug report",
          text:
            "Neither is a screenshot of a paragraph of code. A traceback pasted as text can be searched, quoted and compared; a screenshot cannot. It also costs you the habit of reading the traceback yourself."
        }
      ],
      exercises: [
        {
          title: "Diagnose four failures",
          difficulty: 1,
          prompt:
            "Each snippet below fails. For each one: name the error type, find the failing line, and fix it. Write your answers as comments above each fixed snippet.",
          tasks: [
            "Predict the error before you run the file.",
            "Fix all four in a single `diagnose.py`, keeping them independent.",
            "For the fourth, explain why it is not a `TypeError`."
          ],
          hints: [
            "One of these involves a name that is assigned but never defined — check capitalisation.",
            "`int()` accepts a string only if that string looks like an integer."
          ],
          starter:
`# 1
print("Total: " + 42)

# 2
lenght = 5
print(length)

# 3
values = [1, 2, 3)
print(values)

# 4
age = int("twenty")`,
          solution:
`# 1 TypeError: "Total: " is str, 42 is int.
#    Fix: convert, or use an f-string.
print("Total: " + str(42))
print(f"Total: {42}")

# 2 NameError: the variable is 'lenght' (typo) and 'length' was never defined.
length = 5
print(length)

# 3 SyntaxError: a list closes with ] not ).
values = [1, 2, 3]
print(values)

# 4 ValueError: "twenty" is a str (right type) but cannot be parsed as an int.
#    Fix: parse safely.
text = "twenty"
if text.isdigit():
    age = int(text)
else:
    age = None
    print(f"Cannot read {text!r} as an integer")`,
          explanation:
            "The four map exactly onto the table at the top of the lesson. Note the fourth: `int()` happily accepts strings, so the *type* is fine and the *value* is the problem. Choosing `ValueError` over `TypeError` correctly is a real diagnostic skill."
        },
        {
          title: "Read a traceback like a professional",
          difficulty: 2,
          prompt:
            "Run this program, read the traceback, and fix the bug without changing the extra lines. Then write, as a comment, the three-part reading you used (last line / frame / call chain).",
          tasks: [
            "Do not fix the symptom in `summarise` — find the root cause.",
            "Keep the functions' signatures unchanged.",
            "Confirm the printed average is correct."
          ],
          hints: [
            "The traceback's bottom frame will be inside `average`, but the bad value was created before that.",
            "`sum()` works on lists of numbers. What is actually inside the list?"
          ],
          starter:
`def average(values):
    return sum(values) / len(values)


def summarise(scores):
    print(f"Scores: {scores}")
    print(f"Average: {average(scores)}")


scores = ["88", "91", "76"]     # read from a file, so they are strings
summarise(scores)`,
          solution:
`def average(values):
    return sum(values) / len(values)


def summarise(scores):
    print(f"Scores: {scores}")
    numbers = [int(s) for s in scores]   # convert at the boundary
    print(f"Average: {average(numbers)}")


scores = ["88", "91", "76"]   # read from a file, so they are strings
summarise(scores)`,
          explanation:
            "The traceback points inside `average`, but the defect is that `scores` holds strings. Convert once, at the boundary where the data enters the program, and the rest of the code can stop worrying. The list comprehension is module 6 material — a plain loop works too."
        },
        {
          title: "Plant three bugs on purpose",
          difficulty: 2,
          prompt:
            "Start from a working 10-line script. Make three copies and break each one differently: a `NameError`, a `TypeError`, and an `IndentationError`. Save the exact error message for each in a `errors.md` file.",
          tasks: [
            "Copy the tracebacks verbatim — no retyping from memory.",
            "Under each, write the fix in one line.",
            "Notice which messages include the line number and which do not."
          ],
          hints: [
            "`IndentationError` messages are notoriously terse; note precisely what they say.",
            "A `NameError` message names the missing variable, which is often enough to spot a typo."
          ],
          solution:
`# errors.md (example)

## 1. NameError
Traceback (most recent call last):
  File "bug1.py", line 3, in <module>
    print(subtotal)
NameError: name 'subtotal' is not defined
Fix: the variable is named sub_total on line 1.

## 2. TypeError
Traceback (most recent call last):
  File "bug2.py", line 4, in <module>
    print("total: " + total)
TypeError: can only concatenate str (not "float") to str
Fix: print(f"total: {total}") or str(total).

## 3. IndentationError
File "bug3.py", line 5
    print(total)
    ^
IndentationError: unexpected indent
Fix: remove the two extra leading spaces.`,
          explanation:
            "Writing the messages down is what makes them familiar. You will start recognising `unexpected indent` and `can only concatenate str` at a glance, which cuts debugging time to seconds and is exactly the fluency this lesson is aiming for."
        },
        {
          title: "Shrink a bug to ten lines",
          difficulty: 3,
          prompt:
            "The program below crashes. Produce a minimal reproducible example of at most ten lines that still crashes the same way, save it as `mre.py`, then fix the original.",
          tasks: [
            "Delete everything unrelated to the failure and re-run after each deletion.",
            "Your `mre.py` must keep the same final error type and message.",
            "Then fix `report.py` so it prints `Top score: 91`."
          ],
          hints: [
            "Only one function actually fails. Everything else is scenery.",
            "`max()` on a list of strings compares text, not values — try it in the REPL."
          ],
          starter:
`def load_scores(path_hint):
    """Pretend we read a CSV of scores."""
    raw = "88,91,76"
    return raw.split(",")


def clean(scores):
    return [s.strip() for s in scores]


def top(scores):
    return max(scores)


def report(scores):
    print(f"Count: {len(scores)}")
    print(f"Top score: {top(scores)}")


scores = clean(load_scores("scores.csv"))
report(scores)`,
          solution:
`# mre.py — six lines, same failure
scores = ["88", "91", "76"]
print(max(scores))      # '91' — string comparison, wrong answer, no crash

# To reproduce the TypeError instead, this is enough:
scores = ["88", "91", "76"]
print(max(scores) + 5)  # TypeError: can only concatenate str ...

# report.py — fix: compare numbers, not text
def load_scores(path_hint):
    raw = "88,91,76"
    return raw.split(",")


def clean(scores):
    return [int(s) for s in scores if s.strip()]


def top(scores):
    return max(scores)


def report(scores):
    print(f"Count: {len(scores)}")
    print(f"Top score: {top(scores)}")


scores = clean(load_scores("scores.csv"))
report(scores)`,
          explanation:
            "Shrinking left `clean` as the only relevant function — the bug is that it strips whitespace but never converts. Note the first `mre.py`: it does not crash, it silently returns `'91'` as a *string*, which is the more dangerous class of bug. Ask \"is this really a number?\" at every boundary where data enters."
        }
      ],
      quiz: [
        {
          question: "A traceback's last line reads `TypeError: can only concatenate str (not \"int\") to str`. What happened?",
          options: [
            "A string was used where an int was required by a function signature",
            "`+` was used between a string and an int",
            "An integer was printed with `print`",
            "A variable was never defined"
          ],
          answer: 1,
          why:
            "`+` is overloaded: for strings it means concatenation. Python refuses to guess whether you meant `\"5\" + 5` to be `\"55\"` or `10`, so it raises. Convert explicitly with `str()` or an f-string."
        },
        {
          question: "Where in a traceback do you find the actual error message?",
          options: [
            "The first line, after `Traceback`",
            "The middle `File` line",
            "The last line",
            "It appears above the traceback"
          ],
          answer: 2,
          why:
            "The final line is always `ErrorType: message`. The frames above it tell you the route the program took to get there, which is why you read the bottom first and then walk upward."
        },
        {
          question: "Why does `assert` not replace proper input validation?",
          options: [
            "Asserts are slower than `if` statements",
            "Running Python with `-O` removes all asserts",
            "Asserts cannot include a message",
            "Asserts only work at module level"
          ],
          answer: 1,
          why:
            "`python -O` strips assertions entirely, so any check you rely on for safety silently disappears in optimised runs. Asserts document developer assumptions; `if`/`raise` guards real data."
        }
      ],
      checklist: [
        "You can name `ValueError` vs `TypeError` from memory.",
        "You have read a multi-frame traceback bottom-up and found the real line.",
        "You have used `repr()` and `type()` to inspect a suspicious value.",
        "You can shrink a failing program to under ten lines."
      ]
    },

    {
      id: "1.4",
      title: "Scripts, arguments, and project folders",
      about: "Running Python like a tool: command-line arguments, exit codes, and a layout that scales.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Pass arguments to a script with `sys.argv` and validate them.",
        "Explain the `if __name__ == \"__main__\":` guard and why every real script has it.",
        "Lay out a project folder you can still navigate in module 12.",
        "Track your work with the three Git commands you will actually use."
      ],
      blocks: [
        {
          type: "p",
          text: "So far every program has been self-contained: you run it and it does its thing. Real scripts take input from the command line, report success or failure to the shell, and live in folders with more than one file. This lesson makes your programs behave like tools."
        },
        { type: "h", text: "Arguments arrive in sys.argv" },
        {
          type: "code",
          caption: "greet.py",
          code:
`import sys

# sys.argv[0] is the script name itself; the rest are what the user typed
print(sys.argv)`
        },
        {
          type: "code",
          caption: "terminal",
          code:
`$ python3 greet.py Ada Lovelace
['greet.py', 'Ada', 'Lovelace']`
        },
        {
          type: "p",
          text: "Everything arrives as a **string**. Even `python3 double.py 21` gives you `'21'`, not `21` — convert before doing arithmetic, and handle the case where nothing was supplied."
        },
        {
          type: "code",
          caption: "greet.py (robust version)",
          code:
`import sys

def main(argv):
    if len(argv) < 2:
        print("usage: python3 greet.py <name>", file=sys.stderr)
        return 1
    name = " ".join(argv[1:])
    print(f"Hello, {name}!")
    return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv))`
        },
        {
          type: "callout",
          kind: "note",
          title: "Return codes and stderr",
          text:
            "`return 1` plus `sys.exit(...)` tells the shell the program failed — that is what CI systems and `&&` chains read. Printing usage text to `sys.stderr` instead of `stdout` keeps error messages out of piped output."
        },
        { type: "h", text: "The main guard" },
        {
          type: "p",
          text: "When Python imports a file, it executes it top to bottom. That is a problem for a script whose last lines *do* something. The guard solves it: code under `if __name__ == \"__main__\":` runs only when the file is executed directly, not when it is imported."
        },
        {
          type: "code",
          caption: "shapes.py",
          code:
`def area(width, height):
    return width * height

if __name__ == "__main__":
    # only runs for: python3 shapes.py
    # does NOT run for: import shapes
    print(area(2, 3))`
        },
        {
          type: "code",
          caption: "REPL",
          code:
`>>> import shapes
>>> shapes.area(4, 5)
20`
        },
        {
          type: "p",
          text: "Note that importing printed nothing. From module 12 onward every file you write ends with a guard, because a capstone is a pile of modules importing each other. Use it from now on and it becomes automatic."
        },
        { type: "h", text: "A folder layout that survives to the end" },
        {
          type: "code",
          caption: "course folder",
          code:
`python-course/
├── .venv/                  # local packages (never commit)
├── .gitignore
├── module-01/
│   ├── hello.py
│   └── notes.md
├── module-04/
│   └── loops_drill.py
└── capstone/
    ├── main.py
    └── data.db`
        },
        {
          type: "p",
          text: "One folder per module, one file per problem, and a short `notes.md` per module where you write what you got wrong. That last habit is the difference between finishing the course and actually retaining it — three lines per lesson is enough."
        },
        { type: "h", text: "Version control in three commands" },
        {
          type: "p",
          text: "Git is not part of the Python language, but it is how you will keep your work safe and how you will publish this course later. Three commands carry 95% of solo use:"
        },
        {
          type: "code",
          caption: "terminal",
          code:
`cd ~/python-course
git init
printf '.venv/\\n__pycache__/\\n*.pyc\\n' > .gitignore
git add .
git commit -m "Module 1: environment and first scripts"`
        },
        {
          type: "p",
          text: "From then on: edit, `git add .`, `git commit -m \"what changed\"`. Commit at the end of each lesson and you get a dated record of your own progress — genuinely useful when you revisit the capstone in six months."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Do not commit .venv",
          text:
            "Virtual environments contain thousands of files and absolute paths from your machine. The `.gitignore` above keeps them out. If `git status` lists `.venv/`, the ignore file is missing or was written after the files were staged."
        }
      ],
      exercises: [
        {
          title: "A script that takes a name",
          difficulty: 1,
          prompt:
            "Write `greetings.py` that prints `Hello, <name>!` using the first argument, falls back to `Hello, stranger!` when none is given, and exits with status 1 for an empty name.",
          tasks: [
            "Use `sys.argv` and the `main(argv)` / `__main__` guard shape.",
            "Print the usage error to `sys.stderr`.",
            "Verify the exit code in the terminal with `echo $?`."
          ],
          hints: [
            "`len(sys.argv) < 2` means no name was supplied.",
            "An empty string is falsy: `if not name:` covers \"\" as well as missing."
          ],
          solution:
`import sys


def main(argv):
    if len(argv) < 2:
        print("Hello, stranger!")
        return 0

    name = argv[1].strip()
    if not name:
        print("usage: python3 greetings.py <name>", file=sys.stderr)
        return 1

    print(f"Hello, {name}!")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))`,
          explanation:
            "Returning `0` for success and `1` for misuse is a convention every shell tool follows. The guard means you can later `import greetings` in a test file without the greeting printing itself."
        },
        {
          title: "Word counter from the command line",
          difficulty: 2,
          prompt:
            "Write `wordcount.py` that joins all its arguments into one string and reports the number of words, the number of characters, and the longest word.",
          tasks: [
            "Use `\" \".join(argv[1:])` to rebuild the sentence.",
            "Use `.split()` for words — but note it splits on any whitespace and drops empties.",
            "Handle the no-arguments case with a usage message and exit code 1."
          ],
          hints: [
            "`max(words, key=len)` finds the longest string without a manual loop.",
            "Guard `max()` with `if not words:` since it raises on an empty sequence."
          ],
          solution:
`import sys


def summarise(text):
    words = text.split()
    if not words:
        return None
    longest = max(words, key=len)
    return {"words": len(words), "chars": len(text), "longest": longest}


def main(argv):
    if len(argv) < 2:
        print("usage: python3 wordcount.py <some words>", file=sys.stderr)
        return 1

    text = " ".join(argv[1:])
    stats = summarise(text)
    if stats is None:
        print("no words found", file=sys.stderr)
        return 1

    print(f"words: {stats['words']}")
    print(f"characters: {stats['chars']}")
    print(f"longest: {stats['longest']}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))`,
          explanation:
            "Returning a dictionary from `summarise` keeps calculation separate from printing — the same function can feed a GUI or a test later. Handling the empty case explicitly matters: `max([])` raises `ValueError`, and this lesson is about not being surprised by that."
        },
        {
          title: "Make your course repo",
          difficulty: 2,
          prompt:
            "Create the folder layout from this lesson, add a `.gitignore`, make your first commit, then modify one file and commit again. Prove the history works with `git log --oneline`.",
          tasks: [
            "Create `module-01/` and a `notes.md` inside it with three lines on what you learned.",
            "Confirm `git status` does not list `.venv/`.",
            "Copy the `git log --oneline` output into your notes."
          ],
          hints: [
            "If `.venv` was staged before you wrote `.gitignore`, run `git rm -r --cached .venv`.",
            "Commit messages in the imperative (\"Add module 1 notes\") read better in a log."
          ],
          solution:
`mkdir -p ~/python-course/module-01
cd ~/python-course

cat > .gitignore <<'EOF'
.venv/
__pycache__/
*.pyc
.DS_Store
EOF

cat > module-01/notes.md <<'EOF'
# Module 1 notes
- Activate with: source .venv/bin/activate
- TypeError = wrong kind, ValueError = wrong content
- Every capstone file gets a __main__ guard
EOF

git init
git add .
git commit -m "Add module 1 notes and environment setup"
# ... edit a file ...
git add .
git commit -m "Clarify activation command"
git log --oneline`,
          explanation:
            "Two commits are all you need to prove the workflow. The `.gitignore` must land in the **first** commit — fixing it later means untracking files, which is exactly the annoyance this exercise is trying to save you from."
        },
        {
          title: "Two files, one import",
          difficulty: 3,
          prompt:
            "Split a working single-file script into two files — `helpers.py` with pure functions and `run.py` that imports them — and prove the guard works by importing `helpers` in the REPL without side effects.",
          tasks: [
            "`helpers.py` must contain no `print` at module level and must end with a guard.",
            "`run.py` does `from helpers import c_to_f` and prints three conversions.",
            "Show that `python3 -c \"import helpers\"` prints nothing."
          ],
          hints: [
            "Both files must sit in the same folder; imports resolve against the script's directory.",
            "Only `run.py` should have top-level printing."
          ],
          starter:
`# temperatures.py — currently one file, three responsibilities
def c_to_f(celsius):
    return celsius * 9 / 5 + 32

def describe(fahrenheit):
    if fahrenheit > 80:
        return "hot"
    return "mild"

print(c_to_f(0))
print(describe(c_to_f(0)))`,
          solution:
`# helpers.py
def c_to_f(celsius):
    return celsius * 9 / 5 + 32


def describe(fahrenheit):
    if fahrenheit > 80:
        return "hot"
    return "mild"


if __name__ == "__main__":
    print("helpers loaded")     # only when run directly


# run.py
from helpers import c_to_f, describe


def main():
    for celsius in (0, 20, 30):
        f = c_to_f(celsius)
        print(f"{celsius}C = {f:.1f}F ({describe(f)})")


if __name__ == "__main__":
    main()`,
          explanation:
            "Splitting calculation from presentation is the single most reusable refactor in this course. `helpers.py` is now importable, testable and reusable by the capstone; `run.py` is the thin edge that talks to a human. Notice `python3 -c \"import helpers\"` prints nothing — that is the guard earning its keep."
        }
      ],
      quiz: [
        {
          question: "With `python3 tool.py --verbose data.csv`, what is `sys.argv[1]`?",
          options: ["`--verbose`", "`tool.py`", "`data.csv`", "The full command line as one string"],
          answer: 0,
          why:
            "`sys.argv[0]` is the script name; the rest follow in order. This is why real tools use `argparse` (an optional stretch for later) once flags multiply — manual parsing of `--flag` syntax becomes painful fast."
        },
        {
          question: "What does `if __name__ == \"__main__\":` actually test?",
          options: [
            "Whether the file is the largest in the folder",
            "Whether the file was run directly rather than imported",
            "Whether the file has a `main()` function defined",
            "Whether Python is running in a virtual environment"
          ],
          answer: 1,
          why:
            "Python sets `__name__` to `\"__main__\"` for the file you executed, and to the module name for an imported file. The guard is how one file can be both a library and a script."
        }
      ],
      checklist: [
        "You have run a script with arguments and seen `sys.argv`.",
        "You have imported one of your own files successfully.",
        "Your project folder has a `.gitignore` from the first commit.",
        "You can explain, in one sentence, what the main guard prevents."
      ]
    }
  ]
});
