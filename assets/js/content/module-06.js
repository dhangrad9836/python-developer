/* Module 6 — Data Structures */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 6,
  slug: "data-structures",
  title: "Data Structures",
  tagline: "Lists, tuples, dictionaries and sets — and the reason you would pick one over another.",
  level: "Core",
  minutes: 190,
  summary:
    "Programming is mostly data arriving, being rearranged, and leaving again. Python ships four containers, and the differences between them are not cosmetic: they decide what your code can express and how quickly it runs. This module takes each one in turn, shows the operations you will actually use, and ends with a decision procedure for picking the right structure before you write the loop.",
  objectives: [
    "Use lists confidently: indexing, slicing, mutation, sorting, and why `b = a` does not copy.",
    "Use tuples as fixed records, and unpack them into named variables in one step.",
    "Model keyed data with dictionaries, including nested structures and the counting idiom.",
    "Use sets for uniqueness and fast membership, and combine them with union and intersection.",
    "Write list, dict and set comprehensions instead of boilerplate loops.",
    "Choose between list, tuple, dict and set deliberately, with a reason you can defend."
  ],
  lessons: [
    {
      id: "6.1",
      title: "Lists",
      about: "The workhorse container: indexing, slicing, mutation, sorting, and the aliasing trap.",
      kind: "Concept + practice",
      minutes: 40,
      objectives: [
        "Create lists, index them forwards and backwards, and slice them.",
        "Use `append`, `insert`, `pop`, `remove`, `extend`, `sort` and `reverse` correctly.",
        "Explain the difference between mutating a list and rebinding a name to a new one.",
        "Copy a list so the original stops changing underneath you.",
        "Build and edit nested lists (lists of lists)."
      ],
      blocks: [
        {
          type: "p",
          text: "A list is an **ordered** collection of values that you can change. Ordered means position matters and iteration visits items in the order you put them in. Changeable means you can add, remove and reorder items without rebuilding the list. Those two properties together cover the majority of everyday programming."
        },
        {
          type: "code",
          caption: "basics.py",
          code:
`scores = [72, 88, 95, 61]

print(scores[0])        # 72   first
print(scores[-1])       # 61   last
print(scores[1:3])      # [88, 95]   start included, stop excluded
print(scores[:2])       # [72, 88]
print(scores[2:])       # [95, 61]
print(len(scores))      # 4
print(95 in scores)     # True`
        },
        {
          type: "p",
          text: "Slicing never raises `IndexError` — an out-of-range slice returns an empty list, which is often convenient and occasionally hides a bug. A single index **does** raise: `scores[9]` is an error, and negative indices count from the end (`-1` is the last item)."
        },
        { type: "h", text: "Mutation: the same object, changed" },
        {
          type: "p",
          text: "List methods change the list in place and return `None`. You never write `scores = scores.append(50)` — that assigns `None` to your list and loses everything."
        },
        {
          type: "code",
          caption: "methods.py",
          code:
`tasks = ["read", "code"]

tasks.append("test")          # add to the end
tasks.insert(0, "plan")       # insert at position
tasks.extend(["ship", "rest"])# add several
print(tasks)   # ['plan', 'read', 'code', 'test', 'ship', 'rest']

done = tasks.pop()            # remove and return the last item
print(done, tasks)            # rest ['plan', 'read', 'code', 'test', 'ship']

tasks.remove("code")          # remove by value (first match)
print(tasks)                  # ['plan', 'read', 'test', 'ship']

tasks.sort()                  # alphabetical, in place
tasks.reverse()               # in place
print(tasks)                  # ['test', 'ship', 'read', 'plan']`
        },
        {
          type: "table",
          head: ["Call", "What it does", "Returns"],
          rows: [
            ["`a.append(x)`", "add one item to the end", "`None`"],
            ["`a.extend(b)`", "add every item of `b`", "`None`"],
            ["`a.insert(i, x)`", "put `x` at index `i`, shifting the rest", "`None`"],
            ["`a.pop()` / `a.pop(i)`", "remove and return last / index `i`", "the removed item"],
            ["`a.remove(x)`", "remove the first item equal to `x`", "`None` (raises if absent)"],
            ["`a.sort()`", "reorder in place", "`None`"],
            ["`a.index(x)`", "position of the first `x`", "an int (raises if absent)"],
            ["`len(a)`", "number of items", "an int"]
          ]
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "remove() and pop() fail loudly on purpose",
          text:
            "`a.remove(\"x\")` raises `ValueError` when `x` is not there, and `a.pop()` raises `IndexError` on an empty list. That is a feature: silent no-ops hide bugs. If absence is normal, check `if x in a:` first."
        },
        { type: "h", text: "Mutation is not rebinding" },
        {
          type: "p",
          text: "This is the single most important idea in the lesson. A variable holds a **reference** to a list object. Two names can point at the same object, so changing the object through one name is visible through the other. Rebinding, by contrast, just points one name at a different object."
        },
        {
          type: "code",
          caption: "aliasing.py",
          code:
`a = [1, 2, 3]
b = a                 # b points at the SAME list
b.append(4)
print(a)              # [1, 2, 3, 4]  — a changed too

c = a[:]              # slice makes a shallow copy
c.append(99)
print(a)              # [1, 2, 3, 4]  — untouched
print(c)              # [1, 2, 3, 4, 99]

d = list(a)           # another way to copy
e = a.copy()          # and another

f = a + [5]           # NEW list; a is unaffected
print(a)              # [1, 2, 3, 4]`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Functions get the same reference",
          text:
            "Passing a list to a function passes the reference, so a function that calls `.append()` on its argument mutates the caller's list. Either document that the function mutates its input, or copy at the top: `items = list(items)`."
        },
        { type: "h", text: "sorted() versus .sort()" },
        {
          type: "p",
          text: "`a.sort()` reorders the list in place and returns `None`. `sorted(a)` leaves `a` alone and returns a new list, so it works on any iterable — including tuples and dictionary keys. Use `sorted()` by default and reach for `.sort()` only when you deliberately want to discard the original order."
        },
        {
          type: "code",
          caption: "sorting.py",
          code:
`names = ["Ada", "grace", "Barbara", "alan"]

print(sorted(names))                     # ['Ada', 'Barbara', 'alan', 'grace']
print(sorted(names, key=str.lower))      # case-insensitive
print(sorted(names, key=len, reverse=True))  # longest first

names.sort()
print(names)                             # sorted in place

people = [("Ada", 36), ("Grace", 45), ("Alan", 41)]
print(sorted(people, key=lambda p: p[1]))    # by age`
        },
        {
          type: "p",
          text: "The `key` function is where sorting gets powerful: you sort by a computed value while keeping the whole item. Module 10 introduces stability and cost; for now, remember that a tuple key lets you sort by several fields at once, left to right."
        },
        { type: "h", text: "Lists of lists" },
        {
          type: "p",
          text: "A list can hold other lists, which is how you represent tables and grids. Access takes two indices, outer then inner. Row-major order — row first, column second — is the convention you should keep everywhere so the code stays readable."
        },
        {
          type: "code",
          caption: "grid.py",
          code:
`grid = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
]

print(grid[1][2])      # 6  (row 1, column 2)

grid[0][0] = 100
print(grid[0])         # [100, 2, 3]

for row in grid:
    print(row)`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "[[0] * 3] * 3 is not a 3x3 grid",
          text:
            "The multiplication copies the **same inner list** three times, so writing to one row writes to all of them. Build each row separately: `[[0] * 3 for _ in range(3)]`. This is the aliasing trap wearing a disguise, and it bites everyone once."
        },
        {
          type: "p",
          text: "One performance note to file away until module 10: `x in some_list` scans from the start, so it costs time proportional to the length. If you find yourself checking membership inside a loop, a set (lesson 6.4) is usually the right container instead. The other cost to remember is that inserting at the front of a list shifts every element, so `insert(0, x)` inside a hot loop is a design smell."
        }
      ],
      exercises: [
        {
          title: "Run an inventory edit",
          difficulty: 1,
          prompt:
            "Start from the given stock list and perform the edits in order, printing the list after each one. Finish by printing how many items remain.",
          tasks: [
            "Add `\"kiwi\"` to the end, then `\"apple\"` at the start.",
            "Remove one `\"pear\"` by value and pop the last item.",
            "Sort the result and print `len()` at the end."
          ],
          hints: [
            "`append` adds to the end, `insert(0, x)` adds to the front.",
            "`pop()` returns the removed value — print it if you want to see what left."
          ],
          starter:
`stock = ["pear", "orange", "pear", "grape"]

# 1. append "kiwi"
# 2. insert "apple" at index 0
# 3. remove one "pear"
# 4. pop the last item
# 5. sort, then print the list and its length`,
          solution:
`stock = ["pear", "orange", "pear", "grape"]

stock.append("kiwi")
stock.insert(0, "apple")
stock.remove("pear")
last = stock.pop()

print(f"Removed: {last}")     # Removed: grape
stock.sort()
print(stock)                  # ['apple', 'kiwi', 'orange', 'pear']
print(len(stock))             # 4`,
          explanation:
            "`remove(\"pear\")` deletes only the **first** match, which is why one pear survives. If duplicates are a mistake in your data, that silent partial removal is worth catching with `stock.count(\"pear\")` before and after. Note also that `pop()` needed no index because removing the end is the common case."
        },
        {
          title: "The shared-list bug",
          difficulty: 2,
          prompt:
            "This program is supposed to keep a backup of the original list, but editing the backup changes the original. Find out why and fix it so `original` stays intact without changing how `backup` is used.",
          tasks: [
            "Predict all printed lines before running the file.",
            "Fix it with an explicit copy — not by reordering the statements.",
            "Add a function that mutates a list, call it, and confirm the copy still protects `original`."
          ],
          hints: [
            "`backup = original` copies the reference, not the contents.",
            "A slice `original[:]`, `list(original)` and `original.copy()` all produce a new list."
          ],
          starter:
`original = ["apple", "pear", "plum"]
backup = original

backup.append("fig")
backup[0] = "APPLE"

print("original:", original)
print("backup:  ", backup)`,
          solution:
`original = ["apple", "pear", "plum"]
backup = original[:]        # a new list with the same items

backup.append("fig")
backup[0] = "APPLE"

print("original:", original)   # ['apple', 'pear', 'plum']
print("backup:  ", backup)     # ['APPLE', 'pear', 'plum', 'fig']


def add_note(items, note):
    items.append(note)      # mutates the caller's list, by design


mine = ["one"]
add_note(mine, "two")
print(mine)                 # ['one', 'two']`,
          explanation:
            "The fix is one character of intent made explicit: `[:]` says *new list*. The second half of the solution is the part people miss — the copy only protects you at the point you make it. A function that calls `append` still mutates whatever list you hand it, so decide per function whether it mutates or returns a new list, and say which in the docstring."
        },
        {
          title: "Leaderboard with two sort keys",
          difficulty: 2,
          prompt:
            "Given a list of `[name, score]` pairs, produce a leaderboard sorted by score descending, and by name ascending when scores tie. Do not modify the input list.",
          tasks: [
            "Use `sorted()` with a `key` function.",
            "For ties, sort by name — a tuple key sorts left to right.",
            "Negate the score so descending and ascending can coexist in one key."
          ],
          hints: [
            "A key can return a tuple: `(primary, secondary)`.",
            "`reverse=True` flips *both* parts of the tuple, so negate the score instead."
          ],
          starter:
`players = [
    ["Ada", 91],
    ["Grace", 88],
    ["Alan", 91],
    ["Barbara", 88],
]

# expected: Ada 91, Alan 91, Barbara 88, Grace 88`,
          solution:
`players = [
    ["Ada", 91],
    ["Grace", 88],
    ["Alan", 91],
    ["Barbara", 88],
]

leaderboard = sorted(players, key=lambda p: (-p[1], p[0]))

for name, score in leaderboard:
    print(f"{name:<8} {score}")

print(players)   # unchanged, same order as input`,
          explanation:
            "Negating the numeric key is the standard trick for mixed sort directions, because `reverse=True` would also reverse the names. Note the alternative: `key=lambda p: -p[1]` alone, relying on Python's stable sort to keep ties in input order. That is a legitimate choice — just a different one from the one asked for."
        },
        {
          title: "Repair the grid",
          difficulty: 3,
          prompt:
            "This program tries to build a 3x3 grid of zeros, mark the top-left cell, and print a transposed copy. It has two bugs. Find both, fix them, and explain each in a comment.",
          tasks: [
            "Explain why setting one cell changes three cells.",
            "Build rows independently, then implement the transpose.",
            "Confirm the transpose is a new grid, not a view of the original."
          ],
          hints: [
            "`[[0] * 3] * 3` repeats one row object three times.",
            "A transpose builds new rows from columns: `grid[r][c]` becomes `grid[c][r]`."
          ],
          starter:
`grid = [[0] * 3] * 3

grid[0][0] = 1
print(grid)          # [[1, 0, 0], [1, 0, 0], [1, 0, 0]]

transposed = grid
for r in range(3):
    for c in range(3):
        transposed[r][c] = grid[c][r]
print(transposed)`,
          solution:
`# Bug 1: [[0] * 3] * 3 makes three references to ONE inner list.
grid = [[0] * 3 for _ in range(3)]

grid[0][0] = 1
print(grid)          # [[1, 0, 0], [0, 0, 0], [0, 0, 0]]

# Bug 2: transposed = grid aliases the same object; build a new grid.
transposed = [[grid[r][c] for r in range(3)] for c in range(3)]
print(transposed)    # [[1, 0, 0], [0, 0, 0], [0, 0, 0]]

# prove they are independent
transposed[0][0] = 9
print(grid[0][0])    # 1`,
          explanation:
            "Both bugs are the same mistake at different levels: a name that was assumed to be a copy. The transpose comprehension is worth reading slowly — the outer loop runs over columns, so each new row is a column of the original. In-place swapping would also work, but only on a genuine copy."
        }
      ],
      quiz: [
        {
          question: "What does `a = [1, 2, 3]; b = a; b.append(4)` leave in `a`?",
          options: ["`[1, 2, 3]`", "`[1, 2, 3, 4]`", "`None`", "It raises a `TypeError`"],
          answer: 1,
          why:
            "`b = a` copies the reference, so both names point at one list and `append` is visible through either. `b = a[:]` or `b = list(a)` is what the question's intuition wanted."
        },
        {
          question: "Which expression makes `scores` become `None`?",
          options: ["`scores.sort()`", "`sorted(scores)`", "`scores[:]`", "`scores.copy()`"],
          answer: 0,
          why:
            "In-place list methods return `None`, so `scores = scores.sort()` destroys your data. `sorted(scores)` returns a new list and is the safer default; `scores[:]` and `.copy()` return new lists too."
        },
        {
          question: "Why is `grid = [[0] * 3] * 3` dangerous?",
          options: [
            "It creates a tuple instead of a list",
            "The three rows are the same list object, so editing one edits all",
            "It only works for numeric values",
            "It creates rows of different lengths"
          ],
          answer: 1,
          why:
            "`*` repeats the reference. Use `[[0] * 3 for _ in range(3)]` to build three independent rows. The failure is silent — the grid looks correct until the first write."
        }
      ],
      checklist: [
        "You can slice a list three ways and say what each returns.",
        "You know that `append`, `sort` and `remove` return `None`.",
        "You can explain aliasing in one sentence and produce a copy.",
        "You have built a grid without the shared-row bug."
      ]
    },

    {
      id: "6.2",
      title: "Tuples and unpacking",
      about: "Fixed records, multiple return values, and the cleanest way to swap two variables.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Create tuples, including the one-element case, and index them like lists.",
        "Use unpacking to assign several names in one statement.",
        "Return several values from a function and unpack them at the call site.",
        "Decide between a tuple and a list with a defensible reason.",
        "Use tuples as dictionary keys, and `namedtuple` when positional access gets unclear."
      ],
      blocks: [
        {
          type: "p",
          text: "A tuple is an **ordered, immutable** sequence. Ordered like a list, but once built it cannot be changed: no `append`, no item assignment, no `sort`. That restriction is the point — a tuple says *these values belong together and should not drift apart*. A date, a coordinate, a database row: all records that are meaningless split up or half-edited."
        },
        {
          type: "code",
          caption: "tuples.py",
          code:
`point = (3, 5)
rgb = (255, 128, 0)
single = (42,)          # the comma makes it a tuple
not_tuple = (42)        # this is just the int 42

print(point[0])         # 3
print(point[-1])        # 5
print(len(rgb))         # 3
print(rgb[1:])          # (128, 0)

empty = ()
print(len(empty))       # 0`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "The one-element tuple needs its comma",
          text:
            "`(42)` is an integer in brackets; `(42,)` is a tuple. The bug shows up as `TypeError: 'int' object is not iterable` at the place you try to unpack it, often far from the line that created it."
        },
        { type: "h", text: "Immutability, and what to do instead" },
        {
          type: "p",
          text: "You cannot assign into a tuple, but you can always build a new one. That is the whole workaround, and it keeps the guarantee intact: anyone holding the old tuple knows it will never change."
        },
        {
          type: "code",
          caption: "immutable.py",
          code:
`size = (1920, 1080)

# size[0] = 2560        # TypeError: 'tuple' object does not support item assignment

size = (2560, size[1])  # rebind to a NEW tuple
print(size)             # (2560, 1080)

# a tuple can hold mutable objects — immutability is only one level deep
record = ("Ada", ["math", "logic"])
record[1].append("poetry")
print(record)           # ('Ada', ['math', 'logic', 'poetry'])`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Immutability is shallow",
          text:
            "A tuple containing a list still lets you mutate that list. \"Immutable\" describes the tuple's own slots, not everything reachable from them. If you need deep immutability, use only immutable values inside."
        },
        { type: "h", text: "Unpacking" },
        {
          type: "p",
          text: "Unpacking is the feature that makes tuples pleasant. One statement can take a record apart into well-named variables, which reads far better than three separate index expressions."
        },
        {
          type: "code",
          caption: "unpack.py",
          code:
`record = ("Ada", "Computing", 36)
name, department, age = record

print(name)          # Ada
print(department)    # Computing

# swapping without a temporary variable
x, y = 1, 2
x, y = y, x
print(x, y)          # 2 1

# starred unpacking collects "the rest"
first, *middle, last = [1, 2, 3, 4, 5]
print(first, middle, last)   # 1 [2, 3, 4] 5

# ignore values you do not need with _
_, _, country = ("Ada", 36, "UK")
print(country)       # UK

# the right-hand side is evaluated first, so this is safe
a, b = 10, 20
a, b = b, a + b
print(a, b)          # 20 30`
        },
        {
          type: "p",
          text: "That last example deserves a second look: `b` uses the **old** `a`, not the new one. The entire right-hand side is computed as a tuple before any assignment happens. This is the cleanest way to express a Fibonacci step, and it is the kind of detail that distinguishes Python from languages that assign left to right."
        },
        { type: "h", text: "Returning several values" },
        {
          type: "p",
          text: "A function that returns several values really returns one tuple. Callers can take the tuple whole, or unpack it into names — usually the latter, because names document meaning."
        },
        {
          type: "code",
          caption: "stats.py",
          code:
`def summarise(values):
    if not values:
        return None
    return min(values), max(values), sum(values) / len(values)

result = summarise([4, 9, 1, 7])
print(result)                     # (1, 9, 5.25)

low, high, mean = summarise([4, 9, 1, 7])
print(f"{low}-{high}, mean {mean}")   # 1-9, mean 5.25

nothing = summarise([])
print(nothing)                    # None`
        },
        { type: "h", text: "Tuple or list?" },
        {
          type: "table",
          head: ["Question", "Tuple", "List"],
          rows: [
            ["Can I change it after creating it?", "no", "yes"],
            ["Is each position a distinct meaning?", "usually", "rarely"],
            ["Will I add or remove items?", "never", "yes"],
            ["Can it be a dictionary key or set member?", "yes, if contents are hashable", "no"],
            ["Typical use", "a record: `(x, y)`, `(name, age)`", "a collection of similar things"]
          ]
        },
        {
          type: "p",
          text: "The practical test: if the items are *the same kind of thing* you will iterate over, use a list. If each position is a *different field*, use a tuple. A list of `(name, score)` pairs is both at once, which is exactly why it is such a common shape. A few smaller consequences are worth knowing. Sorting a tuple returns a list, because sorting implies a mutable result, and an f-string that interpolates a tuple prints it in parentheses. When a CSV row arrives as a positional sequence rather than a dict, it is naturally a tuple."
        },
        {
          type: "code",
          caption: "records.py",
          code:
`scores = [("Ada", 91), ("Grace", 88), ("Alan", 84)]

for name, score in scores:            # unpack each pair
    print(f"{name}: {score}")

total = sum(score for _, score in scores)
print(total)                          # 263

print(sorted(scores, key=lambda s: s[1]))   # lowest score first`
        },
        { type: "h", text: "When positions get unclear: namedtuple" },
        {
          type: "p",
          text: "Once a tuple has three or more fields, `record[2]` stops communicating anything. `collections.namedtuple` gives you a tuple that also has names, with no extra weight — it is still a real tuple, still hashable, still cheap."
        },
        {
          type: "code",
          caption: "named.py",
          code:
`from collections import namedtuple

Product = namedtuple("Product", "sku name price")

item = Product("A-12", "Keyboard", 49.0)
print(item.name)          # Keyboard
print(item[2])            # 49.0   still indexable
print(item)               # Product(sku='A-12', name='Keyboard', price=49.0)

sku, name, price = item   # still unpacks
print(price * 2)          # 98.0

# tuples are hashable, so they work as dict keys
stock = {item: 12}
print(stock[item])        # 12`
        },
        {
          type: "p",
          text: "Immutable and hashable also means tuples can be dictionary keys and set members, which lists cannot. Module 8 uses that when objects need a natural identity, and module 11 uses tuples to carry database query parameters safely. One trade-off worth naming: immutability does not make a tuple faster than a list in any way you can measure, so choose it for the guarantee rather than for speed. If a loop rebuilds a tuple on every iteration, you wanted a list and were paying for a promise you do not need."
        }
      ],
      exercises: [
        {
          title: "Unpack a staff record",
          difficulty: 1,
          prompt:
            "Given a tuple of `(name, department, salary)`, unpack it into variables and print a one-line summary with the annual salary and a 5% raise, formatted to two decimals.",
          tasks: [
            "Unpack in a single assignment statement.",
            "Compute the raise from the unpacked salary, not from an index.",
            "Print exactly one line."
          ],
          hints: [
            "`name, department, salary = record` is all you need.",
            "f-strings accept format specs: `{value:.2f}`."
          ],
          solution:
`record = ("Ada", "Computing", 52000)

name, department, salary = record
raised = salary * 1.05

print(f"{name} ({department}): {salary:.2f} -> {raised:.2f}")`,
          explanation:
            "Unpacking makes the rest of the function read in domain terms rather than index arithmetic, and it fails immediately if the tuple has the wrong length — a free shape check. Money is a display concern, so format only at the moment of printing, never in the stored value."
        },
        {
          title: "Return three statistics",
          difficulty: 2,
          prompt:
            "Write `stats(values)` that returns `(minimum, maximum, mean)` as a tuple, or `None` for an empty list. Then call it twice — once unpacking the result, once handling the empty case.",
          tasks: [
            "Use `min`, `max`, `sum` and `len`; no manual loops.",
            "Guard the empty list before dividing.",
            "Unpack the successful result into three named variables."
          ],
          hints: [
            "`sum(values) / len(values)` raises `ZeroDivisionError` on an empty list.",
            "Check the return value with `if result is None:` before unpacking."
          ],
          starter:
`def stats(values):
    # return (min, max, mean) or None
    pass

print(stats([4, 9, 1, 7]))
print(stats([]))`,
          solution:
`def stats(values):
    """Return (min, max, mean) for a non-empty sequence, else None."""
    if not values:
        return None
    return min(values), max(values), sum(values) / len(values)


result = stats([4, 9, 1, 7])
low, high, mean = result
print(f"min={low} max={high} mean={mean}")

empty = stats([])
if empty is None:
    print("no data")`,
          explanation:
            "Returning `None` is the simple option, but it pushes the check onto every caller — and callers forget. Module 7 replaces this with a raised exception so the failure cannot be ignored. Also note `not values`: it is true for `[]`, which is exactly the guard you want."
        },
        {
          title: "Three tuple bugs",
          difficulty: 2,
          prompt:
            "Each snippet fails or behaves wrongly. Identify the cause, fix it, and keep the intent — a fixed record of three values that must not be edited in place.",
          tasks: [
            "Fix the one-element tuple.",
            "Replace the illegal item assignment with a rebind.",
            "Explain why the dictionary lookup fails and fix it without turning the key into a string."
          ],
          hints: [
            "Count the commas, not the brackets.",
            "A tuple can be rebuilt: `(new_first,) + rest[1:]`."
          ],
          starter:
`# 1
t = (5)
a, b = t

# 2
size = (1920, 1080)
size[0] = 2560

# 3
grid = {}
grid[[1, 2]] = "start"`,
          solution:
`# 1  (5) is an int, not a tuple; the comma makes it one.
t = (5,)
a, b = (t[0], 5)
print(a, b)

# 2  tuples cannot be assigned into; rebuild instead.
size = (1920, 1080)
size = (2560, size[1])
print(size)

# 3  list keys are unhashable; use a tuple key.
grid = {}
grid[(1, 2)] = "start"
print(grid[(1, 2)])`,
          explanation:
            "All three are the same underlying issue: tuple semantics are enforced, not advisory. Unpacking two names from a one-element value raises `ValueError` before your code does anything, which is the loud failure you want. And a list key raises `TypeError: unhashable type: 'list'` at insertion time, not at lookup — one of the clearer messages Python gives."
        },
        {
          title: "Points with namedtuple",
          difficulty: 3,
          prompt:
            "Model 2D points with a `namedtuple`, compute the distance between two of them, and find the pair of points furthest apart. Print the winning pair using field names, not indices.",
          tasks: [
            "Define `Point = namedtuple(\"Point\", \"x y\")`.",
            "Write `distance(a, b)` using the Pythagorean formula (`** 0.5`).",
            "Compare every pair once — an inner loop starting after the outer index."
          ],
          hints: [
            "`for i, a in enumerate(points):` then `for b in points[i + 1:]:` visits each pair once.",
            "Track the best pair and the best distance in two variables."
          ],
          starter:
`from collections import namedtuple

Point = namedtuple("Point", "x y")
points = [Point(0, 0), Point(3, 4), Point(6, 8), Point(1, 1)]

# print the two furthest points and their distance`,
          solution:
`from collections import namedtuple

Point = namedtuple("Point", "x y")
points = [Point(0, 0), Point(3, 4), Point(6, 8), Point(1, 1)]


def distance(a, b):
    return ((a.x - b.x) ** 2 + (a.y - b.y) ** 2) ** 0.5


best_pair = None
best_distance = -1.0

for i, a in enumerate(points):
    for b in points[i + 1:]:
        d = distance(a, b)
        if d > best_distance:
            best_distance = d
            best_pair = (a, b)

first, second = best_pair
print(f"{first.x},{first.y} to {second.x},{second.y} = {best_distance:.2f}")`,
          explanation:
            "`points[i + 1:]` halves the work and, more importantly, avoids reporting each pair twice (A-B and B-A). This small quadratic scan is fine for four points; module 10 shows when such a scan stops being acceptable. Using `.x` and `.y` rather than `[0]` and `[1]` is the whole reason `namedtuple` exists here."
        }
      ],
      quiz: [
        {
          question: "Which literal creates a one-element tuple?",
          options: ["`(7)`", "`(7,)`", "`[7]`", "`tuple(7)`"],
          answer: 1,
          why:
            "The trailing comma is what makes it a tuple; `(7)` is just `7` in parentheses, and `tuple(7)` raises `TypeError` because an int is not iterable."
        },
        {
          question: "After `a, b = 1, 2; a, b = b, a + b`, what are `a` and `b`?",
          options: ["`2` and `3`", "`2` and `2`", "`1` and `3`", "`3` and `2`"],
          answer: 0,
          why:
            "The right-hand side is fully evaluated first as `(2, 3)` using the old values, then assigned. If you expected `b` to be `2`, you were assigning left to right in your head — a common and instructive mistake."
        },
        {
          question: "Why can a tuple be a dictionary key when a list cannot?",
          options: [
            "Tuples are shorter",
            "Tuples are hashable because they are immutable; lists are not",
            "Dictionaries convert tuple keys to strings automatically",
            "Lists can be keys if they contain only numbers"
          ],
          answer: 1,
          why:
            "Hash-based lookup requires a value whose hash never changes. A mutable list could be edited after being used as a key, which would make it unfindable. `TypeError: unhashable type: 'list'` is Python enforcing that invariant."
        }
      ],
      checklist: [
        "You can create a one-element tuple without looking it up.",
        "You have swapped two variables in one line.",
        "You have returned three values from a function and unpacked them.",
        "You can state a reason to choose a tuple over a list."
      ]
    },

    {
      id: "6.3",
      title: "Dictionaries",
      about: "Keyed lookup instead of index arithmetic, and the counting idiom you will reuse forever.",
      kind: "Concept + practice",
      minutes: 40,
      objectives: [
        "Create dictionaries and look values up by key, with and without a default.",
        "Iterate keys, values and pairs, and keep insertion order in mind.",
        "Use `get` and `setdefault` to build counters and groupings without `KeyError`.",
        "Model nested data (a dictionary of dictionaries) and update it safely.",
        "Replace a long `if`/`elif` chain with a dispatch table."
      ],
      blocks: [
        {
          type: "p",
          text: "A list answers \"what is at position 3?\". A dictionary answers \"what is the value for this key?\" — and it answers in roughly constant time no matter how many entries it holds. Whenever your data has a natural *name* rather than a position, a dictionary is usually the right container: a user by id, a price by product code, a count by word."
        },
        {
          type: "code",
          caption: "basics.py",
          code:
`prices = {"keyboard": 49.0, "mouse": 19.5, "monitor": 180.0}

print(prices["mouse"])           # 19.5
print(len(prices))               # 3
print("monitor" in prices)       # True

prices["cable"] = 6.0            # add
prices["mouse"] = 17.0           # overwrite
del prices["cable"]              # remove

print(prices)                    # {'keyboard': 49.0, 'mouse': 17.0, 'monitor': 180.0}`
        },
        {
          type: "p",
          text: "Keys are unique. Assigning to an existing key replaces the old value rather than adding a second entry, which makes a dictionary the natural home for \"latest value wins\" data. Keys must also be hashable: strings, numbers and tuples are fine; lists and sets are not. Membership tests keys rather than values, so asking whether a product name exists tells you nothing about its price — and a number is almost never the key you meant."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "[] raises, get() does not",
          text:
            "`prices[\"laptop\"]` raises `KeyError` when the key is absent. `prices.get(\"laptop\")` returns `None`, and `prices.get(\"laptop\", 0)` returns `0`. Use `[]` when a missing key is a bug, and `get()` when absence is expected."
        },
        { type: "h", text: "Iterating over a dictionary" },
        {
          type: "code",
          caption: "iterate.py",
          code:
`stock = {"keyboard": 12, "mouse": 40, "monitor": 3}

for name in stock:                    # keys, in insertion order
    print(name)

for qty in stock.values():
    print(qty)

for name, qty in stock.items():       # the common case
    print(f"{name:<10} {qty}")

print(sum(stock.values()))            # 55
print(sorted(stock.items(), key=lambda pair: pair[1]))  # by quantity`
        },
        {
          type: "p",
          text: "Dictionaries preserve insertion order, which is guaranteed by the language since 3.7. That is a convenience, not a sorting feature: `sorted()` is still how you order by key or value, and it returns a list of tuples. The `keys()`, `values()` and `items()` results are views rather than copies: they reflect later changes to the dictionary, which is efficient, but it also means iterating a view while mutating the dict raises `RuntimeError`. Wrap the view in `list()` when you need a stable snapshot."
        },
        { type: "h", text: "The counting idiom" },
        {
          type: "p",
          text: "Counting occurrences is the pattern you will write more than any other. The naive version raises `KeyError` on the first new word, so you guard it — with `get`, or with `setdefault`, which creates the entry if it is missing."
        },
        {
          type: "code",
          caption: "count.py",
          code:
`text = "the quick brown fox jumps over the lazy dog the fox"
counts = {}

for word in text.split():
    counts[word] = counts.get(word, 0) + 1

print(counts["the"])        # 2
print(counts["fox"])        # 2

top = sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))
print(top[:3])              # [('fox', 2), ('the', 2), ('brown', 1)]`
        },
        {
          type: "code",
          caption: "grouping.py",
          code:
`staff = [("Ada", "Computing"), ("Grace", "Computing"), ("Alan", "Maths")]

by_department = {}
for name, department in staff:
    by_department.setdefault(department, []).append(name)

print(by_department)
# {'Computing': ['Ada', 'Grace'], 'Maths': ['Alan']}`
        },
        {
          type: "p",
          text: "`setdefault(key, [])` returns the existing list or creates one, then `.append()` adds to whichever list came back. It is one line replacing three, and it is the standard way to group rows. `collections.defaultdict(list)` does the same job with even less ceremony once you are comfortable with imports."
        },
        { type: "h", text: "Nesting" },
        {
          type: "p",
          text: "Values can themselves be dictionaries. This is how you represent structured records without defining a class — a preview of module 8, and often the right choice for data you only read and print."
        },
        {
          type: "code",
          caption: "nested.py",
          code:
`students = {
    "s1": {"name": "Ada", "scores": [88, 91]},
    "s2": {"name": "Alan", "scores": [72, 65]},
}

print(students["s1"]["name"])            # Ada
print(sum(students["s1"]["scores"]) / 2) # 89.5

for sid, info in students.items():
    average = sum(info["scores"]) / len(info["scores"])
    print(f"{sid}: {info['name']} = {average:.1f}")

# safe access when a level might be missing
missing = students.get("s9", {}).get("name", "unknown")
print(missing)                           # unknown`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Chained [] on nested data is a KeyError waiting to happen",
          text:
            "`students[\"s9\"][\"name\"]` fails at the first missing key. Chain `get` with an empty-dict default when a level is optional, or check `if sid in students:` first. Module 7's exceptions give you a third option when a missing key really is exceptional."
        },
        { type: "h", text: "A dictionary instead of an if/elif chain" },
        {
          type: "p",
          text: "When a chain of `elif` statements only selects behaviour by name, the chain is data pretending to be code. Store the functions in a dictionary and call the one you looked up. Adding a case becomes adding an entry, and you cannot forget to update a branch."
        },
        {
          type: "code",
          caption: "dispatch.py",
          code:
`def add(a, b):
    return a + b

def subtract(a, b):
    return a - b

def multiply(a, b):
    return a * b

OPERATIONS = {"+": add, "-": subtract, "*": multiply}

def calculate(op, a, b):
    handler = OPERATIONS.get(op)
    if handler is None:
        return f"unknown operation: {op}"
    return handler(a, b)

print(calculate("*", 6, 7))      # 42
print(calculate("%", 6, 7))      # unknown operation: %`
        },
        {
          type: "table",
          head: ["Call", "Use it when", "Returns"],
          rows: [
            ["`d[k]`", "a missing key is a bug", "the value, or raises `KeyError`"],
            ["`d.get(k)`", "absence is normal", "value or `None`"],
            ["`d.get(k, default)`", "absence is normal, `None` is a valid value", "value or `default`"],
            ["`d.setdefault(k, v)`", "grouping into a fresh list or dict", "existing or newly inserted value"],
            ["`d.pop(k)`", "remove and use the value", "the value, or raises"],
            ["`d.update(other)`", "merge, later keys win", "`None`"],
            ["`d.items()`", "iterate pairs", "a view of `(key, value)` tuples"]
          ]
        },
        {
          type: "p",
          text: "One caution before moving on: dictionaries are fast because they hash keys, so keep keys small and immutable. And when you find yourself writing `d[str(i)]` to look things up by position, you wanted a list."
        }
      ],
      exercises: [
        {
          title: "A phone book with defaults",
          difficulty: 1,
          prompt:
            "Build a contacts dictionary, add one entry, overwrite another, look up a name that exists and one that does not, then remove an entry and print everything sorted by name.",
          tasks: [
            "Use `[]` for a key you know exists and `.get(name, \"unknown\")` for one that may not.",
            "Delete one contact with `del`.",
            "Print `sorted(contacts.items())` at the end."
          ],
          hints: [
            "`del d[key]` removes an entry; `d.pop(key)` removes and returns it.",
            "`sorted(d.items())` sorts by key first."
          ],
          solution:
`contacts = {"Ada": "555-0101", "Grace": "555-0102"}

contacts["Alan"] = "555-0103"
contacts["Ada"] = "555-0199"          # overwrite

print(contacts["Ada"])                 # 555-0199
print(contacts.get("Zoe", "unknown"))  # unknown

del contacts["Grace"]

for name, number in sorted(contacts.items()):
    print(f"{name}: {number}")`,
          explanation:
            "The two lookup styles teach the central habit: `[]` when a missing key means your program is wrong, `get` when absence is an ordinary outcome. Deleting `Grace` and then printing sorted output also shows that a dictionary is not sorted — the order comes from `sorted()`, not from storage."
        },
        {
          title: "Word frequency, top three",
          difficulty: 2,
          prompt:
            "Count every word in the given sentence with `get`, then print the three most common words with their counts. Ties should be ordered alphabetically.",
          tasks: [
            "Build the counts dictionary with a single loop.",
            "Sort the items by count descending and word ascending.",
            "Print only the first three."
          ],
          hints: [
            "`counts.get(word, 0) + 1` is the whole idiom.",
            "A tuple key `(-count, word)` sorts descending then alphabetically."
          ],
          starter:
`text = "red blue red green blue red amber green blue red"

# print the 3 most common words`,
          solution:
`text = "red blue red green blue red amber green blue red"

counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1

ranked = sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))

for word, count in ranked[:3]:
    print(f"{word:<8} {count}")`,
          explanation:
            "Without the `0` default this loop would raise `KeyError` on `blue` the first time it appears. The sorting key is also worth keeping: negating the count avoids `reverse=True`, which would reverse the alphabetical tie-break too. `collections.Counter` does the counting part in one line — build it by hand once so you know what it is doing."
        },
        {
          title: "Nested inventory",
          difficulty: 2,
          prompt:
            "Given an inventory of products with price and stock, write `sell(inventory, sku, qty)` that refuses to sell more than is in stock, and `report(inventory)` that prints total stock value and any product with fewer than five units left.",
          tasks: [
            "Mutate the nested stock value only when the sale succeeds.",
            "Return a short status string from `sell` instead of printing inside it.",
            "Compute total value as price times stock across all products."
          ],
          hints: [
            "`product = inventory.get(sku)` returns `None` for an unknown sku.",
            "Update nested values with `inventory[sku][\"stock\"] -= qty`."
          ],
          starter:
`inventory = {
    "KB-01": {"name": "Keyboard", "price": 49.0, "stock": 12},
    "MS-02": {"name": "Mouse", "price": 19.5, "stock": 3},
    "MN-03": {"name": "Monitor", "price": 180.0, "stock": 1},
}

# implement sell() and report()`,
          solution:
`inventory = {
    "KB-01": {"name": "Keyboard", "price": 49.0, "stock": 12},
    "MS-02": {"name": "Mouse", "price": 19.5, "stock": 3},
    "MN-03": {"name": "Monitor", "price": 180.0, "stock": 1},
}


def sell(inventory, sku, qty):
    product = inventory.get(sku)
    if product is None:
        return f"unknown sku {sku}"
    if product["stock"] < qty:
        return f"only {product['stock']} left of {product['name']}"
    product["stock"] -= qty
    return f"sold {qty} x {product['name']}"


def report(inventory):
    total = sum(p["price"] * p["stock"] for p in inventory.values())
    print(f"total stock value: {total:.2f}")
    for sku, p in inventory.items():
        if p["stock"] < 5:
            print(f"low stock: {sku} {p['name']} ({p['stock']})")


print(sell(inventory, "MS-02", 2))     # sold 2 x Mouse
print(sell(inventory, "MS-02", 5))     # only 1 left of Mouse
print(sell(inventory, "XX-99", 1))     # unknown sku XX-99
report(inventory)`,
          explanation:
            "Returning a status string keeps `sell` testable and lets the caller decide how to display it — the same reasoning as separating calculation from printing in module 5. Note that the stock check happens **before** the mutation: if you decrement first and validate second, a refused sale has already corrupted the data."
        },
        {
          title: "Refactor the calculator",
          difficulty: 3,
          prompt:
            "The `if`/`elif` chain below works. Rewrite it as a dispatch table of functions, keeping the same output, then add a `**` power operation without touching any conditional.",
          tasks: [
            "Move each branch body into its own small function.",
            "Build an `OPERATIONS` dict mapping symbols to functions.",
            "Return a clear message for an unknown operator instead of raising."
          ],
          hints: [
            "`OPERATIONS.get(op)` gives you the function or `None`.",
            "Calling the looked-up function is `handler(a, b)`."
          ],
          starter:
`def calculate(op, a, b):
    if op == "+":
        return a + b
    elif op == "-":
        return a - b
    elif op == "*":
        return a * b
    elif op == "/":
        return a / b
    else:
        return "unknown operation"

print(calculate("+", 3, 4))`,
          solution:
`def add(a, b):
    return a + b


def subtract(a, b):
    return a - b


def multiply(a, b):
    return a * b


def divide(a, b):
    return a / b


def power(a, b):
    return a ** b


OPERATIONS = {
    "+": add,
    "-": subtract,
    "*": multiply,
    "/": divide,
    "**": power,
}


def calculate(op, a, b):
    handler = OPERATIONS.get(op)
    if handler is None:
        return f"unknown operation: {op}"
    return handler(a, b)


print(calculate("+", 3, 4))       # 7
print(calculate("**", 2, 10))     # 1024
print(calculate("%", 3, 4))       # unknown operation: %`,
          explanation:
            "The behaviour is identical, but adding `**` required no new branch — a good sign the data now carries the structure. Watch the divide-by-zero case: it will raise `ZeroDivisionError`, which is correct, and module 7 shows how to handle it deliberately rather than hiding it behind a default."
        }
      ],
      quiz: [
        {
          question: "What does `d = {\"a\": 1}; print(d.get(\"b\"))` print?",
          options: ["`0`", "`None`", "It raises `KeyError`", "`False`"],
          answer: 1,
          why:
            "`get` without a default returns `None`; `d[\"b\"]` is what raises. `0` would require `d.get(\"b\", 0)`, and passing `0` by habit is how counting bugs become silent."
        },
        {
          question: "Which is the correct way to count words without a `KeyError`?",
          options: [
            "`counts[word] += 1`",
            "`counts[word] = counts.get(word, 0) + 1`",
            "`counts.setdefault(word) + 1`",
            "`counts.append(word)`"
          ],
          answer: 1,
          why:
            "`counts[word] += 1` fails on the first occurrence because the key does not exist yet. `get(word, 0)` supplies the zero. `setdefault(word)` with no value inserts `None`, which you cannot add to, and dictionaries have no `append`."
        },
        {
          question: "Why replace a long `if`/`elif` chain with a dictionary of functions?",
          options: [
            "Dictionaries run faster than every `if` statement in all cases",
            "The mapping becomes data, so adding a case means adding an entry, not a branch",
            "Python limits `elif` to four branches",
            "It removes the need to handle unknown inputs"
          ],
          answer: 1,
          why:
            "The speed difference is negligible at this scale; the real gain is structural. You still need a default path for unknown keys — `get` returning `None` — so option four is wrong in a way that produces a `TypeError` at runtime."
        }
      ],
      checklist: [
        "You can say when to use `[]` and when to use `get()`.",
        "You have written the counting idiom from memory.",
        "You have grouped records into lists with `setdefault`.",
        "You can read `students[\"s1\"][\"scores\"][0]` aloud and say what it is."
      ]
    },

    {
      id: "6.4",
      title: "Sets",
      about: "Uniqueness, fast membership, and comparing two collections in one line.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Create sets, deduplicate a list, and add or discard members.",
        "Combine sets with union, intersection, difference and symmetric difference.",
        "Explain why `in` is fast on a set and slow on a list.",
        "Know that set elements must be hashable, and use tuples when you need pairs.",
        "Choose a set when order and duplicates carry no meaning."
      ],
      blocks: [
        {
          type: "p",
          text: "A set is an **unordered** collection of **unique** values. Put the same item in twice and it is there once. That sounds limiting until you notice how often those are exactly the guarantees you want: tags on a post, ids already processed, the vocabulary of a document, the students enrolled on two courses at once."
        },
        {
          type: "code",
          caption: "basics.py",
          code:
`tags = {"python", "beginner", "python", "oop"}
print(tags)               # {'python', 'beginner', 'oop'} — order not guaranteed
print(len(tags))          # 3

emails = ["a@x.com", "b@x.com", "a@x.com"]
unique = set(emails)
print(unique)             # {'a@x.com', 'b@x.com'}
print(sorted(unique))     # ['a@x.com', 'b@x.com'] — sort when order matters

empty = set()             # NOT {} — that is an empty dict
print(type(empty))        # <class 'set'>`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "{} is an empty dictionary",
          text:
            "Braces with no content produce a `dict`, so `s = {}` then `s.add(\"x\")` raises `AttributeError: 'dict' object has no attribute 'add'`. Write `set()` for an empty set. Sets with content, like `{1, 2}`, are unambiguous."
        },
        { type: "h", text: "Adding, removing, testing" },
        {
          type: "code",
          caption: "members.py",
          code:
`seen = {"alice", "bob"}

seen.add("carol")
print(seen)               # {'alice', 'bob', 'carol'}

seen.discard("dave")      # no error if absent
# seen.remove("dave")     # KeyError if absent — use when absence is a bug

print("bob" in seen)      # True
print(len(seen))          # 3

seen.clear()
print(seen)               # set()`
        },
        {
          type: "p",
          text: "`discard` is the safe removal and `remove` is the strict one. That naming is consistent with lists' `remove`, which also raises: when Python offers two versions, the stricter one tends to be the one whose absence is a bug. Sets have no index, so they cannot answer what came first; when order carries meaning, keep a list or a dict and use a set only for the membership questions."
        },
        { type: "h", text: "Set algebra" },
        {
          type: "p",
          text: "This is where sets earn their place. Comparing two groups of things — who is in both, who is only in one — is a single operator instead of a nested loop with a flag."
        },
        {
          type: "code",
          caption: "algebra.py",
          code:
`python_club = {"Ada", "Grace", "Alan", "Edsger"}
maths_club = {"Grace", "Alan", "Barbara"}

print(python_club | maths_club)    # union: everyone
print(python_club & maths_club)    # intersection: both clubs
print(python_club - maths_club)    # difference: python only
print(maths_club - python_club)    # maths only
print(python_club ^ maths_club)    # symmetric difference: exactly one club

print(python_club.union(maths_club))          # method form, same result
print(python_club.issubset(python_club | maths_club))   # True`
        },
        {
          type: "table",
          head: ["Operator", "Method", "Meaning"],
          rows: [
            ["`a | b`", "`a.union(b)`", "everything in either"],
            ["`a & b`", "`a.intersection(b)`", "only in both"],
            ["`a - b`", "`a.difference(b)`", "in `a`, not in `b`"],
            ["`a ^ b`", "`a.symmetric_difference(b)`", "in exactly one of them"],
            ["`a <= b`", "`a.issubset(b)`", "every element of `a` is in `b`"]
          ]
        },
        {
          type: "p",
          text: "The operator forms only accept sets, while the method forms accept any iterable — `python_club.union([\"Linus\"])` works. Prefer operators for readability when both sides are sets, and methods when one side is a list you do not want to convert."
        },
        { type: "h", text: "Why membership is fast" },
        {
          type: "p",
          text: "Checking `x in a_set` hashes `x` and jumps almost straight to the answer; checking `x in a_list` compares against items one by one. For ten items nobody cares. For a hundred thousand, the difference is the difference between instant and a visible pause — and it is the most common reason a program that \"should be fast\" is not."
        },
        {
          type: "code",
          caption: "speed.py",
          code:
`import time

numbers = list(range(200_000))
values = set(numbers)

start = time.perf_counter()
print(199_999 in numbers)          # scans most of the list
print(f"list: {time.perf_counter() - start:.5f}s")

start = time.perf_counter()
print(199_999 in values)           # one hash lookup
print(f"set:  {time.perf_counter() - start:.5f}s")`
        },
        {
          type: "callout",
          kind: "note",
          title: "Convert once, then query many times",
          text:
            "Building a set costs one pass over the data, so the win arrives when you check membership repeatedly — inside a loop, or for every row of a file. Converting on every iteration can be slower than the list scan it replaced."
        },
        { type: "h", text: "What can go in a set" },
        {
          type: "p",
          text: "Set members must be hashable, which rules out lists and dictionaries. Tuples are fine, which is how you keep ordered pairs in a set — the classic case being edges of a graph or a deduplicated list of `(name, date)` records."
        },
        {
          type: "code",
          caption: "hashable.py",
          code:
`edges = {("A", "B"), ("B", "C"), ("A", "B")}
print(edges)               # {('A', 'B'), ('B', 'C')}

# sets cannot contain lists
# broken = {["A", "B"]}    # TypeError: unhashable type: 'list'

# frozenset: an immutable set, usable as a dict key or inside another set
groups = {frozenset({"Ada", "Grace"}), frozenset({"Alan"})}
print(len(groups))         # 2

lookup = {frozenset({"a", "b"}): "pair"}
print(lookup[frozenset({"b", "a"})])    # pair — order does not matter`
        },
        {
          type: "p",
          text: "That last line is a quietly useful property: `frozenset({\"b\", \"a\"})` equals `frozenset({\"a\", \"b\"})` and hashes the same, so it works as a lookup key for unordered combinations. Module 10 uses sets for exactly this reason when it needs to remember what has already been visited. Two practical notes. When you need uniqueness and insertion order together, `dict.fromkeys(items)` is the standard idiom, because dictionary keys are both unique and ordered, so `list(dict.fromkeys(rows))` deduplicates while keeping first-seen order. And be careful with `float('nan')`: a set can hold several nans because nan is not equal to itself, which is a useful reminder that NaN means missing data rather than a value."
        }
      ],
      exercises: [
        {
          title: "Canonicalise an email list",
          difficulty: 1,
          prompt:
            "Clean a messy list of email addresses: trim whitespace, lowercase everything, remove duplicates, and print the result sorted with a count.",
          tasks: [
            "Use a set comprehension or a loop that builds a set.",
            "Normalise before inserting — `\"A@X.com \"` and `\"a@x.com\"` are the same address.",
            "Print `len()` and the sorted list."
          ],
          hints: [
            "`email.strip().lower()` is the normalisation step.",
            "`sorted(set_of_strings)` returns a list you can print predictably."
          ],
          solution:
`raw = [
    "Ada@Example.com",
    " grace@example.com",
    "ADA@example.com ",
    "alan@example.com",
    "grace@example.com",
]

clean = {email.strip().lower() for email in raw}

print(len(clean))            # 3
for email in sorted(clean):
    print(email)`,
          explanation:
            "Normalise *before* deduplicating, never after — otherwise `\"ADA@example.com \"` and `\"ada@example.com\"` are two different strings and both survive. Also note that printing the set directly would give an arbitrary order, which is fine for a human but makes tests and diffs unstable."
        },
        {
          title: "Compare two enrolments",
          difficulty: 2,
          prompt:
            "Given two sets of student names, print: everyone on either course, students on both, students only on the first, students only on the second, and the count in each category.",
          tasks: [
            "Use `|`, `&`, `-` rather than loops.",
            "Print each group sorted so the output is stable.",
            "Label every line clearly."
          ],
          hints: [
            "`a - b` is \"in a but not b\"; order matters.",
            "Wrap each result in `sorted()` before printing."
          ],
          starter:
`python = {"Ada", "Grace", "Alan", "Edsger"}
databases = {"Grace", "Barbara", "Alan"}

# print the five groups`,
          solution:
`python = {"Ada", "Grace", "Alan", "Edsger"}
databases = {"Grace", "Barbara", "Alan"}

print("all:", sorted(python | databases))
print("both:", sorted(python & databases))
print("python only:", sorted(python - databases))
print("databases only:", sorted(databases - python))
print("exactly one:", sorted(python ^ databases))

print("counts:", len(python | databases), len(python & databases),
      len(python ^ databases))`,
          explanation:
            "The symmetric difference is the one people forget exists, and it is exactly what \"exactly one course\" means. Careful with the difference operator's direction: `python - databases` and `databases - python` are different sets, while `^` is order-independent."
        },
        {
          title: "Two set bugs",
          difficulty: 2,
          prompt:
            "Both snippets fail. Diagnose each, fix it, and keep the intent: remove every blocked tag, and store a pair of coordinates in the set.",
          tasks: [
            "Explain why modifying a set while looping over it raises.",
            "Fix the removal by building a new set.",
            "Fix the unhashable element without changing the data to a string."
          ],
          hints: [
            "`RuntimeError: Set changed size during iteration` is the message you are looking for.",
            "A tuple is hashable; a list is not."
          ],
          starter:
`# 1
tags = {"#python", "python", "#beginner", "#oop"}
for tag in tags:
    if tag.startswith("#"):
        tags.remove(tag)

# 2
visited = set()
visited.add([3, 4])`,
          solution:
`# 1  Build a new set instead of mutating during iteration.
tags = {"#python", "python", "#beginner", "#oop"}
kept = {tag for tag in tags if not tag.startswith("#")}
print(kept)          # {'python'}

# or, if you must mutate in place:
tags = {"#python", "python", "#beginner", "#oop"}
for tag in list(tags):        # iterate over a copy
    if tag.startswith("#"):
        tags.discard(tag)
print(tags)          # {'python'}

# 2  lists are unhashable; use a tuple.
visited = set()
visited.add((3, 4))
print(visited)       # {(3, 4)}`,
          explanation:
            "Iterating a live set while changing its size is undefined behaviour, so Python refuses immediately — a good error, because the alternative is skipping elements silently. The same trap exists for dictionaries (`RuntimeError: dictionary changed size during iteration`). Building a new container is usually clearer than mutating and is safe by construction."
        },
        {
          title: "Vocabulary comparison",
          difficulty: 3,
          prompt:
            "Given two short texts, report the number of unique words in each, the words they share, the words only in the first, and a Jaccard similarity score (intersection size divided by union size) rounded to two decimals.",
          tasks: [
            "Lowercase and strip punctuation — a simple `.strip(\".,!?\")` is enough.",
            "Build a set of words per text, then use set operations.",
            "Guard the union size in case both texts are empty."
          ],
          hints: [
            "`set(text.lower().split())` is a start; strip punctuation per word.",
            "Jaccard = `len(a & b) / len(a | b)`."
          ],
          starter:
`first = "The cat sat on the mat. The cat slept."
second = "The dog sat on the log. The dog slept."

# report unique counts, shared words, first-only words, Jaccard`,
          solution:
`first = "The cat sat on the mat. The cat slept."
second = "The dog sat on the log. The dog slept."


def vocabulary(text):
    words = (word.strip(".,!?").lower() for word in text.split())
    return {word for word in words if word}


a = vocabulary(first)
b = vocabulary(second)

shared = a & b
union = a | b
jaccard = len(shared) / len(union) if union else 0.0

print(f"unique: {len(a)} and {len(b)}")
print("shared:", sorted(shared))
print("first only:", sorted(a - b))
print(f"jaccard: {jaccard:.2f}")`,
          explanation:
            "The generator plus set comprehension keeps this to one readable pass, and `if word` drops the empty string left behind by stripping a bare `\".\"`. The guard on `union` matters: dividing by zero on empty input is exactly the kind of edge case that reaches production. Jaccard is a genuinely useful similarity measure for text, tags and sets of ids."
        }
      ],
      quiz: [
        {
          question: "What is the value of `len({1, 2, 2, 3, 3, 3})`?",
          options: ["`6`", "`3`", "`1`", "It raises a `ValueError`"],
          answer: 1,
          why:
            "A set keeps unique values only, so it holds three elements. The duplicate literals are collapsed when the set is constructed, without warning — which is either the feature you wanted or a data-quality bug you just lost."
        },
        {
          question: "Which expression gives the names in `a` but not in `b`?",
          options: ["`a | b`", "`a & b`", "`a - b`", "`a ^ b`"],
          answer: 2,
          why:
            "`-` is difference: keep what is in the left set and not the right. `^` looks similar but also includes what is only in `b`, which is a different question and a common mix-up."
        },
        {
          question: "Why does `s.add([1, 2])` fail?",
          options: [
            "Sets only accept numbers",
            "Lists are unhashable, and set membership relies on hashing",
            "The method is called `append` for lists",
            "Sets have a maximum size of one per value type"
          ],
          answer: 1,
          why:
            "A set is a hash table, so every element needs a stable hash; mutating a list would change its hash and make it unfindable. Use a tuple `(1, 2)` when you need an ordered pair in a set."
        }
      ],
      checklist: [
        "You can deduplicate a list without a loop.",
        "You know `{}` is a dict and `set()` is the empty set.",
        "You have used intersection and difference on real data.",
        "You can explain why `in` is fast on a set."
      ]
    },

    {
      id: "6.5",
      title: "Comprehensions and choosing a structure",
      about: "Build containers in one expression, then pick the right container on purpose.",
      kind: "Concept + practice",
      minutes: 40,
      objectives: [
        "Write list comprehensions with a transform and an optional filter.",
        "Build dictionaries and sets with comprehension syntax.",
        "Know when a nested comprehension should become a loop.",
        "Use generator expressions in `sum`, `any` and `all`.",
        "Choose between list, tuple, dict and set from the operations you need."
      ],
      blocks: [
        {
          type: "p",
          text: "A comprehension builds a container from an iterable in a single expression. It is not a different algorithm — it is the same loop with the boilerplate removed. That matters because the boilerplate is where the bugs live: the empty list you forgot to create, the `append` inside the wrong indentation level, the condition applied after the transformation instead of before."
        },
        {
          type: "code",
          caption: "equivalent.py",
          code:
`numbers = [1, 2, 3, 4, 5]

squares = []
for n in numbers:
    squares.append(n * n)

same = [n * n for n in numbers]

print(squares)     # [1, 4, 9, 16, 25]
print(same)        # [1, 4, 9, 16, 25]`
        },
        {
          type: "p",
          text: "Read a comprehension right to left: for each `n` in `numbers`, evaluate `n * n`, collect the results. The `for` clause sets the scope; the expression before it decides what goes in the new list. In Python 3 a comprehension has its own scope, so the loop variable does not leak into the surrounding code and cannot silently overwrite a name you were using."
        },
        { type: "h", text: "Filtering and transforming" },
        {
          type: "code",
          caption: "filters.py",
          code:
`words = ["loop", "if", "dictionary", "set", "algorithm"]

long_words = [w for w in words if len(w) > 4]
print(long_words)                    # ['dictionary', 'algorithm']

upper = [w.upper() for w in words]
print(upper[:2])                     # ['LOOP', 'IF']

# transform and filter in one pass
shouty = [w.upper() for w in words if w.startswith("a")]
print(shouty)                        # ['ALGORITHM']

prices = [4.5, 12.0, 3.25, 20.0]
with_tax = [round(p * 1.2, 2) for p in prices if p > 5]
print(with_tax)                      # [14.4, 24.0]`
        },
        {
          type: "callout",
          kind: "tip",
          title: "One loop and one condition is the sweet spot",
          text:
            "If a comprehension needs two `for` clauses *and* a condition, or spans more than about 80 characters, write a named loop or a small function. The reader's time costs more than the three saved lines."
        },
        { type: "h", text: "Dict and set comprehensions" },
        {
          type: "code",
          caption: "dictcomp.py",
          code:
`words = ["loop", "if", "set"]

lengths = {w: len(w) for w in words}
print(lengths)               # {'loop': 4, 'if': 2, 'set': 3}

# invert a mapping — note that collisions lose data
codes = {"red": 1, "green": 2, "crimson": 1}
by_number = {number: name for name, number in codes.items()}
print(by_number)             # {1: 'crimson', 2: 'green'}

initials = {w[0].upper() for w in words}
print(initials)              # {'L', 'I', 'S'}

# filter inside a dict comprehension
expensive = {name: p for name, p in
             {"keyboard": 49.0, "mouse": 19.5, "monitor": 180.0}.items()
             if p > 40}
print(expensive)             # {'keyboard': 49.0, 'monitor': 180.0}`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Inverting a dictionary silently drops duplicates",
          text:
            "`{v: k for k, v in d.items()}` keeps only the **last** key for each value. If duplicates are possible and matter, invert into a dictionary of lists with `setdefault` instead, or invert into pairs and inspect the count."
        },
        { type: "h", text: "Nested comprehensions, used sparingly" },
        {
          type: "p",
          text: "You can nest comprehensions, and one nesting level — flattening a grid — is genuinely idiomatic. Beyond that the expression becomes something to decode rather than read, and a loop wins. A useful test: if you cannot say the expression out loud in one breath, the reader cannot either, and a named loop with a comment is the kinder choice."
        },
        {
          type: "code",
          caption: "nested.py",
          code:
`grid = [[1, 2, 3], [4, 5, 6]]

flat = [value for row in grid for value in row]
print(flat)                       # [1, 2, 3, 4, 5, 6]

doubled = [[value * 2 for value in row] for row in grid]
print(doubled)                    # [[2, 4, 6], [8, 10, 12]]

pairs = [(a, b) for a in "AB" for b in (1, 2)]
print(pairs)                      # [('A', 1), ('A', 2), ('B', 1), ('B', 2)]

# this one is too clever — prefer a named loop
messy = [[r[c] for r in grid] for c in range(3) if any(r[c] > 3 for r in grid)]
print(messy)                      # [[4], [5], [6]]`
        },
        { type: "h", text: "Generator expressions" },
        {
          type: "p",
          text: "Drop the square brackets and you get a generator: values are produced one at a time instead of building a list. For `sum`, `any`, `all` and `max`, that means no intermediate list at all — the difference between constant and linear memory."
        },
        {
          type: "code",
          caption: "generators.py",
          code:
`scores = [88, 91, 72, 65]

print(sum(s for s in scores if s >= 80))   # 179
print(any(s < 50 for s in scores))         # False
print(all(s >= 60 for s in scores))        # True
print(max(scores))

total = sum(s * 2 for s in scores)         # nothing is stored
print(total)                               # 632`
        },
        {
          type: "p",
          text: "`any` and `all` short-circuit: they stop at the first decisive value. That makes `any(x in seen for x in rows)` a readable existence test, and it is why the generator form is preferred over building a list of booleans you immediately throw away."
        },
        { type: "h", text: "Choosing the structure" },
        {
          type: "table",
          head: ["You need...", "Use", "Because"],
          rows: [
            ["an ordered sequence you will edit", "`list`", "indexing, slicing, appending, sorting"],
            ["a fixed record of a few named fields", "`tuple` / `namedtuple`", "immutable, hashable, unpacks into names"],
            ["lookup by name or id", "`dict`", "average constant-time key lookup"],
            ["uniqueness, or fast membership", "`set`", "duplicates collapse, `in` is a hash probe"],
            ["a set you must use as a key", "`frozenset`", "same guarantees, immutable and hashable"],
            ["a queue you pop from the left", "`collections.deque`", "`list.pop(0)` shifts every element"]
          ]
        },
        {
          type: "code",
          caption: "same-data.py",
          code:
`rows = ["ada", "grace", "alan", "ada"]

ordered = list(rows)                 # keep every row, in order
unique = set(rows)                   # drop duplicates
counts = {name: rows.count(name) for name in set(rows)}   # count by name
first_seen = {}                      # first occurrence order retained
for name in rows:
    first_seen.setdefault(name, 0)
    first_seen[name] += 1

print(ordered)        # ['ada', 'grace', 'alan', 'ada']
print(unique)         # {'ada', 'grace', 'alan'}
print(counts)         # {'ada': 2, 'grace': 1, 'alan': 1}
print(first_seen)     # {'ada': 2, 'grace': 1, 'alan': 1}`
        },
        {
          type: "callout",
          kind: "note",
          title: "The choice shows up later as speed",
          text:
            "Ten thousand rows hide the difference between a list scan and a set lookup; ten million do not. Module 10 measures this properly with Big-O, but the rule of thumb is available now: if the question is *is it present?*, reach for a set."
        },
        {
          type: "p",
          text: "One last habit: convert between structures freely and deliberately. `set(rows)` then `sorted(...)` gives you unique values in a stable order, which is often the exact answer a report needs. The cost of one conversion is a single pass; the cost of the wrong structure is a nested loop you will regret. `map` and `filter` still exist and are occasionally the clearest choice when you already hold a named function, but with a `lambda` a comprehension is almost always more legible because the condition sits in the same expression."
        }
      ],
      exercises: [
        {
          title: "Three loops, three comprehensions",
          difficulty: 1,
          prompt:
            "Rewrite each of the three loops as a single comprehension, keeping the output identical.",
          tasks: [
            "Squares of the numbers 1 to 10.",
            "Only the even numbers, doubled.",
            "The lengths of the words, skipping empty strings."
          ],
          hints: [
            "The expression goes before `for`; the filter goes after.",
            "`[f(x) for x in xs if cond(x)]` is the general shape."
          ],
          starter:
`squares = []
for n in range(1, 11):
    squares.append(n * n)

doubled = []
for n in range(1, 11):
    if n % 2 == 0:
        doubled.append(n * 2)

words = ["loop", "", "set", " ", "tuple"]
lengths = []
for w in words:
    if w.strip():
        lengths.append(len(w))`,
          solution:
`squares = [n * n for n in range(1, 11)]
print(squares)      # [1, 4, 9, ..., 100]

doubled = [n * 2 for n in range(1, 11) if n % 2 == 0]
print(doubled)      # [4, 8, 12, 16, 20]

words = ["loop", "", "set", " ", "tuple"]
lengths = [len(w) for w in words if w.strip()]
print(lengths)      # [4, 3, 5]`,
          explanation:
            "The third one is the interesting rewrite: `if w.strip()` uses the truthiness of the stripped string, so both `\"\"` and `\" \"` are skipped — the same test the original loop applied. Notice that the comprehension never needed `append`, so there is no chance of building it in the wrong scope."
        },
        {
          title: "Invert a mapping, honestly",
          difficulty: 2,
          prompt:
            "Given a dictionary of product to price, build a price-to-product lookup. Then handle the case where two products share a price, without losing data.",
          tasks: [
            "Write the naive inversion first and show what it loses.",
            "Rewrite it to map each price to a **list** of products.",
            "Print both results and explain the difference in a comment."
          ],
          hints: [
            "The naive version is `{v: k for k, v in d.items()}`.",
            "Use `setdefault(price, []).append(name)` for the multi-value version."
          ],
          solution:
`prices = {"keyboard": 49.0, "mouse": 19.5, "cable": 49.0}

naive = {price: name for name, price in prices.items()}
print(naive)      # {49.0: 'cable', 19.5: 'mouse'} — keyboard is gone

grouped = {}
for name, price in prices.items():
    grouped.setdefault(price, []).append(name)

print(grouped)    # {49.0: ['keyboard', 'cable'], 19.5: ['mouse']}

# Naive inversion keeps only the LAST name for each price because
# dictionary keys are unique: the second 49.0 overwrites the first.`,
          explanation:
            "This is the trap the lesson's callout warned about, made concrete. The grouped version is also the shape you want whenever \"many things share one key\" — module 11 uses exactly this to group rows by a column. If you only need prices and not names, a `set` of prices would have been the cheapest answer of all."
        },
        {
          title: "Rows to report",
          difficulty: 2,
          prompt:
            "Parse these `\"region,product,amount\"` rows into a list of dictionaries with numeric amounts, then compute total sales per region and print them highest first.",
          tasks: [
            "Use a list comprehension with `split(\",\")` and unpacking.",
            "Convert the amount with `float()` during parsing, not later.",
            "Aggregate with a dictionary, then sort by value descending."
          ],
          hints: [
            "`region, product, amount = row.split(\",\")` unpacks in one step.",
            "Build the total with `totals.get(region, 0) + amount`."
          ],
          starter:
`raw = [
    "north,keyboard,490.0",
    "south,mouse,195.0",
    "north,monitor,180.0",
    "east,cable,60.0",
    "south,keyboard,98.0",
]

# parse, aggregate, print`,
          solution:
`raw = [
    "north,keyboard,490.0",
    "south,mouse,195.0",
    "north,monitor,180.0",
    "east,cable,60.0",
    "south,keyboard,98.0",
]

sales = [
    {"region": region, "product": product, "amount": float(amount)}
    for region, product, amount in (row.split(",") for row in raw)
]

totals = {}
for sale in sales:
    totals[sale["region"]] = totals.get(sale["region"], 0) + sale["amount"]

for region, amount in sorted(totals.items(), key=lambda pair: -pair[1]):
    print(f"{region:<6} {amount:8.2f}")`,
          explanation:
            "Converting during parsing means every later stage can assume a number, which is the boundary rule from module 1 applied to data. The generator inside the comprehension (`row.split(\",\") for row in raw`) avoids building an intermediate list of lists — a small thing now, the difference between streaming and buffering in module 7's pipeline."
        },
        {
          title: "Pick the structure on purpose",
          difficulty: 3,
          prompt:
            "From a list of `(student, course)` pairs, build all four of these and use each one for a query it is uniquely good at: a set of courses, a dictionary course to list of students, a dictionary student to set of courses, and a list preserving enrolment order.",
          tasks: [
            "Use `setdefault` for the grouped dictionary.",
            "Use a set per student so duplicate enrolments collapse.",
            "Answer: how many distinct courses, who takes both `maths` and `python`, and does `alan` take `art`?"
          ],
          hints: [
            "The list preserves order; the set answers membership; the dict answers lookup by name.",
            "For \"takes both\", intersect the two sets from the student dictionary."
          ],
          starter:
`pairs = [
    ("ada", "python"),
    ("grace", "python"),
    ("alan", "maths"),
    ("ada", "maths"),
    ("grace", "art"),
    ("ada", "python"),
]

# build the four structures, then answer the three questions`,
          solution:
`pairs = [
    ("ada", "python"),
    ("grace", "python"),
    ("alan", "maths"),
    ("ada", "maths"),
    ("grace", "art"),
    ("ada", "python"),
]

order = list(pairs)                                   # history, duplicates kept
courses = {course for _, course in pairs}             # unique course names

by_course = {}
for student, course in pairs:
    by_course.setdefault(course, []).append(student)

by_student = {}
for student, course in pairs:
    by_student.setdefault(student, set()).add(course)

print(sorted(courses))                      # ['art', 'maths', 'python']
print(by_course["python"])                  # ['ada', 'grace', 'ada']
print(sorted(by_student["ada"]))            # ['maths', 'python']

print(len(courses))                                       # 3
print(sorted(by_student["ada"] & by_student["grace"]))    # ['python']
print("art" in by_student.get("alan", set()))             # False`,
          explanation:
            "Each structure answers a different question cheaply: the set for uniqueness and membership, the dict for lookup by name, the list for history. Note the asymmetry in `by_course` — a list keeps duplicates and enrolment order, which is often what a register needs, while `by_student` uses a set because a student's course list has no meaningful order or duplicates. Also note `by_student.get(\"alan\", set())`: a missing student must not raise."
        }
      ],
      quiz: [
        {
          question: "Which comprehension keeps only the even numbers, doubled?",
          options: [
            "`[n * 2 for n in nums if n % 2 == 0]`",
            "`[n for n in nums if n * 2 % 2 == 0]`",
            "`[n * 2 if n for n in nums if n % 2]`",
            "`[for n in nums if n % 2 == 0: n * 2]`"
          ],
          answer: 0,
          why:
            "Filter first, then transform: the `if` clause selects evens and the expression doubles them. Option two filters on a condition that is always true for integers, and option three is not valid syntax."
        },
        {
          question: "What does `{v: k for k, v in {\"a\": 1, \"b\": 1}.items()}` produce?",
          options: [
            "`{1: 'a', 1: 'b'}`",
            "`{1: 'b'}`",
            "`{'a': 1, 'b': 1}`",
            "It raises `ValueError`"
          ],
          answer: 1,
          why:
            "A dictionary cannot hold two entries with the same key, so the second insertion overwrites the first and only `'b'` survives. That silent data loss is why inverting into lists is the safer pattern when duplicates are possible."
        },
        {
          question: "When is a `set` the wrong choice?",
          options: [
            "When you need to know whether an id has already been processed",
            "When you need the items in a predictable order, or with duplicates",
            "When the items are strings",
            "When you need intersection with another collection"
          ],
          answer: 1,
          why:
            "Sets are unordered by definition and collapse duplicates, so they cannot answer \"what came first?\" or \"how many times?\". Sort a set when you need stable output, or keep a list or dict when order and counts matter."
        }
      ],
      checklist: [
        "You can rewrite a filter-and-append loop as a comprehension.",
        "You know that nested comprehensions have a readability limit.",
        "You have used a generator expression inside `sum()` or `any()`.",
        "You can justify each of the four containers with a concrete use."
      ]
    }
  ]
});
