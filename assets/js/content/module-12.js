/* Module 12 — Capstone. Format: tools/CONTENT_SPEC.md */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 12,
  slug: "capstone",
  title: "Capstone: Build a Complete Application",
  tagline: "Assemble everything into a layered expense tracker with SQLite, reports and tests.",
  level: "Advanced",
  minutes: 260,
  summary:
    "You have the pieces; this module makes them into an application. Over five lessons you build a command-line expense tracker in six files: a validated domain model, a SQLite schema, a repository, a service layer full of reports, and an argparse interface, backed by unit tests. Every listing is complete and runs, and the finished project is small enough to read in one sitting but structured like something you would ship.",
  objectives: [
    "Turn user stories into a layered design with a single direction of dependency.",
    "Model a domain with dataclasses, enums and validation that makes invalid objects impossible.",
    "Design a normalised SQLite schema with constraints and indexes, and query it with parameter binding.",
    "Keep business rules in a service layer and prove them with unit tests against an in-memory database.",
    "Ship a CLI with subcommands, formatted output, meaningful exit codes and a README."
  ],
  lessons: [
    {
      id: "12.1",
      title: "The brief and the architecture",
      about: "Five user stories, four layers, one direction of dependency — and a definition of done.",
      kind: "Workshop",
      minutes: 45,
      objectives: [
        "Write acceptance criteria that you can test later.",
        "Explain why a single-file script stops working at roughly 400 lines.",
        "Draw the four layers and state which file may import which.",
        "Lay out the package and scaffold a CLI stub that runs."
      ],
      blocks: [
        {
          type: "p",
          text: "You are building an **expense tracker**: a command-line tool that records purchases in SQLite, lists and filters them, reports the month by category, compares spending against budgets, and exports a CSV. It is small enough to finish this week and structured well enough to extend for years."
        },
        {
          type: "p",
          text: "Everything below is a sentence you could put in a README. The difference between a hobby script and an application is that these sentences exist *before* the code, and the code is checked against them."
        },
        {
          type: "table",
          head: ["#", "User story", "Acceptance criteria"],
          rows: [
            ["1", "Record an expense with an amount, description, category and date.", "Invalid amounts are refused with a clear message and a non-zero exit code; nothing is written."],
            ["2", "List expenses, optionally for one month or one category.", "Output is aligned in columns, ordered by date, and ends with a count and total."],
            ["3", "See a month's total broken down by category.", "Percentages sum to 100 and categories are ordered largest first."],
            ["4", "Set a monthly budget per category and be warned when I exceed it.", "Over-budget categories appear first, with spend, limit and percentage."],
            ["5", "Compare this month with last month.", "A percentage change is shown; a missing previous month does not raise."],
            ["6", "Delete an expense and export a month to CSV.", "Deleting a missing id exits 1 with a message on stderr; the CSV has a header row."]
          ]
        },
        { type: "h", text: "Why one file stops working" },
        {
          type: "p",
          text: "Here is the same program as a single script. It is not stupid code — it is what everyone writes first, and it works for about three weeks."
        },
        {
          type: "code",
          caption: "tracker.py — the version that works until you try to change it",
          code:
`# tracker.py
import sqlite3
import sys

conn = sqlite3.connect("expenses.db")
conn.execute(
    "CREATE TABLE IF NOT EXISTS expenses "
    "(id INTEGER PRIMARY KEY, amount REAL, description TEXT, spent_on TEXT)"
)

amount = float(sys.argv[1])
description = sys.argv[2]
if amount <= 0:
    print("amount must be positive")
    sys.exit(1)

conn.execute(
    "INSERT INTO expenses (amount, description, spent_on) VALUES (?, ?, date('now'))",
    (amount, description),
)
conn.commit()

total = 0.0
for row in conn.execute("SELECT amount FROM expenses"):
    total += row[0]
print(f"Total: {total:.2f}")`
        },
        {
          type: "list",
          items: [
            "**It cannot be imported.** Running the file does the work, so a test cannot call one piece of it.",
            "**It cannot be tested.** The database is a real file and the output goes to the screen, so every test would touch both.",
            "**It cannot grow.** Adding a `report` subcommand means adding more top-level statements and more `sys.argv` indexes.",
            "**It repeats rules.** The `amount <= 0` check has to be copied into every new entry point, and eventually one copy drifts."
          ]
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "The single file is not the problem — the mixing is",
          text:
            "Four concerns are interleaved on every line: parsing input, deciding rules, running SQL, and printing. The fix is not more functions in one file. It is putting each concern in a place where the other three cannot reach it."
        },
        { type: "h", text: "Four layers, one direction" },
        {
          type: "code",
          caption: "architecture",
          code:
`                  +---------------------------+
   argv  -------> |  cli.py                   |  parse, format, exit codes
                  +-------------+-------------+
                                | calls
                  +-------------v-------------+
                  |  service.py               |  rules: totals, budgets, reports
                  +-------------+-------------+
                                | calls
                  +-------------v-------------+
                  |  repository.py            |  SQL, and nothing else
                  +-------------+-------------+
                                | uses
                  +-------------v-------------+
                  |  db.py  +  schema.sql     |  connections, tables, indexes
                  +---------------------------+

   models.py is the shared vocabulary. Every layer above the database imports it;
   it imports none of them.`
        },
        {
          type: "table",
          head: ["Layer", "File", "May import", "Must never import"],
          rows: [
            ["Domain", "`models.py`", "standard library only", "`sqlite3`, `argparse`, any other layer"],
            ["Database", "`db.py`", "`sqlite3`, `pathlib`", "`models` or anything above it"],
            ["Storage", "`repository.py`", "`models`, `sqlite3`", "`service`, `cli`"],
            ["Rules", "`service.py`", "`models`, `repository`", "`sqlite3`, `argparse`, `cli`"],
            ["Interface", "`cli.py`", "everything", "— it is the edge"]
          ]
        },
        {
          type: "p",
          text: "The dependency arrow points one way, downward. That single rule is what makes the layers worth having: you can replace the CLI with a web API, or SQLite with PostgreSQL, and only the bottom or the top file changes. Break the rule and the layering becomes decoration."
        },
        {
          type: "code",
          caption: "the violation this design prevents",
          code:
`# expenses/models.py — do not do this
import sqlite3


def save(self) -> None:
    conn = sqlite3.connect("expenses.db")
    conn.execute("INSERT INTO expenses (amount) VALUES (?)", (self.amount,))
    conn.commit()`
        },
        {
          type: "p",
          text: "That looks convenient for about a day. It also makes `Expense` impossible to test without a file, unusable from a script that has no database, and impossible to change when the table does. Saving belongs to the repository; the model's only job is to be valid."
        },
        { type: "h", text: "The tree you will build" },
        {
          type: "code",
          caption: "expense-tracker/",
          code:
`expense-tracker/
├── expenses/
│   ├── __init__.py        version string
│   ├── models.py          Category, Expense, format_money
│   ├── db.py              connect(), init_db()
│   ├── schema.sql         tables, constraints, indexes
│   ├── repository.py      every SQL statement
│   ├── service.py         totals, budgets, reports, CSV
│   └── cli.py             argparse, table output, exit codes
├── tests/
│   ├── __init__.py
│   └── test_service.py    unit tests on an in-memory database
└── README.md              what it does and how to run it`
        },
        {
          type: "table",
          head: ["Lesson", "You write", "You can run by the end"],
          rows: [
            ["12.2", "`models.py`", "`python3 -m expenses.models` — validation smoke test"],
            ["12.3", "`schema.sql`, `db.py`, `repository.py`", "insert and query through the repository"],
            ["12.4", "`service.py`", "totals, breakdowns, budgets, CSV export"],
            ["12.5", "`cli.py`, `tests/`, `README.md`", "`python3 -m expenses.cli report -m 2026-03`"]
          ]
        },
        { type: "h", text: "The composition root" },
        {
          type: "p",
          text: "One function is allowed to know about all four layers: `main()`. It builds the object graph and hands it to the CLI. Everything else receives what it needs as arguments, which is exactly what makes tests easy — a test passes a different repository, not a different world."
        },
        {
          type: "code",
          caption: "the only wiring code in the project (expenses/cli.py)",
          code:
`def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    conn = connect(args.db)
    try:
        init_db(conn)
        service = ExpenseService(ExpenseRepository(conn), BudgetRepository(conn))
        return run(args, service)
    finally:
        conn.close()`
        },
        {
          type: "callout",
          kind: "tip",
          title: "A definition of done saves you from polishing forever",
          text:
            "Write it now and do not move it: all six user stories work from the command line, seven unit tests pass against `:memory:`, the README runs from a clean clone, and no file imports something it is not allowed to. When those four are true, the project is finished, not abandoned."
        },
        {
          type: "p",
          text: "Work through the exercises before the next lesson. Two of them produce files you keep for the rest of the module, and the layer checker will keep you honest as the package grows."
        }
      ],
      exercises: [
        {
          title: "Scaffold the package",
          difficulty: 1,
          prompt:
            "Create the folder structure and a CLI stub that parses arguments and refuses to do anything else. Confirm it runs as a module — not as a script path.",
          tasks: [
            "Create `expenses/__init__.py` with `__version__ = \"0.1.0\"`, `expenses/cli.py`, `tests/__init__.py`.",
            "`python3 -m expenses.cli --help` must print a description and exit 0.",
            "`python3 -m expenses.cli add 4.50 coffee` must print one placeholder line."
          ],
          hints: [
            "Running with `-m` requires the package folder to sit in the current directory.",
            "`if __name__ == \"__main__\":` will not fire for `-m expenses.cli` in the way you expect; use `raise SystemExit(main())` at the bottom."
          ],
          solution:
`# expenses/__init__.py
"""Expense tracker: a small, layered Python application."""

__version__ = "0.1.0"


# expenses/cli.py
"""Command-line interface (stub — lessons 12.2-12.5 fill this in)."""

import argparse


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="expenses", description="Track expenses in a SQLite database."
    )
    parser.add_argument("--db", default="expenses.db", help="database file")
    sub = parser.add_subparsers(dest="command", required=True)
    add = sub.add_parser("add", help="record an expense")
    add.add_argument("amount", type=float)
    add.add_argument("description")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    print(f"expenses: {args.command} not implemented yet")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())`,
          explanation:
            "`python3 -m expenses.cli` sets `__name__` to `\"__main__\"`, so the guard does fire — but only for the module you run. Using `raise SystemExit(main())` instead of `sys.exit` keeps the exit code visible to the shell and to tests. If you see `No module named expenses`, you are in the wrong directory: `-m` resolves against the current folder."
        },
        {
          title: "Write the requirements before the code",
          difficulty: 2,
          prompt:
            "Create `requirements.md` with the six user stories as Given/When/Then acceptance criteria, plus a definition of done. This is the file you re-read at the end of the module.",
          tasks: [
            "One story per heading, each with at least two Given/When/Then blocks.",
            "Include the failure cases — an invalid amount, a missing id, an empty month.",
            "Add a four-line definition of done at the bottom."
          ],
          hints: [
            "A good criterion names an input, an action and an observable result.",
            "\"Works correctly\" is not a criterion; \"exits 1 and prints the message to stderr\" is."
          ],
          solution:
`# Requirements

## 1. Record an expense
Given a positive amount, a description, a category and a date
When I run: expenses add 4.20 "flat white" -c food -d 2026-03-02
Then the expense is stored and I see its new id.

Given an amount of -5
When I run the same command
Then nothing is written, "error: amount must be greater than zero" goes to stderr,
and the exit code is 1.

## 2. List expenses
Given expenses in March and April
When I run: expenses list -m 2026-03
Then only March rows appear, ordered by date, followed by a count and total.

Given a month with no expenses
When I run: expenses list -m 2020-01
Then I see "No expenses found." and the exit code is 0.

## 3. Monthly report
Given March expenses in three categories
When I run: expenses report -m 2026-03
Then each category shows amount and percentage, largest first, and the
percentages add up to 100 (within rounding).

## 4. Budgets
Given a 20.00 transport budget and 22.00 spent
When I run: expenses budget -m 2026-03
Then transport is listed first, marked OVER, at 110.0%.

## 5. Month over month
Given spending in February and none in January
When I run a February report
Then the change is shown without a ZeroDivisionError.

## 6. Delete and export
Given no expense with id 999
When I run: expenses delete 999
Then the message goes to stderr and the exit code is 1.

Given four March expenses
When I run: expenses export 2026-03 march.csv
Then the file has a header row and four data rows.

## Definition of done
- All six stories work from the command line.
- The unit tests pass on an in-memory database.
- The README's commands work from a fresh clone.
- Each file imports only what its layer allows.`,
          explanation:
            "The value is in the failure cases. Beginners write criteria for the happy path and then discover halfway through lesson 12.5 that empty months, missing ids and invalid amounts have no defined behaviour — so each one becomes an emergency design decision. Written first, they become three extra lines of code."
        },
        {
          title: "Enforce the dependency rule",
          difficulty: 3,
          prompt:
            "Write `check_layers.py` that reads your package files and fails if a layer imports something it is not allowed to. Run it after every lesson.",
          tasks: [
            "Encode the allowed imports per file in a dictionary.",
            "Report every violation with the file and the forbidden import.",
            "Exit 1 on any violation, 0 otherwise — so it can run in CI later."
          ],
          hints: [
            "Scan only lines that start with `import ` or `from `, and split on whitespace and commas.",
            "Relative imports appear as `.models`; strip the dots before comparing."
          ],
          solution:
`"""Fail fast if the dependency rule is broken.

models.py must not import any other layer; service.py must not import sqlite3,
argparse or the CLI; cli.py may import everything.
"""

from pathlib import Path

PACKAGE = Path(__file__).parent / "expenses"
FORBIDDEN = {
    "models.py": ["sqlite3", "argparse", "repository", "service", "cli", "db"],
    "service.py": ["sqlite3", "argparse", "cli"],
    "repository.py": ["argparse", "service", "cli"],
    "cli.py": [],
}


def imports_of(path: Path) -> set[str]:
    names: set[str] = set()
    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if stripped.startswith(("import ", "from ")):
            for token in stripped.replace(",", " ").split():
                names.add(token.strip("."))
    return names


def main() -> int:
    problems: list[str] = []
    for filename, forbidden in FORBIDDEN.items():
        path = PACKAGE / filename
        if not path.exists():
            problems.append(f"{filename}: missing")
            continue
        found = imports_of(path)
        for bad in forbidden:
            if bad in found:
                problems.append(f"{filename} imports {bad!r} — the arrow only points down")
    if problems:
        print("Dependency rule broken:")
        for problem in problems:
            print("  -", problem)
        return 1
    print("Layers are clean.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())`,
          explanation:
            "This is a crude import scanner, not a parser — and that is fine. It catches the accidental `import sqlite3` in `service.py` that would otherwise survive until someone tried to test the reports. Early on it reports `missing` for files you have not written yet; by lesson 12.5 it should print `Layers are clean.`"
        },
        {
          title: "Give the stub real options",
          difficulty: 2,
          prompt:
            "Extend the stub so `--db` and `--version` work, add a `--dry-run` flag that prints what would happen without touching the database, and make `main()` return an exit code.",
          tasks: [
            "`python3 -m expenses.cli --version` prints `expenses 0.1.0` and exits 0.",
            "`python3 -m expenses.cli --db /tmp/x.db --dry-run add 4.5 tea` prints one line and exits 0.",
            "Call `main([\"--version\"])` from the REPL — argparse raises `SystemExit`, which is expected."
          ],
          hints: [
            "`action=\"version\"` builds the flag for you; it needs `version=`.",
            "Global options must come before the subcommand on the command line."
          ],
          solution:
`# expenses/cli.py
"""Command-line interface (stub with global options)."""

import argparse

from expenses import __version__


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="expenses", description="Track expenses in a SQLite database."
    )
    parser.add_argument("--db", default="expenses.db", help="database file")
    parser.add_argument("--version", action="version", version=f"expenses {__version__}")
    parser.add_argument(
        "--dry-run", action="store_true", help="print what would happen, write nothing"
    )
    sub = parser.add_subparsers(dest="command", required=True)
    add = sub.add_parser("add", help="record an expense")
    add.add_argument("amount", type=float)
    add.add_argument("description")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if args.dry_run:
        print(f"would use {args.db} for {args.command}")
        return 0
    print(f"expenses {__version__} ready (database: {args.db})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())`,
          explanation:
            "`action=\"version\"` prints and exits before your code runs, so it never needs an `if` branch. Note the ordering rule: `expenses add 4.5 tea --db x.db` fails, because argparse has already consumed the subcommand's arguments — global flags belong before the verb, exactly like `git --no-pager log`."
        }
      ],
      quiz: [
        {
          question: "Which import would break the layering?",
          options: [
            "`service.py` importing `Expense` from `models`",
            "`models.py` importing `sqlite3` to save itself",
            "`cli.py` importing `ExpenseService`",
            "`repository.py` importing `Expense`"
          ],
          answer: 1,
          why:
            "The domain model must be usable without a database, in a REPL or in a test, so it imports only the standard library. Every other option follows the downward arrow: interface to rules, rules to storage, storage and rules to the model."
        },
        {
          question: "Why does `main()` build the connection and the service instead of each function making its own?",
          options: [
            "It is faster than connecting repeatedly",
            "It keeps the object graph in one place, so tests can substitute a different repository",
            "argparse requires a single entry point",
            "SQLite only allows one connection per program"
          ],
          answer: 1,
          why:
            "This is the composition root: one place knows about all the layers. Because `ExpenseService` receives its repository as an argument, a test can hand it one backed by `:memory:` without changing any production code. Multiple connections are legal; speed is beside the point."
        }
      ],
      checklist: [
        "`python3 -m expenses.cli --help` works from the project root.",
        "`requirements.md` exists, with failure cases written down.",
        "`check_layers.py` runs and reports what is missing so far.",
        "You can say which file is allowed to import `sqlite3`, and why only that one."
      ]
    },

    {
      id: "12.2",
      title: "models.py — the domain model",
      about: "Dataclasses, enums and validation that make an invalid expense impossible to construct.",
      kind: "Workshop",
      minutes: 50,
      objectives: [
        "Use `@dataclass` for a mutable domain object with defaults and a factory.",
        "Use `enum.Enum` (via `str`) for a closed set of categories that still works in SQL.",
        "Put validation and normalisation in `__post_init__` so bad objects cannot exist.",
        "Write `__eq__` and `__lt__` so expenses sort and compare sensibly."
      ],
      blocks: [
        {
          type: "p",
          text: "The model layer is the vocabulary of the application. If `Expense` can hold an amount of `-4` or a description of `\"   \"`, then every other layer has to defend against those values. If it cannot, nothing else needs a guard."
        },
        { type: "h", text: "A closed set of categories is an enum" },
        {
          type: "p",
          text: "A category is not a string. There are six of them, they are known at design time, and a typo should fail loudly. `enum.Enum` gives you that, and inheriting from `str` as well means each member is still a real string — so it drops straight into SQLite, JSON and CSV."
        },
        {
          type: "code",
          caption: "expenses/models.py (part 1)",
          code:
`from enum import Enum


class Category(str, Enum):
    FOOD = "food"
    TRANSPORT = "transport"
    HOUSING = "housing"
    HEALTH = "health"
    FUN = "fun"
    OTHER = "other"

    @classmethod
    def parse(cls, raw: str) -> "Category":
        """Accept 'Food', ' FOOD ' or 'food' and return Category.FOOD."""
        cleaned = str(raw).strip().lower()
        try:
            return cls(cleaned)
        except ValueError:
            valid = ", ".join(c.value for c in cls)
            raise ValueError(f"unknown category {raw!r}; choose one of: {valid}") from None

    @classmethod
    def choices(cls) -> list[str]:
        """All valid values, in declaration order. argparse uses this list."""
        return [category.value for category in cls]`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "A str-Enum member is a string — which breaks naive isinstance checks",
          text: [
            "`isinstance(Category.FOOD, str)` is `True`. That is the point (it stores cleanly), but it means `if isinstance(value, str): value = Category.parse(value)` also fires for a value that is **already** a Category.",
            "`str(Category.FOOD)` is `'Category.FOOD'`, not `'food'`, so re-parsing then fails with a confusing message about an unknown category."
          ]
        },
        {
          type: "code",
          caption: "REPL",
          code:
`>>> from expenses.models import Category
>>> isinstance(Category.FOOD, str)
True
>>> str(Category.FOOD)
'Category.FOOD'
>>> Category.FOOD.value
'food'
>>> Category.FOOD == "food"
True`
        },
        {
          type: "p",
          text: "Two consequences for the code you are about to write. First, always print `.value`, never the member. Second, when coercing, test the enum before the string: `if isinstance(value, str) and not isinstance(value, Category)`. You will see exactly that line in `__post_init__`."
        },
        {
          type: "p",
          text: "The upside of the mixin shows up at every boundary: `json.dumps({\"category\": Category.FOOD})` produces `{\"category\": \"food\"}` with no converter, and `sqlite3` binds the member as text without complaint. That is why the pattern appears in so much production Python, and why the trap above catches so many people."
        },
        {
          type: "p",
          text: "A classmethod `parse` rather than a module-level function, because the rule belongs to the enum. Add a seventh category and the input vocabulary, the error message and the argparse choices all update together; anything that needs to turn loose text into a category calls `Category.parse` and cannot drift from the definition."
        },
        { type: "h", text: "The Expense class" },
        {
          type: "p",
          text: "`@dataclass` writes `__init__`, `__repr__` and friends from the annotations. What it cannot know is your rules, so they go in `__post_init__`, which runs at the end of the generated `__init__`. Validation there means there is no code path that produces an invalid object — not the CLI, not a CSV import, not a test."
        },
        {
          type: "code",
          caption: "expenses/models.py — the complete file",
          code:
`"""Domain models for the expense tracker.

These classes know about money rules and formatting. They know nothing about
SQL, argparse or the terminal, which is what makes them reusable and easy to test.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from enum import Enum
from typing import Optional


class Category(str, Enum):
    """Spending categories.

    Inheriting from str keeps each member a real string, so it can go straight
    into SQLite, JSON or a CSV cell without conversion.
    """

    FOOD = "food"
    TRANSPORT = "transport"
    HOUSING = "housing"
    HEALTH = "health"
    FUN = "fun"
    OTHER = "other"

    @classmethod
    def parse(cls, raw: str) -> "Category":
        """Accept 'Food', ' FOOD ' or 'food' and return Category.FOOD."""
        cleaned = str(raw).strip().lower()
        try:
            return cls(cleaned)
        except ValueError:
            valid = ", ".join(c.value for c in cls)
            raise ValueError(f"unknown category {raw!r}; choose one of: {valid}") from None

    @classmethod
    def choices(cls) -> list[str]:
        """All valid values, in declaration order. argparse uses this list."""
        return [category.value for category in cls]


def format_money(value: float) -> str:
    """Two decimals with thousands separators: 1234.5 -> '1,234.50'."""
    return f"{value:,.2f}"


@dataclass(eq=False)
class Expense:
    """One recorded purchase. Construct it with primitives; it validates itself."""

    amount: float
    description: str
    category: Category = Category.OTHER
    spent_on: date = field(default_factory=date.today)
    id: Optional[int] = None

    def __post_init__(self) -> None:
        try:
            amount = float(self.amount)
        except (TypeError, ValueError):
            raise ValueError("amount must be a number") from None

        if amount <= 0:
            raise ValueError("amount must be greater than zero")
        self.amount = round(amount, 2)

        description = str(self.description or "").strip()
        if not description:
            raise ValueError("description must not be empty")
        self.description = description

        # Careful: Category members ARE strings, so test the enum first.
        if isinstance(self.category, str) and not isinstance(self.category, Category):
            self.category = Category.parse(self.category)

        if isinstance(self.spent_on, str):
            try:
                self.spent_on = date.fromisoformat(self.spent_on)
            except ValueError:
                raise ValueError("spent_on must look like YYYY-MM-DD") from None

    @property
    def month(self) -> str:
        """The reporting bucket this expense belongs to: '2026-03'."""
        return self.spent_on.isoformat()[:7]

    def formatted(self) -> str:
        """One fixed-width row for the terminal."""
        return (
            f"{self.spent_on.isoformat()}  "
            f"{self.category.value:<10}  "
            f"{self.description[:32]:<32}  "
            f"{self.amount:>10,.2f}"
        )

    def __str__(self) -> str:
        return (
            f"{self.description} ({self.category.value}) "
            f"{format_money(self.amount)} on {self.spent_on.isoformat()}"
        )

    def __lt__(self, other: "Expense") -> bool:
        if not isinstance(other, Expense):
            return NotImplemented
        return (self.spent_on, self.amount, self.id or 0) < (
            other.spent_on,
            other.amount,
            other.id or 0,
        )

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, Expense):
            return NotImplemented
        return (
            self.amount,
            self.description,
            self.category,
            self.spent_on,
            self.id,
        ) == (
            other.amount,
            other.description,
            other.category,
            other.spent_on,
            other.id,
        )`
        },
        { type: "h", text: "Reading the details that matter" },
        {
          type: "list",
          items: [
            "`field(default_factory=date.today)` — a mutable default evaluated once at import would give every instance the day the program started. Any default that is computed must be a factory.",
            "`eq=False` — the dataclass would otherwise generate `__eq__` *after* the class body and silently overwrite the one below it. Turning it off is how you keep your own.",
            "**Normalisation in the constructor** (`strip`, `round`, `parse`) means the rest of the program never trims whitespace or converts strings again.",
            "`raise ... from None` hides the internal `ValueError` from `date.fromisoformat`, so the student sees one clear message instead of a traceback chain."
          ]
        },
        {
          type: "callout",
          kind: "note",
          title: "Money in floats: what this design accepts and what it costs",
          text: [
            "`REAL` is fine for a personal tracker and keeps the code readable. It is also why every total is rounded to two decimals at the boundary: `0.1 + 0.2` is `0.30000000000000004`, and a report that shows `300.00000000000006` looks broken even when it is not.",
            "Serious financial systems store **integer cents** and format at the edges. That is a worthwhile refactor here — `amount_cents` is one of the exercises — but the rounding discipline matters more than the storage type."
          ]
        },
        { type: "h", text: "Why write __eq__ and __lt__ by hand" },
        {
          type: "p",
          text: "Python gives you `sorted()` and `==` for free only if the objects define an order. The two methods above are enough for both: `__lt__` sorts by date, then amount, then id as a tiebreaker; `__eq__` compares all five fields, so an expense loaded from the database equals the one you inserted."
        },
        {
          type: "code",
          caption: "REPL",
          code:
`>>> coffee = Expense(3.5, "  flat white  ", "food", "2026-03-02")
>>> keyboard = Expense(89.99, "mechanical keyboard", "fun", "2026-03-04")
>>> coffee.description
'flat white'
>>> [e.description for e in sorted([keyboard, coffee])]
['flat white', 'mechanical keyboard']
>>> coffee == Expense(3.5, "flat white", "food", "2026-03-02")
True`
        },
        {
          type: "p",
          text: "Note what `__eq__` does **not** protect you from: two expenses with the same fields are equal even if they are different rows, and instances are unhashable once you define `__eq__` without `__hash__`. Both are correct choices here — expenses are mutable values, not dictionary keys."
        },
        { type: "h", text: "Smoke tests belong in the file" },
        {
          type: "p",
          text: "Every model file in this project ends with a `__main__` block that proves the rules by trying to break them. It costs ten lines and it is the fastest way to check a refactor before the real tests exist."
        },
        {
          type: "code",
          caption: "terminal",
          code:
`$ python3 -m expenses.models
flat white (food) 3.50 on 2026-03-02
2026-03-02  food        flat white                              3.50
2026-03-04  fun         mechanical keyboard                    89.99
sorted: ['flat white', 'mechanical keyboard']
equal? True
rejected {'amount': -1, 'description': 'refund'}: amount must be greater than zero
rejected {'amount': 5, 'description': '   '}: description must not be empty
rejected {'amount': 5, 'description': 'ok', 'category': 'space travel'}: unknown category 'space travel'; choose one of: food, transport, housing, health, fun, other
rejected {'amount': 5, 'description': 'ok', 'spent_on': '02/03/2026'}: spent_on must look like YYYY-MM-DD`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Four lines of output, four guarantees",
          text:
            "Each rejected line is a rule you no longer have to re-check anywhere else. When lesson 12.5's CLI catches `ValueError` and prints `error: ...`, it is reporting a message written here — the model owns the wording of its own rules."
        }
      ],
      exercises: [
        {
          title: "Add __repr__ and amount_cents",
          difficulty: 1,
          prompt:
            "The dataclass repr is fine but not copy-pasteable back into code. Add `__repr__` that produces constructor-style text, and an `amount_cents` property returning an integer.",
          tasks: [
            "`repr(Expense(12.5, \"lunch\", \"food\", \"2026-03-04\"))` should read `Expense(amount=12.5, description='lunch', category='food', spent_on='2026-03-04', id=None)`.",
            "`amount_cents` must round, not truncate: 12.505 is a float artefact, so use `round(self.amount * 100)`.",
            "Print both in the `__main__` block."
          ],
          hints: [
            "`!r` on a string adds the quotes for you.",
            "Use `.value` for the category or you will print `Category.FOOD`."
          ],
          solution:
`    def __repr__(self) -> str:
        return (
            f"Expense(amount={self.amount!r}, description={self.description!r}, "
            f"category={self.category.value!r}, "
            f"spent_on={self.spent_on.isoformat()!r}, id={self.id!r})"
        )

    @property
    def amount_cents(self) -> int:
        return round(self.amount * 100)


# in the __main__ block:
print(repr(Expense(12.5, "lunch", "food", "2026-03-04")))
print(Expense(12.5, "lunch", "food", "2026-03-04").amount_cents)`,
          explanation:
            "A repr you can paste back into a REPL is a debugging tool, and it is the reason `Expense(amount=12.5, ...)` beats `<Expense object at 0x10f3a2d10>` in a traceback. `int(self.amount * 100)` would turn 4.199999 into 419, which is why the rounding belongs before the conversion, not after."
        },
        {
          title: "Serialise to a dict and back",
          difficulty: 2,
          prompt:
            "Add `as_dict()` and `from_dict()` so an expense can survive JSON. Prove the round trip preserves every field, including the category.",
          tasks: [
            "`as_dict()` returns JSON-safe primitives only: no `date`, no `Enum`.",
            "`from_dict()` must accept the output of `as_dict()` exactly, id included.",
            "Round-trip three expenses and assert equality."
          ],
          hints: [
            "`date.isoformat()` and `Category.value` are the two conversions.",
            "`Expense(**data)` works because `__post_init__` already parses strings — that is the payoff for validating in the constructor."
          ],
          solution:
`    def as_dict(self) -> dict[str, object]:
        """JSON-safe representation: no date, no enum, no surprises."""
        return {
            "id": self.id,
            "amount": self.amount,
            "description": self.description,
            "category": self.category.value,
            "spent_on": self.spent_on.isoformat(),
        }

    @classmethod
    def from_dict(cls, data: dict[str, object]) -> "Expense":
        return cls(
            amount=float(data["amount"]),
            description=str(data["description"]),
            category=str(data["category"]),
            spent_on=str(data["spent_on"]),
            id=data.get("id"),
        )


# __main__ check
import json

original = Expense(12.5, "lunch", "food", "2026-03-04")
text = json.dumps(original.as_dict())
restored = Expense.from_dict(json.loads(text))
print(text)
print("round trip equal:", restored == original, restored.category is Category.FOOD)`,
          explanation:
            "`as_dict` is a boundary, and boundaries are where you convert. Keeping `date` and `Enum` out of the JSON means the file can be read by any other tool, and `from_dict` can rely on `__post_init__` rather than repeating the parsing rules — one implementation of validation, two entry points."
        },
        {
          title: "Harden the rules",
          difficulty: 3,
          prompt:
            "Add three more rules: no future dates, a 120-character description cap, and a 1,000,000 ceiling on any single amount. Replace `__post_init__` with the stricter version and prove all three with asserts.",
          tasks: [
            "Put the limits in unannotated class attributes so they do not become dataclass fields.",
            "Raise `ValueError` with a message that names the limit.",
            "Write `assert` statements that would fail if a rule were removed."
          ],
          hints: [
            "`date.today()` is fine to compare against; import `date` already exists.",
            "A class attribute without an annotation (`MAX_AMOUNT = 1_000_000`) is not a field — annotated ones are."
          ],
          starter:
`@dataclass(eq=False)
class Expense:
    MAX_DESCRIPTION = 120
    MAX_AMOUNT = 1_000_000

    amount: float
    description: str
    category: Category = Category.OTHER
    spent_on: date = field(default_factory=date.today)
    id: Optional[int] = None

    def __post_init__(self) -> None:
        # tighten this
        ...`,
          solution:
`    def __post_init__(self) -> None:
        try:
            amount = float(self.amount)
        except (TypeError, ValueError):
            raise ValueError("amount must be a number") from None

        if amount <= 0:
            raise ValueError("amount must be greater than zero")
        if amount > self.MAX_AMOUNT:
            raise ValueError(f"amount must be at most {self.MAX_AMOUNT:,}")
        self.amount = round(amount, 2)

        description = str(self.description or "").strip()
        if not description:
            raise ValueError("description must not be empty")
        if len(description) > self.MAX_DESCRIPTION:
            raise ValueError(
                f"description must be {self.MAX_DESCRIPTION} characters or fewer"
            )
        self.description = description

        if isinstance(self.category, str) and not isinstance(self.category, Category):
            self.category = Category.parse(self.category)

        if isinstance(self.spent_on, str):
            try:
                self.spent_on = date.fromisoformat(self.spent_on)
            except ValueError:
                raise ValueError("spent_on must look like YYYY-MM-DD") from None
        if self.spent_on > date.today():
            raise ValueError("spent_on cannot be in the future")


# __main__ proof
def rejects(**kwargs) -> str:
    try:
        Expense(**kwargs)
    except ValueError as error:
        return str(error)
    raise AssertionError(f"accepted an invalid expense: {kwargs}")


assert "future" in rejects(amount=1, description="x", spent_on="2999-01-01")
assert "120" in rejects(amount=1, description="x" * 121)
assert "at most" in rejects(amount=2_000_000, description="car")
assert "greater than zero" in rejects(amount=0, description="free")
assert "empty" in rejects(amount=1, description="   ")
assert Expense(amount=1, description="x" * 120).description == "x" * 120
print("all validation rules hold")`,
          explanation:
            "Testing that a rule *accepts* valid input matters as much as testing that it rejects invalid input — without the last assertion, a bug that rejects everything would pass. The helper `rejects` inverts the assertion so a missing `raise` becomes a failed test rather than a silent pass."
        },
        {
          title: "Teach the parser some aliases",
          difficulty: 2,
          prompt:
            "Real data says `eating out`, `train` and `rent`. Extend `Category.parse` with an alias table while keeping the CLI's choices canonical.",
          tasks: [
            "Map at least four aliases to canonical categories.",
            "Unknown values must still raise, listing only canonical options.",
            "Show that `--category` in argparse still offers just the six canonical values."
          ],
          hints: [
            "Check the alias table before falling back to `cls(cleaned)`.",
            "`choices()` should stay untouched: aliases are for importing data, not for typists."
          ],
          solution:
`    @classmethod
    def parse(cls, raw: str) -> "Category":
        """Accept 'Food', ' FOOD ', 'eating out' or 'rent'."""
        cleaned = str(raw).strip().lower()
        aliases = {
            "eating out": cls.FOOD,
            "restaurant": cls.FOOD,
            "groceries": cls.FOOD,
            "train": cls.TRANSPORT,
            "bus": cls.TRANSPORT,
            "rent": cls.HOUSING,
            "gym": cls.HEALTH,
            "cinema": cls.FUN,
        }
        if cleaned in aliases:
            return aliases[cleaned]
        try:
            return cls(cleaned)
        except ValueError:
            valid = ", ".join(c.value for c in cls)
            raise ValueError(
                f"unknown category {raw!r}; choose one of: {valid}"
            ) from None


# __main__ check
for raw in ("eating out", " Train ", "RENT"):
    print(raw, "->", Category.parse(raw).value)
print("choices:", Category.choices())`,
          explanation:
            "Aliases belong in the parser, not in the enum: adding a member would change what can be stored and would leak into `choices()`, the database and every report. This keeps the storage vocabulary closed while the *input* vocabulary stays forgiving — the same split you want when a bank CSV arrives with 40 spellings of coffee."
        }
      ],
      quiz: [
        {
          question: "Why is `spent_on: date = field(default_factory=date.today)` better than `spent_on: date = date.today()`?",
          options: [
            "It is faster at runtime",
            "The plain default is evaluated once, when the class is defined, so every instance would share that date",
            "Dataclasses reject call expressions as defaults",
            "It allows the field to be optional"
          ],
          answer: 1,
          why:
            "Defaults are evaluated once, at import time. With `date.today()` every expense created during a long-running session would claim the date the program started. A factory is called per instance."
        },
        {
          question: "What does `__post_init__` guarantee here?",
          options: [
            "That instances are immutable after creation",
            "That the object is written to the database immediately",
            "That no `Expense` can exist holding an invalid amount, category or date",
            "That `__init__` is not called twice"
          ],
          answer: 2,
          why:
            "It runs at the end of the generated `__init__`, so it is the single choke point for every constructor call — CLI, tests, CSV import alike. Immutability would need `frozen=True`, and persistence happens in the repository, not the model."
        }
      ],
      checklist: [
        "`python3 -m expenses.models` prints five valid lines and four rejections.",
        "You can explain why `isinstance(Category.FOOD, str)` is `True` and what breaks.",
        "`Expense` sorts with `sorted()` and compares with `==`.",
        "`check_layers.py` still passes for `models.py`."
      ]
    },

    {
      id: "12.3",
      title: "db.py and repository.py — schema and SQL",
      about: "Constraints, indexes, parameter binding and one place where SQL is allowed to live.",
      kind: "Workshop",
      minutes: 55,
      objectives: [
        "Write a schema whose constraints reject bad rows even if the code is wrong.",
        "Explain why dates are stored as ISO text and what a half-open range query buys you.",
        "Use `sqlite3.Row` and a mapping function to turn rows into objects.",
        "Keep every statement parameterised and every write inside a transaction."
      ],
      blocks: [
        {
          type: "p",
          text: "The storage layer has two jobs: describe the data, and be the only place that speaks SQL. Both are smaller than they sound, and both pay off immediately in lesson 12.4, where the service layer can be written without a single query in sight."
        },
        { type: "h", text: "The schema is a contract" },
        {
          type: "p",
          text: "Constraints are not paranoia; they are the last line of defence when code has a bug. If `amount > 0` lives only in Python, a migration script or a hand-written `INSERT` can still produce a negative expense. If it lives in the table, it cannot."
        },
        {
          type: "code",
          caption: "expenses/schema.sql",
          code:
`-- expenses/schema.sql
-- Loaded by db.init_db(). Run with: sqlite3 expenses.db < expenses/schema.sql

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS expenses (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    amount      REAL    NOT NULL CHECK (amount > 0),
    description TEXT    NOT NULL CHECK (length(trim(description)) > 0),
    category    TEXT    NOT NULL,
    spent_on    TEXT    NOT NULL CHECK (spent_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_expenses_spent_on ON expenses (spent_on);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses (category);

CREATE TABLE IF NOT EXISTS budgets (
    category      TEXT PRIMARY KEY,
    monthly_limit REAL NOT NULL CHECK (monthly_limit > 0)
);`
        },
        {
          type: "list",
          items: [
            "**`spent_on` is TEXT, not DATE.** SQLite has no date type; ISO `YYYY-MM-DD` sorts alphabetically in the same order as chronologically, so `ORDER BY` and range comparisons work with no conversion.",
            "**The `GLOB` check** validates the shape at the door. It cannot tell you the date exists (2026-02-31 passes), which is why `Expense.__post_init__` still parses with `date.fromisoformat`.",
            "**`created_at TEXT DEFAULT (datetime('now'))`** records when the row arrived, which is different from when the money was spent.",
            "**Two indexes** cover the two filters the app actually uses: by month and by category."
          ]
        },
        {
          type: "callout",
          kind: "warn",
          title: "PRAGMA foreign_keys is per connection",
          text:
            "Foreign keys in SQLite are off by default and the setting is **not** stored in the database file — every new connection must turn it on. That is why `connect()` runs the pragma rather than the schema doing it once."
        },
        { type: "h", text: "Connections: one function, one place" },
        {
          type: "code",
          caption: "expenses/db.py",
          code:
`"""Database plumbing: connections and schema creation.

The rest of the program never calls sqlite3.connect directly, so tests can pass
":memory:" and the CLI can pass a file path without any code changing.
"""

from __future__ import annotations

import sqlite3
from pathlib import Path

DEFAULT_DB = Path(__file__).with_name("expenses.db")
SCHEMA_FILE = Path(__file__).with_name("schema.sql")


def connect(db_path: str | Path = DEFAULT_DB) -> sqlite3.Connection:
    """Open a connection that returns rows by column name and enforces foreign keys."""
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db(conn: sqlite3.Connection) -> None:
    """Create tables and indexes if they do not exist yet. Safe to call every run."""
    conn.executescript(SCHEMA_FILE.read_text(encoding="utf-8"))
    conn.commit()`
        },
        {
          type: "p",
          text: "`row_factory = sqlite3.Row` is the two-line change that makes the whole data layer readable: `row[\"amount\"]` instead of `row[3]`, and a typo becomes an `IndexError` naming the column instead of a silently wrong number. `str(db_path)` is what lets `:memory:` pass through unchanged — `Path(\":memory:\")` would be a directory path."
        },
        { type: "h", text: "Query shape determines whether the index is used" },
        {
          type: "p",
          text: "The obvious way to select a month is `substr(spent_on, 1, 7) = ?`. It is also the way that throws the index away: wrapping the column in a function leaves nothing for SQLite to look up. A half-open range does use it, and `EXPLAIN QUERY PLAN` shows the difference in two lines."
        },
        {
          type: "code",
          caption: "expenses/repository.py (part 1)",
          code:
`def month_range(month: str) -> tuple[str, str]:
    """'2026-03' -> ('2026-03-01', '2026-04-01'): a half-open range the index can use."""
    year, mon = (int(part) for part in month.split("-"))
    if mon == 12:
        return f"{year}-12-01", f"{year + 1}-01-01"
    return f"{year}-{mon:02d}-01", f"{year}-{mon + 1:02d}-01"`
        },
        {
          type: "code",
          caption: "terminal — EXPLAIN QUERY PLAN for both shapes",
          code:
`substr : ['SCAN expenses']
range  : ['SEARCH expenses USING INDEX idx_expenses_spent_on (spent_on>? AND spent_on<?)']`
        },
        {
          type: "p",
          text: "`SCAN` means every row; `SEARCH ... USING INDEX` means a lookup. On four rows nobody notices. On four hundred thousand it is the difference between eight milliseconds and a visible pause — and you get to choose which one you ship."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Half-open ranges avoid the end-of-month trap",
          text:
            "`spent_on >= '2026-03-01' AND spent_on < '2026-04-01'` cannot accidentally exclude a same-day purchase, and it works unchanged for leap years and 31-day months. Never build the upper bound by adding a day to a computed date if you can compute the next period's start instead."
        },
        { type: "h", text: "The repository" },
        {
          type: "p",
          text: "A repository translates between objects and rows. It stores, fetches and deletes; it does not decide anything. Note how much of the file is plumbing and how little is logic — that is the sign of a healthy data layer."
        },
        {
          type: "code",
          caption: "expenses/repository.py — the complete file",
          code:
`"""Every SQL statement in the application lives here.

A repository is dumb on purpose: it stores and fetches objects, and it never
decides whether something is allowed. That belongs to the service layer.
"""

from __future__ import annotations

import sqlite3
from datetime import date
from typing import Optional

from .models import Category, Expense

COLUMNS = "id, amount, description, category, spent_on"


def month_range(month: str) -> tuple[str, str]:
    """'2026-03' -> ('2026-03-01', '2026-04-01'): a half-open range the index can use."""
    year, mon = (int(part) for part in month.split("-"))
    if mon == 12:
        return f"{year}-12-01", f"{year + 1}-01-01"
    return f"{year}-{mon:02d}-01", f"{year}-{mon + 1:02d}-01"


def row_to_expense(row: sqlite3.Row) -> Expense:
    """Turn one database row into a validated domain object."""
    return Expense(
        id=row["id"],
        amount=row["amount"],
        description=row["description"],
        category=Category(row["category"]),
        spent_on=date.fromisoformat(row["spent_on"]),
    )


class ExpenseRepository:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self.conn = conn

    def add(self, expense: Expense) -> Expense:
        with self.conn:  # commits on success, rolls back on any exception
            cursor = self.conn.execute(
                "INSERT INTO expenses (amount, description, category, spent_on) "
                "VALUES (?, ?, ?, ?)",
                (
                    expense.amount,
                    expense.description,
                    expense.category.value,
                    expense.spent_on.isoformat(),
                ),
            )
        expense.id = cursor.lastrowid
        return expense

    def get(self, expense_id: int) -> Optional[Expense]:
        row = self.conn.execute(
            f"SELECT {COLUMNS} FROM expenses WHERE id = ?", (expense_id,)
        ).fetchone()
        return row_to_expense(row) if row is not None else None

    def list(
        self, month: Optional[str] = None, category: Optional[Category] = None
    ) -> list[Expense]:
        sql = f"SELECT {COLUMNS} FROM expenses WHERE 1 = 1"
        params: list[object] = []
        if month:
            start, stop = month_range(month)
            sql += " AND spent_on >= ? AND spent_on < ?"
            params.extend([start, stop])
        if category:
            sql += " AND category = ?"
            params.append(category.value)
        sql += " ORDER BY spent_on, id"
        return [row_to_expense(row) for row in self.conn.execute(sql, params)]

    def update(self, expense: Expense) -> bool:
        if expense.id is None:
            raise ValueError("cannot update an expense that has no id")
        with self.conn:
            cursor = self.conn.execute(
                "UPDATE expenses SET amount = ?, description = ?, category = ?, "
                "spent_on = ? WHERE id = ?",
                (
                    expense.amount,
                    expense.description,
                    expense.category.value,
                    expense.spent_on.isoformat(),
                    expense.id,
                ),
            )
        return cursor.rowcount > 0

    def delete(self, expense_id: int) -> bool:
        with self.conn:
            cursor = self.conn.execute("DELETE FROM expenses WHERE id = ?", (expense_id,))
        return cursor.rowcount > 0

    def search(self, term: str) -> list[Expense]:
        pattern = f"%{term}%"
        rows = self.conn.execute(
            f"SELECT {COLUMNS} FROM expenses WHERE description LIKE ? "
            "ORDER BY spent_on DESC, id DESC",
            (pattern,),
        )
        return [row_to_expense(row) for row in rows]


class BudgetRepository:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self.conn = conn

    def set(self, category: Category, monthly_limit: float) -> None:
        with self.conn:
            self.conn.execute(
                "INSERT INTO budgets (category, monthly_limit) VALUES (?, ?) "
                "ON CONFLICT(category) DO UPDATE SET monthly_limit = excluded.monthly_limit",
                (category.value, monthly_limit),
            )

    def all(self) -> dict[Category, float]:
        rows = self.conn.execute("SELECT category, monthly_limit FROM budgets")
        return {Category(row["category"]): float(row["monthly_limit"]) for row in rows}

    def delete(self, category: Category) -> bool:
        with self.conn:
            cursor = self.conn.execute(
                "DELETE FROM budgets WHERE category = ?", (category.value,)
            )
        return cursor.rowcount > 0`
        },
        { type: "h", text: "Four details worth copying into every project" },
        {
          type: "list",
          items: [
            "**`WHERE 1 = 1`** is a deliberate anchor: every optional filter can append `AND ...` without tracking whether it is the first condition.",
            "**`COLUMNS` is the only f-string SQL in the file**, and it is a module constant. Values always travel as `?` parameters.",
            "**`with self.conn:`** wraps each write. It commits on success and rolls back if anything inside raises, so a half-finished import cannot survive.",
            "**`cursor.rowcount > 0`** is how `update` and `delete` report whether anything matched, instead of pretending success."
          ]
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Never build SQL with user text",
          text:
            "An f-string in a `WHERE` clause is an injection. Typing `coffee' OR '1'='1` as a search term would return every row, and `'; DROP TABLE expenses; --` would end the project early. The parameterised form below is not a style preference."
        },
        {
          type: "code",
          caption: "never / always",
          code:
`term = "coffee' OR '1'='1"

# never
sql = f"SELECT * FROM expenses WHERE description = '{term}'"

# always
sql = "SELECT * FROM expenses WHERE description = ?"
rows = conn.execute(sql, (term,))`
        },
        { type: "h", text: "Proving it works without the CLI" },
        {
          type: "p",
          text: "The repository is usable from a REPL the moment it exists, which is the point of the layering: no argparse, no printing, no file on disk."
        },
        {
          type: "code",
          caption: "REPL",
          code:
`>>> from expenses.db import connect, init_db
>>> from expenses.models import Expense
>>> from expenses.repository import ExpenseRepository
>>> conn = connect(":memory:")
>>> init_db(conn)
>>> repo = ExpenseRepository(conn)
>>> repo.add(Expense(4.20, "flat white", "food", "2026-03-02"))
Expense(amount=4.2, description='flat white', category='food', spent_on='2026-03-02', id=1)
>>> [e.description for e in repo.list(month="2026-03")]
['flat white']
>>> conn.execute("SELECT COUNT(*) FROM expenses").fetchone()[0]
1`
        },
        {
          type: "p",
          text: "Two things to notice. The returned object has `id=1` because `add` assigned `cursor.lastrowid` — the caller's object is updated in place. And the same code will run against a file, `:memory:`, or a test double without changing, because the path is an argument rather than an assumption."
        },
        {
          type: "p",
          text: "Run the four exercises before moving on. The migration one is the most valuable: adding a column to a table that already has data is the single most common database task you will ever be asked to do."
        }
      ],
      exercises: [
        {
          title: "Read a query plan",
          difficulty: 1,
          prompt:
            "Write `plan.py` that prints `EXPLAIN QUERY PLAN` for both month filters and confirms which one uses `idx_expenses_spent_on`. Then add a filter the index cannot serve and explain why.",
          tasks: [
            "Print the plan for the `substr` form and the range form.",
            "Add a third: `WHERE description LIKE '%coffee%'`.",
            "Write one comment per plan saying what SQLite chose."
          ],
          hints: [
            "`EXPLAIN QUERY PLAN` is a prefix on the SQL string, and it returns rows with a `detail` column.",
            "A `LIKE` pattern that starts with `%` cannot use a plain index — there is nothing to seek to."
          ],
          solution:
`"""Compare how SQLite executes three filters."""

from expenses.db import connect, init_db
from expenses.repository import month_range

conn = connect(":memory:")
init_db(conn)


def plan(sql: str, params: tuple = ()) -> list[str]:
    rows = conn.execute("EXPLAIN QUERY PLAN " + sql, params)
    return [row["detail"] for row in rows]


print("substr :", plan("SELECT * FROM expenses WHERE substr(spent_on, 1, 7) = ?", ("2026-03",)))
print("range  :", plan("SELECT * FROM expenses WHERE spent_on >= ? AND spent_on < ?", month_range("2026-03")))
print("like   :", plan("SELECT * FROM expenses WHERE description LIKE ?", ("%coffee%",)))

# substr : ['SCAN expenses']              -- the column is wrapped in a function
# range  : ['SEARCH expenses USING INDEX idx_expenses_spent_on ...'] -- compared directly
# like   : ['SCAN expenses']              -- a leading % has no anchor to seek
conn.close()`,
          explanation:
            "An index is a sorted structure, so it only helps when SQLite can turn your condition into a seek. A function call on the column, or a `LIKE` that starts with a wildcard, destroys the ordering the index provides. This is why the repository uses a half-open range for months: it is the same query, written so the index survives."
        },
        {
          title: "Add count() and list_between()",
          difficulty: 2,
          prompt:
            "Add two read methods to `ExpenseRepository`: `count(month=None)` and `list_between(start, stop)` with inclusive bounds. Both must use parameters and the month index.",
          tasks: [
            "`count()` with no argument counts every row; with a month it counts that month.",
            "`list_between(\"2026-02-01\", \"2026-03-03\")` includes both endpoints.",
            "Return `int`, not the raw row value."
          ],
          hints: [
            "`SELECT COUNT(*) AS n` plus `fetchone()[\"n\"]` keeps the code readable.",
            "For the month case reuse `month_range` so the index still applies."
          ],
          solution:
`    def count(self, month: Optional[str] = None) -> int:
        if month:
            start, stop = month_range(month)
            row = self.conn.execute(
                "SELECT COUNT(*) AS n FROM expenses "
                "WHERE spent_on >= ? AND spent_on < ?",
                (start, stop),
            ).fetchone()
        else:
            row = self.conn.execute("SELECT COUNT(*) AS n FROM expenses").fetchone()
        return int(row["n"])

    def list_between(self, start: str, stop: str) -> list[Expense]:
        rows = self.conn.execute(
            f"SELECT {COLUMNS} FROM expenses "
            "WHERE spent_on >= ? AND spent_on <= ? ORDER BY spent_on, id",
            (start, stop),
        )
        return [row_to_expense(row) for row in rows]


# check
repo.add(Expense(4.20, "flat white", "food", "2026-03-02"))
repo.add(Expense(15.00, "cinema", "fun", "2026-02-20"))
print(repo.count(), repo.count("2026-03"))
print([e.description for e in repo.list_between("2026-02-01", "2026-03-03")])
# 2 1
# ['cinema', 'flat white']`,
          explanation:
            "`list_between` uses `<=` on purpose: an inclusive range is what a human means by \"between\". Note that both methods reuse `COLUMNS` and `row_to_expense`, so a change to the table needs exactly one edit — that is the value of a repository over scattered queries."
        },
        {
          title: "Migrate a live database",
          difficulty: 3,
          prompt:
            "Add an `updated_at` column to `expenses` without losing existing rows, track the schema version with `PRAGMA user_version`, and make every update touch the new column. Running the migration twice must be harmless.",
          tasks: [
            "`migrate(conn)` returns the current version and is idempotent.",
            "Backfill existing rows from `created_at`.",
            "Change the repository's `UPDATE` so `updated_at` is set to `datetime('now')`."
          ],
          hints: [
            "`ALTER TABLE ... ADD COLUMN` cannot add a non-constant default in SQLite, so add the column, then `UPDATE` to backfill.",
            "`PRAGMA user_version` cannot take a bound parameter: build the statement with a version you control, never with user input."
          ],
          solution:
`# expenses/db.py — add below init_db()

def migrate(conn: sqlite3.Connection) -> int:
    """Bring the database up to the current schema version. Idempotent."""
    version = conn.execute("PRAGMA user_version").fetchone()[0]
    if version < 1:
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(expenses)")}
        if "updated_at" not in columns:
            conn.execute("ALTER TABLE expenses ADD COLUMN updated_at TEXT")
            conn.execute("UPDATE expenses SET updated_at = created_at")
        conn.execute("PRAGMA user_version = 1")
    conn.commit()
    return conn.execute("PRAGMA user_version").fetchone()[0]


def init_db(conn: sqlite3.Connection) -> None:
    conn.executescript(SCHEMA_FILE.read_text(encoding="utf-8"))
    conn.commit()
    migrate(conn)


# expenses/repository.py — the UPDATE becomes
#   UPDATE expenses SET amount = ?, description = ?, category = ?, spent_on = ?,
#                      updated_at = datetime('now') WHERE id = ?

# check
conn = connect(":memory:")
init_db(conn)
print(conn.execute("PRAGMA user_version").fetchone()[0])   # 1
print(conn.execute("PRAGMA user_version").fetchone()[0])   # still 1: no-op
print([r["name"] for r in conn.execute("PRAGMA table_info(expenses)")])`,
          explanation:
            "Two rules make migrations survivable. First, **never edit an existing migration** — add a new numbered one, because some databases have already run the old one. Second, **record what has run**; without `user_version` (or a `migrations` table) every start-up would try to add a column that already exists. The backfill matters too: a `NULL` in `updated_at` would break any report that sorts on it."
        },
        {
          title: "Bulk import in one transaction",
          difficulty: 2,
          prompt:
            "Add `import_many(rows)` that inserts many `(amount, description, category, spent_on)` tuples at once. If any row is invalid, none should be written. Prove it with a deliberately bad row.",
          tasks: [
            "Use `executemany` inside `with self.conn:`.",
            "Catch `sqlite3.IntegrityError` in a check script and report the row count before and after.",
            "Return the number of rows inserted."
          ],
          hints: [
            "A `CHECK` constraint violation raises `IntegrityError`, which aborts the whole `with` block.",
            "`len(rows)` is only correct because a failure raises instead of returning early."
          ],
          solution:
`    def import_many(self, rows: list[tuple[float, str, str, str]]) -> int:
        """Insert many (amount, description, category, spent_on) tuples atomically."""
        with self.conn:
            self.conn.executemany(
                "INSERT INTO expenses (amount, description, category, spent_on) "
                "VALUES (?, ?, ?, ?)",
                rows,
            )
        return len(rows)


# check
import sqlite3

repo.import_many([(1.0, "a", "food", "2026-03-01"), (2.0, "b", "fun", "2026-03-02")])
print(repo.count())                      # 2
try:
    repo.import_many([(3.0, "c", "food", "2026-03-03"), (-1.0, "bad", "food", "2026-03-04")])
except sqlite3.IntegrityError as error:
    print("rejected:", error)            # CHECK constraint failed: amount > 0
print(repo.count())                      # still 2`,
          explanation:
            "`executemany` is not just faster — it is one statement from SQLite's point of view, so the whole batch is atomic. Without the transaction you would get 2 valid rows plus one rejected, and no record of which part succeeded. This is exactly the shape of a bank CSV import, which is one of the extension challenges."
        }
      ],
      quiz: [
        {
          question: "Why does `WHERE substr(spent_on, 1, 7) = ?` ignore the index on `spent_on`?",
          options: [
            "Because `substr` is a slow function",
            "Because the index stores raw column values, and the function's result is not in the index",
            "Because parameters cannot be used in `WHERE`",
            "Because the index only covers `category`"
          ],
          answer: 1,
          why:
            "An index is a sorted list of column values. Once you wrap the column in a function, SQLite must compute that function for every row, so it scans. Comparing the column directly (`spent_on >= ? AND spent_on < ?`) keeps the index usable."
        },
        {
          question: "What does `with self.conn:` provide around an `INSERT`?",
          options: [
            "It closes the connection afterwards",
            "It commits on success and rolls back if an exception escapes",
            "It locks the database for other processes",
            "It turns off the row factory temporarily"
          ],
          answer: 1,
          why:
            "The connection is a context manager that wraps a transaction: success commits, an exception rolls back. It does not close the connection — that is `conn.close()` — and locking is a separate concern."
        }
      ],
      checklist: [
        "`python3 -c \"from expenses.db import connect, init_db\"` runs without a file on disk.",
        "Your REPL session inserted an expense and read it back with `repo.list(month=...)`.",
        "You have seen `SCAN` and `SEARCH ... USING INDEX` in a query plan.",
        "Every statement that takes a value from a human uses `?`, not an f-string."
      ]
    },

    {
      id: "12.4",
      title: "service.py — rules, reports and data structures",
      about: "Grouping, ranking, budgets and exports — the layer where the application actually thinks.",
      kind: "Workshop",
      minutes: 55,
      objectives: [
        "Keep business rules in one layer that has no SQL and prints nothing.",
        "Group with `defaultdict`, rank with `sorted(key=...)`, and return a frozen report row.",
        "State the cost of each report in Big-O terms and justify the choice.",
        "Export to CSV at the boundary without loading the whole table into a string."
      ],
      blocks: [
        {
          type: "p",
          text: "If you can answer *what should happen* without mentioning a table or a terminal, you are describing the service layer. This is where month arithmetic, ranking, budget comparison and CSV output live, and it is the layer with real tests because it needs no database file and produces no output."
        },
        { type: "h", text: "Two rules hold this layer together" },
        {
          type: "list",
          items: [
            "**No SQL.** Every read goes through `self.expenses.list(month=...)` or `self.budgets.all()`. If a query needs to change, this file should not notice.",
            "**No printing.** Methods return values. `cli.py` decides how a value becomes text, which is why the same report can later become JSON for an API without touching a rule."
          ]
        },
        {
          type: "code",
          caption: "expenses/service.py (part 1)",
          code:
`def previous_month(month: str) -> str:
    """'2026-01' -> '2025-12'."""
    year, mon = (int(part) for part in month.split("-"))
    if mon == 1:
        return f"{year - 1}-12"
    return f"{year}-{mon - 1:02d}"`
        },
        {
          type: "p",
          text: "Month arithmetic on strings looks fragile until you see why it works: `YYYY-MM` is zero-padded and fixed width, so it sorts and splits cleanly. The only branch that needs thought is January, which is exactly the bug this helper exists to prevent."
        },
        { type: "h", text: "Grouping: defaultdict beats a bare dict" },
        {
          type: "p",
          text: "Summing by category is a two-line job with `defaultdict(float)`: reading a missing key returns `0.0` and inserts it. With a plain dict the first category you meet raises `KeyError` unless you write the same three-line `if key not in` dance in every report you ever add."
        },
        {
          type: "code",
          caption: "REPL",
          code:
`>>> from collections import defaultdict
>>> totals = defaultdict(float)
>>> for amount, category in [(4.2, "food"), (42.1, "food"), (22.0, "transport")]:
...     totals[category] += amount
>>> dict(sorted(totals.items(), key=lambda pair: pair[1], reverse=True))
{'food': 46.3, 'transport': 22.0}`
        },
        {
          type: "p",
          text: "The `sorted(..., key=lambda pair: pair[1], reverse=True)` is the ranking half. Sorting tuples by value needs the key function because the default compares the first element — the category name — which would produce an alphabetical report nobody asked for."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Return dicts in insertion order, not in hash order",
          text:
            "Python dicts preserve insertion order, so building the result from a sorted list of pairs means callers get a ranked dict for free — `list(breakdown)` is already largest-first. That is why `top_categories` can simply slice it instead of sorting again."
        },
        { type: "h", text: "A frozen dataclass for a report row" },
        {
          type: "p",
          text: "A budget comparison is a value, not an object with behaviour to mock: three numbers, computed properties, and no way to change it after creation. `frozen=True` gives you that, and because it is still a dataclass you get a readable repr in failures."
        },
        {
          type: "code",
          caption: "expenses/service.py (part 2)",
          code:
`@dataclass(frozen=True)
class BudgetStatus:
    """A budget and the month's spending against it. Frozen: reports are values."""

    category: Category
    limit: float
    spent: float

    @property
    def remaining(self) -> float:
        return round(self.limit - self.spent, 2)

    @property
    def percent_used(self) -> float:
        if self.limit <= 0:
            return 0.0
        return round(self.spent / self.limit * 100, 1)

    @property
    def over_budget(self) -> bool:
        return self.spent > self.limit

    def line(self) -> str:
        state = "OVER" if self.over_budget else "ok"
        return (
            f"{self.category.value:<10} {format_money(self.spent):>10} / "
            f"{format_money(self.limit):>10}  {self.percent_used:5.1f}%  {state}"
        )`
        },
        {
          type: "code",
          caption: "terminal — three budget rows",
          code:
`transport       22.00 /      20.00  110.0%  OVER
food            46.30 /     150.00   30.9%  ok
housing          0.00 /     900.00    0.0%  ok`
        },
        {
          type: "p",
          text: "`line()` is the one place in the project where a domain value formats itself for a terminal. It is a pragmatic exception: the string is identical in the CLI and in a future web view, and duplicating that format string twice is how the two drift apart."
        },
        { type: "h", text: "The whole service" },
        {
          type: "code",
          caption: "expenses/service.py — the complete file",
          code:
`"""Business rules: totals, reports, budgets, exports.

This layer contains no SQL and prints nothing, which is why it is the layer with
real unit tests. Every method takes a month string like '2026-03'.
"""

from __future__ import annotations

import csv
from collections import defaultdict
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import Optional, Union

from .models import Category, Expense, format_money
from .repository import BudgetRepository, ExpenseRepository


def previous_month(month: str) -> str:
    """'2026-01' -> '2025-12'."""
    year, mon = (int(part) for part in month.split("-"))
    if mon == 1:
        return f"{year - 1}-12"
    return f"{year}-{mon - 1:02d}"


@dataclass(frozen=True)
class BudgetStatus:
    """A budget and the month's spending against it. Frozen: reports are values."""

    category: Category
    limit: float
    spent: float

    @property
    def remaining(self) -> float:
        return round(self.limit - self.spent, 2)

    @property
    def percent_used(self) -> float:
        if self.limit <= 0:
            return 0.0
        return round(self.spent / self.limit * 100, 1)

    @property
    def over_budget(self) -> bool:
        return self.spent > self.limit

    def line(self) -> str:
        state = "OVER" if self.over_budget else "ok"
        return (
            f"{self.category.value:<10} {format_money(self.spent):>10} / "
            f"{format_money(self.limit):>10}  {self.percent_used:5.1f}%  {state}"
        )


class ExpenseService:
    def __init__(
        self, expenses: ExpenseRepository, budgets: BudgetRepository
    ) -> None:
        self.expenses = expenses
        self.budgets = budgets

    # -- writes -------------------------------------------------------
    def add(
        self,
        amount: Union[float, str],
        description: str,
        category: Union[Category, str] = Category.OTHER,
        spent_on: Optional[Union[date, str]] = None,
    ) -> Expense:
        expense = Expense(
            amount=amount,
            description=description,
            category=category,
            spent_on=spent_on or date.today(),
        )
        return self.expenses.add(expense)

    def update(self, expense: Expense) -> bool:
        return self.expenses.update(expense)

    def delete(self, expense_id: int) -> bool:
        return self.expenses.delete(expense_id)

    def set_budget(self, category: Union[Category, str], monthly_limit: float) -> None:
        if monthly_limit <= 0:
            raise ValueError("a budget must be greater than zero")
        target = Category.parse(category) if isinstance(category, str) else category
        self.budgets.set(target, monthly_limit)

    # -- reports ------------------------------------------------------
    def monthly(self, month: str) -> list[Expense]:
        return self.expenses.list(month=month)

    def monthly_total(self, month: str) -> float:
        return round(sum(expense.amount for expense in self.expenses.list(month=month)), 2)

    def by_category(self, month: str) -> dict[Category, float]:
        totals: dict[Category, float] = defaultdict(float)
        for expense in self.expenses.list(month=month):
            totals[expense.category] += expense.amount
        ranked = sorted(totals.items(), key=lambda pair: pair[1], reverse=True)
        return {category: round(amount, 2) for category, amount in ranked}

    def top_categories(self, month: str, n: int = 3) -> list[tuple[Category, float]]:
        """The n biggest categories. by_category() is already sorted, so slice it."""
        return list(self.by_category(month).items())[:n]

    def running_balance(self, month: str) -> list[tuple[date, float]]:
        """Cumulative spend after each expense, in date order."""
        total = 0.0
        points: list[tuple[date, float]] = []
        for expense in self.expenses.list(month=month):
            total = round(total + expense.amount, 2)
            points.append((expense.spent_on, total))
        return points

    def budget_report(self, month: str) -> list[BudgetStatus]:
        limits = self.budgets.all()
        spent = self.by_category(month)
        report = [
            BudgetStatus(category, limit, spent.get(category, 0.0))
            for category, limit in limits.items()
        ]
        report.sort(key=lambda status: status.percent_used, reverse=True)
        return report

    def month_over_month(self, month: str) -> tuple[float, float, float]:
        """(this month, last month, percentage change)."""
        current = self.monthly_total(month)
        previous = self.monthly_total(previous_month(month))
        if previous == 0:
            change = 0.0 if current == 0 else 100.0
        else:
            change = round((current - previous) / previous * 100, 1)
        return current, previous, change

    def export_csv(self, month: str, path: Union[str, Path]) -> int:
        rows = self.expenses.list(month=month)
        with open(path, "w", newline="", encoding="utf-8") as handle:
            writer = csv.writer(handle)
            writer.writerow(["date", "category", "description", "amount"])
            for expense in rows:
                writer.writerow(
                    [
                        expense.spent_on.isoformat(),
                        expense.category.value,
                        expense.description,
                        f"{expense.amount:.2f}",
                    ]
                )
        return len(rows)`
        },
        {
          type: "p",
          text: "Three things in that listing are worth stealing for other projects. `spent.get(category, 0.0)` handles a budget for a category you have not spent in this month — without it, `KeyError` on a perfectly normal situation. The zero division guard in `month_over_month` and in `percent_used` is the same defensive idea twice. And `export_csv` writes row by row into the file handle instead of building one big string, so memory stays flat no matter how many rows there are."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Round at the boundary, not at every step",
          text:
            "`round(0.1 + 0.2, 2)` hides the float noise from the user, but rounding every intermediate value in a long calculation can accumulate error of its own. The convention here: round once where the number becomes a report (a total, a percentage, a CSV cell), and never round an amount before it is stored — `Expense` already rounds to whole cents because that is the storage contract."
        },
        { type: "h", text: "What each report costs" },
        {
          type: "p",
          text: "Every method above is one query plus work in Python. Knowing the shape of that work is what lets you say *this will be fine* rather than hoping."
        },
        {
          type: "table",
          head: ["Method", "Work done", "Cost", "Why it is acceptable"],
          rows: [
            ["`monthly_total`", "one indexed query, one pass", "O(n) rows in the month", "Index narrows to the month before Python sees anything."],
            ["`by_category`", "pass, then sort the categories", "O(n + k log k), k categories", "k is six; the sort is noise next to I/O."],
            ["`top_categories`", "reuses `by_category`", "O(n + k log k)", "`heapq.nlargest` would beat it if k were thousands."],
            ["`running_balance`", "one query, one pass", "O(n)", "Already ordered by `spent_on, id` in SQL."],
            ["`budget_report`", "one query + one grouping", "O(n + k log k)", "Computed per request; no caching needed yet."],
            ["`export_csv`", "one query, streaming write", "O(n) time, O(1) memory", "Never materialises the file in memory."]
          ]
        },
        {
          type: "code",
          caption: "terminal — the report the CLI builds from these methods",
          code:
`Report for 2026-03
Total: 958.30

  housing        890.00   92.9%  #######################
  food            46.30    4.8%  #
  transport       22.00    2.3%

Previous month: 15.00 (+6288.7%)

  transport       22.00 /      20.00  110.0%  OVER
  food            46.30 /     150.00   30.9%  ok`
        },
        {
          type: "p",
          text: "Notice that the bar length, the column widths and the `+` sign on the percentage are all CLI decisions. The service returned numbers and `BudgetStatus` values; formatting is the next lesson's job. That separation is what makes the four exercises below possible without rewriting the reports."
        }
      ],
      exercises: [
        {
          title: "Totals for a whole year",
          difficulty: 1,
          prompt:
            "Add `month_totals(year)` returning a dict of `'YYYY-MM'` to total, with all twelve months present and empty ones at 0.0.",
          tasks: [
            "Use `self.expenses.list(month=...)` twelve times — no new SQL.",
            "Keep the values `float` even when a month is empty.",
            "Print the result for a year with data in two months."
          ],
          hints: [
            "`f\"{year}-{mon:02d}\"` builds each key; `range(1, 13)` walks them.",
            "`sum(...)` of nothing returns the int `0`, so pass a float start: `sum((...), 0.0)`."
          ],
          solution:
`    def month_totals(self, year: int) -> dict[str, float]:
        """Twelve keys, always present: '2026-01' through '2026-12'."""
        totals: dict[str, float] = {}
        for mon in range(1, 13):
            month = f"{year}-{mon:02d}"
            amounts = (expense.amount for expense in self.expenses.list(month=month))
            totals[month] = round(sum(amounts, 0.0), 2)
        return totals


# check
print(service.month_totals(2026))
# every month is present: '2026-02' and '2026-04' come back as 0.0`,
          explanation:
            "Twelve small indexed queries beat one query plus client-side grouping here: each is a range scan the index already serves, and the code stays obvious. The `0.0` start is the subtle part — without it, an empty month yields the integer `0`, and a later `'sorted by value'` step would compare ints and floats inconsistently in output formatting."
        },
        {
          title: "Rank with heapq instead of sorted",
          difficulty: 2,
          prompt:
            "Rewrite `top_categories` so it uses `heapq.nlargest` on the category totals instead of relying on a full sort, then prove both versions agree on the same data.",
          tasks: [
            "Keep the public signature `(month, n=3) -> list[tuple[Category, float]]`.",
            "Compare the new method against `list(self.by_category(month).items())[:n]`.",
            "Say in a comment when each version is the right tool."
          ],
          hints: [
            "`heapq.nlargest(n, iterable, key=...)` returns the top n in order.",
            "Pass `totals.items()` — the pairs — and key on `pair[1]`."
          ],
          solution:
`import heapq

    def top_categories(self, month: str, n: int = 3) -> list[tuple[Category, float]]:
        """The n biggest categories, via a heap.

        heapq.nlargest is O(m log n) for m categories; sorting is O(m log m).
        With six categories it does not matter. With forty thousand it does.
        """
        totals: dict[Category, float] = {   # unsorted on purpose
            category: 0.0 for category in Category
        }
        for expense in self.expenses.list(month=month):
            totals[expense.category] += expense.amount
        return heapq.nlargest(n, totals.items(), key=lambda pair: pair[1])


# check: the two approaches agree
a = service.top_categories("2026-03", 2)
b = list(service.by_category("2026-03").items())[:2]
print(a)
print(b)
print("agree:", [cat for cat, _ in a] == [cat for cat, _ in b])`,
          explanation:
            "`nlargest` keeps a heap of size n while streaming the categories, so it never sorts the whole collection. The trade-off is real but small: it loses the ranked dict that `by_category` returns, so it re-groups. Both are correct; the version you keep depends on whether you have six categories or forty thousand."
        },
        {
          title: "Daily totals and the busiest day",
          difficulty: 2,
          prompt:
            "Add `daily_totals(month)` returning a date-ordered dict of totals, and `busiest_day(month)` returning `(date, total)` or `None` for an empty month.",
          tasks: [
            "Group by `expense.spent_on`, not by string concatenation.",
            "Return days in ascending order.",
            "`busiest_day` must not raise on a month with no expenses.",
          ],
          hints: [
            "`sorted(totals.items())` sorts date keys directly — no key function needed.",
            "`max(dict.items(), key=lambda pair: pair[1])` raises `ValueError` on an empty dict."
          ],
          solution:
`    def daily_totals(self, month: str) -> dict[date, float]:
        totals: dict[date, float] = {}
        for expense in self.expenses.list(month=month):
            day = expense.spent_on
            totals[day] = round(totals.get(day, 0.0) + expense.amount, 2)
        return dict(sorted(totals.items()))

    def busiest_day(self, month: str) -> Optional[tuple[date, float]]:
        totals = self.daily_totals(month)
        if not totals:
            return None
        return max(totals.items(), key=lambda pair: pair[1])


# check
print(service.daily_totals("2026-03"))
# {datetime.date(2026, 3, 1): 890.0, datetime.date(2026, 3, 2): 4.2, ...}
print(service.busiest_day("2026-03"))      # (date(2026, 3, 1), 890.0)
print(service.busiest_day("2020-01"))      # None`,
          explanation:
            "Using `date` objects as keys keeps the report correct across month boundaries and lets `sorted` do the ordering with no format parsing. The `None` return is a deliberate API choice: returning `(None, 0.0)` would force every caller to remember a sentinel, and raising would turn an empty month — a normal state — into an error."
        },
        {
          title: "Cache the totals, invalidate correctly",
          difficulty: 3,
          prompt:
            "`monthly_total` runs a query every call. Cache it per month inside the service, and clear the cache on every write. Prove the caching works with a repository subclass that counts `list` calls.",
          tasks: [
            "Add `self._total_cache` in `__init__` and a private `_invalidate()`.",
            "Call `_invalidate()` in `add`, `update` and `delete` — only when the write succeeded.",
            "Show three cached reads costing one query, and the next read after a write being correct."
          ],
          hints: [
            "Checking `if month not in self._total_cache` is cheaper than a sentinel value of `None`.",
            "A delete that removes nothing changed nothing, so it need not clear the cache."
          ],
          solution:
`class ExpenseService:
    def __init__(self, expenses: ExpenseRepository, budgets: BudgetRepository) -> None:
        self.expenses = expenses
        self.budgets = budgets
        self._total_cache: dict[str, float] = {}

    def _invalidate(self) -> None:
        self._total_cache.clear()

    def add(self, amount, description, category=Category.OTHER, spent_on=None):
        expense = Expense(amount=amount, description=description,
                          category=category, spent_on=spent_on or date.today())
        stored = self.expenses.add(expense)
        self._invalidate()
        return stored

    def update(self, expense: Expense) -> bool:
        changed = self.expenses.update(expense)
        if changed:
            self._invalidate()
        return changed

    def delete(self, expense_id: int) -> bool:
        removed = self.expenses.delete(expense_id)
        if removed:
            self._invalidate()
        return removed

    def monthly_total(self, month: str) -> float:
        if month not in self._total_cache:
            rows = self.expenses.list(month=month)
            self._total_cache[month] = round(sum(e.amount for e in rows), 2)
        return self._total_cache[month]


# proof
class CountingRepo(ExpenseRepository):
    def __init__(self, conn):
        super().__init__(conn)
        self.list_calls = 0

    def list(self, month=None, category=None):
        self.list_calls += 1
        return super().list(month=month, category=category)


conn = connect(":memory:")
init_db(conn)
repo = CountingRepo(conn)
service = ExpenseService(repo, BudgetRepository(conn))
service.add(10, "a", "food", "2026-03-01")
service.add(5, "b", "food", "2026-03-02")

before = repo.list_calls
print(service.monthly_total("2026-03"), service.monthly_total("2026-03"),
      service.monthly_total("2026-03"))
print("queries for three reads:", repo.list_calls - before)   # 1
service.add(7, "c", "food", "2026-03-03")
print("after write:", service.monthly_total("2026-03"))       # 22.0`,
          explanation:
            "A cache is only as correct as its invalidation. Note the two rules: every mutation clears everything (cheap, and impossible to get subtly wrong), and a write that changed no rows does not clear — so a failed delete does not throw away warm data. If this were a multi-user server, the cache would have to live beside the database rather than inside one process."
        }
      ],
      quiz: [
        {
          question: "Why does `by_category` build a `defaultdict(float)` instead of a plain dict?",
          options: [
            "defaultdict is faster to sort",
            "Reading a missing category returns 0.0 instead of raising KeyError",
            "A plain dict cannot store enum keys",
            "defaultdict keeps insertion order and dict does not"
          ],
          answer: 1,
          why:
            "`totals[first_category] += amount` needs a starting value. A defaultdict supplies `0.0` and inserts the key; a plain dict raises `KeyError` unless you write an `if key not in` guard in every report. Both preserve insertion order these days."
        },
        {
          question: "What does `export_csv` writing row by row buy you over building one big string with join?",
          options: [
            "Correct CSV escaping, which join cannot do, plus flat memory use",
            "A smaller file on disk",
            "Faster sorting of the rows",
            "Nothing: they are equivalent"
          ],
          answer: 0,
          why:
            "`csv.writer` handles quoting and embedded commas and newlines, which hand-rolled joining gets wrong. Writing into the handle also means the file is never held in memory as one string — the same reason `csv.reader` is streamed when reading."
        }
      ],
      checklist: [
        "`service.py` contains no `import sqlite3` and no `print`.",
        "You can name the Big-O cost of `monthly_total` and `by_category`.",
        "`budget_report` returns over-budget categories first.",
        "You exported a month to CSV and opened the file."
      ]
    },

    {
      id: "12.5",
      title: "cli.py, tests and shipping",
      about: "Subcommands, aligned output, exit codes, a real test suite and a README that works.",
      kind: "Workshop",
      minutes: 55,
      objectives: [
        "Build an argparse interface with subcommands and a global option.",
        "Turn service results into aligned terminal output and meaningful exit codes.",
        "Write `unittest` tests that build a fresh in-memory database per test.",
        "Finish with a README, a definition of done and a list of extensions."
      ],
      blocks: [
        {
          type: "p",
          text: "The CLI is an adapter: it turns `argv` into service calls, and service results into text on a stream. Everything it does that is not one of those two things is a bug in the layering, and the exercises will make that concrete."
        },
        { type: "h", text: "Subcommands in one parser" },
        {
          type: "code",
          caption: "expenses/cli.py (part 1)",
          code:
`def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="expenses", description="Track expenses in a SQLite database."
    )
    parser.add_argument("--db", default=str(DEFAULT_DB), help="database file (default: next to the package)")
    sub = parser.add_subparsers(dest="command", required=True)

    add = sub.add_parser("add", help="record an expense")
    add.add_argument("amount", type=float)
    add.add_argument("description")
    add.add_argument("-c", "--category", default="other", choices=Category.choices())
    add.add_argument("-d", "--date", default=None, help="YYYY-MM-DD (default: today)")

    listing = sub.add_parser("list", help="list expenses")
    listing.add_argument("-m", "--month", default=None, help="YYYY-MM (default: all)")
    listing.add_argument("-c", "--category", default=None, choices=Category.choices())

    report = sub.add_parser("report", help="monthly report with budgets")
    report.add_argument("-m", "--month", default=date.today().isoformat()[:7])

    budget = sub.add_parser("budget", help="set a budget, or show them all")
    budget.add_argument("category", nargs="?", choices=Category.choices())
    budget.add_argument("limit", nargs="?", type=float)
    budget.add_argument("-m", "--month", default=None, help="month to compare against")

    export = sub.add_parser("export", help="write a month to CSV")
    export.add_argument("month")
    export.add_argument("path")

    delete = sub.add_parser("delete", help="delete an expense by id")
    delete.add_argument("id", type=int)

    return parser`
        },
        {
          type: "p",
          text: "`choices=Category.choices()` is the payoff from lesson 12.2: the six valid categories come from the enum, so adding a category updates the help text automatically. `required=True` on the subparsers makes a bare `expenses` command print usage instead of silently doing nothing."
        },
        {
          type: "code",
          caption: "terminal",
          code:
`$ python3 -m expenses.cli --help
usage: expenses [-h] [--db DB] {add,list,report,budget,export,delete} ...

Track expenses in a SQLite database.

positional arguments:
  {add,list,report,budget,export,delete}
    add                 record an expense
    list                list expenses
    report              monthly report with budgets
    budget              set a budget, or show them all
    export              write a month to CSV
    delete              delete an expense by id

options:
  -h, --help            show this help message and exit
  --db DB               database file (default: next to the package)`
        },
        { type: "h", text: "One branch per verb" },
        {
          type: "p",
          text: "`run()` takes already-parsed arguments and returns an exit code. Splitting it from `main()` is what makes the interface testable without spawning a subprocess: a test builds a service on `:memory:`, calls `run()` directly, and asserts the integer."
        },
        {
          type: "code",
          caption: "expenses/cli.py (part 2)",
          code:
`def print_rows(rows: list[Expense]) -> None:
    """Header plus one fixed-width line per expense."""
    print(f"{'date':<12}{'category':<12}{'description':<34}{'amount':>10}")
    print("-" * 68)
    for expense in rows:
        print(expense.formatted())


def run(args: argparse.Namespace, service: ExpenseService) -> int:
    """Execute one parsed command. Returns the process exit code."""
    if args.command == "add":
        expense = service.add(args.amount, args.description, args.category, args.date)
        print(f"Added #{expense.id}: {expense}")
        return 0

    if args.command == "list":
        category = Category(args.category) if args.category else None
        rows = service.expenses.list(month=args.month, category=category)
        if not rows:
            print("No expenses found.")
            return 0
        print_rows(rows)
        total = sum(expense.amount for expense in rows)
        print(f"{len(rows)} expense(s), total {format_money(total)}")
        return 0

    if args.command == "report":
        month = args.month
        total = service.monthly_total(month)
        if total == 0:
            print(f"No expenses recorded for {month}.")
            return 0
        print(f"Report for {month}")
        print(f"Total: {format_money(total)}")
        print("")
        for category, amount in service.by_category(month).items():
            share = amount / total * 100
            bar = "#" * int(share / 4)
            print(f"  {category.value:<10} {amount:>10,.2f}  {share:5.1f}%  {bar}")
        current, previous, change = service.month_over_month(month)
        print("")
        print(f"Previous month: {format_money(previous)} ({change:+.1f}%)")
        report_rows = service.budget_report(month)
        if report_rows:
            print("")
            for status in report_rows:
                print(f"  {status.line()}")
        return 0

    if args.command == "budget":
        month = args.month or date.today().isoformat()[:7]
        if args.category and args.limit is not None:
            service.set_budget(args.category, args.limit)
            print(f"Budget for {args.category}: {format_money(args.limit)}")
        statuses = service.budget_report(month)
        if not statuses:
            print("No budgets set. Try: expenses budget food 300")
            return 0
        print(f"Budgets for {month}")
        for status in statuses:
            print(f"  {status.line()}")
        return 0

    if args.command == "export":
        count = service.export_csv(args.month, args.path)
        print(f"Wrote {count} row(s) for {args.month} to {args.path}")
        return 0

    if args.command == "delete":
        if service.delete(args.id):
            print(f"Deleted #{args.id}")
            return 0
        print(f"No expense with id {args.id}", file=sys.stderr)
        return 1

    print(f"unknown command {args.command!r}", file=sys.stderr)
    return 2`
        },
        {
          type: "code",
          caption: "terminal — two commands, real output",
          code:
`$ python3 -m expenses.cli list -m 2026-03
date        category    description                           amount
--------------------------------------------------------------------
2026-03-01  housing     rent                                  890.00
2026-03-02  food        flat white                              4.20
2026-03-05  food        weekly shop                            42.10
2026-03-06  transport   train pass                             22.00
4 expense(s), total 958.30`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Formatting belongs to the edge",
          text:
            "Every width, percentage and bar lives in `formatted()` or in this file. That is why lesson 12.4's reports return numbers and `BudgetStatus` objects: when the same data later has to become JSON for a web page, no rule changes and no format string is duplicated."
        },
        { type: "h", text: "Exit codes are an interface" },
        {
          type: "p",
          text: "A message on `stdout` is for humans; an exit code and a message on `stderr` are for whatever is calling you. `delete` returns 1 when the id does not exist, `main` catches a `ValueError` from the model and prints `error: ...` to `stderr`, and argparse itself exits 2 on a malformed command. Nothing exits 0 after doing nothing."
        },
        {
          type: "code",
          caption: "expenses/cli.py (part 3)",
          code:
`def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    conn = connect(args.db)
    try:
        init_db(conn)
        service = ExpenseService(ExpenseRepository(conn), BudgetRepository(conn))
        return run(args, service)
    except ValueError as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    finally:
        conn.close()


if __name__ == "__main__":
    raise SystemExit(main())`
        },
        {
          type: "code",
          caption: "terminal",
          code:
`$ python3 -m expenses.cli delete 999
error: no such expense
$ echo $?
1`
        },
        {
          type: "callout",
          kind: "note",
          title: "Why catch only ValueError",
          text:
            "`ValueError` is the domain saying *this input is not a valid expense* — a user problem with a readable message. A `sqlite3.Error` or a `TypeError` is a bug, and a bug you swallow in `main()` is a bug you never see. Catch what you can explain; let the rest crash loudly with a traceback."
        },
        { type: "h", text: "Tests that need no files" },
        {
          type: "p",
          text: "Each test gets its own `:memory:` database in `setUp` and closes it in `tearDown`. There is no cleanup step, no fixture file and no order dependence — the properties that make a suite worth having."
        },
        {
          type: "code",
          caption: "tests/test_service.py",
          code:
`"""Unit tests for the service layer.

Each test gets a brand-new in-memory database, so tests cannot interfere and no
file is ever written.
"""

import unittest

from expenses.db import connect, init_db
from expenses.models import Category, Expense
from expenses.repository import BudgetRepository, ExpenseRepository
from expenses.service import ExpenseService, previous_month


class ExpenseServiceTest(unittest.TestCase):
    def setUp(self) -> None:
        self.conn = connect(":memory:")
        init_db(self.conn)
        self.service = ExpenseService(
            ExpenseRepository(self.conn), BudgetRepository(self.conn)
        )

    def tearDown(self) -> None:
        self.conn.close()

    def test_monthly_total_ignores_other_months(self) -> None:
        self.service.add(10, "coffee", "food", "2026-03-02")
        self.service.add(5, "bus", "transport", "2026-03-03")
        self.service.add(99, "rent", "housing", "2026-04-01")

        self.assertEqual(self.service.monthly_total("2026-03"), 15.0)
        self.assertEqual(self.service.monthly_total("2026-04"), 99.0)

    def test_by_category_is_sorted_high_to_low(self) -> None:
        self.service.add(5, "bus", "transport", "2026-03-01")
        self.service.add(40, "groceries", "food", "2026-03-02")
        self.service.add(12, "lunch", "food", "2026-03-03")

        breakdown = self.service.by_category("2026-03")

        self.assertEqual(list(breakdown), [Category.FOOD, Category.TRANSPORT])
        self.assertEqual(breakdown[Category.FOOD], 52.0)

    def test_negative_amount_is_rejected_before_sqlite_sees_it(self) -> None:
        with self.assertRaises(ValueError):
            self.service.add(-3, "refund", "other", "2026-03-01")
        self.assertEqual(self.service.monthly_total("2026-03"), 0.0)

    def test_budget_report_puts_the_most_over_budget_first(self) -> None:
        self.service.set_budget("food", 100)
        self.service.set_budget("transport", 20)
        self.service.add(50, "groceries", "food", "2026-03-01")
        self.service.add(30, "train pass", "transport", "2026-03-02")

        report = self.service.budget_report("2026-03")

        self.assertEqual(report[0].category, Category.TRANSPORT)
        self.assertTrue(report[0].over_budget)
        self.assertEqual(report[0].remaining, -10.0)
        self.assertFalse(report[1].over_budget)

    def test_previous_month_crosses_the_year_boundary(self) -> None:
        self.assertEqual(previous_month("2026-03"), "2026-02")
        self.assertEqual(previous_month("2026-01"), "2025-12")


class ExpenseModelTest(unittest.TestCase):
    def test_parses_strings_into_values(self) -> None:
        expense = Expense("3.5", "  tea  ", "FOOD", "2026-03-02")
        self.assertEqual(expense.amount, 3.5)
        self.assertEqual(expense.description, "tea")
        self.assertIs(expense.category, Category.FOOD)
        self.assertEqual(expense.month, "2026-03")

    def test_orders_by_date(self) -> None:
        first = Expense(2, "a", "other", "2026-03-01")
        second = Expense(1, "b", "other", "2026-03-05")
        self.assertEqual([e.description for e in sorted([second, first])], ["a", "b"])


if __name__ == "__main__":
    unittest.main()`
        },
        {
          type: "code",
          caption: "terminal",
          code:
`$ python3 -m unittest discover -s tests -t . -v
test_orders_by_date (tests.test_service.ExpenseModelTest.test_orders_by_date) ... ok
test_parses_strings_into_values (tests.test_service.ExpenseModelTest.test_parses_strings_into_values) ... ok
test_budget_report_puts_the_most_over_budget_first (...) ... ok
test_by_category_is_sorted_high_to_low (...) ... ok
test_monthly_total_ignores_other_months (...) ... ok
test_negative_amount_is_rejected_before_sqlite_sees_it (...) ... ok
test_previous_month_crosses_the_year_boundary (...) ... ok

----------------------------------------------------------------------
Ran 7 tests in 0.003s

OK`
        },
        {
          type: "p",
          text: "The `-s tests -t .` pair matters: `-s` is where discovery starts and `-t` is the top-level directory, so imports resolve as `expenses.models` rather than relative to the test folder. Run it from the project root, where the package lives."
        },
        { type: "h", text: "A README that answers the first question" },
        {
          type: "p",
          text: "The first question a reader has is how to run it, and the second is why it is shaped this way. Two short sections cover both, and neither should take more than twenty lines."
        },
        {
          type: "code",
          caption: "README.md",
          code:
`# Expense Tracker

A command-line expense tracker: SQLite storage, monthly reports, budgets, CSV export.

## Setup

    python3 -m venv .venv
    source .venv/bin/activate        # Windows: source .venv/Scripts/activate
    python3 -m expenses.cli --help

No dependencies beyond the standard library.

## Use

    python3 -m expenses.cli add 4.20 "flat white" -c food -d 2026-03-02
    python3 -m expenses.cli list -m 2026-03
    python3 -m expenses.cli budget food 150
    python3 -m expenses.cli report -m 2026-03
    python3 -m expenses.cli export 2026-03 march.csv

## Tests

    python3 -m unittest discover -s tests -t . -v

## Design

    expenses/models.py      Category, Expense, validation
    expenses/db.py          connection + schema creation
    expenses/schema.sql     tables, constraints, indexes
    expenses/repository.py  all SQL
    expenses/service.py     rules and reports (no SQL, no printing)
    expenses/cli.py         argparse, formatting, exit codes

Dependencies point one way: cli -> service -> repository -> db.`
        },
        { type: "h", text: "You shipped it. Now extend it." },
        {
          type: "p",
          text: "The project is deliberately finished at a size you can explain in an interview. Six extensions, roughly in order of difficulty, each of which touches a different layer and teaches a different lesson:"
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Recurring expenses.** Add a `recurring` table with `next_due` and a `due` command. Touches schema, repository, service and CLI — a full vertical slice.",
            "**Full-text search.** Enable SQLite's FTS5, create a virtual table, keep it in sync with triggers, and point `search` at it. Teaches indexes that are not B-trees.",
            "**A chart.** Export `daily_totals` and draw it with `matplotlib`. It ships your service layer to a second consumer without changing a rule.",
            "**A web UI.** Wrap the service in Flask or FastAPI. Proves the layering: `cli.py` becomes one of two adapters, not the application.",
            "**Bank CSV import.** Map a real export's columns onto `import_many`, with validation per row and a summary of rejections. This is the most realistic data problem you will meet.",
            "**Package it.** Add `pyproject.toml` with `[project.scripts]` so `expenses` becomes a command on PATH instead of `python3 -m expenses.cli`."
          ]
        },
        {
          type: "code",
          caption: "pyproject.toml — the last extension, in eight lines",
          code:
`[project]
name = "expense-tracker"
version = "0.1.0"
requires-python = ">=3.11"

[project.scripts]
expenses = "expenses.cli:main"

[build-system]
requires = ["setuptools>=68"]
build-backend = "setuptools.build_meta"`
        },
        {
          type: "p",
          text: "After `pip install -e .`, `expenses report -m 2026-03` works from any directory, and the entry point is your existing `main` — no new code, because `main` already returns an exit code."
        },
        {
          type: "callout",
          kind: "tip",
          title: "What to say about this project",
          text:
            "You can now describe a layered application, a schema with constraints and indexes, an index-aware query, a validated domain model, seven unit tests and a CLI with real exit codes. That is a stronger conversation than a tutorial clone, because every decision has a reason you can explain."
        }
      ],
      exercises: [
        {
          title: "Add the search subcommand",
          difficulty: 1,
          prompt:
            "`ExpenseRepository.search` already exists but nothing calls it. Wire up a `search` subcommand that prints matching rows and exits 1 when nothing matches.",
          tasks: [
            "Add the subparser with one positional `term` argument.",
            "Add a branch in `run()` before the unknown-command fallback.",
            "`python3 -m expenses.cli search train` must print the matching row."
          ],
          hints: [
            "Reuse `print_rows` so the output matches `list`.",
            "Exiting 1 for no matches is what makes the command usable in a script."
          ],
          solution:
`# in build_parser(), before "return parser"
    search = sub.add_parser("search", help="search descriptions")
    search.add_argument("term")

# in run(), before the final print(...) and return 2
    if args.command == "search":
        rows = service.expenses.search(args.term)
        if not rows:
            print(f"No expense description contains {args.term!r}")
            return 1
        print_rows(rows)
        return 0`,
          explanation:
            "The repository already did the work, so the CLI branch is four lines — that is what a good layer boundary feels like. The `search` method interpolates only its own wildcards into the SQL and passes the term as a parameter, which is why a term containing a quote cannot break the query."
        },
        {
          title: "Paginate the list command",
          difficulty: 2,
          prompt:
            "Add `--page` and `--per-page` options to `list`, with a footer saying which page you are on. Out-of-range pages must clamp, not crash.",
          tasks: [
            "Defaults: page 1, 10 per page.",
            "Compute the page count with ceiling division and clamp the requested page.",
            "The summary line must still report the whole result set, not just the page."
          ],
          hints: [
            "`-(-len(rows) // per_page)` is integer ceiling division.",
            "Slice after clamping; slicing outside the range returns an empty list silently."
          ],
          solution:
`# parser
    listing.add_argument("-p", "--page", type=int, default=1)
    listing.add_argument("--per-page", type=int, default=10)

# run(), list branch
    if args.command == "list":
        category = Category(args.category) if args.category else None
        rows = service.expenses.list(month=args.month, category=category)
        if not rows:
            print("No expenses found.")
            return 0
        per_page = max(1, args.per_page)
        pages = max(1, -(-len(rows) // per_page))
        page = min(max(1, args.page), pages)
        start = (page - 1) * per_page
        print_rows(rows[start : start + per_page])
        total = sum(expense.amount for expense in rows)
        print(f"{len(rows)} expense(s), total {format_money(total)}")
        print(f"page {page} of {pages} (showing {per_page} per page)")
        return 0`,
          explanation:
            "Two details make pagination robust: clamping the page rather than trusting the caller, and computing `pages` before slicing so page 9 of 3 becomes page 3 instead of an empty table. Doing it in Python is fine because the repository already filtered to one month; on a table with millions of rows you would move `LIMIT` and `OFFSET` into the query."
        },
        {
          title: "Three tests that earn their keep",
          difficulty: 2,
          prompt:
            "Add three tests to `tests/test_service.py`: the CSV export writes a header and one row per expense, an unknown category is rejected, and month-over-month handles an empty previous month.",
          tasks: [
            "Use `tempfile.TemporaryDirectory()` so the CSV test writes nothing permanent.",
            "Assert on the file's actual lines, not just the return value.",
            "Prove an empty previous month yields a 100.0 change instead of raising."
          ],
          hints: [
            "`Path(tmp) / \"march.csv\"` then `read_text().splitlines()` is enough.",
            "`setUp` already gives you a clean service per test."
          ],
          solution:
`import tempfile
from pathlib import Path

    def test_export_writes_header_and_one_row_per_expense(self) -> None:
        self.service.add(4.2, "flat white", "food", "2026-03-02")
        self.service.add(22.0, "train pass", "transport", "2026-03-06")
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "march.csv"
            written = self.service.export_csv("2026-03", target)
            lines = target.read_text(encoding="utf-8").splitlines()
        self.assertEqual(written, 2)
        self.assertEqual(lines[0], "date,category,description,amount")
        self.assertEqual(len(lines), 3)
        self.assertTrue(lines[1].startswith("2026-03-02,food,flat white,4.20"))

    def test_unknown_category_is_rejected(self) -> None:
        with self.assertRaises(ValueError):
            self.service.add(5, "mystery", "space travel", "2026-03-01")
        self.assertEqual(self.service.monthly_total("2026-03"), 0.0)

    def test_month_over_month_with_empty_previous_month(self) -> None:
        self.service.add(30, "groceries", "food", "2026-03-02")
        current, previous, change = self.service.month_over_month("2026-03")
        self.assertEqual((current, previous), (30.0, 0.0))
        self.assertEqual(change, 100.0)`,
          explanation:
            "Each test targets a mistake you could plausibly make: a missing header, a crash on an empty month, a rule that only exists in the model. The third one is the most valuable — it pins the zero-division guard to a value, so a future refactor that removes the guard fails the build instead of failing on 1 January."
        },
        {
          title: "Test the interface, not just the rules",
          difficulty: 3,
          prompt:
            "Create `tests/test_cli.py` that calls `run()` directly with parsed arguments and asserts exit codes: 0 for a successful add, 1 for deleting a missing id, 0 for a report of an empty month.",
          tasks: [
            "Build the parser once in `setUp`; parse arguments with `parser.parse_args`.",
            "Never spawn a subprocess — call `run(args, service)` in-process.",
            "Assert the side effect as well as the code: the expense is stored."
          ],
          hints: [
            "Pass `--db :memory:` in the argv list even though `run()` ignores it; the parser requires the option to exist.",
            "`self.assertEqual(cli.run(...), 1)` is the whole assertion style."
          ],
          solution:
`"""Exit codes are part of the interface, so test them in-process."""

import unittest

from expenses import cli
from expenses.db import connect, init_db
from expenses.repository import BudgetRepository, ExpenseRepository
from expenses.service import ExpenseService


class CliExitCodeTest(unittest.TestCase):
    def setUp(self) -> None:
        self.conn = connect(":memory:")
        init_db(self.conn)
        self.service = ExpenseService(
            ExpenseRepository(self.conn), BudgetRepository(self.conn)
        )
        self.parser = cli.build_parser()

    def tearDown(self) -> None:
        self.conn.close()

    def args(self, *argv: str):
        return self.parser.parse_args(["--db", ":memory:"] + list(argv))

    def test_add_returns_zero_and_stores(self) -> None:
        code = cli.run(
            self.args("add", "4.5", "tea", "-c", "food", "-d", "2026-03-02"),
            self.service,
        )
        self.assertEqual(code, 0)
        self.assertEqual(self.service.monthly_total("2026-03"), 4.5)

    def test_delete_missing_returns_one(self) -> None:
        self.assertEqual(cli.run(self.args("delete", "999"), self.service), 1)

    def test_report_for_empty_month_returns_zero(self) -> None:
        self.assertEqual(cli.run(self.args("report", "-m", "2020-01"), self.service), 0)`,
          explanation:
            "Testing `main()` would spawn a process, open a file and hide the exit code; testing `run()` checks the same branch in microseconds. This is only possible because `run` takes its service as an argument rather than constructing one — the composition root from lesson 12.1 paying off in the last lesson."
        }
      ],
      quiz: [
        {
          question: "Why does `run()` return an `int` instead of calling `sys.exit` itself?",
          options: [
            "`sys.exit` is deprecated",
            "A returned code can be asserted in a test and translated by `main`, while `sys.exit` would kill the test process",
            "argparse requires it",
            "It makes the program faster"
          ],
          answer: 1,
          why:
            "`sys.exit` raises `SystemExit`, which would end a unittest run rather than fail one assertion. Returning a code keeps `run` a pure function of its inputs and leaves the single exit point in `main`."
        },
        {
          question: "What is the difference between printing to `stderr` and printing to `stdout` here?",
          options: [
            "Nothing; both appear on screen",
            "`stderr` messages are not captured by shell redirection of normal output, so errors stay visible in pipelines",
            "`stderr` is faster",
            "`stderr` is required by argparse"
          ],
          answer: 1,
          why:
            "`expenses list > march.txt` should write data to the file and errors to the terminal. Mixing them means a corrupted report and an invisible failure. Every command also returns non-zero, so a script can branch on success rather than parsing text."
        }
      ],
      checklist: [
        "`python3 -m expenses.cli --help` lists all seven subcommands.",
        "`python3 -m expenses.cli report -m 2026-03` prints totals, percentages, month-over-month and budgets.",
        "`python3 -m unittest discover -s tests -t . -v` runs at least seven tests, all green.",
        "`README.md` explains setup in under twenty lines and every command in it works.",
        "`check_layers.py` prints `Layers are clean.`"
      ]
    }
  ]
});
