/* Module 11 — Databases with SQL & SQLite */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 11,
  slug: "databases",
  title: "Databases with SQL & SQLite",
  tagline: "From one JSON file to a real relational schema you can query, constrain and trust.",
  level: "Advanced",
  minutes: 200,
  summary:
    "Files stop working the moment the data matters: two writes collide, a crash leaves half a record, and answering a question means loading everything into memory. This module replaces that with SQL. You will create schemas, write queries that join and aggregate, enforce rules the database itself checks, and wrap the whole thing in a Python repository class — the layer the capstone is built on.",
  objectives: [
    "Explain what a relational database gives you that a JSON or CSV file does not.",
    "Write `CREATE TABLE`, `INSERT`, `SELECT`, `UPDATE` and `DELETE` with correct constraints.",
    "Join tables, group and filter aggregates, and read a query plan.",
    "Use parameterised queries so user input can never alter your SQL.",
    "Map rows to Python objects and hide SQL behind a repository class.",
    "Add a column to a live database without losing data."
  ],
  lessons: [
    {
      id: "11.1",
      title: "Why a database",
      about: "What files get wrong, and where SQLite fits.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Name the failure modes of storing structured data in CSV or JSON.",
        "Describe tables, rows, columns, primary keys and foreign keys.",
        "Open a SQLite database from Python and from the command line.",
        "Explain why SQLite needs no server and where it is used."
      ],
      blocks: [
        {
          type: "p",
          text: "Every program eventually stores something. A JSON file is a perfectly good place to start, and a bad place to finish. Knowing exactly *where* it stops working is what tells you when to reach for a database."
        },
        { type: "h", text: "The four ways a file betrays you" },
        {
          type: "list",
          items: [
            "**Whole-file rewrites.** Changing one field means reading the entire file, editing it in memory, and writing it all back. At 50 MB that is seconds per save, and a crash mid-write leaves a truncated file.",
            "**No concurrency.** Two processes writing the same JSON clobber each other. The last writer wins, silently.",
            "**No querying.** \"How many orders over 100 last month?\" means loading every record and filtering in Python, every time.",
            "**No rules.** Nothing stops a record with a duplicate ID, a negative price, or an order pointing at a customer who does not exist."
          ]
        },
        {
          type: "code",
          caption: "json_store.py",
          code:
`import json

def add_order(path, order):
    """Read the whole file, append, rewrite everything. O(n) per insert."""
    with open(path) as f:
        data = json.load(f)

    data.append(order)          # no uniqueness check, no validation

    with open(path, "w") as f:
        json.dump(data, f)      # a crash here truncates the file

add_order("orders.json", {"id": 4, "amount": 19.99})`
        },
        {
          type: "p",
          text: "That function is four lines and full of unstated assumptions: that the file exists, that it is valid JSON, that no other process writes it at the same time, and that `id` was not already used. A database makes those assumptions explicit and enforces them."
        },
        { type: "h", text: "The relational model in one table" },
        {
          type: "table",
          head: ["Term", "Means", "Example"],
          rows: [
            ["Table", "one kind of thing, shaped like a spreadsheet", "`orders`"],
            ["Row / record", "one instance of that thing", "order 1042"],
            ["Column / field", "one attribute, with a declared type", "`amount REAL`"],
            ["Primary key", "the column that uniquely identifies a row", "`id INTEGER PRIMARY KEY`"],
            ["Foreign key", "a column that points at another table's primary key", "`orders.customer_id`"]
          ]
        },
        {
          type: "p",
          text: "The point of splitting data into tables is to store each fact **exactly once**. A customer's name lives in `customers`, not copied into all 40 of their orders. Change the name in one place and every query sees the new value — that property is called normalisation, and it is the reason relational databases survive."
        },
        { type: "h", text: "SQLite: a database in a file" },
        {
          type: "p",
          text: "Most databases are a server process you connect to. SQLite is a **library**: the database is a single ordinary file, and your program reads and writes it directly. No daemon, no port, no user accounts, and it ships with Python. It is the most widely deployed database in the world — it is inside browsers, phones and aircraft."
        },
        {
          type: "code",
          caption: "first_db.py",
          code:
`import sqlite3

# Connecting CREATES the file if it does not exist yet.
connection = sqlite3.connect("shop.db")
cursor = connection.cursor()

cursor.execute("""
    CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL
    )
""")

cursor.execute("INSERT INTO customers (name) VALUES (?)", ("Ada",))
connection.commit()             # nothing is durable until you commit

cursor.execute("SELECT id, name FROM customers")
print(cursor.fetchall())        # [(1, 'Ada')]

connection.close()`
        },
        {
          type: "p",
          text: "Three things in that snippet are worth naming. `IF NOT EXISTS` makes the script safe to re-run. The `?` placeholder is how values enter SQL — never string formatting (lesson 11.5 shows why). And `commit()` is what makes the change permanent; forget it and the data vanishes when the connection closes."
        },
        {
          type: "callout",
          kind: "warn",
          title: "A commit you forget is a bug that hides until restart",
          text:
            "Python's `sqlite3` opens a transaction implicitly before `INSERT`/`UPDATE`/`DELETE`. Until you `commit()`, other connections cannot see your changes and a crash rolls them back. The `with connection:` form commits automatically — use it once you are past this lesson."
        },
        { type: "h", text: "Looking at the file without Python" },
        {
          type: "p",
          text: "`sqlite3` also has a command-line shell, which is the fastest way to inspect what your program actually wrote. Open the file, list the tables, and describe one:"
        },
        {
          type: "code",
          caption: "terminal",
          code:
`$ sqlite3 shop.db
sqlite> .tables
customers
sqlite> .schema customers
CREATE TABLE customers (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL
    );
sqlite> SELECT * FROM customers;
1|Ada
sqlite> .quit`
        },
        {
          type: "p",
          text: "If the shell is not installed, everything below works from Python too: `SELECT name FROM sqlite_master WHERE type = 'table'` lists the tables, and `SELECT sql FROM sqlite_master WHERE name = 'customers'` shows the original `CREATE` statement."
        },
        {
          type: "code",
          caption: "inspect.py",
          code:
`import sqlite3

with sqlite3.connect("shop.db") as connection:
    tables = connection.execute(
        "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
    ).fetchall()
    print(tables)                      # [('customers',)]

    for (name,) in tables:
        print(f"--- {name} ---")
        for row in connection.execute(f"SELECT * FROM {name}"):
            print(row)`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Use an in-memory database while learning",
          text:
            "`sqlite3.connect(\":memory:\")` gives you a throwaway database that disappears when the program ends. Every exercise in this module can use it, so you never accumulate stale `.db` files or wonder which run you are looking at."
        },
        {
          type: "p",
          text: "One caveat before you commit to SQLite for everything: it serialises writes, so one process writes at a time. That is fine for a desktop app, a CLI tool, or a single small web server, and wrong for a busy multi-user service. For this course it is exactly right, and the SQL you learn transfers unchanged to PostgreSQL."
        }
      ],
      exercises: [
        {
          title: "Create a database and prove it exists",
          difficulty: 1,
          prompt:
            "Write `create_shop.py` that creates `shop.db` with a `customers` table, inserts two rows, and prints every table name and row count. Make the script safe to run twice.",
          tasks: [
            "Use `CREATE TABLE IF NOT EXISTS` and a `UNIQUE` name so a second run does not duplicate rows.",
            "Print `(table_name, row_count)` for each table in `sqlite_master`.",
            "Close the connection at the end."
          ],
          hints: [
            "`INSERT OR IGNORE` skips rows that violate a uniqueness constraint instead of raising.",
            "Row counts come from `SELECT COUNT(*) FROM <table>` — the table name cannot be a `?` parameter."
          ],
          solution:
`import sqlite3


def setup(path="shop.db"):
    connection = sqlite3.connect(path)
    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS customers (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL UNIQUE
            )
        """)
        connection.executemany(
            "INSERT OR IGNORE INTO customers (name) VALUES (?)",
            [("Ada",), ("Grace",)],
        )
        connection.commit()

        tables = connection.execute(
            "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
        ).fetchall()

        for (name,) in tables:
            count = connection.execute(f"SELECT COUNT(*) FROM {name}").fetchone()[0]
            print(f"{name}: {count} rows")
    finally:
        connection.close()


if __name__ == "__main__":
    setup()
    setup()          # second run must not duplicate or crash`,
          explanation:
            "`INSERT OR IGNORE` plus `UNIQUE` is what makes the script idempotent — a property worth designing for in any setup script, because you *will* run it twice. Note `try/finally` around the connection: closing in `finally` is the minimum bar for not leaking handles, and `with connection:` (lesson 11.3) is the tidier version."
        },
        {
          title: "File versus row: measure the difference",
          difficulty: 2,
          prompt:
            "Create 5,000 orders in a JSON file and then in a SQLite table. Time (a) updating one order's amount and (b) counting orders above a threshold, in both stores. Report both timings side by side.",
          tasks: [
            "The JSON update must read and rewrite the whole file, as the lesson showed.",
            "The SQLite update must use a `WHERE id = ?` clause.",
            "Print a small table of the four timings."
          ],
          hints: [
            "`time.perf_counter()` around each operation; repeat once if the first run looks odd.",
            "A SQLite count uses `SELECT COUNT(*) FROM orders WHERE amount > ?`."
          ],
          solution:
`import json
import sqlite3
import time

N = 5_000
orders = [{"id": i, "amount": float(i % 200)} for i in range(N)]

with open("orders.json", "w") as f:
    json.dump(orders, f)

connection = sqlite3.connect("rates.db")
connection.execute("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, amount REAL)")
connection.execute("DELETE FROM orders")
connection.executemany("INSERT INTO orders VALUES (?, ?)", [(o["id"], o["amount"]) for o in orders])
connection.commit()

start = time.perf_counter()
with open("orders.json") as f:
    data = json.load(f)
for order in data:
    if order["id"] == N // 2:
        order["amount"] = 999.0
with open("orders.json", "w") as f:
    json.dump(data, f)
json_update = time.perf_counter() - start

start = time.perf_counter()
connection.execute("UPDATE orders SET amount = ? WHERE id = ?", (999.0, N // 2))
connection.commit()
sql_update = time.perf_counter() - start

start = time.perf_counter()
with open("orders.json") as f:
    data = json.load(f)
json_count = sum(1 for o in data if o["amount"] > 150)
json_read = time.perf_counter() - start

start = time.perf_counter()
sql_count = connection.execute("SELECT COUNT(*) FROM orders WHERE amount > ?", (150,)).fetchone()[0]
sql_read = time.perf_counter() - start

print(f"update one: json {json_update * 1000:8.2f} ms | sql {sql_update * 1000:8.2f} ms")
print(f"count:      json {json_read * 1000:8.2f} ms | sql {sql_read * 1000:8.2f} ms")
print(json_count == sql_count)`,
          explanation:
            "The JSON update is dominated by parsing and rewriting 5,000 records; the SQL update touches one row via the primary-key index. Both counts answer the same question, but SQL never builds 5,000 Python dicts. The gap widens with `N` — that is the argument, not the absolute milliseconds."
        },
        {
          title: "Design a schema on paper first",
          difficulty: 2,
          prompt:
            "For a small library app, design tables for authors, books and loans. Write the `CREATE TABLE` statements with primary and foreign keys, then explain in comments which facts are stored once and why.",
          tasks: [
            "A book belongs to one author; an author has many books.",
            "A loan connects one book to one borrower with a date out and a date back.",
            "Mark which columns are NOT NULL and which need UNIQUE."
          ],
          hints: [
            "Use `INTEGER PRIMARY KEY` for surrogate ids.",
            "`REFERENCES authors(id)` declares the foreign key; enforcement needs a PRAGMA (lesson 11.3)."
          ],
          solution:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE authors (
        id   INTEGER PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE books (
        id        INTEGER PRIMARY KEY,
        title     TEXT NOT NULL,
        author_id INTEGER NOT NULL REFERENCES authors(id),
        year      INTEGER CHECK (year BETWEEN 1400 AND 2100),
        UNIQUE (title, author_id)
    );

    CREATE TABLE loans (
        id          INTEGER PRIMARY KEY,
        book_id     INTEGER NOT NULL REFERENCES books(id),
        borrower    TEXT NOT NULL,
        borrowed_on TEXT NOT NULL,
        returned_on TEXT
    );
""")

print(connection.execute("SELECT name FROM sqlite_master WHERE type = 'table'").fetchall())
print(connection.execute("SELECT sql FROM sqlite_master WHERE name = 'books'").fetchone()[0])`,
          explanation:
            "The author's name is stored once, in `authors`; `books.author_id` is a reference, not a copy. `UNIQUE (title, author_id)` is a composite constraint — the same title by two authors is legal, the same title by one author twice is not. `returned_on` is the only nullable column, because a loan that has not been returned has no return date: `NULL` means \"unknown\", not zero."
        },
        {
          title: "Inspect an unfamiliar database",
          difficulty: 3,
          prompt:
            "Write `inspect_db.py` that takes a database path as an argument and prints, for every table: the number of rows, the column names with their types, and any foreign keys. Test it on a database you create yourself with at least three tables.",
          tasks: [
            "Use `PRAGMA table_info(<table>)` for columns and `PRAGMA foreign_key_list(<table>)` for keys.",
            "Accept the path from `sys.argv`, with a usage message and exit code 1 when missing.",
            "Print nothing but a clear report — no tracebacks for a missing file."
          ],
          hints: [
            "`PRAGMA` statements are queries: `connection.execute(\"PRAGMA table_info(books)\").fetchall()`.",
            "A database path that does not exist is created by `connect` — check `os.path.exists` first if you want to reject it."
          ],
          solution:
`import os
import sqlite3
import sys


def inspect(path):
    if not os.path.exists(path):
        print(f"no such database: {path}", file=sys.stderr)
        return 1

    connection = sqlite3.connect(path)
    try:
        tables = connection.execute(
            "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
        ).fetchall()

        for (table,) in tables:
            count = connection.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
            print(f"\\n{table}  ({count} rows)")

            for column in connection.execute(f"PRAGMA table_info({table})"):
                _, name, col_type, notnull, default, pk = column
                flags = []
                if pk:
                    flags.append("PK")
                if notnull:
                    flags.append("NOT NULL")
                print(f"  {name:<14} {col_type:<8} {' '.join(flags)}")

            for fk in connection.execute(f"PRAGMA foreign_key_list({table})"):
                print(f"  FK: {fk[3]} -> {fk[2]}.{fk[4]}")
    finally:
        connection.close()
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("usage: python3 inspect_db.py <database.db>", file=sys.stderr)
        sys.exit(1)
    sys.exit(inspect(sys.argv[1]))`,
          explanation:
            "`PRAGMA table_info` returns `(cid, name, type, notnull, dflt_value, pk)`, so unpacking all six keeps the flags readable. Note the table name is interpolated with an f-string here — unavoidable, because identifiers cannot be parameters — which is only safe because the names come from `sqlite_master`, never from a user. If a name came from input, validate it against that list first."
        }
      ],
      quiz: [
        {
          question: "Why would you not store a customer's name in every order row?",
          options: [
            "Text columns are slower than integers",
            "The same fact is duplicated, so it can disagree with itself",
            "SQLite limits a table to three columns",
            "Names are not allowed in a relational database"
          ],
          answer: 1,
          why:
            "Duplication turns one update into forty, and the moment one of them is missed the data contradicts itself. A foreign key to a `customers` table stores the name once. Speed is a secondary benefit; correctness is the reason."
        },
        {
          question: "What does `sqlite3.connect(\"shop.db\")` do when `shop.db` does not exist?",
          options: [
            "Raises `FileNotFoundError`",
            "Creates an empty database file",
            "Returns `None`",
            "Creates the file only when the first table is created"
          ],
          answer: 1,
          why:
            "`connect` creates the file immediately, which is why a typo in the filename silently gives you an empty database and a puzzling `no such table` error later. Check the path when that happens, and prefer `:memory:` in exercises."
        }
      ],
      checklist: [
        "You can list three things a JSON file cannot do that a database can.",
        "You can create a table and insert a row from Python.",
        "You know what `commit()` is for and what happens without it.",
        "You can list the tables in a database without opening a shell."
      ]
    },

    {
      id: "11.2",
      title: "SQL foundations: creating and reading",
      about: "CREATE, INSERT, SELECT, WHERE, ORDER BY and aggregates, from Python.",
      kind: "Concept + practice",
      minutes: 45,
      objectives: [
        "Create tables with sensible SQLite column types.",
        "Insert rows with placeholders and `executemany`.",
        "Filter, sort and limit with `WHERE`, `ORDER BY`, `LIMIT` and `OFFSET`.",
        "Handle `NULL` correctly, including `IS NULL` and `COALESCE`.",
        "Aggregate with `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, and read results from Python."
      ],
      blocks: [
        {
          type: "p",
          text: "SQL is a declarative language: you describe the result you want and the engine decides how to get it. Six statement types cover most of the work — and five of them are `SELECT` variants."
        },
        { type: "h", text: "CREATE TABLE and SQLite's type system" },
        {
          type: "p",
          text: "SQLite calls its types *affinities*: a column declares a preference, and SQLite converts values where it sensibly can. It will happily store the text `\"abc\"` in an INTEGER column, unlike PostgreSQL. That flexibility is convenient and means **validation is your job** — with `CHECK` constraints where possible."
        },
        {
          type: "table",
          head: ["Affinity", "Store this", "Typical Python value"],
          rows: [
            ["`INTEGER`", "whole numbers, ids, counts, years", "`int`"],
            ["`REAL`", "floats: money, measurements", "`float`"],
            ["`TEXT`", "strings, dates as ISO text", "`str`"],
            ["`BLOB`", "raw bytes: files, images", "`bytes`"],
            ["`NUMERIC`", "anything else; no conversion", "mixed"]
          ]
        },
        {
          type: "p",
          text: "For money, `REAL` is a floating-point type and will produce `0.1 + 0.2 != 0.3` problems. Two honest options: store integer **pence** in an INTEGER column, or store a decimal string in TEXT. This course uses `REAL` for simplicity and notes where it would bite."
        },
        {
          type: "code",
          caption: "schema.sql",
          code:
`CREATE TABLE IF NOT EXISTS customers (
    id    INTEGER PRIMARY KEY,
    name  TEXT    NOT NULL,
    email TEXT    NOT NULL UNIQUE,
    city  TEXT
);

CREATE TABLE IF NOT EXISTS products (
    id    INTEGER PRIMARY KEY,
    name  TEXT    NOT NULL,
    price REAL    NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
    id          INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    ordered_on  TEXT    NOT NULL,
    status      TEXT    NOT NULL DEFAULT 'new'
);`
        },
        {
          type: "p",
          text: "`PRIMARY KEY` on an INTEGER column makes it an alias for SQLite's internal rowid, so ids are generated for you when you omit the column. Everything else is a deliberate declaration of what must be true."
        },
        { type: "h", text: "INSERT with placeholders" },
        {
          type: "code",
          caption: "insert.py",
          code:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript(open("schema.sql").read())

# One row: a tuple of values, in column order given explicitly.
connection.execute(
    "INSERT INTO customers (name, email, city) VALUES (?, ?, ?)",
    ("Ada Lovelace", "ada@example.com", "London"),
)

# Many rows at once: a list of tuples. Much faster than a loop of execute().
rows = [
    ("Grace Hopper", "grace@example.com", "New York"),
    ("Alan Turing", "alan@example.com", "London"),
    ("Barbara Liskov", "barbara@example.com", None),
]
connection.executemany(
    "INSERT INTO customers (name, email, city) VALUES (?, ?, ?)", rows
)
connection.commit()

print(connection.execute("SELECT COUNT(*) FROM customers").fetchone())   # (4,)`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "`execute` takes a tuple, not a list of arguments",
          text:
            "`cursor.execute(sql, \"Ada\")` iterates the *string*, binding one character per placeholder — and raises `ProgrammingError` if the counts differ. For a single value always write `(value,)` with the trailing comma. That comma is the most common cause of a bewildering `Incorrect number of bindings supplied`."
        },
        { type: "h", text: "SELECT: filtering, ordering, limiting" },
        {
          type: "code",
          caption: "select.py",
          code:
`# All columns, all rows
print(connection.execute("SELECT * FROM customers").fetchall())

# Specific columns, filtered
print(connection.execute(
    "SELECT name, city FROM customers WHERE city = ?", ("London",)
).fetchall())

# Sort descending, then take the first two
print(connection.execute(
    "SELECT name FROM customers ORDER BY name DESC LIMIT 2"
).fetchall())

# Pagination: page 2 with 2 per page
print(connection.execute(
    "SELECT name FROM customers ORDER BY name LIMIT 2 OFFSET 2"
).fetchall())

# Rows as dictionaries instead of tuples
connection.row_factory = sqlite3.Row
row = connection.execute("SELECT * FROM customers WHERE id = 1").fetchone()
print(dict(row))        # {'id': 1, 'name': 'Ada Lovelace', ...}`
        },
        {
          type: "table",
          head: ["Operator", "Example", "Note"],
          rows: [
            ["`=`", "`WHERE city = 'London'`", "One equals sign, not two"],
            ["`<>` / `!=`", "`WHERE status <> 'done'`", "Both accepted"],
            ["`LIKE`", "`WHERE name LIKE 'A%'`", "`%` any run, `_` one char"],
            ["`IN`", "`WHERE city IN ('London','Paris')`", "Shorter than many ORs"],
            ["`BETWEEN`", "`WHERE price BETWEEN 5 AND 20`", "Inclusive both ends"],
            ["`IS NULL`", "`WHERE city IS NULL`", "`= NULL` never matches"]
          ]
        },
        {
          type: "p",
          text: "`ORDER BY name LIMIT 2 OFFSET 2` is how every \"page 2\" in every application works. Without `ORDER BY`, row order is unspecified — it may look stable for months and then change when an index is added, so always sort explicitly when order matters."
        },
        { type: "h", text: "NULL is not zero and not empty" },
        {
          type: "code",
          caption: "nulls.py",
          code:
`# Wrong: = NULL compares against an unknown, so it is never true.
print(connection.execute("SELECT name FROM customers WHERE city = NULL").fetchall())   # []

# Right:
print(connection.execute("SELECT name FROM customers WHERE city IS NULL").fetchall())

# Give a default for display without changing stored data.
print(connection.execute(
    "SELECT name, COALESCE(city, 'unknown') AS city FROM customers"
).fetchall())

# NULL is ignored by most aggregates, which is usually what you want.
print(connection.execute("SELECT COUNT(*), COUNT(city) FROM customers").fetchone())`
        },
        {
          type: "p",
          text: "`COUNT(*)` counts rows, `COUNT(city)` counts non-NULL values — a difference that silently changes a report's denominator. `AVG` also ignores NULLs, so an average over a sparse column can be computed over far fewer rows than you expect."
        },
        { type: "h", text: "Aggregates" },
        {
          type: "code",
          caption: "aggregates.py",
          code:
`print(connection.execute("""
    SELECT COUNT(*)      AS n,
           MIN(price)    AS cheapest,
           MAX(price)    AS dearest,
           ROUND(AVG(price), 2) AS mean
    FROM products
""").fetchone())

# Conditional counting with SUM of a boolean expression
print(connection.execute("""
    SELECT SUM(stock = 0) AS out_of_stock,
           SUM(stock > 0) AS in_stock
    FROM products
""").fetchone())`
        },
        {
          type: "p",
          text: "`SUM(stock = 0)` works because a comparison evaluates to 1 or 0 in SQLite. It is a compact way to build a dashboard query, though `COUNT(*) FILTER (WHERE stock = 0)` is the standard SQL spelling and also works in recent SQLite."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Read results with a row factory, not by index",
          text:
            "`row[3]` breaks the moment someone reorders the SELECT list. Set `connection.row_factory = sqlite3.Row` once and use `row[\"price\"]`, or unpack explicitly with named variables. Column order is not a contract; names are."
        }
      ],
      exercises: [
        {
          title: "Build and populate a store",
          difficulty: 1,
          prompt:
            "Create an in-memory database with `customers`, `products` and `orders` tables, insert at least four rows in each, and print every table's contents. Use `executemany` for the bulk inserts.",
          tasks: [
            "Include one customer with a NULL city and one product with zero stock.",
            "Use explicit column lists in every INSERT.",
            "Print `SELECT *` results with a row factory so columns are labelled."
          ],
          hints: [
            "`connection.executescript` runs several statements separated by semicolons.",
            "For orders, reference real `customer_id` values that exist."
          ],
          solution:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.row_factory = sqlite3.Row
connection.executescript("""
    CREATE TABLE customers (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE, city TEXT
    );
    CREATE TABLE products (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL,
        price REAL NOT NULL CHECK (price >= 0),
        stock INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE orders (
        id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id),
        product_id INTEGER NOT NULL REFERENCES products(id),
        quantity INTEGER NOT NULL DEFAULT 1,
        ordered_on TEXT NOT NULL
    );
""")

connection.executemany(
    "INSERT INTO customers (name, email, city) VALUES (?, ?, ?)",
    [
        ("Ada Lovelace", "ada@example.com", "London"),
        ("Grace Hopper", "grace@example.com", "New York"),
        ("Alan Turing", "alan@example.com", "London"),
        ("Barbara Liskov", "barbara@example.com", None),
    ],
)
connection.executemany(
    "INSERT INTO products (name, price, stock) VALUES (?, ?, ?)",
    [("Keyboard", 45.0, 12), ("Mouse", 19.5, 0), ("Monitor", 180.0, 4), ("Cable", 4.25, 200)],
)
connection.executemany(
    "INSERT INTO orders (customer_id, product_id, quantity, ordered_on) VALUES (?, ?, ?, ?)",
    [(1, 1, 2, "2026-01-04"), (1, 3, 1, "2026-01-05"), (2, 2, 3, "2026-01-07"), (3, 4, 10, "2026-01-09")],
)
connection.commit()

for table in ("customers", "products", "orders"):
    print(f"--- {table} ---")
    for row in connection.execute(f"SELECT * FROM {table}"):
        print(dict(row))`,
          explanation:
            "The row factory turns each row into a mapping, so `dict(row)` prints names instead of anonymous positions. Note the orders reference existing customer and product ids — with foreign keys enforced (lesson 11.3) an invented id would be rejected, which is exactly the protection a file-based store cannot give you."
        },
        {
          title: "Six queries, one table",
          difficulty: 2,
          prompt:
            "Against a `products` table, write queries for: all rows sorted by price descending; the three cheapest in stock; everything between 10 and 100; names containing 'board'; a count of out-of-stock items; and the average price rounded to two decimals.",
          tasks: [
            "Use `ORDER BY`, `LIMIT`, `BETWEEN`, `LIKE`, `COUNT` and `ROUND(AVG(...))`.",
            "Print each query with a label so the output is readable.",
            "Include the `CREATE TABLE` and data so the file runs alone."
          ],
          hints: [
            "`LIKE '%board%'` matches anywhere in the string.",
            "Out of stock means `stock = 0`, not `stock IS NULL`."
          ],
          solution:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE products (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL,
        price REAL NOT NULL, stock INTEGER NOT NULL DEFAULT 0
    );
""")
connection.executemany(
    "INSERT INTO products (name, price, stock) VALUES (?, ?, ?)",
    [("Keyboard", 45.0, 12), ("Mouse", 19.5, 0), ("Monitor", 180.0, 4),
     ("Cable", 4.25, 200), ("Keyboard cover", 12.0, 0), ("Laptop stand", 60.0, 7)],
)
connection.commit()

queries = {
    "all by price desc": "SELECT name, price FROM products ORDER BY price DESC",
    "three cheapest in stock": "SELECT name, price FROM products WHERE stock > 0 ORDER BY price LIMIT 3",
    "price 10 to 100": "SELECT name, price FROM products WHERE price BETWEEN 10 AND 100 ORDER BY price",
    "name like board": "SELECT name FROM products WHERE name LIKE '%board%'",
    "out of stock count": "SELECT COUNT(*) AS n FROM products WHERE stock = 0",
    "average price": "SELECT ROUND(AVG(price), 2) AS avg_price FROM products",
}

for label, sql in queries.items():
    rows = connection.execute(sql).fetchall()
    print(f"{label}: {rows}")`,
          explanation:
            "`BETWEEN` is inclusive at both ends, so a product priced exactly 10 or 100 appears — worth testing, because off-by-one expectations are common. `LIKE` is case-insensitive for ASCII in SQLite by default, which surprises people coming from PostgreSQL; do not rely on either behaviour across engines."
        },
        {
          title: "Find the NULL bug",
          difficulty: 2,
          prompt:
            "This report is supposed to list customers with no city recorded, then total sales per customer. It returns nothing for the first query and an average that looks too high. Fix both queries.",
          tasks: [
            "Replace `= NULL` with the correct predicate.",
            "Explain why `AVG` over a nullable column can mislead.",
            "Show both the raw count and the non-null count side by side."
          ],
          hints: [
            "`NULL = NULL` evaluates to NULL, which is not true, so no row matches.",
            "`COUNT(column)` skips NULLs while `COUNT(*)` does not."
          ],
          starter:
`missing = connection.execute(
    "SELECT name FROM customers WHERE city = NULL"
).fetchall()

stats = connection.execute(
    "SELECT AVG(price) AS mean, COUNT(price) AS n FROM products"
).fetchone()`,
          solution:
`missing = connection.execute(
    "SELECT name FROM customers WHERE city IS NULL"
).fetchall()
print("no city:", missing)

stats = connection.execute("""
    SELECT COUNT(*)          AS rows_total,
           COUNT(price)      AS price_values,
           ROUND(AVG(price), 2) AS mean_of_non_null
    FROM products
""").fetchone()
print("stats:", stats)

# COUNT(*) counts rows; COUNT(price) skips NULL prices.
# AVG divides by the non-NULL count, so if a third of prices are NULL
# the mean is computed over two thirds of the table — and COUNT(*) is the
# only way to notice.`,
          explanation:
            "`= NULL` is never true because NULL means unknown, so the comparison is unknown too — the query returns an empty set with no error. The aggregate issue is subtler: `AVG` silently divides by the non-NULL count, so a sparse column gives a statistically different answer than the one you probably meant."
        },
        {
          title: "A paginated, filtered listing",
          difficulty: 3,
          prompt:
            "Write `page(connection, city=None, page=1, per_page=3)` that returns `(rows, total_pages)` from `customers`, filtering by city when given, sorting by name, and paginating with LIMIT/OFFSET. Print three pages to prove the boundaries are right.",
          tasks: [
            "Compute the total row count with the same filter, then `ceil(total / per_page)`.",
            "Never interpolate the city value into the SQL string.",
            "Handle `page` values below 1 and above the last page without raising."
          ],
          hints: [
            "Build the WHERE clause and the parameter list together, then reuse both for the count query.",
            "`math.ceil` or `-(-total // per_page)` gives the page count."
          ],
          solution:
`import math
import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);
""")
connection.executemany(
    "INSERT INTO customers (name, city) VALUES (?, ?)",
    [("Ada", "London"), ("Grace", "New York"), ("Alan", "London"),
     ("Barbara", "Boston"), ("Edsger", "London"), ("Donald", "Boston"),
     ("Margaret", "New York")],
)
connection.commit()


def page(connection, city=None, page=1, per_page=3):
    where = ""
    params = []
    if city is not None:
        where = " WHERE city = ?"
        params.append(city)

    total = connection.execute(
        "SELECT COUNT(*) FROM customers" + where, params
    ).fetchone()[0]
    total_pages = max(1, math.ceil(total / per_page))
    page = max(1, min(page, total_pages))

    rows = connection.execute(
        "SELECT id, name, city FROM customers" + where +
        " ORDER BY name LIMIT ? OFFSET ?",
        params + [per_page, (page - 1) * per_page],
    ).fetchall()
    return rows, total_pages


for p in (1, 2, 3, 99):
    rows, pages = page(connection, city="London", page=p)
    print(f"page {p}/{pages}: {[r[1] for r in rows]}")
print(page(connection, page=1, per_page=3)[1])     # 3 pages overall`,
          explanation:
            "The filter string is built from a *fixed* fragment with a `?`, never from the user's value, so injection is impossible. Clamping the page number is what stops `OFFSET -3` or an empty final page; computing `total_pages` with the same WHERE clause is what keeps the count consistent with the rows. Note the parameters are a list, appended to in the same order the placeholders appear."
        }
      ],
      quiz: [
        {
          question: "Which query returns customers whose city is unknown?",
          options: [
            "`SELECT * FROM customers WHERE city = NULL`",
            "`SELECT * FROM customers WHERE city IS NULL`",
            "`SELECT * FROM customers WHERE city = ''`",
            "`SELECT * FROM customers WHERE NOT city`"
          ],
          answer: 1,
          why:
            "`= NULL` evaluates to unknown for every row, so it matches nothing — a silent empty result. `IS NULL` is the dedicated predicate. An empty string is a *different* problem: it is a known value that happens to be empty."
        },
        {
          question: "What does `SELECT COUNT(city)` return that `COUNT(*)` does not?",
          options: [
            "The number of distinct cities",
            "The number of rows where city is not NULL",
            "The number of characters in city",
            "The number of tables named city"
          ],
          answer: 1,
          why:
            "All aggregates except `COUNT(*)` ignore NULLs. The tempting wrong answer is distinct values — that needs `COUNT(DISTINCT city)`. The difference matters whenever a report's denominator comes from a sparse column."
        }
      ],
      checklist: [
        "You can write `CREATE TABLE` with PK, NOT NULL, UNIQUE, DEFAULT and CHECK.",
        "You insert with `?` placeholders and know why `(value,)` needs the comma.",
        "You can filter, sort and paginate a query.",
        "You know `IS NULL` is not `= NULL`."
      ]
    },

    {
      id: "11.3",
      title: "Changing data and enforcing rules",
      about: "UPDATE, DELETE, constraints, foreign keys and transactions.",
      kind: "Concept + practice",
      minutes: 40,
      objectives: [
        "Update and delete rows safely, checking `rowcount` first.",
        "Choose the right constraint for each rule you need enforced.",
        "Turn on foreign-key enforcement and use `ON DELETE CASCADE` deliberately.",
        "Wrap multi-step changes in a transaction and roll back on error."
      ],
      blocks: [
        {
          type: "p",
          text: "Inserting data is the easy half. Changing it is where data gets destroyed, and a database's job is to make destruction hard: constraints refuse bad rows, and transactions make multi-step changes all-or-nothing."
        },
        { type: "h", text: "UPDATE, and the WHERE you will forget once" },
        {
          type: "code",
          caption: "update.py",
          code:
`cursor = connection.execute(
    "UPDATE products SET price = ? WHERE name = ?",
    (49.99, "Keyboard"),
)
print(cursor.rowcount)          # 1  -- how many rows matched

connection.commit()

# Check before you commit when the WHERE is even slightly unusual:
cursor = connection.execute("UPDATE products SET stock = 0 WHERE id = ?", (2,))
if cursor.rowcount == 0:
    print("warning: no product with id 2")
    connection.rollback()
else:
    connection.commit()`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "`UPDATE products SET price = 0` with no WHERE updates every row",
          text:
            "SQL does not ask for confirmation. `rowcount` tells you how many rows were affected *before* you commit, which is why the pattern above checks it. Some teams put `WHERE id = ?` on every statement and never use a broad UPDATE outside a migration."
        },
        {
          type: "p",
          text: "You can also use `RETURNING` to see what changed in one round trip, which SQLite supports from 3.35: `UPDATE products SET price = price * 1.1 WHERE stock = 0 RETURNING id, price`."
        },
        { type: "h", text: "DELETE" },
        {
          type: "code",
          caption: "delete.py",
          code:
`cursor = connection.execute("DELETE FROM orders WHERE ordered_on < ?", ("2025-01-01",))
print(f"deleted {cursor.rowcount} rows")
connection.commit()

# Soft delete: keep the row, mark it gone. Preferred when history matters.
connection.execute("ALTER TABLE products ADD COLUMN archived INTEGER NOT NULL DEFAULT 0")
connection.execute("UPDATE products SET archived = 1 WHERE stock = 0")
connection.commit()
print(connection.execute("SELECT name FROM products WHERE archived = 0").fetchall())`
        },
        {
          type: "p",
          text: "A soft delete is a normal column plus a `WHERE archived = 0` on every read. It is more work and worth it whenever someone will later ask \"what happened to that order?\" — which is always."
        },
        { type: "h", text: "Constraints: rules the database enforces" },
        {
          type: "table",
          head: ["Constraint", "Guarantee", "On violation"],
          rows: [
            ["`PRIMARY KEY`", "unique, non-NULL identifier", "`IntegrityError`"],
            ["`UNIQUE`", "no duplicate values in the column (or tuple)", "`IntegrityError`"],
            ["`NOT NULL`", "a value must be supplied", "`IntegrityError`"],
            ["`DEFAULT`", "a value is filled in when omitted", "never fails"],
            ["`CHECK (expr)`", "the expression must be true or NULL", "`IntegrityError`"],
            ["`REFERENCES`", "the value exists in the parent table", "`IntegrityError` (if enabled)"]
          ]
        },
        {
          type: "code",
          caption: "constraints.py",
          code:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE products (
        id    INTEGER PRIMARY KEY,
        name  TEXT    NOT NULL,
        price REAL    NOT NULL CHECK (price >= 0),
        stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
    );
""")

connection.execute("INSERT INTO products (name, price) VALUES (?, ?)", ("Mouse", 19.5))
print(connection.execute("SELECT * FROM products").fetchall())   # (1, 'Mouse', 19.5, 0)

for sql, params in [
    ("INSERT INTO products (name, price) VALUES (?, ?)", ("Bad", -1)),
    ("INSERT INTO products (price) VALUES (?)", (10.0,)),
]:
    try:
        connection.execute(sql, params)
    except sqlite3.IntegrityError as exc:
        print("rejected:", exc)`
        },
        {
          type: "p",
          text: "`DEFAULT 0` is why the first insert succeeded with only two values: the stock column filled itself in. The two rejected inserts raised `IntegrityError` — catch it when you want a friendly message, and let it propagate when a violation means a bug in your code."
        },
        { type: "h", text: "Foreign keys are off by default" },
        {
          type: "callout",
          kind: "warn",
          title: "`PRAGMA foreign_keys = ON` is per connection",
          text:
            "SQLite disables foreign-key enforcement by default for historical compatibility. Declaring `REFERENCES` does nothing until you turn it on — and the setting is not stored in the file, so **every** connection must set it, immediately after `connect`."
        },
        {
          type: "code",
          caption: "foreign_keys.py",
          code:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.execute("PRAGMA foreign_keys = ON")      # must be per connection

connection.executescript("""
    CREATE TABLE customers (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL
    );
    CREATE TABLE orders (
        id INTEGER PRIMARY KEY,
        customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        amount REAL NOT NULL
    );
""")

connection.execute("INSERT INTO customers (name) VALUES ('Ada')")
connection.execute("INSERT INTO orders (customer_id, amount) VALUES (1, 20.0)")
connection.commit()

try:
    connection.execute("INSERT INTO orders (customer_id, amount) VALUES (99, 5.0)")
except sqlite3.IntegrityError as exc:
    print("no such customer:", exc)

connection.execute("DELETE FROM customers WHERE id = 1")
print(connection.execute("SELECT COUNT(*) FROM orders").fetchone())   # (0,)`
        },
        {
          type: "p",
          text: "`ON DELETE CASCADE` means deleting the parent deletes its children: right for orders belonging to a deleted customer, wrong for financial records you must retain. The alternatives are `ON DELETE RESTRICT` (refuse the delete) and `ON DELETE SET NULL` (orphan the child deliberately), and the choice is a business decision, not a technical one."
        },
        { type: "h", text: "Transactions: all or nothing" },
        {
          type: "p",
          text: "A transfer moves money from one account to another: two UPDATEs that must both happen. If the process dies between them, the money has vanished. A transaction makes the pair atomic — either both are visible or neither is."
        },
        {
          type: "code",
          caption: "transfer.py",
          code:
`def transfer(connection, from_id, to_id, amount):
    """Move money atomically. Raises ValueError if funds are short."""
    try:
        with connection:                 # commits on success, rolls back on error
            row = connection.execute(
                "SELECT balance FROM accounts WHERE id = ?", (from_id,)
            ).fetchone()
            if row is None:
                raise ValueError(f"no account {from_id}")
            if row[0] < amount:
                raise ValueError("insufficient funds")

            connection.execute(
                "UPDATE accounts SET balance = balance - ? WHERE id = ?", (amount, from_id)
            )
            connection.execute(
                "UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, to_id)
            )
    except ValueError:
        raise                            # already rolled back by the context manager

def balances(connection):
    return connection.execute("SELECT id, balance FROM accounts ORDER BY id").fetchall()`
        },
        {
          type: "p",
          text: "`with connection:` is the whole transaction idiom: it commits if the block completes and rolls back if any exception escapes. It is *not* the same as `with connection.cursor()` and it does not close the connection. Combine it with `try/finally` around the connection's lifetime."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Transactions are also a speed tool",
          text:
            "Every commit forces a disk flush. Inserting 10,000 rows inside one transaction can be ten to a hundred times faster than committing each row, because the flush happens once. This is the single biggest SQLite performance lever in ordinary code."
        }
      ],
      exercises: [
        {
          title: "Safe update with a row-count guard",
          difficulty: 1,
          prompt:
            "Write `set_price(connection, product_id, new_price)` that refuses negative prices, updates only the matching row, and raises `ValueError` when the id does not exist. Prove all three cases.",
          tasks: [
            "Validate the price before touching the database.",
            "Check `cursor.rowcount` and raise if it is zero.",
            "Commit only when the update actually happened."
          ],
          hints: [
            "`rowcount` is set by `execute` for UPDATE/DELETE/INSERT.",
            "A `CHECK` constraint would also reject a negative price — belt and braces is fine here."
          ],
          solution:
`import sqlite3


def set_price(connection, product_id, new_price):
    if new_price < 0:
        raise ValueError("price cannot be negative")

    cursor = connection.execute(
        "UPDATE products SET price = ? WHERE id = ?", (new_price, product_id)
    )
    if cursor.rowcount == 0:
        connection.rollback()
        raise ValueError(f"no product with id {product_id}")

    connection.commit()
    return cursor.rowcount


connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE products (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL,
        price REAL NOT NULL CHECK (price >= 0)
    );
""")
connection.execute("INSERT INTO products (name, price) VALUES ('Mouse', 19.5)")

print(set_price(connection, 1, 24.0))       # 1

try:
    set_price(connection, 99, 5.0)          # id does not exist
except ValueError as exc:
    print("refused:", exc)

try:
    set_price(connection, 1, -3)            # invalid price
except ValueError as exc:
    print("refused:", exc)

print(connection.execute("SELECT price FROM products WHERE id = 1").fetchone())`,
          explanation:
            "Checking `rowcount` is what distinguishes \"the update worked\" from \"the update matched nothing and reported success\" — the second is how features quietly stop working. Calling `rollback()` before raising keeps the connection's transaction state clean, so the next operation does not inherit a half-open transaction."
        },
        {
          title: "Add constraints and watch them work",
          difficulty: 2,
          prompt:
            "Create a `members` table with a UNIQUE email, a NOT NULL name, and a CHECK that age is between 0 and 130. Attempt six inserts — three valid, three violating different rules — and print the exact error message for each failure.",
          tasks: [
            "Catch `sqlite3.IntegrityError` and print `type(exc).__name__` plus the message.",
            "Include one insert that omits a column with a DEFAULT value.",
            "Confirm the three valid rows are present at the end."
          ],
          hints: [
            "The error message names the failed constraint, e.g. `UNIQUE constraint failed: members.email`.",
            "A NULL age passes a CHECK constraint, because NULL makes the expression unknown — decide whether that is acceptable."
          ],
          solution:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE members (
        id    INTEGER PRIMARY KEY,
        name  TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        age   INTEGER CHECK (age BETWEEN 0 AND 130),
        joined TEXT NOT NULL DEFAULT '2026-01-01'
    );
""")

attempts = [
    ("Ada", "ada@example.com", 36),        # ok
    ("Grace", "grace@example.com", 45),    # ok
    ("Alan", "alan@example.com", 41),      # ok
    ("Ada Again", "ada@example.com", 30),  # duplicate email
    (None, "noname@example.com", 22),      # NOT NULL name
    ("Time Traveller", "future@example.com", 500),   # CHECK age
]

for name, email, age in attempts:
    try:
        connection.execute(
            "INSERT INTO members (name, email, age) VALUES (?, ?, ?)", (name, email, age)
        )
        print("inserted", email)
    except sqlite3.IntegrityError as exc:
        print(f"rejected {email}: {type(exc).__name__}: {exc}")

connection.commit()
print(connection.execute("SELECT COUNT(*) FROM members").fetchone())
print(connection.execute("SELECT joined FROM members WHERE id = 1").fetchone())`,
          explanation:
            "The messages name the exact constraint — `UNIQUE constraint failed: members.email`, `NOT NULL constraint failed: members.name` — which is why you should read them rather than showing a generic \"invalid input\". The failed inserts did not abort the transaction, so the successful ones still committed; a single violation is not a reason to lose the batch."
        },
        {
          title: "Cascade, restrict, or orphan",
          difficulty: 2,
          prompt:
            "Create `customers` and `orders` with three different foreign-key behaviours — CASCADE, RESTRICT and SET NULL — in three separate order tables. Delete a customer with orders and describe what each table did.",
          tasks: [
            "Enable `PRAGMA foreign_keys = ON` before creating the tables.",
            "Insert one customer with one order in each table, then delete the customer.",
            "Print the row count of each table afterwards."
          ],
          hints: [
            "`ON DELETE SET NULL` requires the column to be nullable.",
            "RESTRICT raises `IntegrityError`, so wrap the delete and catch it."
          ],
          solution:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.execute("PRAGMA foreign_keys = ON")
connection.executescript("""
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE orders_cascade (
        id INTEGER PRIMARY KEY,
        customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE
    );
    CREATE TABLE orders_restrict (
        id INTEGER PRIMARY KEY,
        customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT
    );
    CREATE TABLE orders_setnull (
        id INTEGER PRIMARY KEY,
        customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL
    );
""")

connection.execute("INSERT INTO customers (name) VALUES ('Ada')")
for table in ("orders_cascade", "orders_restrict", "orders_setnull"):
    connection.execute(f"INSERT INTO {table} (customer_id) VALUES (1)")
connection.commit()

try:
    connection.execute("DELETE FROM customers WHERE id = 1")
    print("delete succeeded")
except sqlite3.IntegrityError as exc:
    print(f"RESTRICT blocked the delete: {exc}")

# Remove the blocking row, then try again so cascade and set-null can run.
connection.execute("DELETE FROM orders_restrict")
connection.execute("DELETE FROM customers WHERE id = 1")
connection.commit()

for table in ("orders_cascade", "orders_restrict", "orders_setnull"):
    print(table, connection.execute(f"SELECT customer_id FROM {table}").fetchall())`,
          explanation:
            "CASCADE removed the order, RESTRICT raised before anything changed, and SET NULL left the row with `customer_id = NULL` — an order that survives but no longer knows whose it was. That last state is usually worse than deleting: pick SET NULL only when a record genuinely outlives its parent, such as an audit log."
        },
        {
          title: "Make a transfer atomic",
          difficulty: 3,
          prompt:
            "Implement `transfer` with two accounts, then prove it is atomic: force a failure after the debit and confirm both balances are unchanged. Finally, show the speed difference between committing 1,000 inserts once versus 1,000 times.",
          tasks: [
            "Use `with connection:` so an exception rolls back automatically.",
            "Force the failure by raising `ValueError` after the first UPDATE.",
            "Time 1,000 inserts with a commit each, then 1,000 inside one transaction."
          ],
          hints: [
            "Roll back by raising inside the `with` block — do not commit first.",
            "Use `time.perf_counter()` and print milliseconds for both."
          ],
          solution:
`import sqlite3
import time

connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL NOT NULL CHECK (balance >= 0));
    CREATE TABLE log (id INTEGER PRIMARY KEY, note TEXT NOT NULL);
""")
connection.executemany("INSERT INTO accounts (id, balance) VALUES (?, ?)", [(1, 100.0), (2, 50.0)])
connection.commit()


def transfer(connection, from_id, to_id, amount, fail_after_debit=False):
    with connection:                       # commits, or rolls back on exception
        connection.execute(
            "UPDATE accounts SET balance = balance - ? WHERE id = ?", (amount, from_id)
        )
        if fail_after_debit:
            raise RuntimeError("simulated crash")
        connection.execute(
            "UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, to_id)
        )


def balances():
    return connection.execute("SELECT id, balance FROM accounts ORDER BY id").fetchall()


print("before:", balances())
try:
    transfer(connection, 1, 2, 25.0, fail_after_debit=True)
except RuntimeError as exc:
    print("failed:", exc)
print("after failure:", balances())        # unchanged: (1, 100.0), (2, 50.0)

transfer(connection, 1, 2, 25.0)
print("after success:", balances())        # (1, 75.0), (2, 75.0)

start = time.perf_counter()
for i in range(1000):
    connection.execute("INSERT INTO log (note) VALUES (?)", (f"row {i}",))
    connection.commit()
per_row = time.perf_counter() - start

start = time.perf_counter()
with connection:
    for i in range(1000):
        connection.execute("INSERT INTO log (note) VALUES (?)", (f"bulk {i}",))
bulk = time.perf_counter() - start

print(f"commit each: {per_row * 1000:.1f} ms | one transaction: {bulk * 1000:.1f} ms")`,
          explanation:
            "The failure case is the proof: the debit ran, then the exception caused the context manager to roll back, so neither balance moved. The timing half shows the other face of transactions — every commit forces a flush, so batching turns 1,000 flushes into one. Note the amounts are valid under the `CHECK (balance >= 0)` constraint; a transfer larger than the balance would raise `IntegrityError` and roll back too."
        }
      ],
      quiz: [
        {
          question: "You run `DELETE FROM orders` with no WHERE clause inside a transaction. What should you do?",
          options: [
            "Nothing, the transaction protects you",
            "Check `rowcount`, and `rollback()` if it is not the number you intended",
            "Run `commit()` immediately to make it durable",
            "Re-run it with `ON DELETE CASCADE`"
          ],
          answer: 1,
          why:
            "A transaction only helps if you *stop* before committing — it is a window to inspect, not a safety net that decides for you. `rowcount` is how you notice that you just deleted every order in the table. Committing first makes the mistake permanent."
        },
        {
          question: "You declared `REFERENCES customers(id)` but inserting an order with `customer_id = 999` succeeds. Why?",
          options: [
            "The parent table is empty",
            "Foreign-key enforcement is off for this connection",
            "SQLite only checks foreign keys on SELECT",
            "The column needs an explicit index"
          ],
          answer: 1,
          why:
            "SQLite disables foreign keys by default, and the setting is per connection, not stored in the file. `PRAGMA foreign_keys = ON` right after `connect` fixes it. This is the single most common \"my constraint does nothing\" surprise in SQLite."
        }
      ],
      checklist: [
        "You check `rowcount` before committing an UPDATE or DELETE.",
        "You can name four constraints and what each prevents.",
        "You enable foreign keys on every connection, and know what CASCADE does.",
        "You can explain why `with connection:` is not `with connection.cursor()`."
      ]
    },

    {
      id: "11.4",
      title: "Querying relationships",
      about: "Joins, grouping, subqueries, and what an index actually buys.",
      kind: "Workshop",
      minutes: 40,
      objectives: [
        "Join two and three tables and explain what each join keeps.",
        "Aggregate with `GROUP BY` and filter groups with `HAVING`.",
        "Use a subquery or `IN` where a join would be awkward.",
        "Decide when an index is worth its write cost, and read `EXPLAIN QUERY PLAN`."
      ],
      blocks: [
        {
          type: "p",
          text: "Normalisation scatters facts across tables, and joins put them back together. This is the part of SQL that feels like a superpower once it clicks: one query, several tables, one answer."
        },
        { type: "h", text: "INNER JOIN: only matching pairs" },
        {
          type: "code",
          caption: "inner_join.py",
          code:
`rows = connection.execute("""
    SELECT o.id, c.name, o.amount
    FROM orders AS o
    JOIN customers AS c ON c.id = o.customer_id
    ORDER BY o.id
""").fetchall()

for order_id, name, amount in rows:
    print(f"{order_id}: {name} paid {amount:.2f}")`
        },
        {
          type: "p",
          text: "`JOIN` on its own means `INNER JOIN`. Think of it as: take every pair of rows from both tables where the `ON` condition holds, then project the columns you asked for. An order with a `customer_id` that matches no customer disappears from the result — silently, which is why the next section matters."
        },
        { type: "h", text: "LEFT JOIN: keep the unmatched left rows" },
        {
          type: "table",
          head: ["Join", "Keeps", "Use when"],
          rows: [
            ["`INNER JOIN`", "only rows with a match on both sides", "you need complete pairs"],
            ["`LEFT JOIN`", "all left rows, NULLs where the right is missing", "a customer with zero orders must still appear"],
            ["`RIGHT JOIN`", "all right rows (SQLite supports it from 3.39)", "rarely needed; swap the tables"],
            ["`CROSS JOIN`", "every combination", "generating a calendar grid, deliberately"]
          ]
        },
        {
          type: "code",
          caption: "left_join.py",
          code:
`rows = connection.execute("""
    SELECT c.name, COUNT(o.id) AS orders, COALESCE(SUM(o.amount), 0) AS total
    FROM customers AS c
    LEFT JOIN orders AS o ON o.customer_id = c.id
    GROUP BY c.id, c.name
    ORDER BY total DESC
""").fetchall()

for name, count, total in rows:
    print(f"{name:<12} {count} orders  {total:.2f}")`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "`COUNT(*)` in a LEFT JOIN counts the phantom row",
          text:
            "A customer with no orders produces one row with all order columns NULL, so `COUNT(*)` reports 1. `COUNT(o.id)` reports 0, because aggregates skip NULLs. Getting this wrong inflates every \"customers with no orders\" report by one per customer."
        },
        { type: "h", text: "Three tables, one query" },
        {
          type: "code",
          caption: "three_tables.py",
          code:
`rows = connection.execute("""
    SELECT c.name, p.name AS product, oi.quantity, oi.quantity * p.price AS line_total
    FROM order_items AS oi
    JOIN orders   AS o ON o.id = oi.order_id
    JOIN products AS p ON p.id = oi.product_id
    JOIN customers AS c ON c.id = o.customer_id
    WHERE o.ordered_on >= ?
    ORDER BY line_total DESC
""", ("2026-01-01",)).fetchall()`
        },
        {
          type: "p"
          ,
          text: "Read a multi-join from the `FROM` clause outward: start with the most specific table (the line item), then walk up its foreign keys to the order, the product and the customer. Each join adds columns, never rows — unless the relationship is one-to-many, in which case it multiplies, and that is how accidental row duplication happens."
        },
        { type: "h", text: "GROUP BY and HAVING" },
        {
          type: "code",
          caption: "group_by.py",
          code:
`# One row per customer, with aggregates over their orders
print(connection.execute("""
    SELECT c.id, c.name, COUNT(o.id) AS n, ROUND(SUM(o.amount), 2) AS total
    FROM customers AS c
    JOIN orders AS o ON o.customer_id = c.id
    GROUP BY c.id, c.name
    HAVING SUM(o.amount) > 100
    ORDER BY total DESC
""").fetchall())`
        },
        {
          type: "p",
          text: "The execution order is the thing to memorise: `FROM` → `WHERE` (filters rows) → `GROUP BY` → `HAVING` (filters groups) → `SELECT` → `ORDER BY` → `LIMIT`. That is why you cannot use a `SELECT` alias in `WHERE` but can in `ORDER BY` in most engines."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Every non-aggregated column belongs in GROUP BY",
          text:
            "If you `SELECT c.id, c.name` and group only by `c.id`, SQLite returns an arbitrary `name` for the group. It is a functional dependency here so the answer happens to be right, but the habit hides real mistakes. Group by every plain column you select."
        },
        { type: "h", text: "Subqueries" },
        {
          type: "code",
          caption: "subquery.py",
          code:
`# Customers who have never ordered
print(connection.execute("""
    SELECT name FROM customers
    WHERE id NOT IN (SELECT customer_id FROM orders)
""").fetchall())

# Products priced above the average
print(connection.execute("""
    SELECT name, price FROM products
    WHERE price > (SELECT AVG(price) FROM products)
    ORDER BY price DESC
""").fetchall())

# Careful: NOT IN with a NULL in the subquery returns nothing at all.
# Prefer NOT EXISTS when the column is nullable:
print(connection.execute("""
    SELECT c.name FROM customers AS c
    WHERE NOT EXISTS (SELECT 1 FROM orders AS o WHERE o.customer_id = c.id)
""").fetchall())`
        },
        {
          type: "p",
          text: "`NOT IN (…NULL…)` is a classic silent failure: `x NOT IN (1, NULL)` evaluates to unknown for every `x`, so the query returns an empty set with no error. `NOT EXISTS` has no such trap and is usually at least as fast."
        },
        { type: "h", text: "Indexes: what they buy and what they cost" },
        {
          type: "p",
          text: "Without an index, `WHERE email = ?` scans every row — O(n). An index is a sorted structure mapping values to row positions, turning that into O(log n). The cost is disk space and slower writes, because every `INSERT`/`UPDATE` must maintain it."
        },
        {
          type: "code",
          caption: "index.py",
          code:
`connection.execute("CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id)")

# What the planner actually does:
for row in connection.execute("EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 1"):
    print(row)
# (3, 0, 0, 'SEARCH orders USING INDEX idx_orders_customer (customer_id=?)')
# Without the index the same line says 'SCAN orders'.

# A composite index serves left-to-right prefixes:
connection.execute("CREATE INDEX idx_orders_cust_date ON orders(customer_id, ordered_on)")
# helps WHERE customer_id = ? AND ordered_on >= ?
# does NOT help WHERE ordered_on >= ? on its own`
        },
        {
          type: "table",
          head: ["Situation", "Index?"],
          rows: [
            ["Primary key lookups", "already indexed for free"],
            ["A foreign key you join on constantly", "yes"],
            ["A `WHERE` column in a hot query", "yes, after `EXPLAIN QUERY PLAN` says SCAN"],
            ["A table with 50 rows", "no — a scan is faster and simpler"],
            ["A write-heavy table with many indexes", "prune them; each one taxes every insert"],
            ["A low-cardinality column like `status`", "usually no; the index rarely narrows enough"]
          ]
        },
        {
          type: "p",
          text: "Indexes are the last step, not the first. Get the query right, look at the plan, and add an index only where a scan is measured on real data. An index on the wrong column is worse than none: it costs writes and buys nothing."
        }
      ],
      exercises: [
        {
          title: "Inner versus left join",
          difficulty: 1,
          prompt:
            "Build `customers` and `orders` where one customer has no orders. Write the same query as an INNER JOIN and as a LEFT JOIN, and print both results so the difference is visible.",
          tasks: [
            "Include at least three customers, one with zero orders.",
            "Select `name`, `COUNT(o.id)` and `COALESCE(SUM(o.amount), 0)`.",
            "Explain in a comment which customer disappears and why."
          ],
          hints: [
            "Group by both `c.id` and `c.name`.",
            "`COUNT(*)` would report 1 for the customer with no orders."
          ],
          solution:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE orders (
        id INTEGER PRIMARY KEY,
        customer_id INTEGER NOT NULL REFERENCES customers(id),
        amount REAL NOT NULL
    );
""")
connection.executemany("INSERT INTO customers (name) VALUES (?)", [("Ada",), ("Grace",), ("Alan",)])
connection.executemany(
    "INSERT INTO orders (customer_id, amount) VALUES (?, ?)",
    [(1, 40.0), (1, 60.0), (2, 15.0)],
)
connection.commit()

