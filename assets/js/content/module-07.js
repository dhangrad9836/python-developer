/* Module 7 — Files, Errors & Data Formats */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 7,
  slug: "files-and-errors",
  title: "Files, Errors & Data Formats",
  tagline: "Make programs that remember things, read real data, and fail in ways you can diagnose.",
  level: "Core",
  minutes: 170,
  summary:
    "Everything so far forgot itself when the process ended. This module fixes that: text files, CSV and JSON, and the exception machinery that keeps a bad row from destroying a whole run. It ends with a small data pipeline that reads a file, cleans it, aggregates it and writes a report — the same shape as the capstone in module 12, at a size you can hold in your head.",
  objectives: [
    "Read and write text files safely with `with` and explicit UTF-8 encoding.",
    "Resolve file paths relative to the script rather than the working directory.",
    "Parse and produce CSV with the `csv` module, and JSON with `json`.",
    "Handle, raise and define exceptions, catching only what you can act on.",
    "Validate at the boundary, log instead of printing, and fail loudly.",
    "Build a complete read-clean-aggregate-report pipeline in one file."
  ],
  lessons: [
    {
      id: "7.1",
      title: "Reading and writing text files",
      about: "The `with` statement, UTF-8, modes, iteration, and paths that actually resolve.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Open a file for reading, writing and appending, and know when each applies.",
        "Use `with` so files close even when something fails.",
        "Read a file whole, as a list of lines, or line by line.",
        "Build paths relative to the script with `pathlib`, and always pass `encoding`."
      ],
      blocks: [
        {
          type: "p",
          text: "A file is the simplest form of persistence: bytes on disk that survive the process. Python gives you one builtin, `open()`, and a great deal of nuance around it. Get the three habits in this lesson right — the `with` statement, `encoding=\"utf-8\"`, and paths built from `__file__` — and file handling stops being a source of mystery bugs."
        },
        {
          type: "p",
          text: "Here is the smallest complete round trip: write two lines, then read them back."
        },
        {
          type: "code",
          caption: "roundtrip.py",
          code:
`with open("greeting.txt", "w", encoding="utf-8") as f:
    f.write("Hello, file.\\n")
    f.write("Second line.\\n")

with open("greeting.txt", "r", encoding="utf-8") as f:
    text = f.read()

print(repr(text))    # 'Hello, file.\\nSecond line.\\n'
print(len(text))     # 26`
        },
        {
          type: "p",
          text: "The `with` block is not decoration. It guarantees the file is closed when the block exits, including when an exception is raised inside it. Without it, you must remember `f.close()` on every path out — and delayed writes mean an unclosed file can lose data when a program crashes."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Always pass encoding=\"utf-8\"",
          text:
            "Python picks a platform default, which on Windows is often `cp1252`. A file written on a Mac with `é` or an emoji, read on Windows without an explicit encoding, either fails with `UnicodeDecodeError` or silently produces mojibake. Being explicit costs nothing and removes a whole class of bugs."
        },
        { type: "h", text: "Three ways to read" },
        {
          type: "code",
          caption: "read_modes.py",
          code:
`# 1. the whole file as one string
with open("greeting.txt", encoding="utf-8") as f:
    whole = f.read()
print(whole.count("\\n"))      # 2

# 2. a list of lines, newlines included
with open("greeting.txt", encoding="utf-8") as f:
    lines = f.readlines()
print(lines)                   # ['Hello, file.\\n', 'Second line.\\n']

# 3. iterate — the option that scales
with open("greeting.txt", encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        print(f"{number}: {line.rstrip()}")`
        },
        {
          type: "p",
          text: "`read()` returns everything, `readlines()` returns a list of everything, and iteration yields one line at a time. For a 20-line config file the choice is aesthetic. For a two-million-line export, the first two load the whole thing into memory while iteration does not — and only one of those still works on a modest laptop."
        },
        {
          type: "callout",
          kind: "tip",
          title: "rstrip() before you compare",
          text:
            "Every line from iteration ends with `\\n`. Comparing `if line == \"done\"` will silently never match. Use `line.rstrip()` — or `line.strip()` when leading whitespace is noise — before comparing or converting."
        },
        { type: "h", text: "Writing and appending" },
        {
          type: "code",
          caption: "modes.py",
          code:
`# "w" truncates the file first — dangerous if you get it wrong
with open("log.txt", "w", encoding="utf-8") as f:
    f.write("first run\\n")

# "a" appends, keeping existing content
with open("log.txt", "a", encoding="utf-8") as f:
    f.write("second run\\n")

with open("log.txt", encoding="utf-8") as f:
    print(f.read())      # first run / second run on separate lines

# writelines() does NOT add newlines for you
with open("names.txt", "w", encoding="utf-8") as f:
    f.writelines(["ada\\n", "grace\\n", "alan\\n"])`
        },
        {
          type: "table",
          head: ["Mode", "Meaning", "If the file exists"],
          rows: [
            ["`\"r\"`", "read", "opens it; `FileNotFoundError` if absent"],
            ["`\"w\"`", "write", "**erases it**"],
            ["`\"a\"`", "append", "writes at the end"],
            ["`\"x\"`", "exclusive create", "`FileExistsError` if present"],
            ["`\"r+\"`", "read and write", "opens it, no truncation"]
          ]
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "\"w\" deletes first, without asking",
          text:
            "`open(\"data.csv\", \"w\")` empties the file the moment it opens, even if you never write anything. When you mean to add to a file, the mode is `\"a\"`. When you are rewriting a file, consider writing to a temporary name and replacing the original afterwards."
        },
        { type: "h", text: "Paths: the working directory is not the script's folder" },
        {
          type: "p",
          text: "`open(\"data.txt\")` resolves against the **working directory** — where you launched Python — not the folder containing your script. Run the same script from two folders and it will look in two different places. The fix is to build paths from the script's own location."
        },
        {
          type: "code",
          caption: "paths.py",
          code:
`from pathlib import Path

HERE = Path(__file__).parent          # the folder holding this script
data_dir = HERE / "data"
data_dir.mkdir(exist_ok=True)         # create it once, no error if present

path = data_dir / "scores.txt"
path.write_text("88\\n91\\n", encoding="utf-8")

print(path.exists())                  # True
print(path.read_text(encoding="utf-8").split())

# Path objects print as paths but are not strings
print(str(path))                      # /home/ada/course/module-07/data/scores.txt`
        },
        {
          type: "p",
          text: "`pathlib` also gives you `exists()`, `read_text()`, `write_text()`, `iterdir()` and `glob()`, which covers most of what people used to import `os.path` for. The `/` operator joins path segments and handles the separator for you, so the same code runs on Windows and macOS."
        },
        {
          type: "callout",
          kind: "note",
          title: "Binary files are a different mode",
          text:
            "Images, PDFs and `.db` files are read with `\"rb\"` / `\"wb\"` and produce `bytes`, not `str`. There is no encoding argument in binary mode. Module 11 passes bytes to SQLite conceptually, but you will not handle binary data directly in this course."
        },
        {
          type: "p",
          text: "One habit worth forming now: wrap file work in small functions that take a `Path` and return data, rather than scattering `open()` calls through a script. It makes the pipeline in lesson 7.5 testable, and it is exactly how module 12's repository layer will be organised."
        }
      ],
      exercises: [
        {
          title: "Write, then read back",
          difficulty: 1,
          prompt:
            "Write three lines to `notes.txt` using a single `with` block, then read the file and print it with line numbers. Do not hardcode the numbers.",
          tasks: [
            "Write with mode `\"w\"` and `encoding=\"utf-8\"`.",
            "Remember the newline character at the end of each line.",
            "Use `enumerate(..., start=1)` when printing."
          ],
          hints: [
            "Without a newline, all three writes land on one line.",
            "`line.rstrip()` removes the trailing newline before printing."
          ],
          solution:
`with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("First note.\\n")
    f.write("Second note.\\n")
    f.write("Third note.\\n")

with open("notes.txt", encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        print(f"{number}. {line.rstrip()}")`,
          explanation:
            "Forgetting the `\\n` is the classic first file bug: the file ends up with `First note.Second note.Third note.` on one line, and nothing complains. `enumerate` with `start=1` is also worth internalising — it is how line numbers appear in every editor and log viewer."
        },
        {
          title: "Word count from a file",
          difficulty: 2,
          prompt:
            "Read `article.txt` and report the number of lines, non-blank lines, words and characters. Handle the case where the file does not exist without crashing.",
          tasks: [
            "Create the file first with three paragraphs, including one blank line.",
            "Skip blank lines when counting them separately.",
            "Check `path.exists()` before opening."
          ],
          hints: [
            "`line.strip()` is falsy for blank lines.",
            "`text.split()` splits on any whitespace and drops empty strings."
          ],
          starter:
`from pathlib import Path

path = Path("article.txt")
# create it if missing, then report the four counts`,
          solution:
`from pathlib import Path

path = Path("article.txt")

if not path.exists():
    path.write_text(
        "Python is a language for people who want to get things done.\\n"
        "\\n"
        "It reads close to English, and it scales from scripts to services.\\n"
        "The standard library is very large.\\n",
        encoding="utf-8",
    )

text = path.read_text(encoding="utf-8")
lines = text.splitlines()

non_blank = [line for line in lines if line.strip()]

print(f"lines: {len(lines)}")
print(f"non-blank: {len(non_blank)}")
print(f"words: {len(text.split())}")
print(f"characters: {len(text)}")`,
          explanation:
            "`splitlines()` splits on newline characters *without* keeping them and without inventing a trailing empty line, which is why it beats `split(\"\\n\")` for counting. Note the difference between `len(text)` (characters, including spaces and newlines) and the word count — state which one you mean in the output label."
        },
        {
          title: "An append-only log",
          difficulty: 2,
          prompt:
            "Write a function `log(message)` that appends a timestamped line to `activity.log`. Run the program twice and confirm the earlier lines survive.",
          tasks: [
            "Use `datetime.now()` and format it without microseconds.",
            "Open in append mode; never truncate the log.",
            "Print the whole file at the end so you can see both runs."
          ],
          hints: [
            "`datetime.now().strftime(\"%Y-%m-%d %H:%M:%S\")` gives a sortable stamp.",
            "Mode `\"w\"` would erase the previous run — that is the bug to avoid."
          ],
          starter:
`from datetime import datetime

def log(message):
    # append one timestamped line
    pass

log("program started")
log("did some work")
print(open("activity.log", encoding="utf-8").read())`,
          solution:
`from datetime import datetime


def log(message):
    stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open("activity.log", "a", encoding="utf-8") as f:
        f.write(f"{stamp} {message}\\n")


log("program started")
log("did some work")

with open("activity.log", encoding="utf-8") as f:
    print(f.read())`,
          explanation:
            "The IS0-like timestamp format sorts alphabetically in the same order it sorts chronologically, which matters when you later grep a log. Reopening the file on every call is deliberate: it costs little, and it means a crash cannot lose buffered lines. Holding one open handle for a long-running program's whole life is the version that loses data."
        },
        {
          title: "Script-relative data folder",
          difficulty: 3,
          prompt:
            "Write a script that stores its data in a `data/` folder next to itself, creates the folder if needed, seeds it with a default CSV if the file is missing, and prints the absolute path it used. Then run it from two different working directories and confirm it always finds the same file.",
          tasks: [
            "Build paths from `Path(__file__).parent`, not from the current directory.",
            "Use `mkdir(exist_ok=True)` so a second run does not fail.",
            "Print `path.resolve()` to prove the location is stable."
          ],
          hints: [
            "`Path(__file__)` is the script's path; `.parent` is its folder.",
            "`path.write_text(...)` creates the file and needs no `with` block."
          ],
          starter:
`from pathlib import Path

# seed data/scores.csv if missing, print the resolved path`,
          solution:
`from pathlib import Path

HERE = Path(__file__).parent
DATA = HERE / "data"
DATA.mkdir(exist_ok=True)

path = DATA / "scores.csv"

if not path.exists():
    path.write_text(
        "name,score\\nada,88\\ngrace,91\\n",
        encoding="utf-8",
    )
    print("seeded", path.name)

print("resolved:", path.resolve())
print(path.read_text(encoding="utf-8"))`,
          explanation:
            "This is the difference between a script that works on your machine today and one that works when run from a shortcut, a cron job or a test runner. `resolve()` is also a debugging tool: when a file cannot be found, printing the resolved path answers the question immediately instead of guessing."
        }
      ],
      quiz: [
        {
          question: "Why does `with open(path) as f:` matter compared with `f = open(path)`?",
          options: [
            "It reads the file faster",
            "It closes the file even if an exception is raised inside the block",
            "It automatically adds `encoding=\"utf-8\"`",
            "It prevents the file from being modified"
          ],
          answer: 1,
          why:
            "The context manager guarantees cleanup on every exit path, including exceptions. It does not choose an encoding — you still pass one — and speed is unchanged."
        },
        {
          question: "A script opens `\"report.csv\"` with mode `\"w\"` and then crashes before writing. What is in the file?",
          options: [
            "The previous contents, unchanged",
            "Nothing — the file was truncated when it opened",
            "A traceback",
            "The file is deleted entirely"
          ],
          answer: 1,
          why:
            "`\"w\"` truncates as soon as it opens, before a single write. That is why append (`\"a\"`) is the safe mode for logs, and why rewriting important files benefits from a temporary file plus a replace."
        },
        {
          question: "Your script reads `data.csv` fine in VS Code but raises `FileNotFoundError` from the terminal. Why?",
          options: [
            "The file permissions changed",
            "The relative path resolves against the working directory, which differs",
            "CSV files cannot be opened twice",
            "VS Code caches the file contents"
          ],
          answer: 1,
          why:
            "A relative path is resolved against the current working directory, not the script's folder. The fix is `Path(__file__).parent / \"data.csv\"` — and printing `resolve()` when you are unsure."
        }
      ],
      checklist: [
        "Every `open()` you wrote in this lesson has `encoding=\"utf-8\"`.",
        "You know what `\"w\"` does to an existing file.",
        "You can build a path relative to the script.",
        "You have read a file line by line with `enumerate`."
      ]
    },

    {
      id: "7.2",
      title: "CSV and JSON",
      about: "Two text formats that cover most real data: rows and columns, and nested records.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Read and write CSV with `csv.reader` and `csv.DictReader`.",
        "Convert CSV strings to numbers at the boundary, deliberately.",
        "Serialise dictionaries to JSON and load them back.",
        "Explain what JSON cannot represent and what changes silently on the round trip."
      ],
      blocks: [
        {
          type: "p",
          text: "Files hold text. To be useful, that text needs a shape both sides agree on. Two formats cover most of it: **CSV** for tables, where every row has the same fields, and **JSON** for records, where values nest. Both are plain text, both are readable in an editor, and both have a module in the standard library — so you should almost never parse them by hand."
        },
        { type: "h", text: "Writing CSV" },
        {
          type: "code",
          caption: "write_csv.py",
          code:
`import csv

rows = [
    ["region", "product", "units", "unit_price"],
    ["north", "keyboard", "10", "49.0"],
    ["south", "mouse", "25", "19.5"],
    ["east", 'monitor, 27"', "2", "180.0"],
]

with open("sales.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(rows)`
        },
        {
          type: "p",
          text: "Two details in that snippet are not optional. `newline=\"\"` stops Python translating line endings, which otherwise produces blank lines between rows on Windows. And the `csv` module handles quoting: the product name containing a comma and a quote is written as `\"monitor, 27\"\"\"` and read back intact."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Never split CSV on commas yourself",
          text:
            "`line.split(\",\")` breaks the moment a field contains a comma, a quote or a newline — all of which real exports contain. The `csv` module exists precisely because the format has rules. The same applies to writing: building a line with `\",\".join(...)` produces a corrupt file."
        },
        { type: "h", text: "Reading CSV two ways" },
        {
          type: "code",
          caption: "read_csv.py",
          code:
`import csv

# 1. positional: every value is a string, including the header row
with open("sales.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    header = next(reader)          # consume the header yourself
    for row in reader:
        print(row)

# 2. keyed: each row becomes a dict using the header
with open("sales.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        units = int(row["units"])
        price = float(row["unit_price"])
        print(f"{row['region']:<6} {row['product']:<14} {units * price:8.2f}")`
        },
        {
          type: "p",
          text: "`DictReader` is usually what you want for real files: the header becomes the keys, and the code reads in field names instead of positions. Every value is still a **string**, so `int()` and `float()` remain your job — that conversion is the boundary where bad data either gets caught or spreads."
        },
        {
          type: "callout",
          kind: "note",
          title: "Blank lines and ragged rows",
          text:
            "A trailing blank line appears as an empty list `[]` or a dict of empty strings, which will crash your `int()` call. Skip rows that are empty or missing fields: `if not row or not row.get(\"units\"): continue`. Lesson 7.5 turns this into a proper validation step."
        },
        { type: "h", text: "JSON: dump and load" },
        {
          type: "code",
          caption: "json_basics.py",
          code:
`import json

record = {
    "id": 7,
    "name": "Ada",
    "active": True,
    "scores": [88, 91],
    "address": {"city": "London", "postcode": "N1"},
}

with open("record.json", "w", encoding="utf-8") as f:
    json.dump(record, f, indent=2)
    f.write("\\n")           # a trailing newline keeps git happy

with open("record.json", encoding="utf-8") as f:
    loaded = json.load(f)

print(loaded["address"]["city"])     # London
print(loaded == record)              # True

# in-memory versions, handy for logs and tests
text = json.dumps(record)
print(len(text))                     # compact single line
print(json.loads(text)["active"])    # True`
        },
        {
          type: "p",
          text: "`dump`/`load` work with file objects; `dumps`/`loads` work with strings. `indent=2` makes the file human-readable, which matters enormously when you are debugging data by eye. Without it you get one long line, which is fine for machines and miserable for people."
        },
        { type: "h", text: "What JSON cannot store" },
        {
          type: "table",
          head: ["Python", "JSON", "What happens"],
          rows: [
            ["`dict`", "object", "keys must be strings"],
            ["`list`", "array", "order preserved"],
            ["`tuple`", "array", "**comes back as a list**"],
            ["`set`", "—", "`TypeError: Object of type set is not JSON serializable`"],
            ["`int` / `float`", "number", "fine"],
            ["`True` / `None`", "true / null", "fine"],
            ["`datetime`", "—", "not serialisable; store an ISO string instead"],
            ["`int` keys", "string keys", "`{1: \"a\"}` returns `{\"1\": \"a\"}`"]
          ]
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "The round trip is not identity",
          text:
            "`json.loads(json.dumps(x)) == x` is false as soon as `x` contains a tuple, a set, a non-string key or a custom object. Tuples silently become lists and integer keys silently become strings — the two traps that break code days later. If types matter, convert deliberately when loading."
        },
        {
          type: "code",
          caption: "roundtrip.py",
          code:
`import json

original = {"point": (3, 5), "tags": ["a", "b"], "count": 2}
copy = json.loads(json.dumps(original))

print(copy)                        # {'point': [3, 5], 'tags': ['a', 'b'], 'count': 2}
print(type(copy["point"]))         # <class 'list'>

# repair the type you care about when loading
point = tuple(copy["point"])
print(point)                       # (3, 5)

# a set must be converted by you, in both directions
data = {"ids": [1, 2, 2, 3]}
text = json.dumps({"ids": sorted(set(data["ids"]))})
print(text)                        # {"ids": [1, 2, 3]}`
        },
        { type: "h", text: "Which format?" },
        {
          type: "list",
          items: [
            "**CSV** when the data is a table: same fields per row, opened in a spreadsheet, appended line by line.",
            "**JSON** when records nest or vary: configuration, API payloads, a summary of nested results.",
            "**Both** in a pipeline: read CSV from the source system, write a JSON summary for the next stage. That is what lesson 7.5 does.",
            "**Neither** when you need types preserved exactly or concurrent writers — that is module 11's SQLite."
          ]
        },
        {
          type: "p",
          text: "One practical note: JSON has no comments and no schema, so a JSON config needs its defaults documented in code. And because `json.dump` writes the whole document at once, JSON is a poor fit for a log you append to — use one JSON object per line (`JSON Lines`) if you need that, and read it back one `json.loads` per line."
        }
      ],
      exercises: [
        {
          title: "Write and re-read a contacts file",
          difficulty: 1,
          prompt:
            "Given a list of dictionaries with `name` and `email`, write `contacts.csv` with a header using `csv.DictWriter`, then read it back with `DictReader` and print each contact.",
          tasks: [
            "Use `writeheader()` before writing rows.",
            "Pass `newline=\"\"` when opening the file.",
            "Read back with `csv.DictReader`."
          ],
          hints: [
            "`DictWriter(f, fieldnames=[\"name\", \"email\"])` needs the field order.",
            "`writer.writeheader()` writes exactly those names as the first row."
          ],
          solution:
`import csv

contacts = [
    {"name": "Ada", "email": "ada@example.com"},
    {"name": "Grace", "email": "grace@example.com"},
    {"name": "Alan", "email": "alan@example.com"},
]

with open("contacts.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "email"])
    writer.writeheader()
    writer.writerows(contacts)

with open("contacts.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(f"{row['name']:<8} {row['email']}")`,
          explanation:
            "`DictWriter` fails loudly if a row has a key that is not in `fieldnames`, which is a useful check that your data is uniform. And `newline=\"\"` is the detail that prevents the blank-line-between-rows bug on Windows — it looks cosmetic until someone opens the file in Excel."
        },
        {
          title: "Totals per region",
          difficulty: 2,
          prompt:
            "Using the `sales.csv` from the lesson, compute total revenue per region with `DictReader`, skipping rows with a blank or non-numeric `units`. Print regions in descending revenue order.",
          tasks: [
            "Convert `units` and `unit_price` per row.",
            "Skip a bad row without stopping the run.",
            "Sort the totals by amount, highest first."
          ],
          hints: [
            "`row[\"units\"].strip()` catches both empty and whitespace-only values.",
            "A `try`/`except ValueError: continue` is a clean way to skip a bad number."
          ],
          starter:
`import csv

totals = {}
with open("sales.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        pass  # compute revenue and accumulate
`,
          solution:
`import csv

totals = {}
skipped = 0

with open("sales.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        try:
            units = int(row["units"])
            price = float(row["unit_price"])
        except (TypeError, ValueError):
            skipped += 1
            continue
        totals[row["region"]] = totals.get(row["region"], 0) + units * price

for region, amount in sorted(totals.items(), key=lambda pair: -pair[1]):
    print(f"{region:<8} {amount:9.2f}")

print(f"skipped {skipped} row(s)")`,
          explanation:
            "Catching `(TypeError, ValueError)` covers both a missing field (`None` → `TypeError` on `int`) and a malformed number, which are the two failure modes of a CSV line. Counting skips instead of ignoring them is the difference between a silent data-quality problem and a report you can trust — lesson 7.4 makes this a rule."
        },
        {
          title: "Save and load a config",
          difficulty: 2,
          prompt:
            "Write a `settings.json` holding theme, page size and a list of recent files. Load it with defaults merged in, so a missing key or a missing file does not crash the program.",
          tasks: [
            "Write the file with `indent=2`.",
            "Load into `DEFAULTS.copy()` and `update()` with what was found.",
            "Delete one key from the file by hand and confirm the default fills in."
          ],
          hints: [
            "`dict.update` overwrites only the keys present in the loaded dict.",
            "Guard the file open with `if path.exists()`."
          ],
          solution:
`import json
from pathlib import Path

path = Path("settings.json")
DEFAULTS = {"theme": "light", "page_size": 25, "recent": []}

if not path.exists():
    defaults = {"theme": "dark", "page_size": 50, "recent": ["notes.md"]}
    with path.open("w", encoding="utf-8") as f:
        json.dump(defaults, f, indent=2)

with path.open(encoding="utf-8") as f:
    stored = json.load(f)

settings = DEFAULTS.copy()
settings.update(stored)

print(settings["theme"], settings["page_size"], settings["recent"])`,
          explanation:
            "Merging over defaults is how every real application handles configuration: old files keep working when you add a setting, and a partial file still boots. For one level of nesting `update` is enough; deep merging needs a recursive function, which is a good exercise once you are comfortable with recursion."
        },
        {
          title: "CSV to JSON report",
          difficulty: 3,
          prompt:
            "Convert `sales.csv` into a `summary.json` containing the row count, the total revenue, and a per-region breakdown sorted by revenue. Then prove the round trip changed a type, and repair it.",
          tasks: [
            "Build a dictionary, not a printed table — the output is for another program.",
            "`json.dump` with `indent=2` and a trailing newline.",
            "Load it back and convert any list-of-pairs you need as a tuple."
          ],
          hints: [
            "`sorted(totals.items(), key=lambda p: -p[1])` gives you an ordered list of pairs.",
            "JSON will turn those pairs into lists on the way back in."
          ],
          starter:
`import csv
import json

# read sales.csv, build summary, write summary.json`,
          solution:
`import csv
import json

totals = {}
rows = 0

with open("sales.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        try:
            units = int(row["units"])
            price = float(row["unit_price"])
        except (TypeError, ValueError):
            continue
        rows += 1
        totals[row["region"]] = totals.get(row["region"], 0) + units * price

summary = {
    "rows": rows,
    "total_revenue": round(sum(totals.values()), 2),
    "by_region": sorted(totals.items(), key=lambda pair: -pair[1]),
}

with open("summary.json", "w", encoding="utf-8") as f:
    json.dump(summary, f, indent=2)
    f.write("\\n")

with open("summary.json", encoding="utf-8") as f:
    loaded = json.load(f)

print(type(loaded["by_region"][0]))          # <class 'list'>
as_tuples = [tuple(pair) for pair in loaded["by_region"]]
print(as_tuples[0])                          # ('north', 850.0)`,
          explanation:
            "Producing a dictionary rather than a formatted string is what makes this a *pipeline stage* — the next consumer can compute with it. The type demonstration is the payoff of the earlier warning: pairs become lists, and `as_tuples` restores the shape your code expects. Rounding once at the end avoids accumulating float noise across rows."
        }
      ],
      quiz: [
        {
          question: "Why is `line.split(\",\")` the wrong way to parse a CSV line?",
          options: [
            "It is slower than `csv.reader`",
            "A quoted field can legally contain commas, quotes or newlines",
            "It cannot handle numbers",
            "It removes the header row"
          ],
          answer: 1,
          why:
            "CSV has quoting rules, and `split` knows nothing about them — `\"monitor, 27\\\"\"` becomes two broken fields. The performance difference is irrelevant compared with being correct."
        },
        {
          question: "What does `json.loads(json.dumps({\"p\": (1, 2)}))[\"p\"]` return?",
          options: ["`(1, 2)`", "`[1, 2]`", "`\"(1, 2)\"`", "It raises `TypeError`"],
          answer: 1,
          why:
            "JSON has no tuple type, so a tuple is written as an array and read back as a list. If you need a tuple, convert after loading. Note that a `set` would raise instead — it is not serialisable at all."
        },
        {
          question: "When should you choose JSON over CSV?",
          options: [
            "When every row has the same columns and you want a spreadsheet",
            "When records nest or vary in shape, such as a config or an API response",
            "When the file needs to be appended to one row at a time",
            "When the values must keep their exact Python types"
          ],
          answer: 1,
          why:
            "CSV is a table format; nesting needs JSON. Neither preserves Python types — JSON converts to its own set — and CSV is the better append-one-row-at-a-time format, since JSON must be written whole."
        }
      ],
      checklist: [
        "Your CSV files are opened with `newline=\"\"`.",
        "You convert numbers right after `DictReader`, not deep in the logic.",
        "You know two Python types that JSON silently changes.",
        "You can say when CSV beats JSON and when it does not."
      ]
    },

    {
      id: "7.3",
      title: "Exceptions",
      about: "Handling failure on purpose: try/except/else/finally, raising, and custom errors.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Use `try`/`except`/`else`/`finally` and know what belongs in each block.",
        "Catch specific exception types, including several in one clause.",
        "Raise built-in exceptions with useful messages.",
        "Define and use a custom exception class.",
        "Recognise when catching an exception makes a bug worse."
      ],
      blocks: [
        {
          type: "p",
          text: "An exception is an object that interrupts normal flow. If nobody handles it, Python prints a traceback and exits. That default is not a failure of design — it is the correct behaviour for a bug. Catching exceptions is for the cases where failure is *expected* and you have a sensible response: a missing file, a malformed row, a user typing letters where a number belongs."
        },
        {
          type: "code",
          caption: "first_try.py",
          code:
`raw = "eighty-eight"

try:
    score = int(raw)
    print(f"score = {score}")
except ValueError:
    print(f"{raw!r} is not a whole number")
    score = 0

print(f"continuing with {score}")`
        },
        {
          type: "p",
          text: "The `try` block should contain as little as possible — only the operation you expect to fail. If `int(raw)` succeeds and the *next* line raises `ValueError` for an unrelated reason, a wide `try` will hide that bug behind a message about numbers."
        },
        { type: "h", text: "The four blocks" },
        {
          type: "code",
          caption: "four_blocks.py",
          code:
`def read_scores(path):
    f = None
    try:
        f = open(path, encoding="utf-8")
        values = [int(line) for line in f if line.strip()]
    except FileNotFoundError:
        print(f"no such file: {path}")
        return []
    except ValueError as error:
        print(f"bad data in {path}: {error}")
        return []
    else:
        print(f"read {len(values)} scores")
        return values
    finally:
        if f is not None:
            f.close()
            print("file closed")`
        },
        {
          type: "table",
          head: ["Block", "Runs when", "Use it for"],
          rows: [
            ["`try`", "always, first", "only the lines that can raise"],
            ["`except`", "a matching exception was raised", "recovery, or a clear message"],
            ["`else`", "`try` finished with no exception", "the success path, outside the guard"],
            ["`finally`", "always, exception or not", "cleanup: closing, deleting a temp file"]
          ]
        },
        {
          type: "callout",
          kind: "note",
          title: "with already does the finally",
          text:
            "For files, `with open(...)` replaces this whole `finally` dance. The example above exists to show the mechanics; in real code you would write `with open(path) as f:` and spend the saved lines on validation."
        },
        { type: "h", text: "The hierarchy worth knowing" },
        {
          type: "p",
          text: "Exceptions form a class tree, and `except` matches subclasses. That is why `except Exception` catches almost everything, and why ordering matters: a broad clause placed first will swallow the specific one below it."
        },
        {
          type: "code",
          caption: "hierarchy.py",
          code:
`# Exception
# ├── ArithmeticError -> ZeroDivisionError
# ├── LookupError -> IndexError, KeyError
# ├── OSError -> FileNotFoundError, PermissionError
# └── ValueError, TypeError, RuntimeError

def risky(index):
    values = [10, 20]
    return 100 / values[index]

for i in (0, 5):
    try:
        print(risky(i))
    except IndexError:
        print(f"index {i} out of range")
    except ZeroDivisionError:
        print("division by zero")

try:
    int("42")
except (ValueError, TypeError) as error:
    print(f"could not convert: {error}")`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "A bare except hides your own typos",
          text:
            "`except:` catches `KeyboardInterrupt` and `SystemExit`, so Ctrl-C stops working. `except Exception:` is better but still swallows `NameError` and `AttributeError` — the bugs you most need to see. Catch the type you expect, and let everything else crash loudly."
        },
        { type: "h", text: "Raising exceptions" },
        {
          type: "p",
          text: "`raise` is how a function refuses to continue with bad input. Raising early, at the point where you can see what is wrong, gives the traceback the line that actually caused the problem rather than the line where the damage surfaced."
        },
        {
          type: "code",
          caption: "raise.py",
          code:
`def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError(f"amount must be positive, got {amount}")
    if amount > balance:
        raise ValueError(f"insufficient funds: balance {balance}, requested {amount}")
    return balance - amount

print(withdraw(100, 30))     # 70

try:
    withdraw(100, 150)
except ValueError as error:
    print(error)             # insufficient funds: balance 100, requested 150`
        },
        {
          type: "code",
          caption: "custom.py",
          code:
`class InventoryError(Exception):
    """Base class for inventory problems."""


class OutOfStock(InventoryError):
    def __init__(self, sku, requested, available):
        self.sku = sku
        self.requested = requested
        self.available = available
        super().__init__(
            f"{sku}: requested {requested}, only {available} available"
        )


def sell(stock, sku, quantity):
    available = stock.get(sku, 0)
    if quantity > available:
        raise OutOfStock(sku, quantity, available)
    stock[sku] = available - quantity
    return stock[sku]


stock = {"KB-01": 3}

try:
    sell(stock, "KB-01", 5)
except OutOfStock as error:
    print(error)                     # KB-01: requested 5, only 3 available
    print(error.available)           # 3  — the caller can react to details

print(stock)                         # {'KB-01': 3}  — unchanged`
        },
        {
          type: "p",
          text: "A custom exception earns its place when callers need to distinguish this failure from others, or when the error carries structured data. For everything else, raising `ValueError` with a clear message is correct and saves you a class definition. Two mechanics are worth knowing before you rely on them. Raising with `from error` records the original exception so the traceback prints both, which is what you want when the cause explains your message; `from None` suppresses it when your own text says everything. Note too that the name bound by `except ValueError as error` is deleted when the block ends, so referring to it after the handler raises `NameError`."
        },
        { type: "h", text: "Re-raising, and when not to catch" },
        {
          type: "code",
          caption: "reraise.py",
          code:
`import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")


def load(path):
    try:
        with open(path, encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        logging.error("missing config: %s", path)
        raise                    # keep the original traceback intact


try:
    load("missing.txt")
except FileNotFoundError:
    print("caller decided to continue with defaults")`
        },
        {
          type: "list",
          items: [
            "**Do not catch** to log and continue when the program cannot proceed — you have converted a crash into silent wrong answers.",
            "**Do not catch** an exception you cannot act on; let it travel to a level that can.",
            "**Do catch** when absence is normal (config file not yet created), when one bad record must not stop a batch, or when you can retry.",
            "**Re-raise** with bare `raise` after logging, so the traceback still points at the original failure."
          ]
        },
        {
          type: "p",
          text: "You now have two ways to guard a function: an `if` check, or a `try`. Lesson 7.4 turns that into a decision procedure. The short version: check when the failure is ordinary and cheap to detect, catch when it is rare, or when detecting it would duplicate work the operation already does."
        }
      ],
      exercises: [
        {
          title: "safe_int",
          difficulty: 1,
          prompt:
            "Write `safe_int(text, default=None)` that returns the integer value of `text`, or `default` when it is not a valid whole number. It must not raise for any string input.",
          tasks: [
            "Catch only `ValueError`.",
            "Return the default for `\"\"`, `\"3.5\"` and `\"ten\"`.",
            "Test at least four inputs, including a valid negative number."
          ],
          hints: [
            "`int(\"3.5\")` raises `ValueError`, which is exactly what you want to catch.",
            "`text.strip()` first, so `\" 42 \"` is accepted."
          ],
          solution:
`def safe_int(text, default=None):
    try:
        return int(str(text).strip())
    except ValueError:
        return default


print(safe_int("42"))          # 42
print(safe_int(" -7 "))        # -7
print(safe_int("3.5"))         # None
print(safe_int("", 0))         # 0
print(safe_int("ten", 0))      # 0`,
          explanation:
            "Wrapping with `str()` prevents a `TypeError` if a caller passes `None` — a decision worth making explicit: either accept anything and coerce, or let the wrong type crash. Also note the return-style default: this function reports failure through its return value, which is fine for a tiny helper but is exactly what lesson 7.4 argues against at a larger scale."
        },
        {
          title: "Load a scores file defensively",
          difficulty: 2,
          prompt:
            "Write `load_scores(path)` that returns a list of integers. A missing file returns `[]`. A malformed line is skipped and reported. A valid file returns every good value.",
          tasks: [
            "Catch `FileNotFoundError` for the whole file.",
            "Catch `ValueError` per line so one bad line does not lose the rest.",
            "Return a tuple `(scores, skipped)` or print a summary — your choice, but be consistent."
          ],
          hints: [
            "The `try` for opening is separate from the `try` inside the loop.",
            "`line.strip()` skips blank lines before converting."
          ],
          starter:
`def load_scores(path):
    # returns (scores, skipped_count)
    pass

print(load_scores("scores.txt"))
print(load_scores("does-not-exist.txt"))`,
          solution:
`def load_scores(path):
    scores = []
    skipped = 0

    try:
        with open(path, encoding="utf-8") as f:
            for number, line in enumerate(f, start=1):
                line = line.strip()
                if not line:
                    continue
                try:
                    scores.append(int(line))
                except ValueError:
                    skipped += 1
                    print(f"line {number}: not a number -> {line!r}")
    except FileNotFoundError:
        print(f"no file at {path}")
        return [], 0

    return scores, skipped


print(load_scores("scores.txt"))
print(load_scores("does-not-exist.txt"))`,
          explanation:
            "Two nested guards, each with a different job: the outer one handles *the file*, the inner one handles *a line*. Merging them would lose every good line because of one bad one. Reporting the line number is what makes the skip actionable — a count alone tells you data was lost but not where."
        },
        {
          title: "A custom error with data",
          difficulty: 2,
          prompt:
            "Define `OutOfStock(Exception)` carrying `sku`, `requested` and `available`. Use it in `sell(stock, sku, qty)`, then catch it at the call site and print a message built from its attributes.",
          tasks: [
            "Call `super().__init__(message)` so the message survives `str(error)`.",
            "Raise before mutating the stock.",
            "Show that the stock dictionary is unchanged after the failed sale."
          ],
          hints: [
            "Store the fields on `self` before building the message.",
            "`f\"{error}\"` uses the message you passed to `super().__init__`."
          ],
          solution:
`class OutOfStock(Exception):
    def __init__(self, sku, requested, available):
        self.sku = sku
        self.requested = requested
        self.available = available
        super().__init__(
            f"{sku}: requested {requested}, only {available} in stock"
        )


def sell(stock, sku, quantity):
    available = stock.get(sku, 0)
    if quantity > available:
        raise OutOfStock(sku, quantity, available)
    stock[sku] = available - quantity
    return stock[sku]


stock = {"KB-01": 2}

try:
    sell(stock, "KB-01", 4)
except OutOfStock as error:
    print(error)                       # KB-01: requested 4, only 2 in stock
    print(f"short by {error.requested - error.available}")

print(stock)                           # {'KB-01': 2}`,
          explanation:
            "Subclassing `Exception` instead of `BaseException` matters — the latter would also catch `KeyboardInterrupt`. Carrying attributes is what separates a useful custom error from a renamed `ValueError`: the caller can print the shortfall, retry with a smaller quantity, or log structured data. Raising before the mutation is the rule that keeps state consistent."
        },
        {
          title: "Apply or roll back",
          difficulty: 3,
          prompt:
            "Write `transfer(accounts, source, target, amount)` that moves money between two accounts atomically: if any step fails (unknown account, negative amount, insufficient funds), no balance changes. Use `try`/`except` to restore the snapshot and re-raise.",
          tasks: [
            "Take a snapshot with `dict(accounts)` before changing anything.",
            "Validate inside the `try`; restore in `except`; re-raise with bare `raise`.",
            "Prove both paths: a successful transfer and a failed one."
          ],
          hints: [
            "Bare `raise` preserves the original traceback; `raise error` restarts it here.",
            "Restoring a snapshot is `accounts.clear(); accounts.update(snapshot)`."
          ],
          starter:
`accounts = {"ada": 100, "grace": 40}

def transfer(accounts, source, target, amount):
    # atomic: all or nothing
    pass
`,
          solution:
`accounts = {"ada": 100, "grace": 40}


def transfer(accounts, source, target, amount):
    if source not in accounts or target not in accounts:
        raise KeyError(f"unknown account: {source if source not in accounts else target}")
    if amount <= 0:
        raise ValueError(f"amount must be positive, got {amount}")

    snapshot = dict(accounts)
    try:
        if accounts[source] < amount:
            raise ValueError(f"{source} has {accounts[source]}, needs {amount}")
        accounts[source] -= amount
        accounts[target] += amount
    except Exception:
        accounts.clear()
        accounts.update(snapshot)
        raise

    return snapshot


print(transfer(accounts, "ada", "grace", 25))   # {'ada': 100, 'grace': 40}
print(accounts)                                  # {'ada': 75, 'grace': 65}

try:
    transfer(accounts, "grace", "ada", 500)
except ValueError as error:
    print("refused:", error)

print(accounts)                                  # {'ada': 75, 'grace': 65}`,
          explanation:
            "This is the shape real transactions take, and module 11 gives you the database version that does it without snapshots. Two details matter: the snapshot is taken **before** the first mutation, and the `except` re-raises so the caller still learns the operation failed. Catching `Exception` here is defensible precisely because it restores state and then re-raises — it does not swallow anything."
        }
      ],
      quiz: [
        {
          question: "What is the difference between the `else` and `finally` blocks of a `try`?",
          options: [
            "They are synonyms",
            "`else` runs only on success; `finally` always runs",
            "`finally` runs only on failure",
            "`else` runs before `try`"
          ],
          answer: 1,
          why:
            "`else` is the success path, kept outside the guarded block so its exceptions are not caught by your own handler. `finally` runs on both paths, which is why it is the right place for cleanup."
        },
        {
          question: "Why is a bare `except:` considered bad practice?",
          options: [
            "It is slower than naming a type",
            "It catches everything, including Ctrl-C and your own typo bugs",
            "It only works in Python 2",
            "It cannot be combined with `else`"
          ],
          answer: 1,
          why:
            "`except:` catches `BaseException`, so `KeyboardInterrupt` and `SystemExit` are swallowed along with `NameError` — the exception that would have told you about a typo. Name the type you expect."
        },
        {
          question: "A function catches `FileNotFoundError`, logs it, and returns `None`. Why is that often a bug?",
          options: [
            "Logging is too slow for this",
            "Callers now get a plausible-looking value instead of a clear failure",
            "`FileNotFoundError` cannot be caught",
            "It should return an empty string instead"
          ],
          answer: 1,
          why:
            "A silent `None` propagates and fails somewhere unrelated, or worse, is treated as valid data. Either let the exception travel or return a value that unambiguously signals failure — and document which."
        }
      ],
      checklist: [
        "You can say what goes in `try`, `except`, `else` and `finally`.",
        "Your handlers name a specific exception type.",
        "You have raised a built-in exception with a message containing the bad value.",
        "You know why bare `except:` is dangerous."
      ]
    },

    {
      id: "7.4",
      title: "Defensive design and debugging in the large",
      about: "Validate at the boundary, fail loudly, log with levels, and assert your invariants.",
      kind: "Skill drill",
      minutes: 30,
      objectives: [
        "Validate data once, where it enters the program.",
        "Choose between EAFP and LBYL with a stated reason.",
        "Replace silent `None` returns with failures that carry context.",
        "Use `logging` with levels instead of `print` for diagnostics.",
        "Write error messages that name the value, the expectation and the place."
      ],
      blocks: [
        {
          type: "p",
          text: "The previous lesson gave you the machinery. This one is about judgement: where to put checks, what to do when they fail, and how to leave a trail you can follow at 2am. Almost all painful debugging is the result of a bad value travelling a long way from where it was created before anything complained."
        },
        { type: "h", text: "Validate at the boundary" },
        {
          type: "p",
          text: "A **boundary** is any place data enters your program: a file, a form, a command-line argument, a database row. Convert and validate there, once. After that, the rest of the code can rely on the types and ranges being true, and you stop writing defensive checks in every function."
        },
        {
          type: "code",
          caption: "boundary.py",
          code:
`def parse_row(row):
    """Turn one CSV dict into a clean record. The ONLY place that trusts nothing."""
    try:
        units = int(row["units"])
        price = float(row["unit_price"])
    except (KeyError, TypeError, ValueError) as error:
        raise ValueError(f"bad row {row!r}: {error}") from error

    if units < 0:
        raise ValueError(f"units must be >= 0, got {units} in {row!r}")

    return {"region": row["region"], "units": units, "price": price}


print(parse_row({"region": "north", "units": "10", "unit_price": "49.0"}))
# {'region': 'north', 'units': 10, 'price': 49.0}`
        },
        {
          type: "callout",
          kind: "tip",
          title: "`raise ... from error` keeps both stories",
          text:
            "Chaining shows the original `ValueError` from `int()` underneath your context-rich message. Without it, the traceback hides the real cause and you are left guessing which conversion failed."
        },
        { type: "h", text: "EAFP versus LBYL" },
        {
          type: "code",
          caption: "eafp.py",
          code:
`config = {"timeout": "30"}

# LBYL: look before you leap
if "timeout" in config and config["timeout"].isdigit():
    timeout = int(config["timeout"])
else:
    timeout = 10

# EAFP: easier to ask forgiveness than permission
try:
    timeout = int(config["timeout"])
except (KeyError, ValueError):
    timeout = 10

print(timeout)      # 30`
        },
        {
          type: "p",
          text: "Both work. EAFP is the more Pythonic default: it is one operation instead of three checks, and there is no window between the check and the use where the world could change. LBYL reads better when the check is cheap and the failure expensive, or when the condition is genuinely about existence rather than about whether an operation will succeed."
        },
        {
          type: "table",
          head: ["Situation", "Prefer", "Why"],
          rows: [
            ["`\"key\" in d` then `d[\"key\"]`", "EAFP with `KeyError`", "one lookup, one code path"],
            ["validating a form before saving", "LBYL", "you want all errors at once"],
            ["opening a config that may not exist", "EAFP with `FileNotFoundError`", "the open already does the check"],
            ["checking a value is in range", "LBYL (`if`/`raise`)", "there is no operation to attempt"]
          ]
        },
        { type: "h", text: "Fail loudly, not silently" },
        {
          type: "code",
          caption: "silent.py",
          code:
`# The seductive version: returns None on any problem
def average_hidden(values):
    if not values:
        return None
    return sum(values) / len(values)

for batch in ([2, 4], [], [10]):
    result = average_hidden(batch)
    print(f"{batch} -> {result}")     # ... and the caller keeps going

# The honest version: refuses, with context
def average(values):
    if not values:
        raise ValueError("average() needs at least one value, got an empty list")
    return sum(values) / len(values)

try:
    average([])
except ValueError as error:
    print("failed:", error)`
        },
        {
          type: "p",
          text: "A `None` return forces every caller to remember a check, and they will not. The failure then appears as `TypeError: unsupported operand type(s) for /: 'NoneType'` three functions later, with no clue about which input caused it. Raising puts the failure at the source with a message you wrote."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Return None only when None is a legitimate answer",
          text:
            "`d.get(key)` returning `None` is fine — the caller asked a question with a possible \"nothing\" answer. `average([])` returning `None` is not: there is no average, so the honest response is a refusal. The distinction is whether `None` is data or an accident."
        },
        { type: "h", text: "Logging instead of print" },
        {
          type: "p",
          text: "`print` writes to stdout with no notion of severity, no timestamp, and no way to switch it off. `logging` gives you levels, timestamps, module names and an output destination you can change without touching the calls."
        },
        {
          type: "code",
          caption: "logging_basics.py",
          code:
`import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)-7s %(message)s",
    filename="run.log",
    filemode="a",
)

logging.debug("not shown at INFO level")
logging.info("starting import")
logging.warning("row 4 skipped: missing units")
logging.error("could not read config.json")

print("see run.log for details")`
        },
        {
          type: "table",
          head: ["Level", "Use it for", "Seen at default config?"],
          rows: [
            ["`DEBUG`", "values you need while developing", "no"],
            ["`INFO`", "normal milestones: started, loaded 42 rows", "with `level=INFO`"],
            ["`WARNING`", "something was skipped or looks wrong", "yes"],
            ["`ERROR`", "an operation failed but the program continues", "yes"],
            ["`CRITICAL`", "the program cannot continue", "yes"]
          ]
        },
        {
          type: "p",
          text: "Two habits that pay off immediately. Log the **shape and size** of data rather than the data itself (`loaded 42 rows, 3 skipped`), and include the identifier of whatever failed (`sku=KB-01`) so you can find it again. Logging every row of a file produces a log nobody reads."
        },
        { type: "h", text: "Assertions and invariants" },
        {
          type: "p",
          text: "An assertion states something that must be true at that point. Unlike validation, it is addressed to *you*, the developer, and documents an assumption the code depends on."
        },
        {
          type: "code",
          caption: "invariants.py",
          code:
`def normalise(scores):
    assert scores, "normalise() received no scores"
    total = sum(scores)
    result = [s / total for s in scores]
    assert abs(sum(result) - 1.0) < 1e-9, "probabilities must sum to 1"
    return result

print(normalise([1, 3]))       # [0.25, 0.75]

# python3 -O script.py strips every assert — which is why they are
# for catching your own mistakes, never for validating user input.`
        },
        {
          type: "callout",
          kind: "note",
          title: "A good error message has three parts",
          text:
            "What failed, the value that caused it, and what was expected: `units must be >= 0, got -1 in {'region': 'west', ...}`. \"Invalid input\" is not a message; it is a shrug with punctuation. Write the message for the person who will read it six weeks from now — you."
        },
        {
          type: "p",
          text: "For debugging a large program, the technique is bisection: log at the start and end of each stage, find the first stage whose output is wrong, then narrow inside it. Functions that take input and return output make this trivial; a 200-line script with shared globals makes it nearly impossible. That is the real argument for small functions, and module 12 is built on it."
        }
      ],
      exercises: [
        {
          title: "LBYL to EAFP, and back",
          difficulty: 1,
          prompt:
            "Rewrite the LBYL version as EAFP, then decide which you prefer for this case and say why in a comment. Run both and confirm identical output for valid, missing and malformed input.",
          tasks: [
            "Keep the default of 10 in both versions.",
            "Handle a missing key and a non-numeric value.",
            "Justify your choice in one sentence."
          ],
          hints: [
            "EAFP needs `except (KeyError, ValueError)`.",
            "Test with `{}`, `{\"timeout\": \"abc\"}` and `{\"timeout\": \"45\"}`."
          ],
          starter:
`configs = [{}, {"timeout": "abc"}, {"timeout": "45"}]

for config in configs:
    if "timeout" in config and config["timeout"].isdigit():
        timeout = int(config["timeout"])
    else:
        timeout = 10
    print(config, "->", timeout)`,
          solution:
`configs = [{}, {"timeout": "abc"}, {"timeout": "45"}]

for config in configs:
    try:
        timeout = int(config["timeout"])
    except (KeyError, ValueError):
        timeout = 10
    print(config, "->", timeout)

# Preference: EAFP here. One attempt, one handler, and no copied-out
# logic between the check and the use. LBYL would need isdigit() plus a
# key test, and isdigit() rejects "-5" which int() accepts.`,
          explanation:
            "That last comment is the real lesson: a LBYL check has to *predict* every way the operation can fail, and `.isdigit()` gets it wrong for negative numbers, whitespace and underscores. EAFP asks the operation itself, so it cannot drift out of sync with the rules."
        },
        {
          title: "Validate with a message worth reading",
          difficulty: 2,
          prompt:
            "Write `parse_amount(text)` that returns a float, raising `ValueError` with a message naming the bad input and the expectation. Accept a leading currency symbol and thousands separators; reject anything else.",
          tasks: [
            "Strip `$`, `,` and spaces before converting.",
            "Reject values that are not finite or are negative.",
            "Include the original text in every message."
          ],
          hints: [
            "`text.replace(\"$\", \"\").replace(\",\", \"\").strip()` is enough cleaning.",
            "`float(\"nan\")` succeeds, so check with `math.isfinite` if you import `math`."
          ],
          solution:
`def parse_amount(text):
    cleaned = text.replace("$", "").replace(",", "").strip()
    try:
        amount = float(cleaned)
    except ValueError:
        raise ValueError(f"amount must be a number, got {text!r}") from None

    if amount < 0:
        raise ValueError(f"amount must be >= 0, got {amount} from {text!r}")
    return amount


print(parse_amount("$1,250.50"))     # 1250.5
print(parse_amount(" 42 "))         # 42.0

for bad in ("ten", "-5"):
    try:
        parse_amount(bad)
    except ValueError as error:
        print("refused:", error)`,
          explanation:
            "Cleaning before converting means one message covers both failure types, and the original text is preserved in the message — without it, the reader cannot tell which of fifty rows was wrong. `from None` suppresses the internal `float()` error when your message already says everything; use `from error` instead when the cause matters."
        },
        {
          title: "Convert prints to logs",
          difficulty: 2,
          prompt:
            "Take a script that prints progress and replace every print with a `logging` call at an appropriate level. Send output to a file, format it with a timestamp and level, and show that `DEBUG` messages disappear at `INFO` level.",
          tasks: [
            "Use `INFO` for milestones and `WARNING` for skipped data.",
            "Configure with `filename` and `filemode=\"a\"`.",
            "Run once at `INFO`, once at `DEBUG`, and compare the files."
          ],
          hints: [
            "`logging.basicConfig` only configures the root logger once per process.",
            "Levels are numeric: `DEBUG` < `INFO` < `WARNING` < `ERROR`."
          ],
          starter:
`print("starting")
print("loaded 10 rows")
print("row 3 skipped: missing units")
print("done")`,
          solution:
`import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)-7s %(message)s",
    filename="import.log",
    filemode="a",
)

logging.debug("config loaded")
logging.info("starting")
logging.info("loaded %d rows", 10)
logging.warning("row %d skipped: missing units", 3)
logging.info("done")

with open("import.log", encoding="utf-8") as f:
    print(f.read())`,
          explanation:
            "`logging.info(\"...%d...\", value)` defers string formatting until the message is actually emitted, which matters in a hot loop. The bigger win is that turning diagnostics off is a one-line level change, not a hunt through the file deleting prints — and the timestamp tells you when the 3am failure happened."
        },
        {
          title: "Fix the silent failure",
          difficulty: 3,
          prompt:
            "This program hides a bug behind a `None` and then crashes three calls later. Make the failure loud at its source, update every caller, and prove that both the failure and the success path behave.",
          tasks: [
            "Replace the `None` return with a raised exception carrying context.",
            "Update the three call sites, including the one that ignored the result.",
            "Explain in a comment why the old version was worse, in one sentence."
          ],
          hints: [
            "The bug is a price of `\"free\"` — a string where a number is required.",
            "`raise ValueError(f\"unit_price must be numeric, got {raw!r}\")` names both."
          ],
          starter:
`def total(items):
    values = []
    for item in items:
        price = float(item["unit_price"])
        values.append(price * item["qty"])
    return sum(values)

cart = [
    {"name": "cable", "unit_price": "6.00", "qty": 2},
    {"name": "monitor", "unit_price": "free", "qty": 1},
]
print(total(cart))`,
          solution:
`def total(items):
    values = []
    for item in items:
        raw = item["unit_price"]
        try:
            price = float(raw)
        except ValueError:
            raise ValueError(
                f"unit_price must be numeric for {item['name']!r}, got {raw!r}"
            ) from None
        if price < 0:
            raise ValueError(f"unit_price must be >= 0, got {raw!r}")
        values.append(price * item["qty"])
    return sum(values)


good = [
    {"name": "cable", "unit_price": "6.00", "qty": 2},
    {"name": "keyboard", "unit_price": "49.0", "qty": 1},
]
print(total(good))          # 61.0

bad = good + [{"name": "monitor", "unit_price": "free", "qty": 1}]
try:
    total(bad)
except ValueError as error:
    print("refused:", error)
# refused: unit_price must be numeric for 'monitor', got 'free'

# The old version would have crashed with a bare ValueError from float(),
# pointing at the wrong line and naming no product at all.`,
          explanation:
            "This is the boundary lesson applied for real: the price is validated where it enters arithmetic, with the product name attached, so the message identifies the offending record. Note that nothing is caught at the top level here — the caller decides, which is what keeps the function reusable in a batch job that skips bad records and in a CLI that aborts."
        }
      ],
      quiz: [
        {
          question: "What is the strongest reason to validate input at the boundary?",
          options: [
            "It makes the program shorter",
            "Every later function can then rely on the types and ranges being true",
            "It is faster than raising exceptions",
            "It removes the need for tests"
          ],
          answer: 1,
          why:
            "One validated entry point replaces defensive checks scattered through every function, and the failure appears where the data can still be identified. It does not remove the need to handle failures — it concentrates them."
        },
        {
          question: "Why is returning `None` on error often worse than raising?",
          options: [
            "`None` takes more memory",
            "Callers forget to check, so the error surfaces later with no context",
            "Python cannot return `None` from a function",
            "It breaks type hints only"
          ],
          answer: 1,
          why:
            "The failure moves away from its cause and becomes a `TypeError` several calls later. Raising at the source names the bad value while it is still in scope."
        },
        {
          question: "What does `logging.basicConfig(level=logging.WARNING)` do to `logging.info(...)` calls?",
          options: [
            "Throws an exception",
            "Prints them anyway",
            "Suppresses them, because INFO is below the configured level",
            "Raises their level to WARNING"
          ],
          answer: 2,
          why:
            "The level is a threshold: messages below it are discarded. That is the point of logging — you can leave diagnostics in the code permanently and choose at runtime how much to see."
        }
      ],
      checklist: [
        "You have exactly one place per input that validates row data.",
        "Your error messages include the offending value and the expectation.",
        "You replaced at least one `print` with a levelled log call.",
        "You know why `assert` is not input validation."
      ]
    },

    {
      id: "7.5",
      title: "A small data pipeline",
      about: "Read, clean, aggregate, report — the whole module assembled into one working program.",
      kind: "Workshop",
      minutes: 45,
      objectives: [
        "Structure a program as read, clean, aggregate and report stages.",
        "Skip bad rows without losing the good ones, and report what was skipped.",
        "Aggregate with a dictionary and write a JSON summary for the next stage.",
        "Print a human-readable report from the same data."
      ],
      blocks: [
        {
          type: "p",
          text: "This lesson builds one complete program from the module's pieces, at the size where the shape of real work becomes visible: a CSV arrives, some of it is bad, we clean what we can, aggregate it, write a summary another program can read, and print something a person can read. Every stage is a function, so every stage can be tested and replaced. Keep the file in `module-07` and run it from the terminal: the pipeline resolves its own paths, so the working directory does not matter."
        },
        {
          type: "p",
          text: "Create `sales.csv` exactly as below. Two rows are deliberately broken: one has no units, one has negative units."
        },
        {
          type: "code",
          caption: "sales.csv",
          code:
`region,product,units,unit_price
north,keyboard,10,49.0
south,mouse,25,19.5
north,monitor,2,180.0
east,cable,,6.0
south,keyboard,5,49.0
west,monitor,-1,180.0
east,mouse,12,19.5`
        },
        { type: "h", text: "Stage 1: read rows" },
        {
          type: "code",
          caption: "pipeline.py",
          code:
`import csv
from pathlib import Path

HERE = Path(__file__).parent
SOURCE = HERE / "sales.csv"


def read_rows(path):
    """Yield each row as a dict of strings. Raises nothing for a missing file."""
    with path.open(encoding="utf-8", newline="") as f:
        yield from csv.DictReader(f)`
        },
        {
          type: "p",
          text: "It is a generator, so rows are produced one at a time and never all held in memory. That is a deliberate choice for a file that might grow; it costs nothing here and it is the habit that matters. The trade-off is that a generator can be iterated only once, which is why `load_sales` immediately turns it into two lists: the cleaned records and the rejected ones."
        },
        { type: "h", text: "Stage 2: clean, and account for what you reject" },
        {
          type: "code",
          caption: "pipeline.py (continued)",
          code:
`def parse_row(row):
    """Validate one row. Raises ValueError with a reason if it cannot be used."""
    try:
        units = int(row["units"])
        price = float(row["unit_price"])
    except (KeyError, TypeError, ValueError):
        raise ValueError("missing or non-numeric units/unit_price") from None

    if units < 0:
        raise ValueError(f"negative units ({units})")
    if price < 0:
        raise ValueError(f"negative unit_price ({price})")
    if not row.get("region") or not row.get("product"):
        raise ValueError("missing region or product")

    return {
        "region": row["region"].strip().lower(),
        "product": row["product"].strip().lower(),
        "units": units,
        "unit_price": price,
        "revenue": round(units * price, 2),
    }`
        },
        {
          type: "code",
          caption: "pipeline.py (continued)",
          code:
`def load_sales(path):
    """Return (clean_records, rejected) — one bad row never stops the batch."""
    clean, rejected = [], []
    for number, row in enumerate(read_rows(path), start=2):   # 2: line after header
        try:
            clean.append(parse_row(row))
        except ValueError as reason:
            rejected.append({"line": number, "reason": str(reason), "row": row})
    return clean, rejected`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Enumerate from 2 for CSV line numbers",
          text:
            "Row one is the header, so the first data row is line 2 of the file. Reporting `line 5` when the problem is on the fifth *data* row sends someone to the wrong place — small detail, real annoyance."
        },
        { type: "h", text: "Stage 3: aggregate" },
        {
          type: "code",
          caption: "pipeline.py (continued)",
          code:
`def aggregate(records):
    """Total revenue and units per region, highest revenue first."""
    totals = {}
    for record in records:
        bucket = totals.setdefault(record["region"], {"revenue": 0.0, "units": 0})
        bucket["revenue"] = round(bucket["revenue"] + record["revenue"], 2)
        bucket["units"] += record["units"]
    return dict(sorted(totals.items(), key=lambda pair: -pair[1]["revenue"]))


def build_summary(records, rejected):
    by_region = aggregate(records)
    return {
        "rows_read": len(records) + len(rejected),
        "rows_used": len(records),
        "rows_rejected": len(rejected),
        "total_revenue": round(sum(r["revenue"] for r in records), 2),
        "by_region": [
            {"region": region, "revenue": data["revenue"], "units": data["units"]}
            for region, data in by_region.items()
        ],
        "rejected": rejected,
    }`
        },
        {
          type: "p",
          text: "`setdefault` gives you a bucket with both fields in one lookup, and the final `sorted` keeps the summary's ordering stable for whoever reads it. Rounding inside the loop keeps float noise from accumulating across hundreds of rows. Note that `rows_read` counts data rows with the header excluded, so it should equal used plus rejected — a cheap invariant worth asserting while developing."
        },
        { type: "h", text: "Stage 4: write JSON, print a report" },
        {
          type: "code",
          caption: "pipeline.py (continued)",
          code:
`import json


def write_summary(summary, path):
    with path.open("w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
        f.write("\\n")


def print_report(summary):
    print(f"used {summary['rows_used']} of {summary['rows_read']} rows")
    print("-" * 32)
    for row in summary["by_region"]:
        print(f"{row['region']:<8} {row['units']:>4} units  {row['revenue']:>10.2f}")
    print("-" * 32)
    print(f"{'total':<8} {'':>4}         {summary['total_revenue']:>10.2f}")
    if summary["rejected"]:
        print("rejected:")
        for bad in summary["rejected"]:
            print(f"  line {bad['line']}: {bad['reason']}")`
        },
        { type: "h", text: "Stage 5: wire it together" },
        {
          type: "code",
          caption: "pipeline.py (complete)",
          code:
`import csv
import json
from pathlib import Path

HERE = Path(__file__).parent
SOURCE = HERE / "sales.csv"
OUTPUT = HERE / "summary.json"


def read_rows(path):
    with path.open(encoding="utf-8", newline="") as f:
        yield from csv.DictReader(f)


def parse_row(row):
    try:
        units = int(row["units"])
        price = float(row["unit_price"])
    except (KeyError, TypeError, ValueError):
        raise ValueError("missing or non-numeric units/unit_price") from None

    if units < 0:
        raise ValueError(f"negative units ({units})")
    if price < 0:
        raise ValueError(f"negative unit_price ({price})")
    if not row.get("region") or not row.get("product"):
        raise ValueError("missing region or product")

    return {
        "region": row["region"].strip().lower(),
        "product": row["product"].strip().lower(),
        "units": units,
        "unit_price": price,
        "revenue": round(units * price, 2),
    }


def load_sales(path):
    clean, rejected = [], []
    for number, row in enumerate(read_rows(path), start=2):
        try:
            clean.append(parse_row(row))
        except ValueError as reason:
            rejected.append({"line": number, "reason": str(reason), "row": row})
    return clean, rejected


def aggregate(records):
    totals = {}
    for record in records:
        bucket = totals.setdefault(record["region"], {"revenue": 0.0, "units": 0})
        bucket["revenue"] = round(bucket["revenue"] + record["revenue"], 2)
        bucket["units"] += record["units"]
    return dict(sorted(totals.items(), key=lambda pair: -pair[1]["revenue"]))


def build_summary(records, rejected):
    by_region = aggregate(records)
    return {
        "rows_read": len(records) + len(rejected),
        "rows_used": len(records),
        "rows_rejected": len(rejected),
        "total_revenue": round(sum(r["revenue"] for r in records), 2),
        "by_region": [
            {"region": region, "revenue": data["revenue"], "units": data["units"]}
            for region, data in by_region.items()
        ],
        "rejected": rejected,
    }


def write_summary(summary, path):
    with path.open("w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
        f.write("\\n")


def print_report(summary):
    print(f"used {summary['rows_used']} of {summary['rows_read']} rows")
    print("-" * 32)
    for row in summary["by_region"]:
        print(f"{row['region']:<8} {row['units']:>4} units  {row['revenue']:>10.2f}")
    print("-" * 32)
    print(f"{'total':<8} {'':>4}         {summary['total_revenue']:>10.2f}")
    if summary["rejected"]:
        print("rejected:")
        for bad in summary["rejected"]:
            print(f"  line {bad['line']}: {bad['reason']}")


def main():
    if not SOURCE.exists():
        raise SystemExit(f"missing input file: {SOURCE}")

    records, rejected = load_sales(SOURCE)
    summary = build_summary(records, rejected)
    write_summary(summary, OUTPUT)
    print_report(summary)
    print(f"\\nwrote {OUTPUT.name}")


if __name__ == "__main__":
    main()`
        },
        {
          type: "code",
          caption: "terminal",
          code:
`$ python3 pipeline.py
used 5 of 7 rows
--------------------------------
north      12 units      850.00
south      30 units      732.50
east       12 units      234.00
--------------------------------
total                  1816.50
rejected:
  line 5: missing or non-numeric units/unit_price
  line 7: negative units (-1)

wrote summary.json`
        },
        {
          type: "p",
          text: "Notice what the structure buys you. Each stage has one job and a name that says it. Swap `csv.DictReader` for a JSON source and only `read_rows` changes. Add a database sink in module 11 and only `write_summary` changes. Renaming or replacing a stage is a refactor of one function, not a hunt through an eighty-line script. Rejected rows are data, not a warning lost in a log — they are in the JSON, ready for someone to fix and re-run."
        },
        {
          type: "callout",
          kind: "warn",
          title: "The numbers are only as good as the cleaning",
          text:
            "The pipeline happily reports 1816.50 while two rows are missing from it. That is why `rows_rejected` and the rejected list are part of the summary: a report without a coverage figure is a report that cannot be trusted. Never let a skipped row vanish silently. The program is also idempotent: running it twice overwrites `summary.json` with the same numbers instead of appending a second copy, which is what makes a report safe to re-run while debugging. Testing works the same way — `parse_row` takes a hand-written dict and needs no file at all, so when a total looks wrong you can run each stage on the same input and find the first one that disagrees."
        }
      ],
      exercises: [
        {
          title: "Add per-product totals",
          difficulty: 2,
          prompt:
            "Extend the pipeline with a `by_product` section in the summary listing revenue and units per product, sorted by revenue, plus the name of the best-selling product by revenue.",
          tasks: [
            "Reuse the same aggregation shape as `aggregate`.",
            "Add the fields to the summary dictionary rather than printing them.",
            "Print a second section in the report."
          ],
          hints: [
            "Generalise `aggregate` to take a key: `aggregate(records, key=\"region\")`.",
            "`next(iter(by_product))` gives the first key of an ordered dict."
          ],
          starter:
`# start from the completed pipeline.py and add:
#   aggregate(records, key)         -> group by any field
#   summary["by_product"]           -> list of {product, revenue, units}
#   summary["top_product"]          -> product name + revenue`,
          solution:
`def aggregate(records, key="region"):
    totals = {}
    for record in records:
        bucket = totals.setdefault(record[key], {"revenue": 0.0, "units": 0})
        bucket["revenue"] = round(bucket["revenue"] + record["revenue"], 2)
        bucket["units"] += record["units"]
    return dict(sorted(totals.items(), key=lambda pair: -pair[1]["revenue"]))


def build_summary(records, rejected, key="region"):
    grouped = aggregate(records, key)
    rows = [
        {key: name, "revenue": data["revenue"], "units": data["units"]}
        for name, data in grouped.items()
    ]
    top = rows[0] if rows else None
    return {
        "rows_read": len(records) + len(rejected),
        "rows_used": len(records),
        "rows_rejected": len(rejected),
        "total_revenue": round(sum(r["revenue"] for r in records), 2),
        "by_region": rows if key == "region" else [],
        "by_product": rows if key == "product" else [],
        "top_product": top,
        "rejected": rejected,
    }


summary = build_summary(*load_sales(SOURCE), key="product")
print(summary["top_product"])
# {'product': 'keyboard', 'revenue': 735.0, 'units': 15}`,
          explanation:
            "Passing the key in turns one aggregation function into a reusable one — the first step toward the generic `group_by` you will write in module 12. Careful with `top`: taking `rows[0]` assumes the dictionary is already sorted by revenue, which it is only because `aggregate` sorts. If you ever change that ordering, the \"best seller\" silently becomes something else."
        },
        {
          title: "A rejected-rows file",
          difficulty: 2,
          prompt:
            "Write the rejected rows to `rejected.csv` with columns `line`, `reason`, `row`. Make re-running overwrite it cleanly, and confirm the file is created even when there are no rejections (header only).",
          tasks: [
            "Use `csv.DictWriter` with the three field names.",
            "Join the original row dict into a readable string.",
            "Only write the file from `main`, not from `load_sales`."
          ],
          hints: [
            "`json.dumps(bad[\"row\"])` gives a compact, faithful representation.",
            "`writeheader()` on an empty list of rows still produces a valid file."
          ],
          starter:
`# extend pipeline.py with write_rejections(rejected, path)`,
          solution:
`import csv
import json


def write_rejections(rejected, path):
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=["line", "reason", "row"])
        writer.writeheader()
        for bad in rejected:
            writer.writerow({
                "line": bad["line"],
                "reason": bad["reason"],
                "row": json.dumps(bad["row"]),
            })


# in main():
#     write_rejections(rejected, HERE / "rejected.csv")`,
          explanation:
            "Writing the file from `main` keeps `load_sales` pure data-in/data-out, which is what makes it testable without touching the disk. `json.dumps` for the row column also shows a good mixed use of the two formats: CSV for the table, JSON for the irregular cell inside it. A header-only file is a feature — downstream scripts can rely on the file existing."
        },
        {
          title: "Make it a command-line tool",
          difficulty: 3,
          prompt:
            "Add a `--top N` option (default 3) that limits the printed regions, and `--out` to choose the output file. Handle a missing input file with a clear message and exit code 1 instead of a traceback.",
          tasks: [
            "Parse arguments with `sys.argv` — no third-party libraries.",
            "Validate that `N` is a positive integer, with a usage message otherwise.",
            "Return an exit code from `main` and pass it to `sys.exit`."
          ],
          hints: [
            "`sys.argv[1:]` holds everything after the script name.",
            "`raise SystemExit(1)` and `return 1` from `main` achieve the same status."
          ],
          starter:
`# usage: python3 pipeline.py --top 2 --out summary.json
import sys

def main(argv):
    # parse, run, return 0 or 1
    ...`,
          solution:
`import sys


def parse_args(argv):
    top = 3
    out = "summary.json"

    args = argv[1:]
    i = 0
    while i < len(args):
        flag = args[i]
        if flag == "--top" and i + 1 < len(args):
            top = int(args[i + 1])
            i += 2
        elif flag == "--out" and i + 1 < len(args):
            out = args[i + 1]
            i += 2
        else:
            raise ValueError(f"unknown argument: {flag}")

    if top < 1:
        raise ValueError("--top must be at least 1")
    return top, out


def main(argv):
    try:
        top, out = parse_args(argv)
    except ValueError as error:
        print(f"usage: python3 pipeline.py --top N --out FILE ({error})", file=sys.stderr)
        return 1

    if not SOURCE.exists():
        print(f"missing input file: {SOURCE}", file=sys.stderr)
        return 1

    records, rejected = load_sales(SOURCE)
    summary = build_summary(records, rejected)
    write_summary(summary, HERE / out)

    for row in summary["by_region"][:top]:
        print(f"{row['region']:<8} {row['revenue']:>10.2f}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))`,
          explanation:
            "Hand-rolled argument parsing is fine for two flags; once you want `--help`, combined short flags or defaults from a config file, `argparse` from the standard library does it properly and this loop becomes a maintenance liability. The exit codes are the part to keep: `0` for success, `1` for misuse, and nothing written to stdout when the run failed."
        }
      ],
      quiz: [
        {
          question: "Why does `load_sales` catch `ValueError` per row instead of once around the whole loop?",
          options: [
            "It is faster",
            "One bad row must not discard the good rows already parsed",
            "`ValueError` cannot be caught outside a loop",
            "To avoid printing the error"
          ],
          answer: 1,
          why:
            "A single guard around the loop aborts the batch at the first bad line. Per-row handling keeps everything valid and records the rejects — which is the whole point of a pipeline that reports coverage."
        },
        {
          question: "What should a summary always include alongside its totals?",
          options: [
            "The Python version",
            "How many rows were used, rejected, or skipped",
            "The full contents of the source file",
            "A timestamp of the run only"
          ],
          answer: 1,
          why:
            "A total without coverage cannot be judged: 1816.50 over five rows is a different claim from 1816.50 over seven. Counts of used and rejected rows make the number honest and debuggable."
        },
        {
          question: "Which stage should change if the source stops being CSV and becomes JSON?",
          options: [
            "`aggregate`",
            "`read_rows`",
            "`print_report`",
            "All of them"
          ],
          answer: 1,
          why:
            "That is the benefit of the four-stage split: parsing lives in one function, so the records that arrive can change shape from the same place. `aggregate` and the report work on cleaned dictionaries and stay untouched."
        }
      ],
      checklist: [
        "Your pipeline prints how many rows it used and rejected.",
        "Every stage is a function you could call from a test.",
        "The JSON summary is written, not just printed.",
        "You have run the script from a different working directory successfully."
      ]
    }
  ]
});
