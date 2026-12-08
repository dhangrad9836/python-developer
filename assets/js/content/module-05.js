/* Module 5 — Functions */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 5,
  slug: "functions",
  title: "Functions",
  tagline: "Name a piece of work, give it inputs and one output, and stop repeating yourself.",
  level: "Core",
  minutes: 170,
  summary:
    "Functions are the unit of reuse and the unit of testing. This module starts with `def` and `return`, then goes properly into parameters — defaults, keyword arguments, `*args`, and the mutable-default trap that catches everyone. It finishes with scope, a full refactoring walkthrough, and enough recursion to recognise when a problem is shaped like a tree.",
  objectives: [
    "Define functions with parameters and return values, and explain `return` versus `print`.",
    "Design signatures using defaults, keyword arguments, `*args` and `**kwargs` deliberately.",
    "Explain the LEGB name-resolution rule and why `global` is usually a design smell.",
    "Refactor a long script into small, single-purpose, testable functions.",
    "Write simple recursive functions with a correct base case, and know the recursion depth limit.",
    "Pass functions as arguments and use `sorted(key=...)`, `map` and `filter` appropriately."
  ],
  lessons: [
    {
      id: "5.1",
      title: "Defining and calling functions",
      about: "The difference between returning a value and printing one, which decides everything later.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Write a function with `def`, call it, and pass arguments.",
        "Distinguish `return` from `print` and explain why returning matters.",
        "Explain when a function's body actually executes.",
        "Write a docstring that states what the function promises."
      ],
      blocks: [
        {
          type: "p",
          text: "A function is a named block of statements that runs when you call it. You have been calling other people's functions since module 1 — `print`, `len`, `input` — and now you write your own. The definition says *what to do*; the call says *do it now, with these values*."
        },
        {
          type: "code",
          caption: "greet.py",
          code:
`def greet(name):
    print(f"Hello, {name}!")

greet("Ada")        # Hello, Ada!
greet("Grace")      # Hello, Grace!`
        },
        {
          type: "p",
          text: "`name` in the definition is a **parameter** — a placeholder. `\"Ada\"` in the call is an **argument** — the actual value. The parameter is a local variable that exists for the duration of that call and is thrown away afterwards."
        },
        {
          type: "callout",
          kind: "note",
          title: "Defining does nothing visible",
          text:
            "`def` only *teaches* Python the function: it creates the name and stores the body without running it. Nothing prints until a call executes. This is why a file can define twenty functions and produce no output at all."
        },
        { type: "h", text: "return versus print" },
        {
          type: "p",
          text: "This is the most important distinction in the lesson. `print` displays something to a human and hands back `None`. `return` hands a value back to the code that called the function, where it can be stored, compared, or passed onward."
        },
        {
          type: "code",
          caption: "return_vs_print.py",
          code:
`def add(a, b):
    return a + b

result = add(2, 3)
print(result)         # 5
print(result * 10)    # 50 — the value is usable


def add_and_show(a, b):
    print(a + b)

value = add_and_show(2, 3)   # prints 5
print(value)                 # None`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "A missing return gives you None, silently",
          text:
            "There is no error when a function returns nothing — `None` is a perfectly valid value. The symptom shows up later as `TypeError: unsupported operand type(s) for *: 'NoneType' and 'int'` at a line far from the cause. When a calculation misbehaves, check the function actually returns."
        },
        {
          type: "p",
          text: "`return` also ends the function immediately. Any statement after it in the same block never runs, which is how guard clauses work: check the bad cases first, return early, and let the happy path stay unindented."
        },
        {
          type: "code",
          caption: "guard.py",
          code:
`def safe_divide(a, b):
    if b == 0:
        return None          # leave immediately
    return a / b

print(safe_divide(10, 2))    # 5.0
print(safe_divide(10, 0))    # None`
        },
        { type: "h", text: "When does the body run?" },
        {
          type: "p",
          text: "At module level, Python executes statements top to bottom, so a call placed above its definition fails. Inside another function it is fine: the name is only looked up when that outer function is called, by which time the inner definition exists."
        },
        {
          type: "code",
          caption: "order.py",
          code:
`# greet("Ada")          # NameError: greet is not defined yet

def greet(name):
    print(f"Hello, {name}!")

greet("Ada")            # fine: the def above has executed


def main():
    farewell("Ada")     # fine: looked up when main() runs

def farewell(name):
    print(f"Bye, {name}!")

main()                  # Bye, Ada!`
        },
        {
          type: "p",
          text: "That second pattern is why real scripts put the work in a `main()` function and call it under the `__main__` guard from module 1: definitions can appear in any order, because nothing runs until the guard fires."
        },
        { type: "h", text: "Docstrings and one job per function" },
        {
          type: "code",
          caption: "average.py",
          code:
`def average(numbers):
    """Return the arithmetic mean of a non-empty list of numbers."""
    return sum(numbers) / len(numbers)


def format_average(numbers):
    """Return the mean as a string with one decimal place."""
    return f"{average(numbers):.1f}"


scores = [72, 88, 95]
print(format_average(scores))     # 85.0`
        },
        {
          type: "p",
          text: "Two functions, each with one job: one computes, one formats. That split looks fussy at three lines and saves you at three hundred, because you can test the computation without capturing printed output, and format the same number for a file, a web page and a terminal."
        },
        {
          type: "p",
          text: "Length is not the measure of a function. A five-line function with an accurate name is easier to test, move and reuse than a fifty-line one, and the small version can be called from three places while the large one probably cannot. When a function grows past a screen, look for the seam where one identifiable job ends and another begins."
        },
        {
          type: "callout",
          kind: "note",
          title: "A function is also documentation",
          text:
            "`total_with_tax(cart)` at a call site tells a reader what happens without opening anything. The same three lines written inline force every future reader to reconstruct the intent. Naming a piece of work is a form of explanation, which is why the naming rules in lesson 5.4 matter more than they first appear to."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Name functions after verbs",
          text:
            "`average` reads like a value; `compute_average` reads like an action. Either is fine as long as you are consistent — but `do_stuff` and `handle_data` tell a reader nothing. If you cannot name a function without using \"and\", it probably has two jobs."
        }
      ],
      exercises: [
        {
          title: "Celsius to Fahrenheit, as a function",
          difficulty: 1,
          prompt:
            "Write `to_fahrenheit(celsius)` that returns the converted value. Print a three-row table for 0, 37 and 100 degrees, using the function for every row.",
          tasks: [
            "The function must return, not print.",
            "Use `c * 9 / 5 + 32`.",
            "Format the output to one decimal place."
          ],
          hints: [
            "Call the function inside the f-string: `f\"{c}C = {to_fahrenheit(c):.1f}F\"`.",
            "A `for` loop over `[0, 37, 100]` is the shortest way to build the table."
          ],
          solution:
`def to_fahrenheit(celsius):
    """Convert a Celsius temperature to Fahrenheit."""
    return celsius * 9 / 5 + 32


for c in [0, 37, 100]:
    print(f"{c}C = {to_fahrenheit(c):.1f}F")

# 0C = 32.0F
# 37C = 98.6F
# 100C = 212.0F`,
          explanation:
            "Because the function returns a number, the caller decides how to present it — one decimal here, integers elsewhere, no printing at all in a test. Had the function printed, the table would be impossible to align or reuse."
        },
        {
          title: "The function that returns nothing",
          difficulty: 2,
          prompt:
            "This program crashes with `TypeError: unsupported operand type(s) for *: 'NoneType' and 'int'`. Explain the cause in one sentence and fix it without changing the call site's structure.",
          tasks: [
            "Identify which line produces `None` and why.",
            "Fix the function so the discount is applied correctly.",
            "State the general rule you will apply in future."
          ],
          hints: [
            "Look at what `apply_discount` does with its result versus what the caller expects.",
            "`print` shows a value; it does not hand one back."
          ],
          starter:
`def apply_discount(price, percent):
    print(price * (1 - percent / 100))


total = apply_discount(80, 25)
print(f"Pay: {total * 2:.2f}")`,
          solution:
`def apply_discount(price, percent):
    """Return price after a percentage discount."""
    return price * (1 - percent / 100)


total = apply_discount(80, 25)
print(f"Pay: {total * 2:.2f}")     # Pay: 120.00`,
          explanation:
            "The original printed 60.0 and returned `None`, so the multiplication happened on `None`. The fix is one word, and the lesson is structural: a function that computes should return and let its caller decide about output. Printing inside a calculation function makes it untestable and unusable anywhere except a terminal."
        },
        {
          title: "A grading function with early returns",
          difficulty: 2,
          prompt:
            "Write `grade(score)` that returns `\"invalid\"` for anything outside 0–100, `\"distinction\"` at 70 or above, `\"pass\"` at 60 or above, and `\"fail\"` otherwise. Use early returns and a docstring.",
          tasks: [
            "Order the checks from most specific to most general.",
            "Check the invalid range first.",
            "Call it for 105, 70, 69, 60 and 12 and print the results."
          ],
          hints: [
            "Once the invalid case returns, every later check can assume 0–100.",
            "The final `return` needs no `else` — nothing after it can run."
          ],
          solution:
`def grade(score):
    """Return a band name for a 0-100 score, or 'invalid'."""
    if score < 0 or score > 100:
        return "invalid"
    if score >= 70:
        return "distinction"
    if score >= 60:
        return "pass"
    return "fail"


for s in [105, 70, 69, 60, 12]:
    print(s, grade(s))

# 105 invalid
# 70 distinction
# 69 pass
# 60 pass
# 12 fail`,
          explanation:
            "The order is the logic: `>= 70` must come before `>= 60`, or every distinction would be reported as a pass. Early returns also keep each condition independent, so you never have to reason about nested `else` branches — a habit that scales much better than indentation."
        },
        {
          title: "Split the script into functions",
          difficulty: 3,
          prompt:
            "Rewrite this single-block script as three functions — one to parse a line, one to compute the summary, one to print it — plus a `main()` with the `__main__` guard. Behaviour must not change.",
          tasks: [
            "`parse_line` returns a name and a score.",
            "`summarise` returns the count, average and top scorer.",
            "`main` calls the other three and owns all the printing."
          ],
          hints: [
            "Returning several values at once uses a tuple: `return name, score`.",
            "Keep the arithmetic out of `print_report` so it can be tested without output."
          ],
          starter:
`lines = ["Ada,91", "Grace,88", "Alan,95"]

total = 0
count = 0
best_name = ""
best_score = -1

for line in lines:
    parts = line.split(",")
    name = parts[0]
    score = int(parts[1])
    total = total + score
    count = count + 1
    if score > best_score:
        best_score = score
        best_name = name

print(f"{count} students, average {total / count:.1f}, top {best_name} ({best_score})")`,
          solution:
`def parse_line(line):
    """Return (name, score) from a 'name,score' string."""
    name, raw_score = line.split(",")
    return name.strip(), int(raw_score)


def summarise(records):
    """Return (count, average, top_name, top_score) for score records."""
    total = 0
    count = 0
    top_name = ""
    top_score = None

    for name, score in records:
        total = total + score
        count = count + 1
        if top_score is None or score > top_score:
            top_score = score
            top_name = name

    return count, total / count, top_name, top_score


def main():
    lines = ["Ada,91", "Grace,88", "Alan,95"]
    records = []
    for line in lines:
        records.append(parse_line(line))

    count, mean, top_name, top_score = summarise(records)
    print(f"{count} students, average {mean:.1f}, top {top_name} ({top_score})")


if __name__ == "__main__":
    main()`,
          explanation:
            "Nothing about the output changed, but the program now has three testable seams: `parse_line(\"Ada,91\")` can be checked in the REPL, `summarise` can be given fake records, and `main` is the only code that touches the outside world. Note `top_score = None` instead of `-1` — the sentinel version fails for all-negative scores, which is the module 4 lesson reappearing."
        }
      ],
      quiz: [
        {
          question: "What does a function call evaluate to when the body contains no `return`?",
          options: ["`0`", "`None`", "An empty string", "It raises an error"],
          answer: 1,
          why:
            "Every call produces a value; without `return`, that value is `None`. Python does not warn you, which is why a printing function used where a value is expected fails one line later with a `NoneType` error."
        },
        {
          question: "Why does calling a function before its `def` fails at module level but works inside another function?",
          options: [
            "Function definitions are hoisted to the top of the file",
            "The name is looked up when the call runs, and at module level that happens before the def executes",
            "Calls inside functions skip name resolution",
            "`def` only works after `if __name__`"
          ],
          answer: 1,
          why:
            "Modules execute top to bottom, so a module-level call above the `def` runs too early. Inside a function, the call happens when that function is invoked — by then the module has finished defining everything. Definitions are not hoisted, which is the tempting wrong answer."
        }
      ],
      checklist: [
        "You can explain `return` versus `print` to someone else.",
        "You have written a function with a docstring and one job.",
        "You know that defining a function does not run it.",
        "You have used an early `return` instead of nesting."
      ]
    },

    {
      id: "5.2",
      title: "Parameters in depth",
      about: "Defaults, keyword arguments, the mutable-default trap, and flexible signatures.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Use positional and keyword arguments and know when each reads better.",
        "Give parameters defaults without sharing state between calls.",
        "Explain and avoid the mutable default argument bug.",
        "Accept variable numbers of arguments with `*args` and `**kwargs`."
      ],
      blocks: [
        {
          type: "p",
          text: "A function's parameter list is its public interface. Get the signature right and callers cannot use it wrongly; get it vague and every bug becomes a hunt. This lesson is about the four tools Python gives you for that interface."
        },
        { type: "h", text: "Positional and keyword arguments" },
        {
          type: "code",
          caption: "arguments.py",
          code:
`def greet(name, greeting="Hello"):
    print(f"{greeting}, {name}!")

greet("Ada")                        # Hello, Ada!
greet("Ada", "Hi")                  # Hi, Ada!
greet("Ada", greeting="Good day")   # Good day, Ada!
greet(greeting="Yo", name="Grace")  # Yo, Grace!`
        },
        {
          type: "p",
          text: "Arguments can be passed by position or by name. Keyword arguments are clearer at the call site — `create_user(\"ada\", admin=True)` cannot be misread the way `create_user(\"ada\", True)` can — and they let you skip optional parameters you do not care about."
        },
        {
          type: "callout",
          kind: "note",
          title: "Positional arguments must come first",
          text:
            "`greet(greeting=\"Hi\", \"Ada\")` is a `SyntaxError`. Once you name one argument, every later argument must also be named unless the signature declares keyword-only parameters (further down this lesson)."
        },
        { type: "h", text: "The mutable default trap" },
        {
          type: "p",
          text: "A default value is evaluated **once**, when the `def` statement runs, not on every call. For numbers and strings that is invisible. For a list or dictionary it means every call shares the same object."
        },
        {
          type: "code",
          caption: "mutable_default.py",
          code:
`def add_item(item, basket=[]):
    basket.append(item)
    return basket

print(add_item("apple"))    # ['apple']
print(add_item("pear"))     # ['apple', 'pear']  <- surprise
print(add_item("plum"))     # ['apple', 'pear', 'plum']`
        },
        {
          type: "p",
          text: "The default list was created once and kept in the function object. Each call appended to that same list, so results accumulate across calls that have nothing to do with each other. If one caller mutates it, every future caller sees the change."
        },
        {
          type: "code",
          caption: "mutable_default_fixed.py",
          code:
`def add_item(item, basket=None):
    if basket is None:
        basket = []          # a fresh list, per call
    basket.append(item)
    return basket

print(add_item("apple"))             # ['apple']
print(add_item("pear"))              # ['pear']
print(add_item("apple", ["fig"]))    # ['fig', 'apple']`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "None as a default means \"not supplied\"",
          text:
            "`None` cannot be a legitimate list, so it is a safe marker for \"the caller said nothing\". Do not use `basket=[]` and copy it defensively — the shared object is already created by the time your code runs. This bug is common enough that linters flag it by default."
        },
        { type: "h", text: "Variable numbers of arguments" },
        {
          type: "p",
          text: "`*args` collects extra positional arguments into a tuple; `**kwargs` collects extra keyword arguments into a dictionary. The names are convention — the `*` and `**` are the syntax."
        },
        {
          type: "code",
          caption: "varargs.py",
          code:
`def total(*prices):
    return sum(prices)

print(total(3.50, 2.00, 1.25))    # 6.75
print(total())                     # 0


def describe(**details):
    for key, value in details.items():
        print(f"{key}: {value}")

describe(name="Ada", role="engineer", years=6)
# name: Ada
# role: engineer
# years: 6`
        },
        {
          type: "p",
          text: "The mirror image is unpacking at the call site: `*` spreads a sequence into positional arguments, `**` spreads a dictionary into keyword arguments."
        },
        {
          type: "code",
          caption: "unpacking.py",
          code:
`def distance(x, y):
    return (x ** 2 + y ** 2) ** 0.5

point = (3, 4)
print(distance(*point))              # 5.0

options = {"x": 6, "y": 8}
print(distance(**options))           # 10.0`
        },
        {
          type: "callout",
          kind: "warn",
          title: "**kwargs is not a way to avoid naming parameters",
          text:
            "A signature of `def create_user(**kwargs)` accepts anything and documents nothing: callers cannot discover `email` is required until it fails at runtime. Use explicit parameters with defaults for the real interface, and `**kwargs` only to forward options you do not intend to inspect."
        },
        { type: "h", text: "Designing a signature" },
        {
          type: "p",
          text: "Before writing the body, decide what the caller must supply and what it may omit — the signature is the contract, and every parameter you accept is one you must handle correctly forever. Four rules cover almost every case:"
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Required data goes first, as positional parameters whose names read well at the call site.",
            "Genuinely optional behaviour gets a default, and that default must be immutable — or `None`.",
            "Flags and formatting options should be keyword-only, so a call cannot be misread by position.",
            "If a parameter is never used in the body, delete it: an unused parameter is a promise the function does not keep."
          ]
        },
        { type: "h", text: "Keyword-only parameters" },
        {
          type: "p",
          text: "A bare `*` in the signature means \"everything after this must be passed by name\". It is how you add a readable option without letting callers pass it positionally by accident."
        },
        {
          type: "code",
          caption: "keyword_only.py",
          code:
`def area(width, height, *, unit="cm"):
    return f"{width * height} square {unit}"

print(area(2, 3))               # 6 square cm
print(area(2, 3, unit="m"))     # 6 square m

# area(2, 3, "m")   -> TypeError: takes 2 positional arguments but 3 were given`
        },
        {
          type: "p",
          text: "That `TypeError` is the feature working. `2, 3, \"m\"` is easy to misread; `unit=\"m\"` cannot be. Use keyword-only parameters for flags and formatting options, and leave the core data positional."
        }
      ],
      exercises: [
        {
          title: "A greeting with a default",
          difficulty: 1,
          prompt:
            "Write `greet(name, greeting=\"Hello\", punctuation=\"!\")` that returns the full greeting. Call it three ways: with one argument, with a custom greeting by keyword, and with everything overridden.",
          tasks: [
            "Return the string; do not print inside the function.",
            "Use two defaults.",
            "Print all three results."
          ],
          hints: [
            "Build the string with one f-string.",
            "Keyword arguments can be given in any order."
          ],
          solution:
`def greet(name, greeting="Hello", punctuation="!"):
    """Return a greeting string for name."""
    return f"{greeting}, {name}{punctuation}"


print(greet("Ada"))
print(greet("Ada", greeting="Good morning"))
print(greet("Grace", punctuation=".", greeting="Hi"))

# Hello, Ada!
# Good morning, Ada!
# Hi, Grace.`,
          explanation:
            "Defaults make the common call short without removing control. Returning rather than printing means the caller can put the greeting in a file, a log line or a terminal — the same separation that made the temperature table possible in lesson 5.1."
        },
        {
          title: "Fix the shared basket",
          difficulty: 2,
          prompt:
            "This shopping function leaks items between customers. Explain the mechanism, then fix it so each call starts empty unless a basket is supplied.",
          tasks: [
            "Reproduce the bug by calling it twice with one item each.",
            "Fix it without changing how existing callers call it.",
            "Add a call that passes an existing basket to confirm that still works."
          ],
          hints: [
            "The problem is in the signature, not the body's logic.",
            "`if basket is None:` is a deliberate check, not a truthiness check."
          ],
          starter:
`def add_to_cart(item, cart=[]):
    cart.append(item)
    return cart

print(add_to_cart("milk"))
print(add_to_cart("bread"))`,
          solution:
`def add_to_cart(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart


print(add_to_cart("milk"))                 # ['milk']
print(add_to_cart("bread"))                # ['bread']
print(add_to_cart("eggs", ["flour"]))      # ['flour', 'eggs']`,
          explanation:
            "The default `[]` belongs to the function object and is created once, so both calls appended to the same list. The `None` sentinel defers creation to call time. Use `is None` rather than `if not cart`, because an empty list supplied by the caller is a legitimate argument, and `not []` is true."
        },
        {
          title: "A totals function with an optional currency",
          difficulty: 2,
          prompt:
            "Write `total(*prices, currency=\"GBP\")` that returns the sum formatted to two decimals with the currency code. Make `currency` keyword-only and return `0.00` for no prices.",
          tasks: [
            "Accept any number of prices positionally.",
            "Format as `GBP 19.75`.",
            "Confirm `total()` and `total(3.5, 2.0)` both work."
          ],
          hints: [
            "`*prices` already makes everything after it keyword-only in practice, but adding a bare `*` documents the intent.",
            "`sum(prices)` on an empty tuple returns `0`, which formats cleanly as `0.00`."
          ],
          solution:
`def total(*prices, currency="GBP"):
    """Return the sum of prices formatted with a currency code."""
    return f"{currency} {sum(prices):.2f}"


print(total())                  # GBP 0.00
print(total(3.5, 2.0, 1.25))    # GBP 6.75
print(total(10, 5, currency="EUR"))   # EUR 15.00`,
          explanation:
            "Two mechanisms cooperate: `*prices` collects the values, and `currency` can only be reached by name. Note that `sum(())` returning `0` means the empty case needs no special branch — but if the function did division, an empty sequence would need an explicit guard, as module 4 warned."
        },
        {
          title: "A flexible report header",
          difficulty: 3,
          prompt:
            "Write `heading(text, width=40, *, fill=\"-\", align=\"center\")` that returns a heading padded to `width` with the text placed left, right or centre, and raise `ValueError` for an unknown align value. Use `**options` in a helper to forward the keyword arguments and show it works.",
          tasks: [
            "Support `align` values `left`, `center` and `right`.",
            "Use the f-string alignment specifiers `<`, `^` and `>` built from the chosen mode.",
            "Demonstrate a wrapper that accepts `**options` and passes them through."
          ],
          hints: [
            "Build the spec string first: `spec = {\"left\": \"<\", \"center\": \"^\", \"right\": \">\"}[align]`, then `f\"{text:{spec}{width}}\"`.",
            "The wrapper's `**options` collects keywords; passing `**options` onward sends them unchanged."
          ],
          solution:
`def heading(text, width=40, *, fill="-", align="center"):
    """Return text padded to width with a fill character."""
    modes = {"left": "<", "center": "^", "right": ">"}
    if align not in modes:
        raise ValueError(f"unknown align: {align}")
    spec = modes[align]
    return f"{text:{fill}{spec}{width}}"


def banner(text, **options):
    """Wrapper that forwards layout options to heading."""
    return heading(text, **options)


print(heading("REPORT"))
print(heading("REPORT", align="left"))
print(banner("REPORT", width=20, fill="=", align="right"))

# -----------------REPORT-----------------
# REPORT----------------------------------
# ==============REPORT`,
          explanation:
            "The fill, alignment and width are combined into a nested format spec — worth doing once slowly rather than guessing. `banner` forwards `**options` without knowing what they mean, which is the legitimate use of `**kwargs`: transparence, not vagueness. Raising `ValueError` for a bad `align` is better than silently defaulting, because the caller finds out immediately."
        }
      ],
      quiz: [
        {
          question: "Why does `def f(items=[])` share state between calls?",
          options: [
            "Lists in default arguments are global variables",
            "The default is evaluated once, when the `def` executes, and reused by every call",
            "Python copies the list on each call but keeps the old one",
            "`[]` is a singleton in Python"
          ],
          answer: 1,
          why:
            "Defaults are stored on the function object at definition time. A mutable default is therefore one object shared by all calls that do not override it. `None` plus a runtime `[]` is the standard fix."
        },
        {
          question: "What does this print?\n\n```\ndef f(a, b=2, *rest, **opts):\n    return (a, b, rest, opts)\n\nprint(f(1, 3, 4, 5, k=6))\n```",
          options: [
            "`(1, 3, (4, 5), {'k': 6})`",
            "`(1, 2, (3, 4, 5), {'k': 6})`",
            "`(1, 3, (4,), {'k': 6, '5': None})`",
            "`TypeError`"
          ],
          answer: 0,
          why:
            "Positional arguments fill parameters left to right: `1` to `a`, `3` to `b`, then the remaining `4, 5` go into `rest`. The keyword `k=6` lands in `opts`. Choosing b=2 requires assuming only `a` is positional, which the call does not do."
        }
      ],
      checklist: [
        "You can explain why `basket=[]` is dangerous.",
        "You know when a keyword argument improves a call site.",
        "You have written and called a function with `*args`.",
        "You know what a bare `*` in a signature does."
      ]
    },

    {
      id: "5.3",
      title: "Scope and lifetime",
      about: "Where names live, why `global` is a smell, and what a closure actually closes over.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Apply the LEGB rule to predict which variable a name refers to.",
        "Explain the difference between local and global variables.",
        "Replace `global` mutation with parameters and return values.",
        "Read a short closure and say what state it keeps."
      ],
      blocks: [
        {
          type: "p",
          text: "Every name in a running program lives in a namespace. When two functions both use `total`, they do not clash, because each call gets its own local namespace. Understanding that boundary explains most of the errors that mention a name being undefined — or worse, unexpectedly defined."
        },
        { type: "h", text: "LEGB: the search order" },
        {
          type: "p",
          text: "When Python sees a name, it searches four places in order: **L**ocal, **E**nclosing, **G**lobal, then **B**uilt-in. The first match wins. That ordering is the whole rule."
        },
        {
          type: "code",
          caption: "scope.py",
          code:
`message = "global"

def show():
    message = "local"
    print(message)

show()               # local
print(message)       # global

value = "global"

def outer():
    value = "outer"
    def inner():
        print(value)     # no local value: finds the enclosing one
    inner()

outer()              # outer`
        },
        {
          type: "p",
          text: "The `message` inside `show` is a *different variable* that happens to share a name. Assigning it created a local, so the global was never touched. If the local assignment were removed, `print(message)` inside `show` would find the global one."
        },
        { type: "h", text: "Locals are created by assignment" },
        {
          type: "p",
          text: "A name becomes local for the whole function if it is assigned anywhere in that function — even after the line that reads it. That is why the next function fails in a way that looks impossible."
        },
        {
          type: "code",
          caption: "unbound.py",
          code:
`total = 0

def add(amount):
    total = total + amount    # UnboundLocalError

# Python marks 'total' local because it is assigned in this function,
# so the right-hand side looks up an unassigned local.`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Augmented assignment counts as assignment",
          text:
            "`total += amount` is `total = total + amount`, so it also makes `total` local and also raises `UnboundLocalError`. The fix is never `global` first — it is to pass the value in and return the new one."
        },
        { type: "h", text: "Why global is a smell" },
        {
          type: "code",
          caption: "global_counter.py",
          code:
`count = 0

def increment():
    global count
    count = count + 1

increment()
increment()
print(count)      # 2

# The same thing without shared state:
def incremented(value):
    return value + 1

count = 0
count = incremented(count)
count = incremented(count)
print(count)      # 2`
        },
        {
          type: "p",
          text: "The `global` version works, so why avoid it? Because the function's behaviour now depends on hidden state: you cannot test `increment` without knowing what `count` was, calling it twice is not idempotent, and two functions using the same global can break each other from a distance. The second version takes what it needs and returns what it produced — all the information is in the signature."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Reading a global is fine, writing is not",
          text:
            "Module-level constants such as `TAX_RATE = 0.2` are read inside functions all the time and that is good design. The smell is *rebinding* a global from inside a function, because then the data flow is invisible at the call site."
        },
        { type: "h", text: "Do not shadow the builtins" },
        {
          type: "p",
          text: "Because name lookup ends at the builtins, assigning to a name like `list`, `sum` or `input` at module level replaces the builtin for the rest of that module. The failure appears later as a strange `TypeError`, and it is common enough that linters warn about it by default."
        },
        {
          type: "code",
          caption: "shadow.py",
          code:
`list = [1, 2, 3]
print(len(list))          # 3

print(list(range(3)))     # TypeError: 'list' object is not callable`
        },
        {
          type: "p",
          text: "The traceback says the object is not callable because the name now refers to *your* list rather than the type. Restarting the interpreter clears it and renaming the variable fixes it. The same trap applies to `sum`, `max`, `id`, `type` and `input`, which is why you still see names like `prices_list` in older codebases."
        },
        { type: "h", text: "Lifetime, and closures in ten lines" },
        {
          type: "p",
          text: "Locals normally die when the function returns. A **closure** is the exception: an inner function keeps the enclosing function's variables alive for as long as the inner function exists. That is how you build a function with private, persistent state without a global."
        },
        {
          type: "code",
          caption: "counter.py",
          code:
`def make_counter():
    count = 0
    def increment():
        nonlocal count        # rebind the enclosing variable, not a new local
        count = count + 1
        return count
    return increment

tick = make_counter()
print(tick())     # 1
print(tick())     # 2

other = make_counter()
print(other())    # 1 — its own independent count`
        },
        {
          type: "p",
          text: "`nonlocal` is the small sibling of `global`: it says *the `count` I mean is the one in the enclosing function*. Two counters made from `make_counter()` do not share state, because each call created a fresh `count`. Closures are a preview of module 8's objects — an object is, among other things, a tidier way to bundle state with the functions that use it."
        }
      ],
      exercises: [
        {
          title: "Predict the scope output",
          difficulty: 1,
          prompt:
            "Without running it, write down what this program prints and why. Then run it and compare. Mark each printed line as local, enclosing, global or built-in.",
          tasks: [
            "Annotate each lookup with its LEGB source.",
            "Explain why the two `name` values differ.",
            "Note which line would break if `label = \"local\"` were deleted."
          ],
          hints: [
            "Assignment inside a function creates a local, regardless of the global.",
            "The inner function has no local `label`, so it searches outward."
          ],
          starter:
`label = "global"

def outer():
    label = "outer"

    def inner():
        print(label)

    inner()
    print(label)

outer()
print(label)`,
          solution:
`label = "global"

def outer():
    label = "outer"        # new local for outer

    def inner():
        print(label)       # enclosing -> "outer"

    inner()                # outer
    print(label)           # local -> outer

outer()
print(label)               # global -> global

# Output:
# outer
# outer
# global
#
# Deleting label = "outer" would make inner() and the inner print() fall
# through to the global, giving "global" twice.`,
          explanation:
            "The trap is assuming `inner` sees the global: it finds `outer`'s variable first because enclosing comes before global. Nothing here mutates anything — three separate bindings of the same name coexist, which is exactly what makes scope a source of confusion and also what keeps functions independent."
        },
        {
          title: "Remove the global",
          difficulty: 2,
          prompt:
            "This program tracks a running total through a global. Rewrite it so no function rebinds a global, keeping identical output.",
          tasks: [
            "Pass the current total in as a parameter.",
            "Return the new total and reassign at the call site.",
            "Add a comment saying what became testable."
          ],
          hints: [
            "The function becomes `def add(total, amount): return total + amount`.",
            "The reassignment lives in the caller, where it is visible."
          ],
          starter:
`total = 0

def add(amount):
    global total
    total = total + amount
    print(f"running total: {total}")

add(10)
add(5)
add(2.5)`,
          solution:
`def add(total, amount):
    """Return the new total after adding amount."""
    return total + amount


total = 0
for amount in [10, 5, 2.5]:
    total = add(total, amount)
    print(f"running total: {total}")

# running total: 10
# running total: 15
# running total: 17.5
#
# add() is now a pure function: same inputs, same output, no hidden state.`,
          explanation:
            "The reassignment did not disappear — it moved to the caller, which is the point: at the call site you can see that `total` changes. The function is now testable with `add(0, 10) == 10` and cannot be broken by another function touching a global."
        },
        {
          title: "Build a counter with a closure",
          difficulty: 2,
          prompt:
            "Write `make_counter(start=0)` returning a function that returns the next number each time it is called. Two counters must not share state. Then write `make_accumulator()` that adds a value to a running total and returns the total.",
          tasks: [
            "Use `nonlocal` inside the inner function.",
            "Show that two counters from separate calls are independent.",
            "Explain in a comment why `start` must be copied into a local before mutation."
          ],
          hints: [
            "`count = start` inside the outer function first, then mutate `count`.",
            "Return the inner function itself — no parentheses."
          ],
          solution:
`def make_counter(start=0):
    """Return a function that yields the next integer each call."""
    count = start          # local copy: start is a parameter, do not mutate it
    def next_value():
        nonlocal count
        count = count + 1
        return count
    return next_value


a = make_counter()
b = make_counter(start=100)
print(a(), a(), a())     # 1 2 3
print(b(), b())          # 101 102


def make_accumulator():
    """Return a function that adds its argument to a running total."""
    total = 0
    def add(amount):
        nonlocal total
        total = total + amount
        return total
    return add


acc = make_accumulator()
print(acc(10), acc(5))    # 10 15`,
          explanation:
            "Each call to `make_counter` creates a new `count` cell, so the returned functions never interfere — the same isolation that `global` destroys. Mutating the parameter `start` directly would work but makes the signature lie about the starting value; the local copy keeps the parameter honest. Module 8 replaces both of these with a small class."
        },
        {
          title: "Trace the lifetimes",
          difficulty: 3,
          prompt:
            "Write a program that demonstrates three facts: a local disappears after return, a closure keeps its variable alive, and a name defined in a function is invisible outside it. The output must prove each fact without raising an unhandled error.",
          tasks: [
            "Use a `try`/`except NameError`? Not yet taught — instead show the invisibility with `globals()` and `locals()` keys.",
            "Print the closure's saved value after the outer function has returned.",
            "Show that the same variable name in two functions is two variables."
          ],
          hints: [
            "`\"name\" in globals()` is a boolean you can print safely.",
            "Calling `make()` twice and comparing outputs proves independent state without needing `id()`."
          ],
          solution:
`def make_holder(value):
    saved = value
    def read():
        return saved
    return read


def other_scope():
    saved = "different"
    return saved


holder = make_holder("kept alive")
print(holder())                       # kept alive
print(other_scope())                  # different
print(holder())                       # kept alive

print("saved in globals:", "saved" in globals())   # False
print("holder callable:", callable(holder))        # True

# The outer make_holder frame is gone, yet 'saved' survives because the
# inner function closes over it. other_scope's 'saved' is a different
# variable entirely, and neither name leaks into the module namespace.`,
          explanation:
            "This is the mental model that matters: variables are not stored in the code, they are stored in namespaces that live as long as something references them. The closure keeps its frame alive; a plain local does not survive its function; and `globals()` shows nothing leaked. When module 8 introduces objects, `self.saved` will be the same idea with a nicer syntax."
        }
      ],
      quiz: [
        {
          question: "What does LEGB stand for?",
          options: [
            "List, Element, Global, Bytes",
            "Local, Enclosing, Global, Built-in",
            "Local, External, Global, Block",
            "Locked, Explicit, Generated, Bound"
          ],
          answer: 1,
          why:
            "The search order is Local, then any Enclosing function scopes, then module Global, then Built-in. The common wrong answer replaces Enclosing with Block — Python has no block scope, so a variable assigned inside an `if` is still the function's local."
        },
        {
          question: "Why does assigning to a name inside a function make it local for the whole function?",
          options: [
            "Assignments are executed before reads in a function",
            "The compiler decides a name's scope from any assignment in the function body",
            "Python creates the local when the module loads",
            "It only becomes local after the assignment line runs"
          ],
          answer: 1,
          why:
            "Scope is decided when the function is compiled, from whether the name is assigned anywhere in the body — not from execution order. That is why reading `total` before `total += 1` raises `UnboundLocalError` instead of using the global."
        }
      ],
      checklist: [
        "You can walk the LEGB search for a given snippet.",
        "You can explain `UnboundLocalError` without looking it up.",
        "You have replaced a `global` with a parameter and a return value.",
        "You can point at what a closure keeps alive."
      ]
    },

    {
      id: "5.4",
      title: "Decomposition and refactoring",
      about: "Turning a working 20-line script into named, testable pieces — without changing behaviour.",
      kind: "Workshop",
      minutes: 40,
      objectives: [
        "Distinguish pure functions from functions with side effects.",
        "Extract a function from a block of code and name it well.",
        "Replace nested conditionals with guard clauses.",
        "Refactor a full script into helpers with unchanged output."
      ],
      blocks: [
        {
          type: "p",
          text: "Refactoring means changing the shape of code without changing what it does. The tests — or in this module, the printed output — must stay identical before and after. It is the skill that keeps a project from becoming unmaintainable, and it is mostly mechanical once you have the moves."
        },
        { type: "h", text: "Pure functions and side effects" },
        {
          type: "p",
          text: "A **pure** function depends only on its arguments and returns a value without changing anything outside itself. A function with **side effects** prints, writes a file, or mutates an argument. Pure functions are easy to test, cache and compose; side effects are unavoidable but should be concentrated at the edges of the program."
        },
        {
          type: "code",
          caption: "pure_vs_impure.py",
          code:
`# Impure: mutates the caller's list
def add_tax_in_place(prices):
    for i in range(len(prices)):
        prices[i] = round(prices[i] * 1.2, 2)
    return prices


# Pure: returns a new list, touches nothing outside
def with_tax(prices):
    result = []
    for price in prices:
        result.append(round(price * 1.2, 2))
    return result


prices = [10.0, 20.0]
print(with_tax(prices))    # [12.0, 24.0]
print(prices)              # [10.0, 20.0] unchanged`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Mutation is invisible at the call site",
          text:
            "`add_tax_in_place(prices)` looks like a query but is a command. A reader cannot tell that `prices` changed without opening the function. When a function must mutate, make the name say so — `sort_in_place`, `update_totals` — so no one is surprised."
        },
        { type: "h", text: "Extract function" },
        {
          type: "p",
          text: "The single most useful refactoring: select a block that does one identifiable thing, move it into a function, and replace it with a call. Do it when you can name the block without using \"and\"."
        },
        {
          type: "code",
          caption: "before_after.py",
          code:
`# BEFORE
lines = ["Ada,91", "Grace,88", "Alan,95"]
records = []
for line in lines:
    name, raw = line.split(",")
    records.append((name.strip(), int(raw)))

# AFTER
def parse_line(line):
    """Return (name, score) from a 'name,score' string."""
    name, raw = line.split(",")
    return name.strip(), int(raw)

records = []
for line in lines:
    records.append(parse_line(line))`
        },
        {
          type: "p",
          text: "The version with `parse_line` is longer by two lines and better by a lot: the parsing rule exists in one place, it can be tested with a single call, and if the file format changes you edit one function rather than every loop that reads a line."
        },
        { type: "h", text: "Guard clauses instead of nesting" },
        {
          type: "code",
          caption: "nesting.py",
          code:
`# Nested: the real work is four levels in
def grade(score):
    if score >= 0:
        if score <= 100:
            if score >= 70:
                return "distinction"
            else:
                if score >= 60:
                    return "pass"
                else:
                    return "fail"
    return "invalid"


# Flat: each rule is one line
def grade_flat(score):
    if score < 0 or score > 100:
        return "invalid"
    if score >= 70:
        return "distinction"
    if score >= 60:
        return "pass"
    return "fail"`
        },
        {
          type: "p",
          text: "The flat version is not just prettier — it is verifiable. Each condition can be checked in isolation, and adding a new band is one more `if`. The nested version requires holding the surrounding conditions in your head at every level."
        },
        { type: "h", text: "What becomes a parameter?" },
        {
          type: "p",
          text: "When you extract a block, it usually reads something from the surrounding code. The question is whether that value is a fixed part of the program or something that varies per call. A constant such as a tax rate can stay a module-level name; anything that changes must become a parameter, or the function is reading hidden state."
        },
        {
          type: "code",
          caption: "dependency.py",
          code:
`TAX_RATE = 0.2            # a policy constant: fine to read

def total(price):
    return round(price * (1 + TAX_RATE), 2)


# A value that varies must be explicit
def total_with(price, tax_rate):
    return round(price * (1 + tax_rate), 2)

print(total(100))              # 120.0
print(total_with(100, 0.05))   # 105.0`
        },
        {
          type: "p",
          text: "The parameter version is not automatically better for every constant: threading `tax_rate` through ten call sites adds noise where nothing ever varies. The test is variation, not purity for its own sake."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Parameters make functions testable",
          text:
            "A function that reads a module constant can only be tested with that constant's value, unless you edit the module. A function that takes the value as a parameter can be checked with zero, a huge number and a negative one in three lines. If you cannot test a function without changing the file, its dependencies are too implicit."
        },
        { type: "h", text: "Naming is design" },
        {
          type: "list",
          items: [
            "Use verbs for actions: `parse_line`, `summarise`, `print_report`.",
            "Use `is_`/`has_` for booleans: `is_valid`, `has_duplicates`.",
            "Avoid vague plurals: `data`, `info`, `handle`, `process` say nothing.",
            "If the name needs \"and\", the function has two jobs — split it."
          ]
        },
        {
          type: "callout",
          kind: "tip",
          title: "Refactor in tiny steps, re-running each time",
          text:
            "Move one block, run the program, compare output. Then move the next. A refactoring that breaks the program in five places at once is a rewrite, and rewrites lose behaviour silently. Keep the old output as a reference — copy it into a file before you start."
        }
      ],
      exercises: [
        {
          title: "Extract one function",
          difficulty: 1,
          prompt:
            "The block below mixes reading, parsing and arithmetic. Extract the arithmetic into `line_total(quantity, unit_price)` and call it from the loop. Output must be unchanged.",
          tasks: [
            "The new function returns a number, not a formatted string.",
            "Apply the bulk discount rule inside the new function.",
            "Print the same four lines as before."
          ],
          hints: [
            "Keep formatting in the loop, where the output is decided.",
            "The discount applies when quantity is 10 or more."
          ],
          starter:
`orders = [(2, 5.00), (12, 3.50), (1, 19.99)]

for quantity, price in orders:
    gross = quantity * price
    if quantity >= 10:
        gross = gross * 0.9
    print(f"{quantity} x {price:.2f} = {gross:.2f}")`,
          solution:
`def line_total(quantity, unit_price):
    """Return the line total, with 10% off for 10 or more units."""
    gross = quantity * unit_price
    if quantity >= 10:
        gross = gross * 0.9
    return gross


orders = [(2, 5.00), (12, 3.50), (1, 19.99)]

for quantity, price in orders:
    print(f"{quantity} x {price:.2f} = {line_total(quantity, price):.2f}")

# 2 x 5.00 = 10.00
# 12 x 3.50 = 37.80
# 1 x 19.99 = 19.99`,
          explanation:
            "The discount rule is now in one named place with a docstring that states the threshold, so a change to the policy cannot miss a call site. Returning a number rather than a formatted string keeps the function usable in a total, a test, or a report with different formatting."
        },
        {
          title: "Make it pure",
          difficulty: 2,
          prompt:
            "This function both calculates and prints, and it mutates its argument. Split it into a pure calculation and a thin reporting function, and show the caller's data survives unchanged.",
          tasks: [
            "Return a new list of adjusted prices instead of editing the input.",
            "Move all printing into a separate function.",
            "Print the original list afterwards to prove it was not modified."
          ],
          hints: [
            "Build a `result = []` and append to it.",
            "The reporting function should take the already-computed data."
          ],
          starter:
`def apply_sale(prices, percent):
    for i in range(len(prices)):
        prices[i] = round(prices[i] * (1 - percent / 100), 2)
        print(f"{i}: {prices[i]}")
    return prices

cart = [40.0, 12.5, 99.99]
apply_sale(cart, 20)
print(cart)`,
          solution:
`def discounted(prices, percent):
    """Return a new list of prices reduced by percent."""
    result = []
    for price in prices:
        result.append(round(price * (1 - percent / 100), 2))
    return result


def print_prices(prices):
    for index, price in enumerate(prices, start=1):
        print(f"{index}: {price:.2f}")


cart = [40.0, 12.5, 99.99]
sale = discounted(cart, 20)
print_prices(sale)
print(cart)          # [40.0, 12.5, 99.99] unchanged

# 1: 32.00
# 2: 10.00
# 3: 79.99
# [40.0, 12.5, 99.99]`,
          explanation:
            "The calculation is now pure, so `discounted(cart, 20)` can be called twice with the same answer — impossible with the in-place version, which would discount twice. Separating printing also means the same numbers can go to a file or a web page without touching `discounted`."
        },
        {
          title: "Flatten the nesting",
          difficulty: 2,
          prompt:
            "Rewrite this function using guard clauses. It must return exactly the same values for the same inputs, including the invalid cases.",
          tasks: [
            "Return early for invalid input.",
            "Keep at most one level of indentation in the body.",
            "Test 0, 100, 101, -1 and 65."
          ],
          hints: [
            "Check bounds first, then thresholds from highest to lowest.",
            "The final return needs no `else`."
          ],
          starter:
`def ticket_price(age, is_member):
    if age > 0:
        if age < 120:
            if is_member:
                if age < 18:
                    return 5
                else:
                    return 8
            else:
                if age < 18:
                    return 7
                else:
                    return 12
        else:
            return None
    else:
        return None`,
          solution:
`def ticket_price(age, is_member):
    """Return the ticket price, or None for an invalid age."""
    if age <= 0 or age >= 120:
        return None
    if is_member and age < 18:
        return 5
    if is_member:
        return 8
    if age < 18:
        return 7
    return 12


for age, member in [(0, False), (100, True), (101, False), (-1, True), (65, False)]:
    print(age, member, ticket_price(age, member))`,
          explanation:
            "The original had four levels of nesting to express six combinations. The flat version reads as a price table: each rule is visible on its own line and in priority order. Note the bounds check changed from `> 0` to `<= 0` on return — same behaviour, one fewer negation to reason about."
        },
        {
          title: "The full refactor",
          difficulty: 3,
          prompt:
            "Refactor this complete script into `parse_line`, `summarise`, `print_report` and `main`, using a `__main__` guard and a docstring on every function. Output must stay byte-identical, and `summarise` must not print anything.",
          tasks: [
            "Parsing, computing, reporting and orchestration are four separate functions.",
            "`main` is the only place that holds the raw data.",
            "Compare output before and after — same five lines, same order."
          ],
          hints: [
            "Save the original output to a file and diff it: `python3 old.py > before.txt`.",
            "Return a dictionary from `summarise` to keep the call site readable."
          ],
          starter:
`lines = [
    "Ada,91,3",
    "Grace,88,5",
    "Alan,95,2",
    "Linus,72,7",
]

total = 0
count = 0
best_name = ""
best_score = -1
top_effort = 0

for line in lines:
    parts = line.split(",")
    name = parts[0]
    score = int(parts[1])
    effort = int(parts[2])
    total = total + score
    count = count + 1
    if score > best_score:
        best_score = score
        best_name = name
    if effort > top_effort:
        top_effort = effort

print("RESULTS")
print("-" * 24)
print(f"students: {count}")
print(f"average: {total / count:.1f}")
print(f"top score: {best_name} ({best_score})")
print(f"most effort: {top_effort} hours")`,
          solution:
`"""Summarise student results from name,score,effort lines."""


def parse_line(line):
    """Return (name, score, effort) from a 'name,score,effort' string."""
    name, raw_score, raw_effort = line.split(",")
    return name.strip(), int(raw_score), int(raw_effort)


def summarise(records):
    """Return a dict of summary statistics for the given records."""
    total = 0
    count = 0
    top_name = ""
    top_score = None
    top_effort = 0

    for name, score, effort in records:
        total = total + score
        count = count + 1
        if top_score is None or score > top_score:
            top_score = score
            top_name = name
        if effort > top_effort:
            top_effort = effort

    return {
        "count": count,
        "average": total / count,
        "top_name": top_name,
        "top_score": top_score,
        "top_effort": top_effort,
    }


def print_report(summary):
    """Print the formatted results report."""
    print("RESULTS")
    print("-" * 24)
    print(f"students: {summary['count']}")
    print(f"average: {summary['average']:.1f}")
    print(f"top score: {summary['top_name']} ({summary['top_score']})")
    print(f"most effort: {summary['top_effort']} hours")


def main():
    lines = [
        "Ada,91,3",
        "Grace,88,5",
        "Alan,95,2",
        "Linus,72,7",
    ]
    records = []
    for line in lines:
        records.append(parse_line(line))
    print_report(summarise(records))


if __name__ == "__main__":
    main()`,
          explanation:
            "Three defects disappeared in the refactor: `-1` as the best-score sentinel fails for all-negative scores, `count` was never validated so an empty list divides by zero, and every rule was entangled with presentation. The remaining sentinel issue is worth noticing — `summarise([])` still divides by zero, which is now a single well-defined place to add a guard."
        }
      ],
      quiz: [
        {
          question: "Which of these is a pure function?",
          options: [
            "`def log(msg): print(msg)`",
            "`def total(a, b): return a + b`",
            "`def sort_in_place(items): items.sort()`",
            "`def save(path, data): open(path, 'w').write(data)`"
          ],
          answer: 1,
          why:
            "It returns a value derived only from its arguments and changes nothing. `print` writes to the screen, `sort` mutates its argument, and `save` writes a file — all side effects, all legitimate at the edges of a program but not pure."
        },
        {
          question: "What is the safest way to refactor a working script?",
          options: [
            "Rewrite it from scratch with functions",
            "Move one block into a function, run it, compare output, repeat",
            "Add functions without removing the original code",
            "Convert every variable into a parameter at once"
          ],
          answer: 1,
          why:
            "Small steps with output comparison keep behaviour verifiable. A full rewrite loses the reference behaviour and lets several bugs hide behind one another. Adding helpers without removing originals leaves dead code, which is a different problem."
        }
      ],
      checklist: [
        "You can define purity in one sentence.",
        "You have extracted a function and verified identical output.",
        "You have flattened nested conditionals with guard clauses.",
        "You know why a refactor that breaks in five places is a rewrite."
      ]
    },

    {
      id: "5.5",
      title: "Recursion and higher-order functions",
      about: "Functions that call themselves, and functions that take other functions.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Write a recursive function with a base case and a recursive case.",
        "Explain the recursion depth limit and how to recognise a missing base case.",
        "Decide between recursion and a loop for a given problem.",
        "Pass functions as arguments and use `sorted(key=...)`, `map` and `filter`."
      ],
      blocks: [
        {
          type: "p",
          text: "A recursive function calls itself on a smaller version of the same problem. It is not faster than a loop in Python, and it is often harder to debug — but for problems that are genuinely nested, such as trees, it is dramatically simpler to write correctly."
        },
        { type: "h", text: "Base case and recursive case" },
        {
          type: "code",
          caption: "factorial.py",
          code:
`def factorial(n):
    if n <= 1:            # base case: stop
        return 1
    return n * factorial(n - 1)   # recursive case: smaller input

print(factorial(5))       # 120`
        },
        {
          type: "p",
          text: "Every recursive function needs both parts. The base case returns without recursing; the recursive case must move **toward** the base case. `factorial(5)` becomes `5 * factorial(4)`, then `5 * 4 * factorial(3)`, and the multiplications unwind once the base case returns 1."
        },
        {
          type: "code",
          caption: "fib.py",
          code:
`def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(10))     # 55`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Naive fib is exponential",
          text:
            "`fib(30)` makes roughly 2.7 million calls because the same subproblems are recomputed. `fib(40)` takes minutes. The fix — remembering results — is memoisation, at the end of this lesson. Module 10 returns to this with proper complexity analysis."
        },
        { type: "h", text: "The depth limit" },
        {
          type: "code",
          caption: "too_deep.py",
          code:
`def countdown(n):
    print(n)
    countdown(n - 1)      # no base case

countdown(5)

# RecursionError: maximum recursion depth exceeded
# after roughly 1000 frames`
        },
        {
          type: "p",
          text: "Every pending call holds a frame, and Python caps the stack at about 1000 frames. A `RecursionError` almost always means a missing or unreachable base case — or an input that never shrinks. It is not a signal to raise the limit; it is a signal to look at your stopping condition."
        },
        {
          type: "code",
          caption: "fixed.py",
          code:
`def countdown(n):
    if n <= 0:            # base case
        print("done")
        return
    print(n)
    countdown(n - 1)

countdown(5)              # 5 4 3 2 1 done`
        },
        { type: "h", text: "When recursion beats a loop" },
        {
          type: "p",
          text: "Recursion wins when the data is nested to an unknown depth: folder trees, comment threads, nested menus, arithmetic expressions. A loop would need its own explicit stack, and that stack is exactly what the call chain already gives you."
        },
        {
          type: "code",
          caption: "tree.py",
          code:
`def total_size(node):
    """Return the size of a node plus all of its descendants."""
    size = node["size"]
    for child in node.get("children", []):
        size = size + total_size(child)
    return size


tree = {
    "size": 4,
    "children": [
        {"size": 10},
        {"size": 6, "children": [{"size": 3}, {"size": 2}]},
    ],
}

print(total_size(tree))     # 25`
        },
        {
          type: "callout",
          kind: "note",
          title: "Dictionaries here are just a shape",
          text:
            "Module 6 covers dictionaries properly. For now read `node[\"size\"]` as \"the size field\" and `node.get(\"children\", [])` as \"the children, or none\". The recursion is the point: a node's total depends on its children's totals, which is the definition of a tree."
        },
        {
          type: "p",
          text: "If a recursive function raises `RecursionError`, the answer is almost never to raise the limit with `sys.setrecursionlimit`. Every extra frame is real memory on a real stack, and deep recursion into C code can crash the interpreter instead of raising. Rewrite the recursion as a loop with an explicit list of pending items; that uses constant stack and copes with any depth."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Deep recursion is a design decision",
          text:
            "A tree a thousand levels deep is not a realistic folder structure — it is malformed input or a cycle. If the depth is driven by untrusted data, pass an explicit `depth` parameter and stop with a clear error, rather than letting Python's limit decide when the program fails."
        },
        { type: "h", text: "Functions as arguments" },
        {
          type: "p",
          text: "Functions are values: you can pass them to another function. `sorted` takes a `key` function that says what to sort by, which is far more flexible than sorting by a fixed field."
        },
        {
          type: "code",
          caption: "sorting.py",
          code:
`words = ["banana", "Kiwi", "apple"]
print(sorted(words, key=str.lower))     # ['apple', 'banana', 'Kiwi']

people = [("Ada", 91), ("Grace", 88), ("Alan", 95)]
by_score = sorted(people, key=lambda person: person[1], reverse=True)
print(by_score)     # [('Alan', 95), ('Ada', 91), ('Grace', 88)]`
        },
        {
          type: "p",
          text: "A `lambda` is a one-expression function with no name — useful exactly here, where the function is trivial and used once. If the logic needs a name, a branch, or a comment, write a `def` instead. Tuples are module 6 material; read `person[1]` as \"the second field\"."
        },
        {
          type: "code",
          caption: "map_filter.py",
          code:
`prices = [3.5, 12.0, 4.25]

with_tax = list(map(lambda p: round(p * 1.2, 2), prices))
print(with_tax)     # [4.2, 14.4, 5.1]

cheap = list(filter(lambda p: p < 10, prices))
print(cheap)        # [3.5, 4.25]`
        },
        {
          type: "p",
          text: "`map` and `filter` return lazy iterators, which is why `list(...)` is needed to see the values. Module 6 shows the comprehension versions, which most Python programmers prefer: `[round(p * 1.2, 2) for p in prices]`. Know that `map` and `filter` exist; reach for comprehensions in new code."
        },
        { type: "h", text: "Memoisation in six lines" },
        {
          type: "code",
          caption: "memo.py",
          code:
`cache = {}

def fib(n):
    if n < 2:
        return n
    if n in cache:
        return cache[n]
    result = fib(n - 1) + fib(n - 2)
    cache[n] = result
    return result

print(fib(50))      # 12586269025, instantly`
        },
        {
          type: "p",
          text: "The cache turns an exponential recursion into a linear one: each `n` is computed once and remembered. `functools.lru_cache` does the same thing as a decorator, which you will meet with classes in module 8. The idea — trade memory for time — is one of the recurring themes of module 10."
        }
      ],
      exercises: [
        {
          title: "Recursive sum and power",
          difficulty: 1,
          prompt:
            "Write `recursive_sum(n)` returning 1 + 2 + … + n, and `power(base, exp)` returning base to the power exp, both recursively and without using `sum` or `**`.",
          tasks: [
            "State the base case first in each function.",
            "Make sure the recursive call shrinks the problem.",
            "Check `recursive_sum(10) == 55` and `power(2, 10) == 1024`."
          ],
          hints: [
            "`recursive_sum(n)` is `n + recursive_sum(n - 1)`; the base case is `n <= 0`.",
            "`power(base, 0)` is 1, and `power(base, exp)` is `base * power(base, exp - 1)`."
          ],
          solution:
`def recursive_sum(n):
    """Return the sum of every integer from 1 up to n."""
    if n <= 0:
        return 0
    return n + recursive_sum(n - 1)


def power(base, exp):
    """Return base raised to a non-negative integer exp."""
    if exp == 0:
        return 1
    return base * power(base, exp - 1)


print(recursive_sum(10))    # 55
print(power(2, 10))         # 1024`,
          explanation:
            "Both functions are correct and both are worse than the loop version — Python has no tail-call optimisation, so each call costs a frame. Write them to understand the shape, then use `sum(range(1, n + 1))` and `base ** exp` in real code."
        },
        {
          title: "Find the missing base case",
          difficulty: 2,
          prompt:
            "This function raises `RecursionError`. Identify the two problems — there is no termination, and one branch does not shrink the input — then fix both and add a guard for negative input.",
          tasks: [
            "Explain why `n - 1` alone still fails for negative `n`.",
            "Handle `n <= 0` at the top.",
            "Confirm it prints the same countdown as the lesson example."
          ],
          hints: [
            "Trace `countdown(3)`: what does the condition look like at `n = -1`?",
            "A single early return handles every non-positive input."
          ],
          starter:
`def countdown(n):
    if n == 0:
        print("done")
        return
    print(n)
    countdown(n - 1)

countdown(-3)`,
          solution:
`def countdown(n):
    """Print n down to 1, then 'done'."""
    if n <= 0:              # covers 0 and every negative value
        print("done")
        return
    print(n)
    countdown(n - 1)


countdown(3)
print("---")
countdown(-3)

# 3
# 2
# 1
# done
# ---
# done`,
          explanation:
            "The condition `n == 0` only stops for exactly zero; `-3` steps away from it forever until the stack overflows. `n <= 0` states the real rule — **no work left** — which is the standard way to write a base case. Always test a recursive function with zero, negative, and one-item inputs."
        },
        {
          title: "Rank with sorted(key=...)",
          difficulty: 2,
          prompt:
            "Given records as `(name, score, effort)` tuples, print three rankings: by score descending, by name alphabetically ignoring case, and by score per hour of effort descending. Use `sorted` with a `key` function each time.",
          tasks: [
            "Write a named `def` for the efficiency key rather than a long lambda.",
            "Format each ranking with rank numbers.",
            "Keep the original list unchanged and prove it."
          ],
          hints: [
            "For efficiency, `key=lambda r: r[1] / r[2]` works but a named function is clearer.",
            "`reverse=True` sorts descending without negating values."
          ],
          solution:
`records = [
    ("Ada", 91, 3),
    ("Grace", 88, 5),
    ("Alan", 95, 2),
    ("Linus", 72, 7),
]


def efficiency(record):
    """Return score per hour of effort."""
    return record[1] / record[2]


def show(title, ranked):
    print(title)
    for rank, (name, score, effort) in enumerate(ranked, start=1):
        print(f"{rank}. {name:<8} {score:>4} ({effort}h)")
    print()


show("BY SCORE", sorted(records, key=lambda r: r[1], reverse=True))
show("BY NAME", sorted(records, key=lambda r: r[0].lower()))
show("BY EFFICIENCY", sorted(records, key=efficiency, reverse=True))

print(records[0])   # ('Ada', 91, 3) — unchanged`,
          explanation:
            "`sorted` returns a new list, so all three rankings coexist safely — the module 5.4 mutation lesson again. A named `efficiency` function beats a lambda the moment the expression needs a name to be understandable, and it can be tested directly."
        },
        {
          title: "Memoise the slow one",
          difficulty: 3,
          prompt:
            "Write two functions: naive `fib(n)` and `fib_cached(n)` using a dictionary cache. Count how many times each computes a value for `n = 25` and print both counts to show the difference.",
          tasks: [
            "Use a module-level `calls` counter and a dict cache.",
            "Reset both between runs so the comparison is fair.",
            "Print `naive calls` and `cached calls`."
          ],
          hints: [
            "Each entry into `fib` increments the counter, including cache hits, if you increment at the top.",
            "Increment only when you actually compute, so the cached version reports 26 computations for n=25."
          ],
          solution:
`cache = {}
calls = 0

def fib_naive(n):
    global calls
    calls = calls + 1
    if n < 2:
        return n
    return fib_naive(n - 1) + fib_naive(n - 2)


def fib_cached(n):
    global calls
    if n in cache:
        return cache[n]
    calls = calls + 1
    if n < 2:
        result = n
    else:
        result = fib_cached(n - 1) + fib_cached(n - 2)
    cache[n] = result
    return result


calls = 0
print(fib_naive(25), "naive calls:", calls)     # 75025 naive calls: 242785

calls = 0
cache.clear()
print(fib_cached(25), "cached calls:", calls)   # 75025 cached calls: 26`,
          explanation:
            "Both return 75025; one makes about 243,000 calls and the other 26. The cached version is only correct because every branch stores its result before returning — a missing `cache[n] = result` on the base-case path would still work but would recompute. Global counters are acceptable in a throwaway measurement and unacceptable in library code; that instinct is lesson 5.3."
        }
      ],
      quiz: [
        {
          question: "What is required for a recursive function to terminate?",
          options: [
            "A `while` loop inside the function",
            "A base case that returns without recursing, reached by shrinking the input",
            "A `global` counter",
            "At least two parameters"
          ],
          answer: 1,
          why:
            "Termination needs both halves: a case that stops, and recursive calls that provably move toward it. A counter can help but is not the mechanism — `n - 1` from a negative start moves away from `n == 0`, which is the trap in the exercise above."
        },
        {
          question: "Why is `fib(40)` with naive recursion so much slower than `fib(40)` with a cache?",
          options: [
            "Python caches nothing, so every result is recomputed exponentially many times",
            "Recursive functions are always slower than loops by a fixed factor",
            "The cache makes the arithmetic use integers instead of floats",
            "`fib(40)` exceeds the recursion depth limit"
          ],
          answer: 0,
          why:
            "The naive version recomputes the same subproblems along every branch, giving roughly exponential work. Memoisation stores each result once, making it linear. The depth limit is not the issue at n=40 — depth is only 40 frames, well under 1000."
        }
      ],
      checklist: [
        "You can write factorial and fibonacci recursively, with the base case first.",
        "You know the recursion limit is about 1000 frames.",
        "You can name a problem where recursion beats a loop.",
        "You have used `sorted(key=...)` and can explain what `key` must return."
      ]
    }
  ]
});