base = """
    SELECT c.name, COUNT(o.id) AS orders, COALESCE(SUM(o.amount), 0) AS total
    FROM customers AS c
    {join} JOIN orders AS o ON o.customer_id = c.id
    GROUP BY c.id, c.name
    ORDER BY c.name
"""
print("INNER:", connection.execute(base.format(join="INNER")).fetchall())
print("LEFT: ", connection.execute(base.format(join="LEFT")).fetchall())

# INNER omits Alan: no order matches, so there is no row pair to return.
# LEFT keeps Alan with orders=0 and total=0 thanks to COUNT(o.id) and COALESCE.`,
          explanation:
            "The only difference is the join keyword, and the only difference in the output is one missing customer. `COUNT(o.id)` counts non-NULL matches, which is why Alan shows 0 rather than 1; `COALESCE(SUM(...), 0)` handles the NULL sum. Both details are needed for a correct report."
        },
        {
          title: "Revenue per customer, with a threshold",
          difficulty: 2,
          prompt:
            "Using `customers`, `orders` and `products` (with `order_items` linking them), compute revenue per customer for orders in 2026, show only customers above 100, and sort by revenue descending.",
          tasks: [
            "Join four tables: items → orders → customers → products.",
            "Group by customer, aggregate `quantity * price`, and filter with `HAVING`.",
            "Round money to two decimals."
          ],
          hints: [
            "`HAVING` filters after grouping; `WHERE` filters rows before it.",
            "Put the date filter in `WHERE`, not `HAVING` — it is a row condition."
          ],
          solution:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL);
    CREATE TABLE orders (
        id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id),
        ordered_on TEXT NOT NULL
    );
    CREATE TABLE order_items (
        id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id),
        product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL
    );
