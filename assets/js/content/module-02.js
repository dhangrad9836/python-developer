/* Module 2 — Values, Variables & Strings */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 2,
  slug: "values-and-strings",
  title: "Values, Variables & Strings",
  tagline: "Names, numbers and text — the three things every later program is built from.",
  level: "Core",
  minutes: 150,
  summary:
    "This module is about the raw material: what a variable actually is in Python, how integers and floats really behave, and how to slice, clean and format text. Strings are half of everything you will ever do — input, output, filenames, errors — so they get a full lesson to themselves.",
  objectives: [
    "Explain what a variable is in Python: a name bound to an object, not a typed box.",
    "Predict the result of `/`, `//`, `%`, `**` and mixed-type arithmetic, including float rounding error.",
    "Slice, clean and combine strings with the methods you will use every day.",
    "Control output precisely with f-string format specifications.",
    "Read input from the terminal, convert it to numbers, and know why that conversion is mandatory."
  ],
  lessons: [
    {
      id: "2.1",
      title: "Variables, assignment and references",
      about: "Names are labels on objects, not boxes holding values — and that changes what assignment means.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Describe assignment as binding a name to an object.",
        "Apply Python's naming rules and conventions, including constants and snake_case.",
        "Use augmented assignment and multiple assignment correctly.",
        "Explain why two names can point at the same object (preview of module 6)."
      ],
      blocks: [
        {
          type: "p",
          text: "A variable in Python is not a box that holds a value. It is a **name** attached to an **object** that lives somewhere in memory. `name = \"Ada\"` builds the string object `\"Ada\"` and attaches the label `name` to it. Assignment never copies anything; it points a label at a thing."
        },
        {
          type: "code",
          caption: "binding.py",
          code:
`name = "Ada"
age = 36

print(name)        # Ada
print(age)         # 36
print(type(age))   # <class 'int'>`
        },
        {
          type: "p",
          text: "That single sentence explains a lot of behaviour that otherwise looks arbitrary. When you assign to a name that already exists, Python does not change the old object — it moves the label."
        },
        {
          type: "code",
          caption: "rebinding.py",
          code:
`score = 10
first = score      # both names now point at the int 10
score = 25         # score points at a new int; first still points at 10

print(score)       # 25
print(first)       # 10`
        },
        {
          type: "p",
          text: "No copy happened at line 2, and no value was overwritten at line 3. `first` keeps its object because rebinding `score` only moved one label."
        },
        { type: "h", text: "Names have no type; objects do" },
        {
          type: "p",
          text: "Python is **dynamically typed**, which means a name may refer to an int today and a string tomorrow. The interpreter checks types when an operation runs, not when the variable is declared. That is why there is no `int score;` line anywhere in Python."
        },
        {
          type: "code",
          caption: "dynamic.py",
          code:
`value = 42
print(type(value))     # <class 'int'>

value = "forty-two"
print(type(value))     # <class 'str'>

value = 3.14
print(type(value))     # <class 'float'>`
        },
        {
          type: "p",
          text: "The freedom is real but not free: nothing stops you from reassigning a total to `\"none\"` halfway through a script and breaking arithmetic forty lines later. The discipline that replaces static types is naming — a name that says what it holds, and never being reused for something else."
        },
        { type: "h", text: "Two names, one object" },
        {
          type: "p",
          text: "For immutable objects such as numbers and strings, sharing an object is invisible: you can never change the object, only rebind names. For a **mutable** object such as a list, two names pointing at the same object can both see changes, and that surprises almost everyone once. Lists arrive properly in module 6; the shape of the problem is worth meeting now."
        },
        {
          type: "code",
          caption: "shared.py",
          code:
`a = [1, 2, 3]
b = a              # b is a second label on the same list
b.append(4)        # mutate through b
print(a)           # [1, 2, 3, 4] — a sees it too

b = [9]            # rebinding b attaches b to a NEW list
print(a)           # [1, 2, 3, 4] — unchanged
print(b)           # [9]`
        },
        {
          type: "callout",
          kind: "note",
          title: "Mutating and rebinding are different verbs",
          text:
            "`b.append(4)` **mutates** the object both names share. `b = [9]` **rebinds** only `b`. Read the second one as \"move the label\", not \"change the thing\". Module 6 returns to this with copying (`a[:]`, `list(a)`) and the reasons to choose one."
        },
        { type: "h", text: "Naming rules and conventions" },
        {
          type: "p",
          text: "The rules are what Python enforces; the conventions are what other programmers expect. Break the rules and you get a `SyntaxError`; break the conventions and your code works but reads like it was written by someone who does not care."
        },
        {
          type: "list",
          items: [
            "**Rules:** letters, digits and underscores only; cannot start with a digit; case-sensitive; cannot be a keyword such as `if`, `class` or `None`.",
            "**Convention:** `snake_case` for variables and functions, `UPPER_CASE` for constants, `CapWords` for classes (module 8).",
            "**Convention:** descriptive names. `total_price` beats `tp`; `i` is fine only as a short-lived counter in a loop."
          ]
        },
        {
          type: "code",
          caption: "naming.py",
          code:
`# good
order_total = 84.60
MAX_RETRIES = 3
customer_name = "Ada"

# legal but hostile
x = 84.60
M = 3
cn = "Ada"

# shadowing builtins: legal, and a bad idea
list = [1, 2, 3]      # now list() is no longer callable`
        },
        {
          type: "callout",
          kind: "tip",
          title: "A constant is a promise, not a lock",
          text:
            "`UPPER_CASE` tells the next reader *do not reassign this*. Python will not stop you — there is no `const`. The value of the convention is that configuration lives in one obvious place at the top of the file."
        },
        { type: "h", text: "Augmented assignment" },
        {
          type: "p",
          text: "`x += 1` means `x = x + 1`. The same shorthand exists for `-=`, `*=`, `/=`, `//=`, `%=` and `**=`. It is not just brevity: for a mutable object, an augmented assignment may mutate in place rather than rebind, which matters again in module 6."
        },
        {
          type: "code",
          caption: "augmented.py",
          code:
`count = 0
count += 1          # 1
count += 1          # 2

price = 20.0
price *= 1.2        # 24.0
price //= 2         # 12.0

note = "item"
note += ": coffee"  # 'item: coffee'
print(note)`
        },
        { type: "h", text: "Multiple assignment, None, and del" },
        {
          type: "p",
          text: "Python can assign several names in one statement, which is how you swap two values without a temporary variable."
        },
        {
          type: "code",
          caption: "multi.py",
          code:
`x, y = 1, 2
x, y = y, x           # swap
print(x, y)           # 2 1

a = b = 0             # both names point at the same int 0
print(a, b)

result = None         # 'no value yet', deliberately
print(result is None) # True

del a                 # remove the name a
print(b)              # 0 still exists`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "del deletes the name, not the object",
          text:
            "`del a` removes the label `a`. Any other name pointing at the same object is unaffected. Using a deleted name raises `NameError`. Do not use `del` to \"free memory\" — that is the garbage collector's job, and it does it automatically when the last name lets go."
        },
        {
          type: "p",
          text: "`None` is a genuine object of type `NoneType`, used for \"absent\" or \"not computed yet\". You will meet it constantly: every function without an explicit `return` gives you `None`, and database columns can be `NULL` (module 11). Test for it with `is None`, never `== None` — module 3 explains exactly why."
        }
      ],
      exercises: [
        {
          title: "Trace the rebindings",
          difficulty: 1,
          prompt:
            "Without running it, predict every printed line of this program. Then run it and reconcile any surprises.",
          tasks: [
            "Write your predicted output as comments above each `print`.",
            "Run the file and compare.",
            "For each line that surprised you, explain in one sentence which name was rebound."
          ],
          hints: [
            "Only one of the three assignments to `score` affects the name `backup`.",
            "Assignment moves a label; it never copies a value."
          ],
          starter:
`score = 10
backup = score
score = 20
score += 5
print(score)
print(backup)`,
          solution:
`score = 10
backup = score       # both point at int 10
score = 20           # score now points at 20
score += 5           # score now points at 25
print(score)         # 25
print(backup)        # 10  <- never touched`,
          explanation:
            "The trap is expecting `backup` to track `score`. Rebinding and augmented assignment both create a new object and attach the label `score` to it; `backup` keeps the original. This is the mental model that makes the list aliasing in module 6 predictable instead of mysterious."
        },
        {
          title: "Clean up a naming disaster",
          difficulty: 2,
          prompt:
            "This working script is unreadable and shadows two builtins. Rename everything to convention and lift the configuration values into constants at the top — without changing the output.",
          tasks: [
            "Use `snake_case` for values that change; `UPPER_CASE` for the tax rate and the discount.",
            "Rename `list` and `sum` so the builtins are usable again.",
            "Keep the arithmetic identical; verify the printed total is unchanged."
          ],
          hints: [
            "`sum` shadows a builtin you will want in module 6 — call it `order_total` instead.",
            "Constants belong before the code that uses them, at the very top of the file."
          ],
          starter:
`list = 120
sum = 0
TP = 0.2
disc = 0.1

sum = list * (1 - disc)
sum = sum * (1 + TP)
print(round(sum, 2))`,
          solution:
`"""Order total with discount then tax."""

DISCOUNT_RATE = 0.1
TAX_RATE = 0.2

subtotal = 120

discounted = subtotal * (1 - DISCOUNT_RATE)
order_total = discounted * (1 + TAX_RATE)

print(round(order_total, 2))   # 129.6`,
          explanation:
            "Renaming is the cheapest refactor in existence and the one beginners skip most. Note the accidental bug you also removed: the original used `sum` for two different meanings, so the reader cannot tell whether the second line overwrites the first on purpose. One name, one meaning."
        },
        {
          title: "Build a receipt with augmented assignment",
          difficulty: 2,
          prompt:
            "Start from a zeroed `total` and add three item prices to it with `+=`. Then apply a 7.5% tax with `*=`, apply a 10% discount with `-=` on a separate variable, and print both figures to two decimals.",
          tasks: [
            "Use `+=` three times; do not write `total = total + ...` anywhere.",
            "Cache the tax amount before subtracting, so you can print it separately.",
            "Print the final total with `round(value, 2)` and label both lines."
          ],
          hints: [
            "To keep the tax figure, compute `tax = total * 0.075` before you modify `total`.",
            "`-=` is shorthand for the same subtraction you would write longhand."
          ],
          solution:
`total = 0.0
total += 4.50      # coffee
total += 6.00      # sandwich
total += 2.25      # juice

tax = total * 0.075
total += tax
total -= total * 0.10        # 10% loyalty discount

print(f"Subtotal: {total - tax:.2f}")
print(f"Tax:      {tax:.2f}")
print(f"Total:    {total:.2f}")`,
          explanation:
            "Two things to notice. First, `total` accumulates through a sequence of small mutations, which is exactly how real totals are built. Second, the printed subtotal is a lie — it is the post-tax total with tax subtracted again, and float error can make it differ in the last digit. When a figure matters, keep the components separate instead of reconstructing them."
        },
        {
          title: "The aliasing puzzle",
          difficulty: 3,
          prompt:
            "Predict all four printed values before running. Then explain, in comments, which lines mutate a shared object and which lines only rebind a name.",
          tasks: [
            "Label each assignment as *mutate* or *rebind*.",
            "Explain why the third print still shows four items.",
            "State what you would write instead if you wanted a genuinely separate list — a preview of module 6."
          ],
          hints: [
            "`.append()` changes the object; `=` changes the label.",
            "Two labels on the same object see every mutation, whichever name performs it."
          ],
          starter:
`a = [1, 2, 3]
b = a
b.append(4)
print(a)
print(b)
b = [9]
print(a)
print(len(a))`,
          solution:
`a = [1, 2, 3]
b = a               # rebind: b and a label the same list
b.append(4)         # MUTATE: the shared list becomes [1, 2, 3, 4]
print(a)            # [1, 2, 3, 4]
print(b)            # [1, 2, 3, 4]  identical object

b = [9]             # REBIND: b leaves the old list alone
print(a)            # [1, 2, 3, 4]  untouched
print(len(a))       # 4

# A real copy (module 6):
c = a[:]
c.append(5)
print(a)            # [1, 2, 3, 4]
print(c)            # [1, 2, 3, 4, 5]`,
          explanation:
            "`b = a` is the interesting line: it looks like a copy and is not. The rule that keeps you safe is to ask \"did I rebind or mutate?\" at every assignment involving an object that can change. Slicing (`a[:]`) and `list(a)` both produce new lists; `a.append` never does."
        }
      ],
      quiz: [
        {
          question: "After `x = 5`, `y = x`, `x = 9`, what is `y`?",
          options: ["9", "5", "`None`", "It raises `NameError`"],
          answer: 1,
          why:
            "`y` was bound to the int object `5`; rebinding `x` attaches the label `x` to a different object and leaves `y` alone. The tempting answer is 9, which would be true in a language where variables are boxes that get copied on assignment."
        },
        {
          question: "Which name is illegal in Python?",
          options: ["`total_2`", "`_private`", "`2nd_total`", "`Total`"],
          answer: 2,
          why:
            "A name may not start with a digit. `_private` is legal (a convention meaning internal), and `Total` is legal though unconventional — only class names should use CapWords."
        }
      ],
      checklist: [
        "You can say out loud what `name = value` does to the object and to the label.",
        "You know the difference between rebinding and mutating.",
        "Your variables are `snake_case` and your constants are `UPPER_CASE`.",
        "You have used `+=`, a multiple assignment, and `None` deliberately."
      ]
    },

    {
      id: "2.2",
      title: "Numbers and arithmetic",
      about: "Integers, floats, integer division, remainders, and the rounding error nobody warns you about.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Choose between `/`, `//` and `%` and predict each result, including with negatives.",
        "Apply operator precedence and use `**` correctly.",
        "Explain why `0.1 + 0.2` is not `0.3` and how to handle money safely.",
        "Use `math` and `random` for the operations the operators do not cover."
      ],
      blocks: [
        {
          type: "p",
          text: "Python has two everyday numeric types: `int` for whole numbers of unlimited size, and `float` for decimals stored in 64-bit binary. There is no `long` and no `double` — an int grows as large as your memory allows."
        },
        {
          type: "code",
          caption: "numbers.py",
          code:
`count = 12
big = 2 ** 100            # 1267650600228229401496703205376
price = 4.5
scientific = 1.5e3        # 1500.0

print(type(count), type(price))
print(big)
print(10_000_000)         # underscores are ignored: 10000000`
        },
        { type: "h", text: "Division has three forms" },
        {
          type: "p",
          text: "This is the first thing that trips up people arriving from other languages: `/` **always** produces a float, even when it divides evenly. `//` is floor division (rounds down to a whole number), and `%` is the remainder that goes with it."
        },
        {
          type: "code",
          caption: "division.py",
          code:
`print(7 / 2)      # 3.5
print(7 // 2)     # 3
print(7 % 2)      # 1
print(8 / 2)      # 4.0  <- still a float

# floor division rounds toward negative infinity
print(-7 // 2)    # -4
print(-7 % 2)     # 1
print(7 // -2)    # -4`
        },
        {
          type: "table",
          head: ["Operator", "Name", "Example", "Result"],
          rows: [
            ["`+` `-` `*`", "add, subtract, multiply", "`3 * 4`", "`12`"],
            ["`/`", "true division (float)", "`9 / 3`", "`3.0`"],
            ["`//`", "floor division", "`9 // 2`", "`4`"],
            ["`%`", "remainder (modulo)", "`9 % 2`", "`1`"],
            ["`**`", "power", "`2 ** 10`", "`1024`"]
          ]
        },
        {
          type: "p",
          text: "The floor behaviour with negatives is not a bug: it keeps the identity `a == (a // b) * b + a % b` true for every pair of integers. That identity is why remainder arithmetic works for clock times and calendar offsets."
        },
        { type: "h", text: "Precedence and the minus-sign trap" },
        {
          type: "p",
          text: "Precedence follows maths: `**` first, then unary minus, then `*` `/` `//` `%`, then `+` and `-`. The one that catches people is `**` binding tighter than a leading minus, so `-3 ** 2` is `-(3 ** 2)`."
        },
        {
          type: "code",
          caption: "precedence.py",
          code:
`print(2 + 3 * 4)      # 14
print((2 + 3) * 4)    # 20
print(2 ** 3 ** 2)    # 512  -> right associative: 2 ** (3 ** 2)
print(-3 ** 2)        # -9
print((-3) ** 2)      # 9

print(100 / 10 / 2)   # 5.0  -> left associative: (100 / 10) / 2`
        },
        { type: "h", text: "Floats are binary approximations" },
        {
          type: "p",
          text: "A `float` stores a binary fraction with about 15–17 significant decimal digits. Values such as `0.1` have no exact binary representation — just as `1/3` has no exact decimal one — so tiny errors accumulate. This is not a Python defect; every language using IEEE 754 behaves the same way."
        },
        {
          type: "code",
          caption: "float_error.py",
          code:
`print(0.1 + 0.2)              # 0.30000000000000004
print(0.1 + 0.2 == 0.3)       # False

print(round(0.1 + 0.2, 2))    # 0.3
print(f"{0.1 + 0.2:.2f}")     # 0.30

print(1.1 + 2.2)              # 3.3000000000000003`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Never test money for exact equality",
          text:
            "`if total == 9.99` is a coin flip. Compare with a tolerance (`abs(a - b) < 1e-9`, or `math.isclose`), or store money as integer cents and divide only for display. Module 3 covers the comparison operators properly; the habit starts here."
        },
        {
          type: "p",
          text: "`round()` is the fix for display, not for storage. It also has a quirk inherited from banker's rounding: exact halves go to the nearest **even** number, so `round(2.5)` is `2` and `round(3.5)` is `4`. That is deliberate — it avoids a systematic upward bias when summing many rounded values."
        },
        {
          type: "code",
          caption: "rounding.py",
          code:
`print(round(2.5))      # 2  (nearest even)
print(round(3.5))      # 4
print(round(2.675, 2))  # 2.67 — the stored value is slightly below 2.675
print(round(2.5 + 0.0))  # 2`
        },
        { type: "h", text: "When floats are not enough" },
        {
          type: "p",
          text: "Money is the standard example: base-10 amounts are not exactly representable in base 2, so small errors accumulate across thousands of rows. Integer cents solve it whenever the currency has a fixed number of decimals. For arbitrary precision — long chains of interest calculations, scientific constants that must round-trip, tax rules that specify a rounding mode — use `decimal.Decimal`, which stores base-10 digits and applies rounding explicitly."
        },
        {
          type: "code",
          caption: "decimal_demo.py",
          code:
`from decimal import Decimal, ROUND_HALF_UP

price = Decimal("19.99")
quantity = Decimal("3")

total = price * quantity
print(total)                    # 59.97
print(total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))

# Decimal is exact where float is not:
print(Decimal("0.1") + Decimal("0.2") == Decimal("0.3"))   # True
print(0.1 + 0.2 == 0.3)                                    # False`
        },
        {
          type: "p",
          text: "`Decimal` is slower and noisier to write, which is why it is not the default. Reach for it when the requirement is *exactness in base 10* rather than speed — and note that constructing it from a float (`Decimal(0.1)`) imports the error you were trying to avoid. Always build it from a string."
        },
        { type: "h", text: "The math module" },
        {
          type: "p",
          text: "`math` covers what operators do not: square roots, logarithms, trigonometry, constants, and checks for special float values. Import it at the top of the file."
        },
        {
          type: "code",
          caption: "math_demo.py",
          code:
`import math

print(math.sqrt(144))       # 12.0
print(math.floor(2.9))      # 2
print(math.ceil(2.1))       # 3
print(math.pi)              # 3.141592653589793
print(math.log(100, 10))    # 2.0
print(math.isclose(0.1 + 0.2, 0.3))   # True
print(math.inf > 10 ** 100) # True`
        },
        { type: "h", text: "The random module" },
        {
          type: "p",
          text: "`random` produces pseudo-random numbers — deterministic from a starting seed. Seeding makes a run reproducible, which is exactly what you want while debugging or demonstrating."
        },
        {
          type: "code",
          caption: "random_demo.py",
          code:
`import random

random.seed(7)                       # reproducible sequence
print(random.randint(1, 6))          # dice roll, inclusive
print(random.choice(["red", "amber", "green"]))
print(round(random.random(), 3))     # 0.0 <= x < 1.0

random.seed(7)                       # same seed -> same numbers again
print(random.randint(1, 6))`
        },
        {
          type: "callout",
          kind: "warn",
          title: "random is not for passwords",
          text:
            "`random` is designed to be fast and reproducible, which makes it predictable. For tokens, passwords or anything security-related use the `secrets` module. For simulation, games and sampling, `random` is the right tool."
        }
      ],
      exercises: [
        {
          title: "Break seconds into hours, minutes, seconds",
          difficulty: 1,
          prompt:
            "Given `total_seconds = 9375`, print it as `2h 36m 15s` using only `//` and `%`. Then change the input to 59 and to 3600 and confirm the output is still correct.",
          tasks: [
            "Get hours with `// 3600`.",
            "Get minutes from the remainder, not from the original value.",
            "Get seconds with `% 60`."
          ],
          hints: [
            "`total_seconds % 3600` throws away whole hours and leaves the rest.",
            "Each unit needs the remainder of the previous step, then a division."
          ],
          solution:
`total_seconds = 9375

hours = total_seconds // 3600
minutes = (total_seconds % 3600) // 60
seconds = total_seconds % 60

print(f"{total_seconds} seconds = {hours}h {minutes}m {seconds}s")
# 9375 seconds = 2h 36m 15s`,
          explanation:
            "The pattern `unit = (remaining % next_unit) // unit_size` is the standard way to decompose any quantity into mixed units — the same shape converts inches to feet, or bytes to megabytes. Reusing `total_seconds` for minutes instead of the remainder is the classic error, and it produces minute values above 59."
        },
        {
          title: "Reproduce the float bug, then fix it",
          difficulty: 2,
          prompt:
            "Add three prices (`19.99`, `5.95`, `0.05`) in a float total and print it. Then print the same total rounded to two decimals, and finally compute the total as integer cents. Show all three results and a one-line comment on which one you would trust.",
          tasks: [
            "Show the raw float sum, unrounded.",
            "Convert each price to cents with `round(price * 100)` and sum the integers.",
            "Print the integer-cents result divided by 100 to two decimals."
          ],
          hints: [
            "`round(price * 100)` gives an exact int for a price with at most two decimals.",
            "The discrepancy appears in the 15th digit — print the raw value first to see it."
          ],
          solution:
`raw = 0.0
raw += 19.99
raw += 5.95
raw += 0.05
print(raw)                            # 25.990000000000002

print(round(raw, 2))                  # 25.99

cents = round(19.99 * 100) + round(5.95 * 100) + round(0.05 * 100)
print(cents)                          # 2599
print(f"{cents / 100:.2f}")           # 25.99

# Trust the integer cents for storage; format at the edge.`,
          explanation:
            "The raw sum carries a representation error that only vanishes because `round` hides it. Integer cents avoid the problem entirely: addition of ints is exact, so an accounting total can never drift. Note also that the final `==` check compares an int to an int, so it cannot drift."
        },
        {
          title: "Split a bill into exact cents",
          difficulty: 2,
          prompt:
            "A bill of 84.60 has a 15% tip and is split three ways. Work in integer cents, give everyone the same whole number of cents, and report how many cents are left over. Everything must add up exactly.",
          tasks: [
            "Compute the total in cents with `round(...)` once, at the end of the multiplication.",
            "Use `//` for each share and `%` for the leftover.",
            "Print the total, the per-person amount, and the leftover."
          ],
          hints: [
            "`round(bill * (1 + tip) * 100)` gives the exact grand total in cents.",
            "The leftover must be smaller than the number of people — if it is not, you divided by the wrong thing."
          ],
          solution:
`bill = 84.60
tip_rate = 0.15
people = 3

total_cents = round(bill * (1 + tip_rate) * 100)   # 9729
each_cents = total_cents // people                 # 3243
leftover = total_cents % people                    # 0

print(f"Total:     {total_cents / 100:.2f}")
print(f"Each pays: {each_cents / 100:.2f}")
print(f"Left over: {leftover} cent(s)")

# check the maths adds up
print(each_cents * people + leftover == total_cents)   # True`,
          explanation:
            "Rounding once, at the grand total, keeps the books balanced; rounding each share independently can lose or invent a cent. The final assertion-style check (`== total_cents`) is worth keeping — it is the habit that catches real billing bugs, and it costs one line."
        },
        {
          title: "Compound growth without a loop",
          difficulty: 3,
          prompt:
            "An account starts at 1500 with a 4.5% annual rate. Print the balance after 7 years, the gain, and how many years it takes to double (use logarithms, not a loop). Round only for display.",
          tasks: [
            "Use `**` for compound growth, not repeated multiplication.",
            "Use `math.log(2) / math.log(1 + rate)` for the doubling time.",
            "Format the balance with thousands separators and two decimals."
          ],
          hints: [
            "`principal * (1 + rate) ** years` is the whole formula.",
            "Doubling time from the exact formula is slightly different from the rule of 72 — say which you used in a comment."
          ],
          solution:
`import math

principal = 1500.00
rate = 0.045
years = 7

balance = principal * (1 + rate) ** years
gain = balance - principal
doubling_years = math.log(2) / math.log(1 + rate)

print(f"Balance after {years} years: {balance:,.2f}")
print(f"Gain:                       {gain:,.2f}")
print(f"Doubles in about {doubling_years:.1f} years")
# Rule of 72 would say 72 / 4.5 = 16.0 years; the exact figure is 15.7.`,
          explanation:
            "Exponentiation applies the rate multiplicatively, which is what compounding means — repeated addition of `principal * rate` would be simple interest and quietly wrong. `math.log` is the inverse of `**`, so it answers \"how many years\" directly instead of guessing and checking."
        }
      ],
      quiz: [
        {
          question: "What does `8 / 4` evaluate to?",
          options: ["`2` (int)", "`2.0` (float)", "`2.5`", "`0`"],
          answer: 1,
          why:
            "`/` is true division and always returns a float, even for an exact quotient. Use `//` if you want an int. The tempting answer is `2`, which is what many other languages do."
        },
        {
          question: "Which expression is `True` for `n = -7`?",
          options: ["`n // 2 == -3`", "`n % 2 == -1`", "`n // 2 == -4 and n % 2 == 1`", "`n / 2 == -3`"],
          answer: 2,
          why:
            "Floor division rounds toward negative infinity, so `-7 // 2` is `-4` and the remainder is `1`, keeping `(a // b) * b + a % b == a`. Truncating toward zero (giving `-3` and `-1`) is the intuition that fails here."
        }
      ],
      checklist: [
        "You can predict `/`, `//` and `%` for negative numbers.",
        "You know why `0.1 + 0.2 != 0.3` and what to do instead.",
        "You have used `math` and `random` at least once each.",
        "You know that `round` rounds exact halves to even."
      ]
    },

    {
      id: "2.3",
      title: "Strings in depth",
      about: "Indexing, slicing, immutability, and the eight methods that do most of the work.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Index and slice strings, including negative indices and steps.",
        "Explain immutability and why every string method returns a new string.",
        "Use `split`, `join`, `strip`, `replace`, `find` and `in` fluently.",
        "Write multi-line and raw strings where they belong."
      ],
      blocks: [
        {
          type: "p",
          text: "A string is a sequence of characters. That single fact gives you indexing, slicing, `len()` and membership testing for free, and it is why nearly every text operation is a slice plus a method call."
        },
        {
          type: "code",
          caption: "indexing.py",
          code:
`word = "python"

print(len(word))     # 6
print(word[0])       # p
print(word[1])       # y
print(word[-1])      # n   last character
print(word[-2])      # o   second to last

print(word[6])       # IndexError: string index out of range`
        },
        {
          type: "p",
          text: "Positive indices count from the left starting at zero; negative indices count back from the right. Note there is no `word[6]` — a six-character string is indexed 0 to 5. `IndexError` is the reward for forgetting that. It is also why so much text code is written with slices rather than indices: `word[:3]` cannot be wrong about where a sequence ends, while `word[0]`, `word[1]`, `word[2]` can each be wrong separately."
        },
        { type: "h", text: "Slicing" },
        {
          type: "p",
          text: "A slice is `s[start:stop:step]`. It takes `start` up to but **not including** `stop`, and every part is optional. Slices never raise `IndexError`; going out of range simply gives you what exists, which is either convenient or a silent bug."
        },
        {
          type: "code",
          caption: "slicing.py",
          code:
`s = "programming"

print(s[0:3])      # pro
print(s[:3])       # pro      start defaults to 0
print(s[3:])       # gramming stop defaults to end
print(s[-4:])      # ming
print(s[::2])      # pormig   every second character
print(s[::-1])     # gnimmargorp  reversed
print(s[100:])     # ''       no error, just empty

ref = "PY-2026-0042"
print(ref[:2])     # PY
print(ref[3:7])    # 2026
print(ref[-4:])    # 0042`
        },
        {
          type: "callout",
          kind: "warn",
          title: "A slice can hide a missing check",
          text:
            "`s[0]` on an empty string raises `IndexError` immediately; `s[:1]` on an empty string returns `\"\"` and lets the program continue with a wrong value. Use slicing when a short value is genuinely acceptable, and indexing when it is not."
        },
        { type: "h", text: "Strings are immutable" },
        {
          type: "p",
          text: "You cannot change a character in place. Every operation that looks like editing actually builds a new string and returns it, leaving the original untouched. That is why forgetting to assign the result is such a common bug."
        },
        {
          type: "code",
          caption: "immutable.py",
          code:
`name = "ada"

name[0] = "A"        # TypeError: 'str' object does not support item assignment

name = "A" + name[1:]
print(name)          # Ada

messy = "  hello  "
messy.strip()        # the result is thrown away
print(repr(messy))   # '  hello  '

clean = messy.strip()
print(repr(clean))   # 'hello'

upper = messy.upper()
print(upper, "|", messy)   # '  HELLO  ' | '  hello  '`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "String methods do not modify the string",
          text:
            "`s.strip()` on its own line does nothing at all. You must use the return value: `s = s.strip()`. This is the most-repeated beginner bug in text processing, and it applies to `replace`, `lower`, `title` and the rest."
        },
        { type: "h", text: "Three more worth knowing" },
        {
          type: "p",
          text: "`lstrip` and `rstrip` trim one side only, which matters when leading whitespace is meaningful — indentation in a code block, for instance. `removeprefix` and `removesuffix` (Python 3.9+) strip a known prefix or extension without the index arithmetic that slicing a fixed number of characters requires, and they do nothing at all if the prefix is absent. `splitlines` is the correct way to break text into lines: it handles `\\n`, `\\r\\n` and a trailing final newline without leaving an empty last element."
        },
        {
          type: "code",
          caption: "more_methods.py",
          code:
`raw = "   indented text   "
print(repr(raw.lstrip()))            # 'indented text   '
print(repr(raw.rstrip()))            # '   indented text'

url = "https://example.com/page"
print(url.removeprefix("https://"))  # example.com/page
filename = "report.csv"
print(filename.removesuffix(".csv")) # report

block = "line one\\nline two\\r\\nline three"
print(block.splitlines())            # ['line one', 'line two', 'line three']`
        },
        { type: "h", text: "The methods you will actually use" },
        {
          type: "table",
          head: ["Method", "Does", "Example", "Result"],
          rows: [
            ["`strip()`", "trim whitespace both ends", "`\"  hi \".strip()`", "`'hi'`"],
            ["`lower()` / `upper()`", "change case", "`\"Ada\".lower()`", "`'ada'`"],
            ["`title()`", "capitalise each word", "`\"ada lovelace\".title()`", "`'Ada Lovelace'`"],
            ["`replace(a, b)`", "swap every occurrence", "`\"a-b-c\".replace(\"-\", \"_\")`", "`'a_b_c'`"],
            ["`split(sep)`", "cut into a list", "`\"a,b\".split(\",\")`", "`['a', 'b']`"],
            ["`join(seq)`", "glue a sequence", "`\"-\".join([\"a\", \"b\"])`", "`'a-b'`"],
            ["`find(sub)`", "index or -1", "`\"hello\".find(\"l\")`", "`2`"],
            ["`count(sub)`", "occurrences", "`\"banana\".count(\"a\")`", "`3`"],
            ["`startswith(p)`", "prefix test", "`\"file.csv\".startswith(\"file\")`", "`True`"]
          ]
        },
        {
          type: "code",
          caption: "methods.py",
          code:
`raw = "  Ada,Lovelace,ada@example.com  "
print(raw.strip())                    # 'Ada,Lovelace,ada@example.com'
print(raw.strip().lower())            # 'ada,lovelace,ada@example.com'
print(raw.count(","))                 # 2

email = "ada@example.com"
at = email.find("@")
print(at)                             # 3
print(email[:at])                     # 'ada'
print(email[at + 1:])                 # 'example.com'
print("@" in email)                   # True
print(email.endswith(".com"))         # True

print("hello world".replace("world", "there"))`
        },
        {
          type: "p",
          text: "`split` and `join` are inverses, and `join` is the correct way to build a string from parts — far faster than repeated `+=` in a loop (module 4), because each `+=` copies the whole string. Note the slightly odd syntax: the separator is the method's owner, and the parts are the argument. Both deal in **lists** — module 6 covers those properly; until then, read them as ordered collections you can index with `[0]`."
        },
        {
          type: "code",
          caption: "split_join.py",
          code:
`line = "coffee:3.50"
item, price = line.split(":")
print(item, price)          # coffee 3.50

parts = ["2026", "12", "05"]
print("-".join(parts))      # 2026-12-05
print(" ".join(["one", "two"]))   # one two

# splitting without an argument splits on any run of whitespace
print("a   b\\tc".split())    # ['a', 'b', 'c']`
        },
        { type: "h", text: "Multi-line and raw strings" },
        {
          type: "p",
          text: "Triple quotes keep newlines, which makes them the right tool for blocks of text and docstrings. A raw string (prefix `r`) disables escape processing, which is what you want for Windows paths and regular expressions."
        },
        {
          type: "code",
          caption: "multiline.py",
          code:
`message = """Dear customer,

Your order has shipped.
"""
print(message)

path = r"C:\\Users\\ada\\data.csv"
print(path)                  # C:\\Users\\ada\\data.csv

print("line one\\nline two")`
        },
        {
          type: "p",
          text: "One more property worth knowing now: strings compare lexicographically, character by character by code point. `\"apple\" < \"banana\"` is `True`, and `\"10\" < \"9\"` is also `True`, because `\"1\"` sorts before `\"9\"`. Module 3 turns this into comparisons you can branch on."
        }
      ],
      exercises: [
        {
          title: "Normalise a messy name",
          difficulty: 1,
          prompt:
            "Given `raw = \"   aDA lOVELACE  \"`, produce `\"Ada Lovelace\"` and print it with `repr()` so any stray spaces are visible.",
          tasks: [
            "Remove the outer whitespace.",
            "Fix the capitalisation without touching the interior spacing logic by hand.",
            "Print with `repr()` as well as normal `print()`."
          ],
          hints: [
            "`title()` capitalises the first letter of each word and lowercases the rest.",
            "Chain the calls: the result of one method is just a string."
          ],
          solution:
`raw = "   aDA lOVELACE  "

name = raw.strip().title()
print(name)          # Ada Lovelace
print(repr(name))    # 'Ada Lovelace'`,
          explanation:
            "`repr()` is how you check whitespace work: it shows quotes and escapes, so a trailing space would appear as `'Ada Lovelace '`. Chaining works because each method returns a new string — that is immutability being useful rather than annoying. Remember `title()` mangles names like `McDonald`; real systems need a name-part list, which module 6 makes easy."
        },
        {
          title: "Take a reference code apart",
          difficulty: 2,
          prompt:
            "From `ref = \"PY-2026-0042\"`, print the language prefix, the year as an int, and the serial with leading zeros preserved. Then rebuild the code from those parts and check it matches the original.",
          tasks: [
            "Use slicing for the prefix and the serial.",
            "Convert the year to an int with `int()`, and print its type to prove it.",
            "Rebuild with `join` or concatenation and compare with `==`."
          ],
          hints: [
            "The separators are at indices 2 and 7 — slice around them rather than splitting on `-`.",
            "The serial must stay a string: `int(\"0042\")` is `42`, and the zeros are gone."
          ],
          solution:
`ref = "PY-2026-0042"

prefix = ref[:2]
year = int(ref[3:7])
serial = ref[-4:]

print(prefix)             # PY
print(year, type(year))   # 2026 <class 'int'>
print(serial)             # 0042

rebuilt = "-".join([prefix, str(year), serial])
print(rebuilt)
print(rebuilt == ref)     # True`,
          explanation:
            "Converting the year and not the serial is the whole point: numbers you calculate with become ints, identifiers that must keep their width stay strings. Rebuilding and comparing is a cheap self-check that catches off-by-one slice errors immediately."
        },
        {
          title: "Username from an email address",
          difficulty: 2,
          prompt:
            "Given an email like `ada.lovelace@example.com`, print the username part, the domain, and whether the address looks like a company address (ends with `.com`). Use `find` and slicing — no splitting into a list.",
          tasks: [
            "Find the `@` once and store the index.",
            "Slice before and after it.",
            "Print a boolean for the `.com` test and the length of the username."
          ],
          hints: [
            "`email[:at]` is everything before the `@`.",
            "`email[at + 1:]` skips the `@` itself."
          ],
          solution:
`email = "ada.lovelace@example.com"

at = email.find("@")
username = email[:at]
domain = email[at + 1:]

print(f"username: {username}")
print(f"domain:   {domain}")
print(f"length:   {len(username)}")
print(f"dot-com:  {domain.endswith('.com')}")`,
          explanation:
            "`find` returns `-1` when the separator is missing, and slicing with `-1` silently gives you a wrong answer instead of an error — check `at != -1` before trusting the slice (module 3 supplies the `if`). Splitting on `@` would be shorter, but this exercise is about seeing that a slice is just two indices you own."
        },
        {
          title: "Mask a card number",
          difficulty: 3,
          prompt:
            "From `card = \"4532015112830366\"`, print `**** **** **** 0366`. Then print the same card with its middle digits replaced by `*` but the first four kept, and finally a version with spaces every four digits (the last group only, since you cannot loop yet).",
          tasks: [
            "Use slicing for the visible last four digits.",
            "Use string repetition (`\"*\" * 12`) for the hidden part.",
            "Build the spaced version by slicing four groups explicitly."
          ],
          hints: [
            "16 digits = 12 stars plus the last 4 characters.",
            "`card[0:4] + \" \" + card[4:8] + ...` works without a loop; module 4 makes it automatic."
          ],
          solution:
`card = "4532015112830366"

masked = "*" * 12 + card[-4:]
print(masked)                                   # ************0366

grouped = " ".join(["****", "****", "****", card[-4:]])
print(grouped)                                  # **** **** **** 0366

kept = card[:4] + "*" * 8 + card[-4:]
print(kept)                                     # 4532********0366

spaced = " ".join([card[0:4], card[4:8], card[8:12], card[12:16]])
print(spaced)                                   # 4532 0151 1283 0366

print(len(card), card.isdigit())`,
          explanation:
            "Two details matter. `card[-4:]` keeps the zeros that `int()` would destroy, which is why card numbers and phone numbers are strings. And `card.isdigit()` returns `False` if anyone pasted spaces or dashes — the check that should run before you treat the value as a number at all."
        }
      ],
      quiz: [
        {
          question: "What does `\"programming\"[::-1]` produce?",
          options: ["`'programming'`", "`'gnimmargorp'`", "`'pormig'`", "`IndexError`"],
          answer: 1,
          why:
            "With no start or stop and a step of `-1`, the slice walks the whole string backwards. `'pormig'` is `[::2]`, the common confusion — the step controls stride, and its sign controls direction."
        },
        {
          question: "After `s = \"  hi  \"`, what is the value of `s` once `s.strip()` runs on its own line?",
          options: [
            "`'hi'`",
            "`'  hi  '` — unchanged, the result was discarded",
            "`''`",
            "It raises `TypeError`"
          ],
          answer: 1,
          why:
            "Strings are immutable and `strip` returns a new string rather than modifying `s`, so unless you write `s = s.strip()` nothing happens. Reassigning the result is the fix, not calling the method."
        }
      ],
      checklist: [
        "You can predict `s[:3]`, `s[-3:]` and `s[::-1]` without running them.",
        "You know every string method returns a new string.",
        "You can explain when to use `split` and when a slice is clearer.",
        "You have used a raw string for a Windows path."
      ]
    },

    {
      id: "2.4",
      title: "Building output with f-strings",
      about: "Format specifications: alignment, precision, thousands separators, and str versus repr.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Compose readable output with f-strings instead of concatenation.",
        "Apply the format spec mini-language: alignment, width, precision, fill and separators.",
        "Distinguish `str()` from `repr()` and use repr when debugging.",
        "Lay out a fixed-width table by hand."
      ],
      blocks: [
        {
          type: "p",
          text: "An f-string is a string literal prefixed with `f`. Anything inside `{}` is evaluated as Python and inserted. It replaced every earlier formatting style because it keeps the text and the values in the same place, where you can read them together."
        },
        {
          type: "code",
          caption: "basic.py",
          code:
`name = "Ada"
score = 91.5
attempt = 3

print(f"{name} scored {score}")
print(f"{name} scored {score} on attempt {attempt}")
print(f"In one year: {score + 8.5}")

# concatenation, for comparison — noisy and error prone
print(name + " scored " + str(score) + " on attempt " + str(attempt))`
        },
        {
          type: "p",
          text: "Note the last two lines produce the same text. The concatenated version needs `str()` on every number and is easy to mis-space; the f-string version does the conversion for you and keeps the sentence intact."
        },
        { type: "h", text: "The format spec after a colon" },
        {
          type: "p",
          text: "Inside the braces, everything after `:` is the format specification. It has the shape `[[fill]align][width][,][.precision][type]`, and you will use perhaps eight combinations of it in practice."
        },
        {
          type: "table",
          head: ["Spec", "Meaning", "`f\"{x:...}\"` with `x = 1234.5`"],
          rows: [
            ["`>10`", "right-align in 10 chars", "`'    1234.5'`"],
            ["`<10`", "left-align in 10 chars", "`'1234.5    '`"],
            ["`^10`", "centre in 10 chars", "`'  1234.5  '`"],
            ["`.2f`", "2 decimals, fixed point", "`'1234.50'`"],
            ["`,.2f`", "thousands separators + decimals", "`'1,234.50'`"],
            ["`08.2f`", "zero-pad to width 8", "`'01234.50'`"],
            ["`.1%`", "as a percentage, 1 decimal", "`'123450.0%'`"],
            ["`.3`", "truncate a string to 3 chars", "`'123'`"]
          ]
        },
        {
          type: "code",
          caption: "specs.py",
          code:
`price = 1234.5
ratio = 0.874
label = "revenue"

print(f"[{price:>12}]")        # [      1234.5]
print(f"[{price:<12}]")        # [1234.5      ]
print(f"[{price:^12}]")        # [   1234.5   ]
print(f"[{price:12.2f}]")      # [     1234.50]
print(f"[{price:,.2f}]")       # [1,234.50]
print(f"[{ratio:.1%}]")        # [87.4%]
print(f"[{label:.3}]")         # [rev]
print(f"[{label:*^11}]")       # [**revenue**]`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Align numbers right, text left",
          text:
            "Digit columns only line up when numbers are right-aligned, because the decimal points sit at varying distances from the left edge. Text reads better left-aligned. Mixing the two in one table is exactly what the width spec is for."
        },
        { type: "h", text: "str() versus repr()" },
        {
          type: "p",
          text: "`str()` produces the human-facing form; `repr()` produces the form you would type to recreate the object. For strings they differ by quotes — which is precisely why `repr` is the debugging tool: it makes hidden spaces and newlines visible."
        },
        {
          type: "code",
          caption: "str_repr.py",
          code:
`value = "  Ada\\n"

print(str(value))       #   Ada
                        #
print(repr(value))      # '  Ada\\n'

print(f"{value}")       # the str() form
print(f"{value!r}")     # the repr() form
print(f"{1234.5!r}")    # 1234.5

# the container case: printing a list shows repr of each item
print(["  Ada  "])      # ['  Ada  ']`
        },
        {
          type: "callout",
          kind: "note",
          title: "!r is a debugging switch",
          text:
            "When output looks right but comparisons fail, print the value with `!r`. A trailing newline, a non-breaking space or a stray `\\r` from a Windows file is invisible under `str()` and obvious under `repr()`."
        },
        { type: "h", text: "Widths can be variables" },
        {
          type: "p",
          text: "The width in a format specification may itself be an expression, written as a second set of braces inside the first. That is how you align a column to the longest value instead of guessing a constant, and it is the technique behind every well-behaved report — module 6 computes the maximum length across a list, and module 4 applies it to every row. Until then, the constant is fine; knowing the variable form exists stops you from hard-coding the same number in twelve places."
        },
        {
          type: "code",
          caption: "dynamic_width.py",
          code:
`label = "Revenue"
value = 1234.5
width = 20

print(f"[{label:<{width}}]")
print(f"[{value:>{width},.2f}]")

# width as an expression: pad a name by 8 characters
name = "Ada"
print(f"[{name:^{len(name) + 8}}]")`
        },
        {
          type: "p",
          text: "One safety rule belongs here, before interpolation becomes tempting everywhere: never build SQL, shell commands, HTML or file paths by pasting values into a string. `f\"SELECT * FROM users WHERE name = '{name}'\"` is an injection vulnerability, not a query; module 11 shows the parameterised form. f-strings are for output a person will read, not for constructing code another system will execute."
        },
        { type: "h", text: "Laying out a table by hand" },
        {
          type: "p",
          text: "Loops arrive in module 4, so build the header and three rows explicitly. Every column width has to match, and the header should be formatted with the same widths — that is the only reliable way to keep a hand-written table aligned."
        },
        {
          type: "code",
          caption: "table.py",
          code:
`print(f"{'ITEM':<12}{'QTY':>4}{'PRICE':>10}{'TOTAL':>12}")
print("-" * 38)
print(f"{'Coffee':<12}{2:>4}{3.50:>10.2f}{7.00:>12.2f}")
print(f"{'Sandwich':<12}{1:>4}{6.00:>10.2f}{6.00:>12.2f}")
print(f"{'Blueberry muffin':<12}{3:>4}{2.25:>10.2f}{6.75:>12.2f}")
print("-" * 38)
print(f"{'TOTAL':<12}{'':>4}{'':>10}{19.75:>12.2f}")`
        },
        {
          type: "p",
          text: "Notice `{'ITEM':<12}` — a literal string inside the braces, left-aligned. Hard-coding widths is brittle: one long item name pushes everything out of line. In module 6 you will compute the widest value first, and in module 4 the rows become a loop."
        },
        {
          type: "code",
          caption: "long_name.py",
          code:
`# what goes wrong without a width limit
print(f"{'Blueberry muffin (large)':<12}|")
print(f"{'Muffin':<12}|")

# truncating instead of overflowing
print(f"{'Blueberry muffin (large)':<12.12}|")`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Formatting is display, not storage",
          text:
            "`{price:.2f}` shows two decimals; it does not round the stored value. Never do arithmetic on formatted strings, and never write a formatted number to a database — store the number, format it at the edge (module 11 returns to this with `DECIMAL` columns)."
        }
      ],
      exercises: [
        {
          title: "A three-column receipt",
          difficulty: 1,
          prompt:
            "Print a receipt with the header `ITEM / QTY / TOTAL`, a rule, three items and a grand total. Every column must be aligned with format specs — no tabs.",
          tasks: [
            "Use widths 14, 4 and 10.",
            "Right-align the quantity and total, left-align the item name.",
            "Use `.2f` on every money value, including the total."
          ],
          hints: [
            "`{name:<14}` left-aligns in 14 characters.",
            "The rule length should equal the sum of the widths (28)."
          ],
          solution:
`print(f"{'ITEM':<14}{'QTY':>4}{'TOTAL':>10}")
print("-" * 28)
print(f"{'Coffee':<14}{2:>4}{7.00:>10.2f}")
print(f"{'Sandwich':<14}{1:>4}{6.00:>10.2f}")
print(f"{'Juice':<14}{3:>4}{6.75:>10.2f}")
print("-" * 28)
print(f"{'GRAND TOTAL':<14}{'':>4}{19.75:>10.2f}")`,
          explanation:
            "Formatting the header with the same spec as the body is what keeps the columns honest; a header written as plain text would drift on the first rename. The empty `{'':>4}` holds the quantity column open on the total row — a small trick that keeps your eye from misreading the total as a quantity."
        },
        {
          title: "A metrics line with separators and percentages",
          difficulty: 2,
          prompt:
            "Given `visits = 1284056`, `conversions = 32410` and `revenue = 9876543.219`, print three labelled lines: visits with thousands separators, the conversion rate as a percentage with two decimals, and revenue with a currency-style grouping.",
          tasks: [
            "Compute the rate as a fraction, then format it with `%`.",
            "Use `,` and `.2f` together on revenue.",
            "Make the labels the same width so the values line up."
          ],
          hints: [
            "`{rate:.2%}` multiplies by 100 and appends the percent sign.",
            "`{revenue:,.2f}` gives thousands separators and two decimals in one spec."
          ],
          solution:
`visits = 1284056
conversions = 32410
revenue = 9876543.219

rate = conversions / visits

print(f"{'Visits:':<14}{visits:>12,}")
print(f"{'Conversions:':<14}{conversions:>12,}")
print(f"{'Rate:':<14}{rate:>12.2%}")
print(f"{'Revenue:':<14}{revenue:>12,.2f}")`,
          explanation:
            "`%` as a type code does the multiplication for you — passing `87.4` with `:.2%` would print 8740%, which is the mistake to watch for in real dashboards. Note also that the label column is padded to 14 while the values use width 12, so the numbers line up on the right regardless of magnitude."
        },
        {
          title: "Truncate before you overflow",
          difficulty: 2,
          prompt:
            "Print a fixed-width card list where the name column is 16 characters wide. Add one name longer than 16 characters and show what happens with `<16` and with `<16.16`, then decide which behaviour a terminal UI should use.",
          tasks: [
            "Print three short names aligned with `<16`.",
            "Add a 24-character name with `<16` and observe the overflow.",
            "Fix it with a precision that truncates, and add `...` by slicing the name yourself."
          ],
          hints: [
            "`{name:<16.16}` truncates to the first 16 characters and pads to 16.",
            "To keep a readable ellipsis: `name[:13] + '...'` then format with `<16`."
          ],
          solution:
`first = "Coffee"
second = "Sandwich"
long_name = "Blueberry muffin (large)"

print(f"[{first:<16}]")
print(f"[{second:<16}]")
print(f"[{long_name:<16}]")        # overflows the 16-char field
print(f"[{long_name:<16.16}]")     # cut at 16

short = long_name[:13] + "..."
print(f"[{short:<16}]")            # ellipsis, still 16 wide

# A terminal UI truncates: a broken column is worse than a clipped word.`,
          explanation:
            "Width is a minimum, not a maximum, so `{x:<16}` silently expands for long values and destroys the column. Adding a precision turns it into a clip. The manual ellipsis keeps the fact that something was removed visible, which is usually better than a word ending mid-syllable."
        },
        {
          title: "Rewrite a concatenation mess",
          difficulty: 3,
          prompt:
            "Convert this working script to f-strings, fix the formatting to two decimals, align the two labels, and add a percentage. The output must remain semantically identical apart from the fixes.",
          tasks: [
            "Remove every `str()` and every `+` used for building text.",
            "Format money with two decimals and the rate with one decimal and a percent sign.",
            "Keep the print count at exactly three lines."
          ],
          hints: [
            "There is one hidden bug: the rate is multiplied by 100 *and* printed with a percent sign.",
            "Rebuild each line as a single f-string with a `:<12` label."
          ],
          starter:
`gross = 4820.5
net = 3901.25
rate = (gross - net) / gross * 100

print("Gross: " + str(gross))
print("Net: " + str(net))
print("Deduction: " + str(rate) + "%")`,
          solution:
`gross = 4820.50
net = 3901.25
rate = (gross - net) / gross        # keep it a fraction

print(f"{'Gross:':<12}{gross:>10,.2f}")
print(f"{'Net:':<12}{net:>10,.2f}")
print(f"{'Deduction:':<12}{rate:>10.1%}")`,
          explanation:
            "The original multiplied by 100 and then glued a `%` on, so the value was right but the arithmetic was double-counted in any later reuse. Storing a rate as a fraction and formatting with `%` keeps one representation of the truth. This is the same discipline as storing money in cents: compute in one unit, display in another."
        }
      ],
      quiz: [
        {
          question: "With `x = 7`, what does `f\"{x:03d}\"` produce?",
          options: ["`'7'`", "`'007'`", "`'7.00'`", "`'  7'`"],
          answer: 1,
          why:
            "`0` is the fill character, `3` is the total width, and `d` is the integer type. `'  7'` would be `{:>3}` — spaces are the default fill, which is why zero-padding needs the explicit `0`."
        },
        {
          question: "Why does `print(repr(\"Ada \"))` help when output looks correct but comparisons fail?",
          options: [
            "It converts the string to a number",
            "It reveals quotes, trailing spaces and escape characters",
            "It removes whitespace automatically",
            "It forces the string to lowercase"
          ],
          answer: 1,
          why:
            "`repr` shows the string as you would type it, so a trailing space or a `\\n` becomes visible. `print` shows the rendered text, where those characters are invisible — that is exactly why the comparison fails while the output looks fine."
        }
      ],
      checklist: [
        "You can write `{value:>10,.2f}` from memory and say what each part does.",
        "You know `%` as a format type multiplies by 100.",
        "You have used `!r` to inspect a suspicious string.",
        "You know formatting changes display, never the stored value."
      ]
    },

    {
      id: "2.5",
      title: "input(), conversion and safe parsing",
      about: "Terminal input always arrives as text — and every conversion is a promise you must keep.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Read input with `input()` and a clear prompt.",
        "Convert text to `int` or `float` and explain why it is mandatory.",
        "Check the shape of input with `isdigit`, `strip` and `startswith` before converting.",
        "Build a complete interactive script with formatted output."
      ],
      blocks: [
        {
          type: "p",
          text: "`input()` always returns a string. Not sometimes — always. Type `42` at the prompt and you get the two characters `\"42\"`. This one fact is the source of more beginner `TypeError`s than any other, and the rule that fixes it is simple: **convert at the boundary, once**."
        },
        {
          type: "code",
          caption: "first_input.py",
          code:
`name = input("Your name: ")
print(f"Hello, {name}!")
print(type(name))     # <class 'str'> even if you typed 42`
        },
        {
          type: "code",
          caption: "terminal",
          code:
`$ python3 first_input.py
Your name: Ada
Hello, Ada!
<class 'str'>`
        },
        { type: "h", text: "Converting text to numbers" },
        {
          type: "p",
          text: "`int()` and `float()` parse a string into a number. If the string is not a valid number they raise `ValueError`, which is why conversion is a promise: you must either know the input is safe or check it first."
        },
        {
          type: "code",
          caption: "convert.py",
          code:
`raw = input("How many? ")      # e.g. the user types 3
quantity = int(raw)            # 3, now a number
price = 2.50
print(f"{quantity} x {price:.2f} = {quantity * price:.2f}")

print(int("42"))               # 42
print(float("3.75"))           # 3.75
print(int("  8  "))            # 8   surrounding whitespace is fine
print(int("4.5"))              # ValueError: invalid literal for int()
print(int("eight"))            # ValueError`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "`int(\"4.5\")` fails — and so does `input() + 1`",
          text:
            "`int` parses whole numbers only; use `float` when a decimal point is possible, or `round(float(x))` when you need an int. And `input(\"Number: \") + 1` raises `TypeError: can only concatenate str (not \"int\") to str` — convert before any arithmetic."
        },
        { type: "h", text: "Checking before converting" },
        {
          type: "p",
          text: "Python strings carry cheap shape checks: `isdigit()`, `isalpha()`, `isalnum()`, plus `strip()`, `startswith()` and `endswith()`. Each returns a boolean, which is exactly the material `if` statements are built from in module 3. For now, print the checks so you can see what they return."
        },
        {
          type: "code",
          caption: "checks.py",
          code:
`value = "42"
print(value.isdigit())        # True
print("4.5".isdigit())        # False  <- the decimal point
print("-7".isdigit())         # False  <- the minus sign
print("4.5".replace(".", "", 1).isdigit())   # True
print("  42  ".strip().isdigit())            # True
print("Ada".isalpha())        # True
print("".isdigit())           # False`
        },
        {
          type: "callout",
          kind: "note",
          title: "Not validation yet — just a check",
          text:
            "Printing booleans is not the same as handling bad input. Module 3 gives you `if`/`else` to branch on these checks, and module 7 gives you `try`/`except` for the cases where checking is impractical. Recognising that a check exists is today's goal."
        },
        { type: "h", text: "A complete interactive script" },
        {
          type: "p",
          text: "Everything in this module comes together in a tip calculator: strings in, floats out, arithmetic in between, formatted results at the edge. Type it into VS Code and run it — reading code is not the same as executing it with your own two numbers."
        },
        {
          type: "code",
          caption: "tip.py",
          code:
`"""Split a bill, with tip, between a number of people."""

print("Tip calculator")
print("-" * 20)

bill = float(input("Bill amount: "))
tip_percent = float(input("Tip percentage (e.g. 15): "))
people = int(input("Split between how many people: "))

tip = bill * tip_percent / 100
total = bill + tip
each = total / people

print()
print(f"{'Bill:':<10}{bill:>10.2f}")
print(f"{'Tip:':<10}{tip:>10.2f}")
print(f"{'Total:':<10}{total:>10.2f}")
print(f"{'Each:':<10}{each:>10.2f}")`
        },
        {
          type: "code",
          caption: "terminal",
          code:
`$ python3 tip.py
Tip calculator
--------------------
Bill amount: 84.60
Tip percentage (e.g. 15): 15
Split between how many people: 3

Bill:          84.60
Tip:           12.69
Total:         97.29
Each:          32.43`
        },
        {
          type: "p",
          text: "Two details worth copying into your own scripts: the prompt tells the user what format to type, and the division by `people` happens on the float total, so each share keeps its cents. Notice too that no prompt is longer than one short instruction with an example: a prompt that explains itself is read, and a prompt that does not is skipped or mis-typed. If you need *exact* cents, apply the integer-cents technique from lesson 2.2."
        },
        { type: "h", text: "Input that is not a number" },
        {
          type: "p",
          text: "Real users type `1,200`, `$5`, `twelve`, a blank line, or nothing at all. `float()` accepts only a plain decimal string, so every one of those raises `ValueError` and ends the program. The strategy for the rest of this course is: strip whitespace, decide which shapes you accept, remove the decorations you understand, and branch on a check. From module 7 you will wrap the conversion in `try`/`except` instead, which is the honest way to parse untrusted text."
        },
        {
          type: "code",
          caption: "messy_input.py",
          code:
`print(float("  12.50  "))      # 12.5 — surrounding whitespace is fine

cleaned = "1,200".replace(",", "").strip()
print(cleaned)                # '1200'
print(float(cleaned) * 2)     # 2400.0

# these cannot be converted by stripping alone:
#   float("$5")     -> ValueError
#   float("twelve") -> ValueError
#   float("")       -> ValueError`
        },
        { type: "h", text: "The = versus == trap" },
        {
          type: "p",
          text: "You will shortly want to ask a yes/no question and branch. The comparison operator is `==`; a single `=` is assignment and is a syntax error inside an `if`. The habit that prevents it: read `==` out loud as \"equals\", and `=` as \"becomes\"."
        },
        {
          type: "code",
          caption: "trap.py",
          code:
`answer = input("Continue? (yes/no): ").strip().lower()
print(f"You said: {answer!r}")

# You will write this next module:
#   if answer == "yes":
#       print("Continuing")
#
# This is a SyntaxError, because = assigns rather than compares:
#   if answer = "yes":
#       print("Continuing")`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Normalise input once",
          text:
            "`.strip().lower()` handles `\"Yes \"`, `\"YES\"` and `\"yes\"` in one place. Compare against lowercase literals and you never have to think about capitalisation again — the same trick works for commands, country codes and column headers."
        }
      ],
      exercises: [
        {
          title: "Your own tip calculator",
          difficulty: 1,
          prompt:
            "Write `tip2.py` that asks for a bill, a tip percentage and a party size, then prints the total and each person's share. Add a rounding-up option: print each share rounded up to the next whole currency unit.",
          tasks: [
            "Use `float()` for money and `int()` for the party size.",
            "Compute the share, then use `math.ceil` for the rounded-up figure.",
            "Print both shares with two decimals and a clear label."
          ],
          hints: [
            "`math.ceil(32.43)` is `33` — an int, so format it without decimals.",
            "Do not divide the tip percentage by 100 twice."
          ],
          solution:
`import math

bill = float(input("Bill amount: "))
tip_percent = float(input("Tip percentage: "))
people = int(input("Split between: "))

total = bill * (1 + tip_percent / 100)
share = total / people
rounded_up = math.ceil(share)

print(f"Total:      {total:.2f}")
print(f"Each pays:  {share:.2f}")
print(f"Round up:   {rounded_up}.00")`,
          explanation:
            "`math.ceil` takes floats and returns an int, which is why the rounded figure is formatted without decimals — mixing the two in one f-string is a common source of `'33.0'` in output that should read `33`. Watch the percentage: dividing by 100 once, then multiplying, is the whole formula."
        },
        {
          title: "Two-way unit converter",
          difficulty: 2,
          prompt:
            "Write `convert.py` that asks for a distance in kilometres and prints it in miles, feet and metres. Ask for the value once, convert once, then format three lines. Use 1 km = 0.621371 miles and 1 km = 3280.84 feet.",
          tasks: [
            "Read the value as a float with a prompt that shows an example.",
            "Print the three conversions to two decimals, labels aligned.",
            "Add a second block that converts a weight from kilograms to pounds (2.20462)."
          ],
          hints: [
            "One `float(input(...))` is all the input handling you need for two conversions.",
            "Reuse a label width of 12 for a tidy output block."
          ],
          solution:
`print("Distance converter")
km = float(input("Kilometres (e.g. 5.5): "))

miles = km * 0.621371
feet = km * 3280.84
metres = km * 1000

print(f"{'Miles:':<10}{miles:>10.2f}")
print(f"{'Feet:':<10}{feet:>10.2f}")
print(f"{'Metres:':<10}{metres:>10.2f}")

print()
kg = float(input("Kilograms (e.g. 70): "))
pounds = kg * 2.20462
stone = pounds / 14

print(f"{'Pounds:':<10}{pounds:>10.2f}")
print(f"{'Stone:':<10}{stone:>10.2f}")`,
          explanation:
            "Converting to three units from one input value is cheaper and less error-prone than asking three times — the classic beginner version reads `km` again for each conversion and quietly drifts. Deriving stone from pounds rather than from kilograms keeps one conversion path, so a change to the rate happens in one place."
        },
        {
          title: "Fix the interactive script that crashes",
          difficulty: 2,
          prompt:
            "This script crashes on the first arithmetic line and prints `84.6` instead of `84.60` on the second. Fix it without changing the prompts, and make the output consistent.",
          tasks: [
            "Identify which value is still a string and convert it at the boundary.",
            "Fix every money format spec to two decimals.",
            "Explain in a comment why `input()` cannot be trusted to give a number."
          ],
          hints: [
            "`bill * 0.1` fails because `bill` is the result of `input()`.",
            "The party size is used in division — does it need converting too?"
          ],
          starter:
`bill = input("Bill: ")
tip = bill * 0.1
people = input("People: ")

print(f"Tip: {tip}")
print(f"Each: {tip / people}")`,
          solution:
`bill = float(input("Bill: "))
tip = bill * 0.1
people = int(input("People: "))

print(f"Tip: {tip:.2f}")
print(f"Each: {tip / people:.2f}")

# input() returns str; arithmetic on str either raises TypeError
# or (with *) silently repeats text instead of multiplying numbers.`,
          explanation:
            "Watch the second failure mode: `\"3.50\" * 2` is legal and gives `'3.503.50'`, so a missing conversion can produce nonsense instead of an exception. Always convert once, right where the value enters, and keep the rest of the file working with numbers."
        },
        {
          title: "From inputs to a formatted report",
          difficulty: 3,
          prompt:
            "Write `report.py` that reads three exam marks as text, converts them to floats, and prints a report: each mark, the total, the mean to two decimals, the highest and lowest mark (use `max`/`min` on three values you already have), and the percentage of a 150-mark total.",
          tasks: [
            "Keep all three marks in their own variables — lists come in module 6.",
            "Compute the mean with `sum` of the three variables, then divide by 3.",
            "Format a small aligned block and use `.1%` for the percentage of 150."
          ],
          hints: [
            "`max(a, b, c)` and `min(a, b, c)` accept arguments directly.",
            "Percentage of the maximum possible: `total / 450` if each paper is out of 150."
          ],
          solution:
`print("Exam report")
print("-" * 30)

m1 = float(input("Paper 1 out of 150: "))
m2 = float(input("Paper 2 out of 150: "))
m3 = float(input("Paper 3 out of 150: "))

total = m1 + m2 + m3
mean = total / 3
best = max(m1, m2, m3)
worst = min(m1, m2, m3)
percentage = total / 450          # three papers of 150

print()
print(f"{'Paper 1:':<12}{m1:>8.1f}")
print(f"{'Paper 2:':<12}{m2:>8.1f}")
print(f"{'Paper 3:':<12}{m3:>8.1f}")
print(f"{'Total:':<12}{total:>8.1f}")
print(f"{'Mean:':<12}{mean:>8.2f}")
print(f"{'Best:':<12}{best:>8.1f}")
print(f"{'Worst:':<12}{worst:>8.1f}")
print(f"{'Percentage:':<12}{percentage:>8.1%}")`,
          explanation:
            "`max` and `min` take multiple arguments, which is why you do not need a list yet. The percentage is out of 450, not out of 150 — dividing by the wrong denominator is the single most common report bug, and the fix is to name the denominator instead of writing a bare 450 (`MAX_TOTAL = 450`)."
        }
      ],
      quiz: [
        {
          question: "What is the type of `x` after `x = input(\"Number: \")` when the user types `42`?",
          options: ["`int`", "`str`", "`float`", "It depends on the terminal"],
          answer: 1,
          why:
            "`input()` always returns a string; the fact that it looks like a number changes nothing. Use `int(input(...))` when you need arithmetic — the tempting answer is `int`, which is what most people expect before their first `TypeError`."
        },
        {
          question: "Which call raises `ValueError`?",
          options: ["`int(\"42\")`", "`int(\" 42 \")`", "`int(\"4.5\")`", "`float(\"4.5\")`"],
          answer: 2,
          why:
            "`int` parses whole numbers only, and `\"4.5\"` is not one. Surrounding whitespace is fine (that is the `\" 42 \"` case). For decimals use `float`, then `round` or `math.floor` if you need an int."
        }
      ],
      checklist: [
        "You know `input()` returns `str` without needing to check.",
        "You convert input on the line where it is read, not later.",
        "You can explain the difference between `int(\"4.5\")` and `float(\"4.5\")`.",
        "You have run one complete interactive script of your own."
      ]
    }
  ]
});