""")
connection.executemany("INSERT INTO customers (name) VALUES (?)",
                       [("Ada",), ("Grace",), ("Alan",)])
connection.executemany("INSERT INTO products (name, price) VALUES (?, ?)",
                       [("Keyboard", 45.0), ("Monitor", 180.0), ("Cable", 4.25)])
connection.executemany("INSERT INTO orders (customer_id, ordered_on) VALUES (?, ?)",
                       [(1, "2026-01-04"), (1, "2026-02-01"), (2, "2025-12-30"), (2, "2026-01-15"), (3, "2026-03-02")])
connection.executemany("INSERT INTO order_items (order_id, product_id, quantity) VALUES (?, ?, ?)",
                       [(1, 1, 2), (1, 3, 5), (2, 2, 1), (3, 2, 3), (4, 3, 10), (5, 1, 1)])
connection.commit()

rows = connection.execute("""
    SELECT c.name,
           ROUND(SUM(oi.quantity * p.price), 2) AS revenue
    FROM order_items AS oi
    JOIN orders    AS o ON o.id = oi.order_id
    JOIN customers AS c ON c.id = o.customer_id
    JOIN products  AS p ON p.id = oi.product_id
    WHERE o.ordered_on >= ? AND o.ordered_on < ?
    GROUP BY c.id, c.name
    HAVING SUM(oi.quantity * p.price) > ?
    ORDER BY revenue DESC
""", ("2026-01-01", "2027-01-01", 100)).fetchall()

for name, revenue in rows:
    print(f"{name}: {revenue:.2f}")`,
          explanation:
            "The date range is a row filter and belongs in `WHERE`; the revenue threshold is a group filter and must be in `HAVING`. Grace's 2025 order of three monitors is excluded by the date range, and her 2026 order of ten cables leaves her on 42.50 — under the threshold, so she correctly disappears. Note the half-open range `>= start AND < next_year`: `BETWEEN` with two dates silently drops anything dated `2026-12-31T23:59`."
        },
        {
          title: "Never-ordered customers, two ways",
          difficulty: 2,
          prompt:
            "Write the same query twice — once with `NOT IN` on a subquery, once with `NOT EXISTS` — then add an order row with a NULL `customer_id` and show that the `NOT IN` version returns nothing while `NOT EXISTS` still works.",
          tasks: [
            "Create the NULL case deliberately (the column must allow NULL).",
            "Print both results after the NULL row exists.",
            "Explain the difference in a comment."
          ],
          hints: [
            "`x NOT IN (1, NULL)` is `NOT (x = 1 OR x = NULL)`, and `x = NULL` is unknown.",
            "`NOT EXISTS` asks about the existence of rows, not about membership in a set."
          ],
          solution:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript("""
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE orders (
        id INTEGER PRIMARY KEY,
        customer_id INTEGER,               -- nullable on purpose
        amount REAL NOT NULL
    );
""")
connection.executemany("INSERT INTO customers (name) VALUES (?)",
                       [("Ada",), ("Grace",), ("Alan",)])
connection.execute("INSERT INTO orders (customer_id, amount) VALUES (1, 40.0)")
connection.commit()

def never_ordered_not_in():
    return connection.execute("""
        SELECT name FROM customers
        WHERE id NOT IN (SELECT customer_id FROM orders)
        ORDER BY name
    """).fetchall()

def never_ordered_not_exists():
    return connection.execute("""
        SELECT c.name FROM customers AS c
        WHERE NOT EXISTS (SELECT 1 FROM orders AS o WHERE o.customer_id = c.id)
        ORDER BY name
    """).fetchall()

print("before NULL:", never_ordered_not_in(), never_ordered_not_exists())

connection.execute("INSERT INTO orders (customer_id, amount) VALUES (NULL, 5.0)")
connection.commit()

print("after NULL: ", never_ordered_not_in())      # []  <- silently wrong
print("after NULL: ", never_ordered_not_exists())  # [('Alan',), ('Grace',)]`,
          explanation:
            "One NULL in the subquery poisons `NOT IN` completely: for each customer the comparison becomes unknown, so no row qualifies and the query returns nothing at all — not an error, not a partial answer, an empty set. `NOT EXISTS` is immune because it never compares against NULLs. Reach for `NOT EXISTS` by default."
        },
        {
          title: "Make a slow query fast, then prove it",
          difficulty: 3,
          prompt:
            "Create 50,000 orders, run a `WHERE customer_id = ?` query, and capture `EXPLAIN QUERY PLAN` before and after adding an index. Time both runs and report the plan text for each.",
          tasks: [
            "Insert rows inside a single transaction so setup is not the bottleneck.",
            "Print the plan rows, then create the index and print them again.",
            "Time the same query before and after, and explain the change in the plan."
          ],
          hints: [
            "Look for `SCAN orders` versus `SEARCH orders USING INDEX ...`.",
            "`CREATE INDEX` on a column with many distinct values is where the win is."
          ],
          solution:
`import sqlite3
import time

connection = sqlite3.connect(":memory:")
connection.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, amount REAL)")
with connection:
    connection.executemany(
        "INSERT INTO orders (customer_id, amount) VALUES (?, ?)",
        [(i % 5000, float(i % 100)) for i in range(50_000)],
    )

def plan():
    return [row[3] for row in connection.execute(
        "EXPLAIN QUERY PLAN SELECT COUNT(*) FROM orders WHERE customer_id = 42"
    )]

def timed():
    start = time.perf_counter()
    result = connection.execute(
        "SELECT COUNT(*) FROM orders WHERE customer_id = 42"
    ).fetchone()[0]
    return result, (time.perf_counter() - start) * 1000

print("plan before:", plan())
count_before, ms_before = timed()

connection.execute("CREATE INDEX idx_orders_customer ON orders(customer_id)")

print("plan after: ", plan())
count_after, ms_after = timed()

print(count_before == count_after)
print(f"before: {ms_before:.2f} ms | after: {ms_after:.2f} ms")`,
          explanation:
            "The plan changes from `SCAN orders` to `SEARCH orders USING INDEX idx_orders_customer (customer_id=?)`, and the timing drops sharply because the engine jumps to the matching rows instead of reading 50,000. The index is not free: every insert now maintains it, which is why you add indexes to the queries that hurt, not to every column that appears in a WHERE."
        }
      ],
      quiz: [
        {
          question: "A `LEFT JOIN` with `COUNT(*)` says a customer has 1 order, but they have none. Why?",
          options: [
            "`COUNT(*)` counts NULLs as 1",
            "The LEFT JOIN produced one row with NULL order columns, and `COUNT(*)` counts rows",
            "The customer row is duplicated by the join",
            "`COUNT(*)` ignores the GROUP BY"
          ],
          answer: 1,
          why:
            "LEFT JOIN guarantees a row for every left row, filling the right side with NULLs, so `COUNT(*)` sees one. Use `COUNT(o.id)` — aggregates ignore NULL — and `COALESCE(SUM(...), 0)` for the total."
        },
        {
          question: "Where does a filter on an aggregate belong?",
          options: ["In `WHERE`", "In `HAVING`", "In `ORDER BY`", "In a second query"],
          answer: 1,
          why:
            "`WHERE` runs before grouping and only sees individual rows, so `WHERE SUM(amount) > 100` is invalid. `HAVING` runs after `GROUP BY` and can test aggregates. Mixing them up is the most common `GROUP BY` error."
        },
        {
          question: "What is the real cost of adding an index?",
          options: [
            "Reads become slower",
            "Every insert, update and delete must also maintain the index",
            "The table can no longer be joined",
            "It doubles the row count"
          ],
          answer: 1,
          why:
            "Indexes trade write speed and disk space for read speed. On a write-heavy table, several unused indexes can dominate the cost of insertion — which is why you add them against a measured `SCAN`, not speculatively."
        }
      ],
      checklist: [
        "You can explain what INNER and LEFT join keep, without notes.",
        "You know that `HAVING` filters groups and `WHERE` filters rows.",
        "You have seen `NOT IN` fail silently because of a NULL.",
        "You can read `EXPLAIN QUERY PLAN` and tell a SCAN from a SEARCH."
      ]
    },

    {
      id: "11.5",
      title: "Python + SQLite, properly",
      about: "Parameterised queries, row mapping, a repository class and migrations.",
      kind: "Workshop",
      minutes: 45,
      objectives: [
        "Explain SQL injection and why `?` placeholders prevent it.",
        "Map rows to dataclass objects instead of anonymous tuples.",
        "Wrap a database in a repository class with a small, clear interface.",
        "Create a schema on first run and add a column to an existing database safely."
      ],
      blocks: [
        {
          type: "p",
          text: "You now know enough SQL. The remaining skill is architecture: where the SQL lives, how rows become objects, and how the schema evolves without losing data. That is exactly the shape the capstone needs."
        },
        { type: "h", text: "Parameterised queries, and the bug they prevent" },
        {
          type: "code",
          caption: "injection.py",
          code:
`# NEVER do this.
def find_unsafe(connection, name):
    sql = f"SELECT id, name FROM customers WHERE name = '{name}'"
    return connection.execute(sql).fetchall()

# A user types:  x' OR '1'='1
# The query becomes: SELECT ... WHERE name = 'x' OR '1'='1'
# and returns EVERY row.

# Do this instead.
def find(connection, name):
    return connection.execute(
        "SELECT id, name FROM customers WHERE name = ?", (name,)
    ).fetchall()`
        },
        {
          type: "p",
          text: "`?` placeholders are not string substitution — the driver sends the SQL text and the values separately, so a value can never become syntax. This is not about escaping quotes; it is a structural guarantee. It also handles dates, `None` and floats correctly, which manual quoting does not."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Placeholders cannot stand in for table or column names",
          text:
            "`SELECT * FROM ?` is invalid, because the structure of a query must be known before values are bound. Identifiers therefore have to be interpolated — validate them against an allowlist first. Values are always parameters; names never are."
        },
        { type: "h", text: "Rows as objects" },
        {
          type: "code",
          caption: "models.py",
          code:
`from dataclasses import dataclass


@dataclass
class Book:
    id: int | None
    title: str
    author: str
    year: int
    price: float

    def __post_init__(self):
        if not self.title.strip():
            raise ValueError("title cannot be empty")
        if self.price < 0:
            raise ValueError("price cannot be negative")
        if not 1400 <= self.year <= 2100:
            raise ValueError(f"implausible year: {self.year}")

    @classmethod
    def from_row(cls, row):
        return cls(
            id=row["id"],
            title=row["title"],
            author=row["author"],
            year=row["year"],
            price=row["price"],
        )`
        },
        {
          type: "p",
          text: "A dataclass gives you `__init__`, `__repr__` and `__eq__` for free, and `__post_init__` is the natural place for invariants — the same validation ideas from modules 8 and 9, applied at the boundary where data enters your program. `from_row` is the adapter between the database's shape and yours."
        },
        {
          type: "code",
          caption: "connect.py",
          code:
`import sqlite3

def connect(path):
    connection = sqlite3.connect(path)
    connection.row_factory = sqlite3.Row      # rows behave like dicts
    connection.execute("PRAGMA foreign_keys = ON")
    return connection

connection = connect(":memory:")
row = connection.execute("SELECT 1 AS answer").fetchone()
print(row["answer"])          # 1  -- by name, not by position`
        },
        { type: "h", text: "The repository pattern" },
        {
          type: "p",
          text: "A repository is a class whose methods speak your domain language — `add`, `get`, `list_all`, `delete` — and hide every line of SQL. The rest of your program never imports `sqlite3`. That boundary is what lets you test the business logic without a database, and swap SQLite for Postgres later without touching a caller."
        },
        {
          type: "code",
          caption: "repository.py",
          code:
`import sqlite3
from dataclasses import dataclass


@dataclass
class Book:
    id: int | None
    title: str
    author: str
    year: int
    price: float


SCHEMA = """
CREATE TABLE IF NOT EXISTS books (
    id     INTEGER PRIMARY KEY,
    title  TEXT    NOT NULL,
    author TEXT    NOT NULL,
    year   INTEGER NOT NULL CHECK (year BETWEEN 1400 AND 2100),
    price  REAL    NOT NULL CHECK (price >= 0)
);
"""


class BookRepository:
    def __init__(self, path=":memory:"):
        self.connection = sqlite3.connect(path)
        self.connection.row_factory = sqlite3.Row
        self.connection.execute("PRAGMA foreign_keys = ON")
        self.connection.executescript(SCHEMA)

    def add(self, book):
        with self.connection:
            cursor = self.connection.execute(
                "INSERT INTO books (title, author, year, price) VALUES (?, ?, ?, ?)",
                (book.title, book.author, book.year, book.price),
            )
        book.id = cursor.lastrowid
        return book

    def get(self, book_id):
        row = self.connection.execute(
            "SELECT * FROM books WHERE id = ?", (book_id,)
        ).fetchone()
        return Book(**dict(row)) if row else None

    def list_all(self, author=None):
        if author is None:
            rows = self.connection.execute("SELECT * FROM books ORDER BY title")
        else:
            rows = self.connection.execute(
                "SELECT * FROM books WHERE author = ? ORDER BY title", (author,)
            )
        return [Book(**dict(row)) for row in rows]

    def update_price(self, book_id, price):
        if price < 0:
            raise ValueError("price cannot be negative")
        with self.connection:
            cursor = self.connection.execute(
                "UPDATE books SET price = ? WHERE id = ?", (price, book_id)
            )
        if cursor.rowcount == 0:
            raise KeyError(f"no book {book_id}")

    def delete(self, book_id):
        with self.connection:
            cursor = self.connection.execute("DELETE FROM books WHERE id = ?", (book_id,))
        return cursor.rowcount > 0

    def close(self):
        self.connection.close()`
        },
        {
          type: "p",
          text: "Everything worth copying from that class: the schema lives in one constant, `row_factory` is set at construction, `with self.connection:` wraps each write, `lastrowid` gives you the id the database assigned, and every value is a parameter. Callers work with `Book` objects and never see a tuple."
        },
        { type: "h", text: "Changing the schema without losing data" },
        {
          type: "p",
          text: "Your app ships, users create databases, and then you need a new column. `CREATE TABLE IF NOT EXISTS` will not help — the table already exists. You need a migration: check the current version, apply the change, bump the version."
        },
        {
          type: "code",
          caption: "migrate.py",
          code:
`def migrate(connection):
    """Apply schema changes in order. Never drop data."""
    version = connection.execute("PRAGMA user_version").fetchone()[0]

    if version < 1:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS books (
                id INTEGER PRIMARY KEY, title TEXT NOT NULL,
                author TEXT NOT NULL, year INTEGER NOT NULL, price REAL NOT NULL
            );
        """)

    if version < 2:
        # SQLite allows ADD COLUMN with a non-null default, but not a UNIQUE column.
        connection.execute("ALTER TABLE books ADD COLUMN isbn TEXT")
        connection.execute("ALTER TABLE books ADD COLUMN in_stock INTEGER NOT NULL DEFAULT 1")

    connection.execute(f"PRAGMA user_version = {2}")   # integer literal, not a value
    connection.commit()`
        },
        {
          type: "p",
          text: "`PRAGMA user_version` is an integer stored in the file header — a free, built-in migration counter. Each block is guarded by a version comparison, so running `migrate` on a fresh database and on an old one both end in the same state, and running it twice does nothing."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Wrap a multi-step migration in one transaction",
          text:
            "A migration that adds two columns and then crashes halfway leaves the database in a state no version number describes. Put the statements inside `with connection:` so the whole migration commits or rolls back together, and take a copy of the file before touching real data."
        },
        { type: "h", text: "A complete worked example" },
        {
          type: "code",
          caption: "library_app.py",
          code:
`def main():
    repo = BookRepository("library.db")          # ":memory:" in tests

    repo.add(Book(None, "Structure and Interpretation", "Abelson", 1985, 55.0))
    repo.add(Book(None, "The Art of Computer Programming", "Knuth", 1968, 120.0))

    print(len(repo.list_all()), "books")
    knuth = repo.list_all(author="Knuth")[0]
    print(knuth)

    repo.update_price(knuth.id, 99.0)
    print(repo.get(knuth.id).price)

    repo.delete(knuth.id)
    print([b.title for b in repo.list_all()])

    repo.close()


if __name__ == "__main__":
    main()`
        },
        {
          type: "p",
          text: "That is a complete persistence layer in about eighty lines, and it is the layer module 12 wraps in a service and a command-line interface. Everything after this is composition, not new SQL."
        }
      ],
      exercises: [
        {
          title: "Demonstrate injection, then close it",
          difficulty: 1,
          prompt:
            "Create a `customers` table with three rows. Write two `find` functions — one building SQL with an f-string, one using a placeholder — and call both with the input `x' OR '1'='1`. Print how many rows each returns.",
          tasks: [
            "Show the assembled SQL string for the unsafe version.",
            "Show the row counts: 0 for the safe version, 3 for the unsafe one.",
            "Add a comment stating the one rule that prevents this."
          ],
          hints: [
            "The injected input closes the quote, adds a tautology, and comments out the rest.",
            "The safe version treats the whole input as one literal string value."
          ],
          solution:
`import sqlite3

connection = sqlite3.connect(":memory:")
connection.execute("CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL)")
connection.executemany("INSERT INTO customers (name) VALUES (?)", [("Ada",), ("Grace",), ("Alan",)])
connection.commit()


def find_unsafe(name):
    sql = f"SELECT id, name FROM customers WHERE name = '{name}'"
    print("  sql:", sql)
    return connection.execute(sql).fetchall()


def find_safe(name):
    return connection.execute(
        "SELECT id, name FROM customers WHERE name = ?", (name,)
    ).fetchall()


hostile = "x' OR '1'='1"
print("unsafe:", len(find_unsafe(hostile)), "rows")
print("safe:  ", len(find_safe(hostile)), "rows")

# Rule: values are always bound with ?, never formatted into the SQL text.`,
          explanation:
            "The unsafe query becomes `WHERE name = 'x' OR '1'='1'`, whose second clause is always true, so every row matches. The safe version looks for a customer literally named `x' OR '1'='1` and finds none. Note the deeper point: placeholders are not escaping, they are a protocol — values are transmitted separately from the statement, so no value can be parsed as SQL."
        },
        {
          title: "Map rows into dataclasses",
          difficulty: 2,
          prompt:
            "Create a `books` table, read every row, and return a list of `Book` dataclass instances with validation in `__post_init__`. Then insert an invalid book through the class and show it raising before any SQL runs.",
          tasks: [
            "`Book.from_row` must work with `sqlite3.Row`.",
            "Validate a non-empty title, a non-negative price and a plausible year.",
            "Prove that an invalid `Book` never reaches the database."
          ],
          hints: [
            "`dict(row)` converts a `Row` to a mapping for `**` unpacking.",
            "`__post_init__` runs automatically after the generated `__init__`."
          ],
          solution:
`import sqlite3
from dataclasses import dataclass

connection = sqlite3.connect(":memory:")
connection.row_factory = sqlite3.Row
connection.execute("""
    CREATE TABLE books (
        id INTEGER PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL,
        year INTEGER NOT NULL, price REAL NOT NULL
    )
""")
connection.executemany(
    "INSERT INTO books (title, author, year, price) VALUES (?, ?, ?, ?)",
    [("SICP", "Abelson", 1985, 55.0), ("TAOCP", "Knuth", 1968, 120.0)],
)
connection.commit()


@dataclass
class Book:
    id: int | None
    title: str
    author: str
    year: int
    price: float

    def __post_init__(self):
        if not self.title.strip():
            raise ValueError("title cannot be empty")
        if self.price < 0:
            raise ValueError("price cannot be negative")
        if not 1400 <= self.year <= 2100:
            raise ValueError(f"implausible year: {self.year}")

    @classmethod
    def from_row(cls, row):
        return cls(row["id"], row["title"], row["author"], row["year"], row["price"])


books = [Book.from_row(row) for row in connection.execute("SELECT * FROM books")]
print(books[0])

try:
    Book(None, "", "Nobody", 2000, 10.0)
except ValueError as exc:
    print("rejected before insert:", exc)

print("rows in db:", connection.execute("SELECT COUNT(*) FROM books").fetchone()[0])`,
          explanation:
            "Validation in `__post_init__` means an invalid object cannot exist, so the database can never receive one — much stronger than validating at the call site, which someone will forget. Note `from_row` uses positional arguments in column order; with a `Row` you can also use keywords, which survives a column reordering in the SELECT."
        },
        {
          title: "Build a repository",
          difficulty: 3,
          prompt:
            "Write a `BookRepository` with `add`, `get`, `list_all(author=None)`, `update_price` and `delete`, using parameters everywhere and `with self.connection:` for every write. Then write a `demo()` that exercises all five methods, including a failed update.",
          tasks: [
            "The schema must be created in `__init__` so the class is usable immediately.",
            "`add` must return the object with its new id.",
            "`update_price` must raise `KeyError` when the id does not exist."
          ],
          hints: [
            "`cursor.lastrowid` holds the generated primary key.",
            "Check `rowcount` after the UPDATE to detect a missing row."
          ],
          solution:
`import sqlite3
from dataclasses import dataclass


@dataclass
class Book:
    id: int | None
    title: str
    author: str
    year: int
    price: float


SCHEMA = """
CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL,
    year INTEGER NOT NULL CHECK (year BETWEEN 1400 AND 2100),
    price REAL NOT NULL CHECK (price >= 0)
);
"""


class BookRepository:
    def __init__(self, path=":memory:"):
        self.connection = sqlite3.connect(path)
        self.connection.row_factory = sqlite3.Row
        self.connection.executescript(SCHEMA)

    def add(self, book):
        with self.connection:
            cursor = self.connection.execute(
                "INSERT INTO books (title, author, year, price) VALUES (?, ?, ?, ?)",
                (book.title, book.author, book.year, book.price),
            )
        book.id = cursor.lastrowid
        return book

    def get(self, book_id):
        row = self.connection.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
        return Book(**dict(row)) if row else None

    def list_all(self, author=None):
        if author is None:
            rows = self.connection.execute("SELECT * FROM books ORDER BY title")
        else:
            rows = self.connection.execute(
                "SELECT * FROM books WHERE author = ? ORDER BY title", (author,)
            )
        return [Book(**dict(row)) for row in rows]

    def update_price(self, book_id, price):
        if price < 0:
            raise ValueError("price cannot be negative")
        with self.connection:
            cursor = self.connection.execute(
                "UPDATE books SET price = ? WHERE id = ?", (price, book_id)
            )
        if cursor.rowcount == 0:
            raise KeyError(f"no book {book_id}")

    def delete(self, book_id):
        with self.connection:
            cursor = self.connection.execute("DELETE FROM books WHERE id = ?", (book_id,))
        return cursor.rowcount > 0

    def close(self):
        self.connection.close()


def demo():
    repo = BookRepository()
    a = repo.add(Book(None, "SICP", "Abelson", 1985, 55.0))
    b = repo.add(Book(None, "TAOCP", "Knuth", 1968, 120.0))
    print(a.id, b.id, len(repo.list_all()))

    repo.update_price(a.id, 49.5)
    print(repo.get(a.id).price)

    try:
        repo.update_price(9999, 10.0)
    except KeyError as exc:
        print("missing:", exc)

    print([x.title for x in repo.list_all(author="Knuth")])
    print(repo.delete(b.id), len(repo.list_all()))
    repo.close()


demo()`,
          explanation:
            "The class is the only place that knows SQL, so every caller is testable with a fake repository and swappable to Postgres later. Two details earn their keep: `book.id = cursor.lastrowid` after the insert (otherwise the caller holds an object with no identity), and the `rowcount` check after the UPDATE, which turns a silent no-op into a `KeyError`."
        },
        {
          title: "Migrate a live database",
          difficulty: 3,
          prompt:
            "Start from a version-1 `books` table with two rows. Write `migrate(connection)` that adds an `isbn` column and an `in_stock` column with a default, using `PRAGMA user_version`. Run it twice and confirm the rows survive and nothing fails the second time.",
          tasks: [
            "Guard each change behind a version comparison.",
            "Use `ALTER TABLE ... ADD COLUMN` with a non-null default for `in_stock`.",
            "Print the version and the rows before and after."
          ],
          hints: [
            "`PRAGMA user_version` returns a one-row, one-column result.",
            "SQLite cannot add a UNIQUE column with ALTER TABLE; adding a plain nullable column is how you stage that change."
          ],
          solution:
`import sqlite3


def migrate(connection):
    version = connection.execute("PRAGMA user_version").fetchone()[0]

    if version < 1:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS books (
                id INTEGER PRIMARY KEY, title TEXT NOT NULL,
                author TEXT NOT NULL, year INTEGER NOT NULL, price REAL NOT NULL
            );
        """)

    if version < 2:
        connection.execute("ALTER TABLE books ADD COLUMN isbn TEXT")
        connection.execute("ALTER TABLE books ADD COLUMN in_stock INTEGER NOT NULL DEFAULT 1")

    if version < 3:
        connection.execute("CREATE INDEX IF NOT EXISTS idx_books_author ON books(author)")

    connection.execute("PRAGMA user_version = 3")
    connection.commit()


connection = sqlite3.connect(":memory:")
migrate(connection)
with connection:
    connection.executemany(
        "INSERT INTO books (title, author, year, price) VALUES (?, ?, ?, ?)",
        [("SICP", "Abelson", 1985, 55.0), ("TAOCP", "Knuth", 1968, 120.0)],
    )

print("version:", connection.execute("PRAGMA user_version").fetchone()[0])
print("rows:", connection.execute("SELECT COUNT(*) FROM books").fetchone()[0])

migrate(connection)          # idempotent: nothing to do

print("version:", connection.execute("PRAGMA user_version").fetchone()[0])
print("rows:", connection.execute("SELECT title, in_stock FROM books").fetchall())`,
          explanation:
            "Guarding on the version makes the function idempotent, which is what lets you run it unconditionally at startup. The rows survive because `ADD COLUMN` with a default does not rewrite existing values — they read back as the default. The `{2}`-style interpolation used in the lesson for `user_version` is safe here precisely because it is an integer literal the code controls, never input."
        }
      ],
      quiz: [
        {
          question: "Why does a `?` placeholder stop SQL injection?",
          options: [
            "It escapes single quotes in the value",
            "The value is sent separately from the SQL text, so it cannot be parsed as syntax",
            "It hashes the value before storing it",
            "It limits the value to 255 characters"
          ],
          answer: 1,
          why:
            "This is a protocol difference, not an escaping trick: the statement is compiled first, then values are bound into its slots. Escaping is what people did before placeholders, and it fails on encodings and on identifiers. The other options describe unrelated mechanisms."
        },
        {
          question: "What does `PRAGMA user_version` give you?",
          options: [
            "The SQLite library version",
            "An integer you can store in the file to track schema migrations",
            "The number of rows in the largest table",
            "A timestamp of the last write"
          ],
          answer: 1,
          why:
            "It is a free integer in the database header, commonly used as a schema version. The SQLite library version is `sqlite3.sqlite_version`. Confusing the two leads to migrations that run when they should not."
        },
        {
          question: "Why put SQL behind a repository class rather than calling `connection.execute` everywhere?",
          options: [
            "It makes queries run faster",
            "Callers depend on domain methods, so storage can change and tests can use a fake",
            "SQLite requires a class to use transactions",
            "It removes the need for parameterised queries"
          ],
          answer: 1,
          why:
            "The repository is a boundary, not a speed feature. It keeps SQL in one place, lets business logic be tested without a database, and makes swapping the storage engine a contained change. Parameters are still mandatory inside it."
        }
      ],
      checklist: [
        "You can explain injection in one sentence and why `?` prevents it.",
        "You convert rows to dataclasses instead of indexing tuples.",
        "You have written a repository with add/get/list/update/delete.",
        "You can add a column to an existing database without losing rows."
      ]
    }
  ]
});
