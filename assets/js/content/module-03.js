/* Module 3 — Conditionals & Boolean Logic */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 3,
  slug: "conditionals",
  title: "Conditionals & Boolean Logic",
  tagline: "Decisions: comparisons, truthiness, branch ordering, and the bugs that ordering causes.",
  level: "Core",
  minutes: 140,
  summary:
    "Every program that is more than a calculator makes choices. This module covers the comparison operators, the if/elif/else statement, the truthiness rules Python uses to treat values as true or false, and the logical operators — then spends a full lesson on the predictable bugs that follow from getting branch order or equality wrong.",
  objectives: [
    "Write comparisons that mean what you intend, including chained and string comparisons.",
    "Structure if/elif/else branches so exactly one path runs, in the right order.",
    "Use truthiness, `in`, `and`, `or` and `not` with confidence about precedence and short-circuiting.",
    "Flatten nested conditionals with guard-style logic, conditional expressions and `match`.",
    "Recognise and fix the standard conditional bugs: `=` versus `==`, float equality, overlapping ranges."
  ],
  lessons: [
    {
      id: "3.1",
      title: "Booleans and comparisons",
      about: "True and False, the six comparison operators, chained comparisons, and == versus is.",
      kind: "Concept + practice",
      minutes: 28,
      objectives: [
        "Produce `True`/`False` with the six comparison operators.",
        "Use chained comparisons instead of joining two conditions with `and`.",
        "Explain the difference between `==` and `is` and when each is correct.",
        "Predict how strings and numbers compare."
      ],
      blocks: [
        {
          type: "p",
          text: "A boolean has exactly two values, `True` and `False` — capital first letter, no quotes. Comparisons produce booleans, and every `if` statement you will ever write is ultimately asking one boolean question."
        },
        {
          type: "code",
          caption: "booleans.py",
          code:
`is_ready = True
is_finished = False

print(type(is_ready))     # <class 'bool'>
print(3 > 2)              # True
print(3 > 2 and not is_finished)   # True`
        },
        {
          type: "table",
          head: ["Operator", "Meaning", "Example", "Result"],
          rows: [
            ["`==`", "equal to", "`5 == 5.0`", "`True`"],
            ["`!=`", "not equal to", "`5 != 4`", "`True`"],
            ["`<` `<=`", "less than (or equal)", "`2 < 3`", "`True`"],
            ["`>` `>=`", "greater than (or equal)", "`2 >= 2`", "`True`"],
            ["`in`", "membership", "`\"a\" in \"cat\"`", "`True`"],
            ["`not in`", "absence", "`\"z\" not in \"cat\"`", "`True`"]
          ]
        },
        {
          type: "p",
          text: "Note `5 == 5.0` is `True`: Python compares numeric values, not storage types. That is usually what you want, and it is also why comparing floats for equality is dangerous — lesson 3.5 handles that properly."
        },
        { type: "h", text: "Chained comparisons" },
        {
          type: "p",
          text: "Python lets you write mathematical inequalities directly. `1 < x < 10` means what it looks like, evaluates `x` once, and short-circuits: if the first part fails, the rest is not evaluated at all."
        },
        {
          type: "code",
          caption: "chained.py",
          code:
`age = 25

print(18 <= age < 65)          # True
print(age < 18 or age >= 65)   # False — the negation

# equivalent but noisier:
print(age >= 18 and age < 65)  # True

# three-way test in one expression
score = 72
print(0 <= score <= 100)       # True`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Chained comparisons say what you mean",
          text:
            "For range checks prefer `lo <= x < hi`. It reads like the maths, evaluates `x` once, and avoids the classic duplication bug `lo <= x and x <= lo` — where a typo turns a range check into a tautology."
        },
        { type: "h", text: "== versus is" },
        {
          type: "p",
          text: "`==` asks *do these have the same value?* `is` asks *are these literally the same object in memory?* Two separate lists can be `==` and not `is`; one list is always `is` itself."
        },
        {
          type: "code",
          caption: "identity.py",
          code:
`a = "hello"
b = "hello"
c = a

print(a == b)     # True  — same characters
print(a is b)     # True  here, but an implementation detail (interning)
print(a is c)     # True  — literally the same object

x = None
print(x is None)      # True  — correct idiom
print(x == None)      # True, but the wrong habit

missing = []
print(missing is None)   # False
print(missing == None)   # False`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Never use `is` to compare values",
          text:
            "`is` compares identity. Small integers and short strings are cached by CPython, so `a is b` sometimes returns `True` for equal values — and then stops doing so for a longer string or a bigger number. Use `==` for values, `is` only for `None`, `True` and `False`."
        },
        { type: "h", text: "Comparing strings and mixed types" },
        {
          type: "p",
          text: "Strings compare lexicographically by character code: first differing character decides. Uppercase letters sort before lowercase, so `\"Zebra\" < \"apple\"` is `True`. And because comparison is by characters, `\"10\" < \"9\"` is also `True` — one is not a number yet."
        },
        {
          type: "code",
          caption: "compare_strings.py",
          code:
`print("apple" < "banana")     # True
print("Zebra" < "apple")      # True  — 'Z' (90) < 'a' (97)
print("10" < "9")             # True  — '1' < '9'
print("abc" == "ABC")         # False — case matters
print("abc".lower() == "ABC".lower())   # True

print(10 < 9)                 # False — numbers compare numerically

print("10" < 9)               # TypeError: '<' not supported between str and int`
        },
        {
          type: "p",
          text: "That last line is the important one. A string that came from `input()` is not comparable to a number, so convert first (`int(\"10\") < 9` is `False`). When sorting user-supplied numbers as text you get `1, 10, 2, 20`, which is a bug you will meet in the exercises. The habit that generalises: whenever a value is compared, ask whether it is the number it looks like or the text that prints it."
        },
        { type: "h", text: "Two special cases worth knowing" },
        {
          type: "p",
          text: "`float(\"nan\")` is not equal to anything, including itself. This is not a Python quirk but a consequence of IEEE 754, and it surfaces in data work as rows that never match a filter or a join. Test for it with `math.isnan` rather than equality. At the other end, `!=` is the exact negation of `==`, so `\"5\" != 5` is `True`: different types are simply unequal, not an error."
        },
        {
          type: "code",
          caption: "special_values.py",
          code:
`import math

nan = float("nan")
print(nan == nan)          # False
print(nan != nan)          # True
print(math.isnan(nan))     # True

print("5" != 5)            # True  — no implicit conversion
print(5 != 5.0)            # False — numeric equality`
        },
        { type: "h", text: "bool() of ordinary values" },
        {
          type: "p",
          text: "`bool()` converts any value to `True` or `False`. Everything is truthy except a short list you will meet properly in lesson 3.3. Seeing the conversion explicitly for a few values now makes the rules less arbitrary later."
        },
        {
          type: "code",
          caption: "bool_values.py",
          code:
`print(bool(1))        # True
print(bool(0))        # False
print(bool(-3))       # True  — any non-zero number
print(bool(""))       # False — empty string
print(bool("0"))      # True  — a non-empty string
print(bool(" "))      # True  — a space is a character
print(bool(None))     # False`
        },
        {
          type: "callout",
          kind: "warn",
          title: "`\"False\"` is True",
          text:
            "`bool(\"False\")` is `True`, because a non-empty string is truthy. If you read a boolean from a text file or command line, compare it explicitly: `value.strip().lower() == \"true\"`. This bug appears in configuration parsing everywhere."
        }
      ],
      exercises: [
        {
          title: "Predict twelve comparisons",
          difficulty: 1,
          prompt:
            "Without running anything, write the expected value beside each expression. Then run the file and mark the ones you got wrong.",
          tasks: [
            "Predict all twelve before executing.",
            "Run and compare; fix your mental model for each miss.",
            "Add one expression whose result surprises you and explain why."
          ],
          hints: [
            "Character codes decide string comparisons: uppercase before lowercase, digits before letters.",
            "`5 == 5.0` compares values, not types."
          ],
          starter:
`print(5 == 5.0)
print("5" == 5)
print(3 < 5 < 7)
print(3 < 5 > 7)
print("Zebra" < "apple")
print("apple" < "Apple")
print(bool(0.0))
print(bool(" "))
print("10" < "9")
print(10 < 9)
print(None is None)
print(0 is False)`,
          solution:
`print(5 == 5.0)          # True  — numeric value equality
print("5" == 5)          # False — different types, no conversion
print(3 < 5 < 7)         # True  — chained
print(3 < 5 > 7)         # False — 5 > 7 fails
print("Zebra" < "apple") # True  — 'Z' (90) < 'a' (97)
print("apple" < "Apple") # False — 'a' (97) > 'A' (65)
print(bool(0.0))         # False
print(bool(" "))         # True  — space is a character
print("10" < "9")        # True  — lexicographic
print(10 < 9)            # False — numeric
print(None is None)      # True
print(0 is False)        # False — different objects (0 vs False)`,
          explanation:
            "The last one is the interesting case: `0 == False` is `True` because `bool` is a subclass of `int`, but `0 is False` is `False` because they are different objects. That is the clearest demonstration of why `is` is the wrong tool for values, and why `if x == False:` is a habit to avoid entirely - write `if not x:`. Recent Python versions even emit a `SyntaxWarning` for `is` against a literal, which is the interpreter agreeing with you."
        },
        {
          title: "Fix the identity checks",
          difficulty: 2,
          prompt:
            "This script produces one wrong result and one accidental pass. Replace every incorrect `is` with `==`, keep the `None` check as it is, and write a comment explaining each change.",
          tasks: [
            "Find the comparison where `is` happens to work but is still wrong.",
            "Fix the check that compares two separately built strings.",
            "Keep exactly one `is` in the final file."
          ],
          hints: [
            "Only the `None` test is a legitimate identity comparison.",
            "Two separately built strings with the same characters are equal but not identical."
          ],
          starter:
`username = "ada"
expected = "".join(["a", "d", "a"])

print(username is expected)
print(username == expected)

status = None
print(status is None)
print(username is "ada")

if username is "ada":
    print("welcome")`,
          solution:
`username = "ada"
expected = "".join(["a", "d", "a"])

print(username is expected)   # False — different objects
print(username == expected)   # True  — same characters: this is the right test

status = None
print(status is None)         # True — the one correct use of identity

print(username == "ada")      # True, and stable

if username == "ada":
    print("welcome")`,
          explanation:
            "`username is \"ada\"` printed `True` only because CPython interns short string literals — the same expression with a longer or dynamically built string returns `False`, so the code is a time bomb. Identity is a question about memory; equality is a question about value. Ask the second one unless you specifically mean the first."
        },
        {
          title: "Rewrite the verbose range checks",
          difficulty: 2,
          prompt:
            "Rewrite each condition as a single chained comparison. Then add one that is genuinely impossible to chain, and explain why in a comment.",
          tasks: [
            "Replace every `a <= x and x <= b` with `a <= x <= b`.",
            "Keep the semantics identical — check the boundaries carefully.",
            "Add a case with an exclusive upper bound and show it still chains."
          ],
          hints: [
            "`0 <= pct and pct < 100` becomes `0 <= pct < 100`.",
            "If the two halves use different variables in the middle, chaining does not apply."
          ],
          starter:
`age = 34
pct = 87.5

print(age >= 18 and age <= 65)
print(pct >= 0 and pct <= 100)
print(age != 18 and age != 65)`,
          solution:
`age = 34
pct = 87.5

print(18 <= age <= 65)          # inclusive both ends
print(0 <= pct < 100)           # exclusive upper bound still chains
print(age not in (18, 65))      # not a range: membership is the clearer tool

# Chaining does not apply here, because the middle value differs:
#   age >= 18 and pct <= 100   -- two different subjects`,
          explanation:
            "Chaining puts one subject between two bounds; when the two halves talk about different variables, `and` is the only option and chaining would be wrong. For a small set of forbidden values, `in` with a tuple is clearer than a chain of `!=`, and module 6 makes it efficient for large sets."
        },
        {
          title: "The lexicographic sorting trap",
          difficulty: 3,
          prompt:
            "A script collects four scores as text from a configuration file and prints the highest. It returns `\"9\"` for `[\"10\", \"9\", \"100\", \"25\"]`, which is wrong. Explain the failure and fix it, then print the values in ascending numeric order without using a list sort.",
          tasks: [
            "Show what `max()` returns on the raw strings and why.",
            "Convert each value to an int before comparing.",
            "Print the four values in ascending order using at most three comparisons."
          ],
          hints: [
            "`\"9\" > \"100\"` because `\"9\"` is greater than `\"1\"` at the first character.",
            "For four values, three or four `if` blocks with swaps are enough — no loops yet."
          ],
          starter:
`s1 = "10"
s2 = "9"
s3 = "100"
s4 = "25"

print(max(s1, s2, s3, s4))`,
          solution:
`s1, s2, s3, s4 = 10, 9, 100, 25

print(max(s1, s2, s3, s4))     # 100

# ascending order with comparisons only (no loops, no sorting)
if s1 > s2:
    s1, s2 = s2, s1
if s3 > s4:
    s3, s4 = s4, s3
if s1 > s3:
    s1, s3 = s3, s1
if s2 > s4:
    s2, s4 = s4, s2
if s2 > s3:
    s2, s3 = s3, s2

print(s1, s2, s3, s4)          # 9 10 25 100`,
          explanation:
            "Text comparison is character by character, so `\"9\"` beats `\"100\"` immediately. Converting at the boundary is the real fix. The sort network is deliberately primitive: it shows that ordering *is* comparisons, which is exactly what `sorted()` does internally in module 10 — and why `sorted([\"10\", \"9\"])` has the same bug until you pass `key=int`."
        }
      ],
      quiz: [
        {
          question: "What is `\"Zebra\" < \"apple\"`?",
          options: ["`True`", "`False`", "`TypeError`", "It depends on the locale"],
          answer: 0,
          why:
            "Strings compare by character code, and uppercase `Z` (90) is less than lowercase `a` (97). Many people expect alphabetical order, where `apple` would come first — that requires case-insensitive comparison with `.lower()`."
        },
        {
          question: "Which comparison is the correct idiom for `None`?",
          options: ["`x == None`", "`x is None`", "`x = None`", "`x is not not None`"],
          answer: 1,
          why:
            "`None` is a singleton, so identity is the precise test and it cannot be fooled by a class that redefines `__eq__` (module 8). `x == None` usually works but is discouraged, and `x = None` assigns instead of comparing."
        }
      ],
      checklist: [
        "You can list the six comparison operators without looking.",
        "You use chained comparisons for range checks.",
        "You use `is` only for `None` (and `True`/`False`).",
        "You know why `\"10\" < \"9\"` is true."
      ]
    },

    {
      id: "3.2",
      title: "if, elif and else",
      about: "One branch must run: syntax, first-match ordering, and where branches silently overlap.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Write an `if` statement with the correct colon and indentation.",
        "Use `elif` so exactly one branch runs, and order conditions from most to least specific.",
        "Distinguish a chain of `elif` from several independent `if` statements.",
        "Use `pass` for a branch you are not ready to fill in."
      ],
      blocks: [
        {
          type: "p",
          text: "The `if` statement runs a block when a condition is true. The colon opens the block and indentation defines it — four spaces, consistently. There is no `end if`, no braces, and no parentheses required around the condition."
        },
        {
          type: "code",
          caption: "first_if.py",
          code:
`temperature = 31

if temperature > 30:
    print("Hot")
    print("Drink water")

print("Done")            # outside the block: always runs`
        },
        {
          type: "p",
          text: "Both indented lines belong to the `if`. The unindented line runs either way. If you get `IndentationError` on a line that looks right, count the spaces — one tab where four spaces were expected is enough to break the block. Check the status bar in the bottom-right of VS Code and set it to *Spaces: 4*; every editor you use for Python should have that setting."
        },
        { type: "h", text: "elif and else: exactly one path" },
        {
          type: "p",
          text: "A chain of `if` / `elif` / `else` tests conditions in order and runs **the first branch that matches**, then skips the rest. That guarantee is what makes `elif` different from a second `if`: independent `if` statements can all run."
        },
        {
          type: "code",
          caption: "elif_basic.py",
          code:
`score = 72

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "F"

print(grade)     # C`
        },
        {
          type: "p",
          text: "Read it as a sequence of doors: the first one that opens is entered and the rest are ignored. `score = 95` matches the first branch, so the lower thresholds are never even evaluated."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Independent ifs are not an elif chain",
          text:
            "Two separate `if` statements both run when both conditions hold. If you write `if score >= 90: ...` and then `if score >= 80: ...` without `elif`, a score of 95 gets two grades and the last one wins. Whenever the outcomes are alternatives, use `elif`."
        },
        { type: "h", text: "Order matters" },
        {
          type: "p",
          text: "Because the first match wins, conditions must go from most specific to least. Put the general case first and the specific case becomes unreachable — Python will not warn you, because it cannot know the values your data will have."
        },
        {
          type: "code",
          caption: "wrong_order.py",
          code:
`score = 95

# WRONG: the first branch swallows everything above 70
if score >= 70:
    grade = "C or better"
elif score >= 90:
    grade = "A"
else:
    grade = "F"

print(grade)     # 'C or better' — the A branch is dead code

# RIGHT: most specific first
if score >= 90:
    grade = "A"
elif score >= 70:
    grade = "C or better"
else:
    grade = "F"

print(grade)     # A`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Unreachable branches are silent",
          text:
            "Nothing raises an error when a branch can never run. The only defence is to test the boundaries of every branch with a value that should reach it — 90, 89.9, 70, 69.9. Lesson 3.5 makes this a routine."
        },
        { type: "h", text: "Name your conditions" },
        {
          type: "p",
          text: "When a condition is long, store it in a well-named boolean before the `if`. The branch then reads as a sentence, the same expression can be reused without being duplicated, and there is an obvious place to comment *why* the rule exists. This is not cosmetic: a named boolean is the cheapest form of documentation, and it is the first step towards extracting a rule into a function in module 5."
        },
        {
          type: "code",
          caption: "named.py",
          code:
`age = 20
member = True

is_adult = age >= 18
gets_discount = is_adult and member

if gets_discount:
    price = 12.00
else:
    price = 18.00

print(price)      # 12.0`
        },
        { type: "h", text: "Nested conditions and pass" },
        {
          type: "p",
          text: "A block can contain another `if`. Nesting is legal, sometimes necessary, and usually a sign that the conditions should be combined or the branches reordered — lesson 3.4 is entirely about flattening it."
        },
        {
          type: "code",
          caption: "nested.py",
          code:
`age = 20
has_ticket = True

if age >= 18:
    if has_ticket:
        print("Enter")
    else:
        print("Buy a ticket first")
else:
    print("Under age")`
        },
        {
          type: "p",
          text: "`pass` is the statement that does nothing, used when a branch must exist syntactically but you have nothing to put in it yet. A comment alone is not enough — Python needs a statement."
        },
        {
          type: "code",
          caption: "pass_demo.py",
          code:
`status = "pending"

if status == "done":
    pass                 # TODO: notify the user
else:
    print("Still working")

# a bare block with only a comment is a SyntaxError:
# if status == "done":
#     # nothing yet
`
        },
        {
          type: "p",
          text: "One more syntax rule: the condition can be any expression, including a function call, but it is evaluated once, when the `if` is reached. That is why `if user_input:` on a non-empty string is true regardless of what it contains — a string is a poor condition unless you are testing for emptiness (lesson 3.3)."
        }
      ],
      exercises: [
        {
          title: "Grade classifier",
          difficulty: 1,
          prompt:
            "Classify an integer score into A (90+), B (80–89), C (70–79), D (60–69) and F (below 60). Print a single line such as `Score 72 -> C`. Test it with 90, 89, 70, 0 and 100.",
          tasks: [
            "Use one `if`/`elif`/`else` chain, most specific threshold first.",
            "Store the letter in a variable, then print once at the end.",
            "Test all five boundary values and note them in comments."
          ],
          hints: [
            "You only need the lower bound of each band — the upper bound is implied by the previous branch.",
            "`else` handles F without a condition."
          ],
          solution:
`score = 72

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
elif score >= 60:
    grade = "D"
else:
    grade = "F"

print(f"Score {score} -> {grade}")

# boundaries checked: 100 A, 90 A, 89 B, 70 C, 60 D, 0 F`,
          explanation:
            "Writing only lower bounds works precisely because the chain guarantees the earlier tests failed — an `elif score >= 80` branch is only reached when the score is below 90. Repeating the upper bound (`score >= 80 and score < 90`) is not wrong, just redundant, and redundant bounds are where off-by-one bugs hide."
        },
        {
          title: "Fix the ticket pricing tiers",
          difficulty: 2,
          prompt:
            "The tiers below charge adults the child price and never charge seniors their discount. Reorder and rewrite the branches so each age band gets its correct price: under 5 free, 5–17 child, 18–64 adult, 65+ senior.",
          tasks: [
            "Identify which branch is currently unreachable.",
            "Order from most specific to least specific.",
            "Print the price for ages 4, 5, 17, 18, 64 and 65 in a comment table."
          ],
          hints: [
            "`if age >= 5` catches everyone from 5 upward, including 70-year-olds.",
            "The free band needs an upper bound as well as a lower one."
          ],
          starter:
`age = 70

if age >= 5:
    price = 12.00
elif age >= 65:
    price = 8.00
elif age >= 18:
    price = 18.00
else:
    price = 0.00

print(f"Age {age}: {price:.2f}")`,
          solution:
`age = 70

if age < 5:
    price = 0.00
elif age >= 65:
    price = 8.00
elif age >= 18:
    price = 18.00
else:
    price = 12.00

print(f"Age {age}: {price:.2f}")

# 4  -> 0.00   (free)
# 5  -> 12.00  (child)
# 17 -> 12.00  (child)
# 18 -> 18.00  (adult)
# 64 -> 18.00  (adult)
# 65 -> 8.00   (senior)`,
          explanation:
            "Two fixes were needed: order (most specific first) and a real lower bound on the free band. The rewritten version deliberately puts the cheapest *condition* (`age < 5`) first because it is the narrowest, then walks downward through the ages. A rule of thumb: write the branches in the order you would ask the questions out loud."
        },
        {
          title: "Turn a nested check into a chain",
          difficulty: 2,
          prompt:
            "Refactor the nested version into a flat `if`/`elif` chain with the same behaviour, then explain which version you would rather maintain and why.",
          tasks: [
            "Keep every distinct outcome identical.",
            "Combine the inner conditions into the outer ones using `and` where needed.",
            "Add a comment naming the deepest nesting level of the original."
          ],
          hints: [
            "Each leaf of the tree becomes one `elif` with the combined condition.",
            "Order the combined conditions so the most specific comes first."
          ],
          starter:
`temp = 18
raining = False

if temp > 25:
    if raining:
        outfit = "light raincoat"
    else:
        outfit = "t-shirt"
else:
    if raining:
        outfit = "warm raincoat"
    else:
        outfit = "jacket"

print(outfit)`,
          solution:
`temp = 18
raining = False

# original nesting depth: 2 levels
if temp > 25 and raining:
    outfit = "light raincoat"
elif temp > 25:
    outfit = "t-shirt"
elif raining:
    outfit = "warm raincoat"
else:
    outfit = "jacket"

print(outfit)`,
          explanation:
            "The flat version has the same four outcomes and reads top to bottom without holding state in your head. The cost is repetition of `temp > 25` and `raining`, and that repetition is where an inconsistent edit can creep in — the flat form is better here because each condition is a single word of logic. If the conditions were expensive function calls, nesting might win; module 5 makes the trade-off concrete."
        },
        {
          title: "The two-grades bug",
          difficulty: 3,
          prompt:
            "This script is meant to print one classification, plus a separate warning for high scores. It currently prints the wrong letter for 95. Fix it so exactly one grade prints and the warning still appears when it should.",
          tasks: [
            "Convert the grade tests to a single chain.",
            "Keep the warning as an independent `if` — it is genuinely a second question.",
            "Explain in a comment why one of these blocks should be a chain and the other should not."
          ],
          hints: [
            "Which block assigns the same variable more than once? That is the chain.",
            "A warning is not an alternative to a grade; it is additional information."
          ],
          starter:
`score = 95

if score >= 80:
    grade = "B"
if score >= 90:
    grade = "A"
else:
    grade = "F"

print(f"Grade: {grade}")

if score >= 90:
    print("Outstanding")`,
          solution:
`score = 95

# one classification: exactly one branch must run
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
else:
    grade = "F"

print(f"Grade: {grade}")

# a second, independent question: may fire alongside the grade
if score >= 90:
    print("Outstanding")`,
          explanation:
            "The original had two independent `if`s assigning `grade`, so 95 was graded `B` and then `A` — and the `else` belonged only to the second `if`, which is why 85 became `F`. The lesson generalises: alternatives belong in a chain, and unrelated questions belong in their own `if`. Getting that distinction wrong produces bugs that look random."
        }
      ],
      quiz: [
        {
          question: "With `x = 85`, what does this print? `if x > 0: print(\"A\")` then `if x > 50: print(\"B\")` then `if x > 80: print(\"C\")`",
          options: ["`C`", "`A` then `C`", "`A`, `B`, `C` each on its own line", "Nothing"],
          answer: 2,
          why:
            "Three separate `if` statements are three independent questions, so all three conditions are true. Replacing each with `elif` would print only `A`, which is the behaviour people often expect by mistake."
        },
        {
          question: "Why is `if score >= 70: ... elif score >= 90: ...` a bug?",
          options: [
            "The second condition is unreachable, so a 95 is graded as the 70 band",
            "It raises a `SyntaxError`",
            "`elif` cannot compare numbers",
            "The `else` branch is mandatory"
          ],
          answer: 0,
          why:
            "The first matching branch wins, so anything above 70 never reaches the 90 test. Python does not warn about unreachable branches, which is why testing boundary values is part of writing the code, not an optional extra."
        }
      ],
      checklist: [
        "You always test the boundaries of a chain (just below, exactly at, just above).",
        "You can explain `elif` versus a second `if` in one sentence.",
        "You put the most specific condition first.",
        "You know why a comment alone cannot fill an empty block."
      ]
    },

    {
      id: "3.3",
      title: "Truthiness, in, and and/or/not",
      about: "The falsy set, short-circuit evaluation, operator precedence, and De Morgan's laws.",
      kind: "Concept + practice",
      minutes: 28,
      objectives: [
        "List Python's falsy values and use truthiness idioms deliberately.",
        "Use `in` for membership in strings and later in collections.",
        "Explain short-circuit evaluation and use it to guard an access.",
        "Apply precedence and De Morgan's laws to simplify conditions."
      ],
      blocks: [
        {
          type: "p",
          text: "`if` does not require a boolean; it accepts any expression and applies `bool()` to it. That is why `if name:` works. The rule is short: everything is truthy except a small, memorisable set of empty or zero values."
        },
        {
          type: "table",
          head: ["Falsy", "Note"],
          rows: [
            ["`False`", "the boolean itself"],
            ["`None`", "absence of a value"],
            ["`0`, `0.0`", "any numeric zero, including `0j`"],
            ["`\"\"`", "empty string (a space is truthy)"],
            ["`[]`, `()`, `{}`, `set()`", "empty containers — module 6"],
            ["`range(0)`", "an empty range"]
          ]
        },
        {
          type: "code",
          caption: "truthiness.py",
          code:
`name = ""
items = []
zero = 0

if name:
    print("has a name")
else:
    print("no name")        # prints this

print(bool(items))          # False
print(bool("0"))            # True  — non-empty string
print(bool(zero))           # False

# idiomatic: test emptiness, not length
if not name:
    print("please enter a name")`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Do not use truthiness when zero is a real value",
          text:
            "`if count:` skips the case `count == 0`, which may be a perfectly valid measurement. When zero means something, test explicitly: `if count is not None:`. Truthiness is for presence, not for every numeric check."
        },
        { type: "h", text: "Membership with in" },
        {
          type: "p",
          text: "`in` tests containment. For strings it is a substring test; for lists, tuples, sets and dictionaries it is a membership test (module 6 covers the performance differences). It is far clearer than a chain of `or` comparisons."
        },
        {
          type: "code",
          caption: "membership.py",
          code:
`command = "restart"

print("art" in command)              # True  — substring
print(command in ("start", "stop", "restart"))   # True
print("delete" not in ("start", "stop"))         # True

# clearer than:
print(command == "start" or command == "stop" or command == "restart")`
        },
        { type: "h", text: "and, or, not — and short-circuiting" },
        {
          type: "p",
          text: "`a and b` is true only when both are true; `a or b` is true when either is. `not a` inverts. The important part is not the truth table but the **order of evaluation**: `and` stops at the first false value, `or` stops at the first true one. That makes a guard possible."
        },
        {
          type: "code",
          caption: "short_circuit.py",
          code:
`name = ""

# safe: name[0] is only evaluated if name is truthy
if name and name[0] == "A":
    print("starts with A")
else:
    print("no A")            # name is "", so the index is never touched

# without the guard this raises IndexError
# print(name[0])

# or stops at the first truthy value
default_name = name or "anonymous"
print(default_name)          # anonymous`
        },
        {
          type: "callout",
          kind: "tip",
          title: "and / or return an operand, not a boolean",
          text:
            "`x and y` evaluates to `x` if `x` is falsy, otherwise `y`. `x or y` evaluates to `x` if `x` is truthy, otherwise `y`. That is why `name or \"anonymous\"` works as a default — and why `count or 10` turns a legitimate `0` into `10`."
        },
        {
          type: "p",
          text: "That last sentence is the bug waiting in the exercise below. The default-value idiom is excellent for strings and `None`, and wrong for numbers where zero is meaningful. Knowing which situation you are in is the whole skill."
        },
        {
          type: "p",
          text: "Short-circuiting also means you must not rely on the right-hand side running. `if ok and save()` skips `save()` whenever `ok` is false, which is the point of a guard and a trap in a condition with side effects. Keep side effects out of conditions: compute them into a variable first, then test the variable."
        },
        { type: "h3", text: "The not-comparison trap" },
        {
          type: "p",
          text: "Comparisons bind tighter than `not`, so `not x == y` is parsed as `not (x == y)`, not as `(not x) == y`. That is usually what you meant, and it still reads badly to anyone skimming. Write `x != y`. The same applies to `not x in items`: legal, but `x not in items` is the form everyone recognises at a glance."
        },
        {
          type: "code",
          caption: "not_trap.py",
          code:
`x = 5
y = 5

print(not x == y)          # False -> parsed as not (x == y)
print(x != y)              # False — write this instead

items = ("a", "b")
print("a" not in items)    # False
print(not "a" in items)    # False — legal but poor style`
        },
        { type: "h", text: "Precedence: not, then and, then or" },
        {
          type: "p",
          text: "Comparisons bind tighter than `not`, which binds tighter than `and`, which binds tighter than `or`. You do not need to memorise a full table — you need to parenthesise whenever a reader might hesitate."
        },
        {
          type: "code",
          caption: "precedence.py",
          code:
`age = 20
member = False

# not binds first: (not member) and age > 18
print(not member and age > 18)       # True
print(not (member and age > 18))     # True — different expression

# and binds before or
print(True or False and False)       # True  -> True or (False and False)
print((True or False) and False)     # False

# comparisons before logical operators
print(1 < 2 and 3 < 4)               # True, no parentheses needed`
        },
        {
          type: "p",
          text: "De Morgan's laws let you rewrite negations without changing meaning: `not (a and b)` equals `not a or not b`, and `not (a or b)` equals `not a and not b`. They are how you simplify conditions that have accumulated too many `not`s."
        },
        {
          type: "code",
          caption: "de_morgan.py",
          code:
`age = 17
member = True

# these two are equivalent
print(not (age >= 18 and member))     # True
print(age < 18 or not member)         # True — negate and flip the operator

# the double negative nobody enjoys reading
if not (not member):
    print("member")

if member:
    print("member")                   # same thing, clearer

# exclusive range: the negation of a closed range
score = 55
print(not (0 <= score <= 100))        # False
print(score < 0 or score > 100)       # False`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Negating a range flips both bounds",
          text:
            "The opposite of `0 <= x <= 100` is `x < 0 or x > 100`, not `x < 0 and x > 100` — the second can never be true. Whenever you apply De Morgan, change `and` to `or` as well as negating each part."
        }
      ],
      exercises: [
        {
          title: "Truthiness round",
          difficulty: 1,
          prompt:
            "Predict the printed value of each expression, then run the file. For every line you get wrong, write the falsy rule that applies.",
          tasks: [
            "Predict all ten before running.",
            "Run and record the misses.",
            "Add two expressions of your own that produce opposite results from `bool(\"0\")`."
          ],
          hints: [
            "A non-empty string is always truthy, even if it contains a zero.",
            "`0.0`, `0`, `\"\"`, `None`, `False` and empty containers are the whole falsy set."
          ],
          starter:
`print(bool(""))
print(bool(" "))
print(bool(0))
print(bool(0.0))
print(bool("False"))
print(bool(None))
print(bool(-1))
print(bool(bool("")))
print("lists are module 6 - not tested here")
print("a" in "cat", "z" in "cat")`,
          solution:
`print(bool(""))          # False - empty string
print(bool(" "))         # True  - one space character
print(bool(0))           # False
print(bool(0.0))         # False
print(bool("False"))     # True  - non-empty text
print(bool(None))        # False
print(bool(-1))          # True  - any non-zero number
print(bool(bool("")))    # False
print("lists are module 6 - not tested here")
print("a" in "cat", "z" in "cat")   # True False`,
          explanation:
            "`bool(\"False\")` is the one that bites in real code: configuration read from a text file, environment variables and form answers all arrive as strings, so a literal `\"false\"` is truthy. Parse deliberately with `value.strip().lower() == \"true\"` instead of relying on `bool()`."
        },
        {
          title: "Guard an access with and",
          difficulty: 2,
          prompt:
            "This script raises `IndexError` when the name is empty. Fix it using `and` so the access is only evaluated when it is safe, and print `unknown` in that case.",
          tasks: [
            "Do not add an `if` statement — use a single condition with `and`.",
            "Explain why the order of the two halves matters.",
            "Test with `\"\"`, `\"Ada\"` and `\"grace\"`."
          ],
          hints: [
            "`name and name[0].upper() == \"A\"` evaluates left to right.",
            "Reversing the halves defeats the guard entirely."
          ],
          starter:
`name = ""

if name[0].upper() == "A":
    print("A-list")
else:
    print("unknown")`,
          solution:
`name = ""

if name and name[0].upper() == "A":
    print("A-list")
else:
    print("unknown")

# order matters: name is checked first, so name[0] is only reached
# when name is non-empty. Reversed, the index runs before the guard.`,
          explanation:
            "Short-circuiting is not an optimisation here, it is a correctness feature. The same pattern guards division (`if d and n / d > 1`), dictionary lookups and attribute chains. One review habit worth forming: whenever you see `x[0]` or `x.attr`, ask what happens when `x` is empty or `None`."
        },
        {
          title: "Simplify with De Morgan",
          difficulty: 2,
          prompt:
            "Rewrite each condition below without a leading `not`, keeping the meaning identical. Then verify both versions print the same thing for three different inputs.",
          tasks: [
            "Apply `not (a and b)` → `not a or not b`.",
            "Apply `not (a or b)` → `not a and not b`.",
            "Comment each rewrite with the law you used."
          ],
          hints: [
            "Negating a comparison flips its operator: `not (x >= 18)` is `x < 18`.",
            "Flip the logical operator as well as negating both sides."
          ],
          starter:
`age = 17
member = False

print(not (age >= 18 and member))
print(not (age < 18 or member))
print(not (age == 18))`,
          solution:
`age = 17
member = False

# not (a and b) == (not a) or (not b)
print(age < 18 or not member)          # True

# not (a or b) == (not a) and (not b)
print(age >= 18 and not member)        # False

# negating a comparison flips the operator
print(age != 18)                       # True`,
          explanation:
            "De Morgan is mechanical: negate each part **and** flip the connective. The most common mistake is flipping only one of the two, which produces a condition that is wrong but looks plausible. Printing both the original and the rewrite for a few inputs is a fast, permanent check."
        },
        {
          title: "The default-value bug",
          difficulty: 3,
          prompt:
            "A settings loader is meant to use a default when a value is missing. It works for names but breaks for retry counts. Explain the failure and fix it without using `or`, so a stored `0` survives.",
          tasks: [
            "Show what `0 or 3` evaluates to and why.",
            "Rewrite the defaults so only `None` is treated as missing.",
            "Keep the function-free style: conditional expressions are lesson 3.4, so use `if`/`else` statements."
          ],
          hints: [
            "`or` returns the first truthy operand — and `0` is falsy.",
            "`is None` distinguishes a missing value from a zero value."
          ],
          starter:
`name = None
retries = 0
timeout = None

name = name or "guest"
retries = retries or 3
timeout = timeout or 30

print(name, retries, timeout)`,
          solution:
`name = None
retries = 0
timeout = None

# missing (None) vs zero (0) are different facts
if name is None:
    name = "guest"
if retries is None:
    retries = 3
if timeout is None:
    timeout = 30

print(name, retries, timeout)   # guest 0 30

# "retries or 3" would print 3, silently overriding a
# deliberate "do not retry" setting.`,
          explanation:
            "The `or` idiom is a presence test wearing the clothes of a default. It is correct when the only falsy value you can receive is `None`, and wrong whenever `0`, `\"\"` or an empty container is legitimate. The explicit `is None` version states the rule you actually mean, which is why configuration loaders are written this way."
        }
      ],
      quiz: [
        {
          question: "What does `\"a\" and \"\" or \"fallback\"` evaluate to?",
          options: ["`\"a\"`", "`\"\"`", "`\"fallback\"`", "`True`"],
          answer: 2,
          why:
            "`and` binds tighter: `\"a\" and \"\"` is `\"\"` (the first falsy operand), then `\"\" or \"fallback\"` returns `\"fallback\"`. Knowing that `and`/`or` return operands rather than booleans is what makes this predictable."
        },
        {
          question: "Which value is truthy?",
          options: ["`0.0`", "`\"False\"`", "`[]`", "`None`"],
          answer: 1,
          why:
            "Any non-empty string is truthy, including the text `\"False\"`. `0.0`, an empty list and `None` are all falsy. This is why reading booleans from text files needs an explicit comparison."
        },
        {
          question: "What is the logical negation of `0 <= n <= 10`?",
          options: ["`n < 0 and n > 10`", "`n < 0 or n > 10`", "`not 0 <= n or n <= 10`", "`n != 0 and n != 10`"],
          answer: 1,
          why:
            "De Morgan turns the conjunction into a disjunction: negate each bound and change `and` to `or`. Option one can never be true simultaneously, which makes it a plausible-looking but useless condition."
        }
      ],
      checklist: [
        "You can list the falsy values from memory.",
        "You know when `or` is a safe default and when it destroys a zero.",
        "You can explain why `name and name[0]` cannot raise `IndexError`.",
        "You parenthesise conditions that mix `not` with `and`/`or`."
      ]
    },

    {
      id: "3.4",
      title: "Nested conditions, guard clauses and match",
      about: "Flatten the ladder: early exits, conditional expressions, and Python's match statement.",
      kind: "Concept + practice",
      minutes: 28,
      objectives: [
        "Recognise when nesting can be replaced by a flat chain or a guard.",
        "Write conditional expressions for simple two-way choices.",
        "Use `match`/`case` with literals, alternatives, guards and a default.",
        "Choose between `if` chains and `match` on readability grounds."
      ],
      blocks: [
        {
          type: "p",
          text: "Deep nesting is not a syntax problem, it is a reading problem. Every level of indentation adds a condition the reader must hold in their head simultaneously, and the failure modes (a missing `else`, an unreachable branch) get harder to see. This lesson is about reducing depth without changing behaviour."
        },
        {
          type: "code",
          caption: "deep.py",
          code:
`age = 22
has_id = True
is_banned = False

if age >= 18:
    if has_id:
        if not is_banned:
            print("Entry allowed")
        else:
            print("Banned")
    else:
        print("No ID")
else:
    print("Too young")`
        },
        {
          type: "p",
          text: "Three levels, four outcomes, and the reader has to track which `else` belongs to which `if`. A flat chain expresses the same logic in one pass, with each outcome on its own line."
        },
        { type: "h", text: "Guard clauses" },
        {
          type: "p",
          text: "A **guard clause** handles the failing cases first and exits, leaving the main path unindented. In a script without functions the exit is a branch that ends the block; once functions arrive in module 5 the guard becomes a literal `return`, and the improvement gets bigger."
        },
        {
          type: "code",
          caption: "guards.py",
          code:
`age = 22
has_id = True
is_banned = False

if age < 18:
    print("Too young")
elif not has_id:
    print("No ID")
elif is_banned:
    print("Banned")
else:
    print("Entry allowed")`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Handle the unhappy paths first",
          text:
            "Order branches by how quickly they can reject the input. Reviewers read the top of a block most carefully, so put the exceptional cases there and let the normal case have the last, simplest line. This is the single most effective refactor for readable conditionals."
        },
        {
          type: "p",
          text: "The same idea applies to combining conditions. `if age >= 18 and has_id and not is_banned:` is one flat test when all three must hold; the chain above is better when each failure deserves its own message. Choose based on whether the user needs to know *which* condition failed."
        },
        { type: "h", text: "Conditional expressions" },
        {
          type: "p",
          text: "When both branches only choose a value, write `a if condition else b`. It is an expression, so it can be assigned, passed or printed. Use it for small choices and keep it on one line — nested conditional expressions are much harder to read than an `if` chain."
        },
        {
          type: "code",
          caption: "conditional_expr.py",
          code:
`score = 72

label = "pass" if score >= 60 else "fail"
print(label)                       # pass

print(f"Result: {'distinction' if score >= 85 else 'standard' if score >= 60 else 'fail'}")

# readable alternative for three or more cases: an if chain
if score >= 85:
    band = "distinction"
elif score >= 60:
    band = "standard"
else:
    band = "fail"
print(band)`
        },
        {
          type: "callout",
          kind: "warn",
          title: "A conditional expression is not a statement",
          text:
            "`x = 1 if ok else 2` works; `if ok: x = 1 else: x = 2` on one line does not. And do not use a conditional expression for side effects — `print(\"a\") if ok else print(\"b\")` is legal and unreadable."
        },
        { type: "h", text: "match and case" },
        {
          type: "p",
          text: "From Python 3.10, `match` compares a value against a series of **patterns**. For simple value matching it reads like a cleaner `elif` ladder, and it can do things `if` cannot, such as destructuring sequences and objects (module 6 and module 8 territory)."
        },
        {
          type: "code",
          caption: "match_basic.py",
          code:
`command = "restart"

match command:
    case "start":
        print("Starting")
    case "stop":
        print("Stopping")
    case "restart" | "reload":
        print("Restarting")        # | means "either of these"
    case "":
        print("Empty command")
    case _:
        print("Unknown command")   # default, must be last`
        },
        {
          type: "p",
          text: "Two details: `case _` is the wildcard and must come last, and `match` compares with `==` semantics for literals, not `is`. A missing wildcard simply means nothing happens when no pattern matches, which is a silent no-op — usually worth adding `case _` deliberately."
        },
        {
          type: "code",
          caption: "match_guard.py",
          code:
`temperature = 31

match temperature:
    case t if t < 0:
        print("Freezing")
    case t if t < 15:
        print("Cold")
    case t if t < 25:
        print("Mild")
    case _:
        print("Hot")          # 31 lands here

# guards are just conditions: this is close to an elif chain,
# and for pure range logic a chain is usually the clearer choice.`
        },
        {
          type: "p",
          text: "One structural difference matters: `match` is a statement, not an expression. It produces no value, so you cannot assign its result the way you can assign a conditional expression — every case must contain the statements that do the work. There is also no fall-through: the first matching case ends the statement, with no `break` and no accidental falling into the next case. If you find yourself wanting a value out of a `match`, an `if` chain that assigns a variable is the simpler shape."
        },
        {
          type: "callout",
          kind: "note",
          title: "When NOT to use match",
          text:
            "If every case is a numeric range, an `if`/`elif` chain is clearer and works on every Python version. `match` earns its place with literal value dispatchers (commands, status codes, day names) and with structural patterns, which module 6 unlocks."
        }
      ],
      exercises: [
        {
          title: "Flatten the entry logic",
          difficulty: 2,
          prompt:
            "Rewrite the three-level nested check from the lesson as a flat chain using guard clauses. Every outcome must stay identical, and the deepest indentation must drop to one level.",
          tasks: [
            "Handle rejection cases first, in order of cheapest test.",
            "Keep exactly four printed outcomes.",
            "Add a comment stating the original and final nesting depth."
          ],
          hints: [
            "Order the guards so the most definitive failure comes first.",
            "The success case should be the only `else` branch."
          ],
          starter:
`age = 22
has_id = True
is_banned = False

if age >= 18:
    if has_id:
        if not is_banned:
            print("Entry allowed")
        else:
            print("Banned")
    else:
        print("No ID")
else:
    print("Too young")`,
          solution:
`age = 22
has_id = True
is_banned = False

# depth 3 -> 1
if age < 18:
    print("Too young")
elif not has_id:
    print("No ID")
elif is_banned:
    print("Banned")
else:
    print("Entry allowed")`,
          explanation:
            "The output is identical for all eight combinations of the three booleans; only the shape changed. Note that the rejection order is a product decision, not a technical one: someone who is both banned and under age gets \"Too young\" here. When order changes the message, write the order down as a requirement rather than leaving it to chance."
        },
        {
          title: "Convert to conditional expressions",
          difficulty: 1,
          prompt:
            "Each snippet assigns a value with an if/else statement. Convert every one to a single conditional expression, keeping the output the same.",
          tasks: [
            "Use `a if condition else b` for each.",
            "Keep the lines under 88 characters.",
            "Leave at least one as an `if` statement and justify the choice."
          ],
          hints: [
            "If both branches only assign the same variable, it is a value choice.",
            "A branch that prints, logs or raises is a side effect — keep it as a statement."
          ],
          starter:
`score = 72
stock = 0

if score >= 60:
    result = "pass"
else:
    result = "fail"

if stock > 0:
    status = "in stock"
else:
    status = "out of stock"

print(result, "|", status)`,
          solution:
`score = 72
stock = 0

result = "pass" if score >= 60 else "fail"
status = "in stock" if stock > 0 else "out of stock"

print(result, "|", status)

# Left as statements on purpose: anything with a side effect
# (print, log, raise) is clearer as an if block.`,
          explanation:
            "The conditional expression's value is that it turns four lines of assignment into one readable line, which matters when the value is used inline (`f\"status: {'ok' if x else 'bad'}\"`). Its weakness is exactly the strength of the statement form: there is no room for a second statement, so the moment a branch needs two actions, go back to `if`."
        },
        {
          title: "A match-based menu",
          difficulty: 2,
          prompt:
            "Rewrite this dispatcher using `match`/`case`, supporting `add`, `remove`, `list`, `quit` and the aliases `ls` and `exit`. Unknown commands must print a usage line.",
          tasks: [
            "Use `|` for the two sets of aliases.",
            "Add a `case _` that prints `unknown command: <cmd>`.",
            "Keep every message identical to the original."
          ],
          hints: [
            "`case \"list\" | \"ls\":` matches either literal.",
            "The wildcard must be the final case."
          ],
          starter:
`command = "ls"

if command == "add":
    print("Adding")
elif command == "remove":
    print("Removing")
elif command == "list" or command == "ls":
    print("Listing")
elif command == "quit" or command == "exit":
    print("Bye")
else:
    print(f"unknown command: {command}")`,
          solution:
`command = "ls"

match command:
    case "add":
        print("Adding")
    case "remove":
        print("Removing")
    case "list" | "ls":
        print("Listing")
    case "quit" | "exit":
        print("Bye")
    case _:
        print(f"unknown command: {command}")`,
          explanation:
            "This is `match` at its best: a literal dispatcher where each case is one word, and the `|` alternatives remove the repeated `command ==` noise. Note that case order still matters — an earlier matching case wins — so a broad pattern placed high will shadow the specific ones below it."
        },
        {
          title: "Rescue a deeply nested validator",
          difficulty: 3,
          prompt:
            "This validator is four levels deep and has a bug: a user with no nickname gets the wrong message. Flatten it with guard clauses, fix the message, and add a `match`-based version of the plan-tier message so you can compare the two styles.",
          tasks: [
            "Reduce nesting to a single level using `if`/`elif`/`else`.",
            "Fix the nickname branch so an empty nickname says `no nickname`.",
            "Add a `match` block that prints a plan description for `free`, `pro` and anything else."
          ],
          hints: [
            "Empty string is falsy — `if not nickname:` is the test you want.",
            "The message bug comes from testing the wrong thing, not from ordering."
          ],
          starter:
`username = "ada"
nickname = ""
plan = "pro"

if username:
    if plan == "free":
        if nickname == " ":
            print("no nickname")
        else:
            print(f"free user {username}")
    elif plan == "pro":
        if nickname:
            print(f"pro user {username} ({nickname})")
        else:
            print(f"pro user {username}")
    else:
        print("unknown plan")
else:
    print("missing username")`,
          solution:
`username = "ada"
nickname = ""
plan = "pro"

if not username:
    print("missing username")
elif plan == "free":
    print(f"free user {username}")
elif plan == "pro":
    if nickname:
        print(f"pro user {username} ({nickname})")
    else:
        print(f"pro user {username}")
else:
    print("unknown plan")

match plan:
    case "free":
        print("Basic plan: 1 project")
    case "pro":
        print("Pro plan: unlimited projects")
    case _:
        print(f"Unrecognised plan: {plan}")`,
          explanation:
            "The bug was `nickname == \" \"` — comparing to a single space instead of testing emptiness, so an empty nickname fell into the `else` and printed a stray pair of parentheses. `if not nickname:` is both shorter and correct for `\"\"`, `\" \"` and `None`. The `match` block stays separate: it answers a different question (what the plan includes) rather than replacing the validation chain."
        }
      ],
      quiz: [
        {
          question: "Which statement about `match` is true?",
          options: [
            "`case _` may appear anywhere in the block",
            "The first matching case runs and the rest are skipped",
            "`match` requires every case to be a number",
            "`match` falls through to the next case like C's switch"
          ],
          answer: 1,
          why:
            "Like an `elif` chain, `match` stops at the first match — there is no fall-through and no `break`. The wildcard `case _` must be last, and cases may be strings, numbers or structural patterns."
        },
        {
          question: "When is an `if`/`elif` chain a better choice than `match`?",
          options: [
            "When every case is a numeric range",
            "When the value is a string",
            "When there are more than three cases",
            "Never — `match` always wins"
          ],
          answer: 0,
          why:
            "Range logic becomes `case t if t < 15` guards, which is just an awkward `elif`. `match` reads best for literal dispatchers and structural patterns. String values and case count are not the deciding factor."
        }
      ],
      checklist: [
        "You can reduce a nested block to a guard chain without changing behaviour.",
        "You know when a conditional expression is appropriate and when it is not.",
        "You always put `case _` last in a `match`.",
        "You choose `match` for literals and `if` for ranges."
      ]
    },

    {
      id: "3.5",
      title: "Conditional bugs and input validation",
      about: "The five bugs that account for most broken conditions, plus two complete worked classifiers.",
      kind: "Skill drill",
      minutes: 26,
      objectives: [
        "Diagnose `=` vs `==`, float equality, missing colons and overlapping ranges.",
        "Compare floats with a tolerance or `math.isclose`.",
        "Write a validation chain with a specific message per failure.",
        "Implement and test a grade classifier and a leap-year checker."
      ],
      blocks: [
        {
          type: "p",
          text: "Conditional bugs are unusually predictable. Five causes account for almost all of them, and each has a signature you can learn to recognise in seconds — which is worth more than any amount of careful reading."
        },
        {
          type: "table",
          head: ["Bug", "Signature", "Fix"],
          rows: [
            ["`=` instead of `==`", "`SyntaxError` on the `if` line", "use `==` to compare"],
            ["Float equality", "branch never runs, or runs wrongly", "`math.isclose` or an epsilon"],
            ["Missing colon", "`SyntaxError: expected ':'`", "add `:` after the condition"],
            ["Overlapping ranges", "one branch is unreachable", "order most specific first"],
            ["`and` where `or` belongs", "impossible condition", "check De Morgan"]
          ]
        },
        { type: "h", text: "Float equality" },
        {
          type: "p",
          text: "Because `0.1 + 0.2` is not exactly `0.3`, an equality test on computed floats is a coin flip. Compare with a tolerance, or use `math.isclose`, which scales the tolerance to the magnitude of the values."
        },
        {
          type: "code",
          caption: "float_compare.py",
          code:
`import math

total = 0.1 + 0.2
print(total == 0.3)                 # False

print(abs(total - 0.3) < 1e-9)      # True
print(math.isclose(total, 0.3))     # True

# isclose is better for large numbers:
big = 1e12
print(abs((big + 0.1) - big) < 1e-9)   # False — the difference is real
print(math.isclose(big + 0.1, big))    # False, but for the right reason`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Never test money with tolerance either",
          text:
            "A tolerance hides the problem for display but does not fix accounting. For money, store integer cents (lesson 2.2) and compare exact ints. Floating-point tolerance is for measurements — sensor readings, simulations, geometry — not for balances."
        },
        { type: "h", text: "Worked example: grade classifier with validation" },
        {
          type: "p",
          text: "A classifier that silently accepts 140 as an A is worse than one that rejects it. Validate the range first, then classify. Each failure gets its own message so the caller knows what to fix."
        },
        {
          type: "code",
          caption: "grades.py",
          code:
`score = 72

if not (0 <= score <= 100):
    print(f"Invalid score: {score} (expected 0-100)")
elif score >= 90:
    print("A")
elif score >= 80:
    print("B")
elif score >= 70:
    print("C")
elif score >= 60:
    print("D")
else:
    print("F")`
        },
        {
          type: "p",
          text: "`not (0 <= score <= 100)` is the guard, and it is deliberately first: every branch below can then assume the range. If you would rather have a single boolean, `if score < 0 or score > 100:` is the De Morgan equivalent — both are correct, and the negated-range form is harder to get wrong when the bounds change."
        },
        { type: "h3", text: "Test the boundaries, not the middle" },
        {
          type: "p",
          text: "Every threshold in a condition creates two cases, and both are worth testing: the value that just reaches the branch and the value just below it. A classifier tested only with 75, 85 and 95 tells you nothing about the off-by-one at 90. Write the test values down as you write the branch, and treat any threshold you have not tested on both sides as unverified — this is the manual version of the unit tests you will write in module 12."
        },
        {
          type: "code",
          caption: "boundaries.py",
          code:
`score = 90

if not (0 <= score <= 100):
    print("invalid")
elif score >= 90:
    print("A")     # 90 must land here
elif score >= 80:
    print("B")     # 89 must land here, 90 must not
else:
    print("below B")

# boundary set for this classifier: -1, 0, 79.9, 80, 89.9, 90, 100, 101
# anything else tests the same branches again and teaches nothing`
        },
        { type: "h", text: "Worked example: leap years" },
        {
          type: "p",
          text: "The rule is: divisible by 4, except centuries, unless divisible by 400. It is a classic because the three clauses interact and because the order of the tests determines whether the exceptions are reachable."
        },
        {
          type: "code",
          caption: "leap.py",
          code:
`year = 1900

if year % 400 == 0:
    is_leap = True
elif year % 100 == 0:
    is_leap = False
elif year % 4 == 0:
    is_leap = True
else:
    is_leap = False

print(f"{year} is a leap year: {is_leap}")   # 1900 -> False

# the same rule as one expression
is_leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
print(is_leap)                              # False

# test the awkward years, not just 2024
for_test = [2024, 2023, 1900, 2000]
print([y % 4 == 0 and (y % 100 != 0 or y % 400 == 0) for y in for_test])
# [True, False, False, True]`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Overlapping ranges hide branches",
          text:
            "If branch one is `total >= 50` and branch two is `total >= 100`, the second is dead. Reordering fixes the symptom; the real fix is to make the ranges mutually exclusive in your head before you type: `50 <= total < 100`, then `total >= 100`."
        },
        { type: "h", text: "Validating input with clear messages" },
        {
          type: "p",
          text: "Validation is a sequence of guards, each with a message naming the field and the accepted range. Do it in this order: presence, type, range, then domain rules. That order means later checks can assume earlier ones passed."
        },
        {
          type: "code",
          caption: "validate.py",
          code:
`age_text = "34"
pct_text = "87.5"

if not age_text.strip():
    print("age: required")
elif not age_text.strip().isdigit():
    print(f"age: {age_text!r} is not a whole number")
else:
    age = int(age_text)
    if age < 0 or age > 130:
        print(f"age: {age} is outside 0-130")
    else:
        print(f"age: {age} accepted")

if not pct_text.replace(".", "", 1).isdigit():
    print(f"percentage: {pct_text!r} is not a number")
else:
    pct = float(pct_text)
    if not (0 <= pct <= 100):
        print(f"percentage: {pct} is outside 0-100")
    else:
        print(f"percentage: {pct:.1f}% accepted")`
        },
        {
          type: "p",
          text: "The `.replace(\".\", \"\", 1)` trick makes `\"87.5\"` pass `isdigit()` by removing one decimal point before the test. It is a check, not a parser: it accepts `\".5\"` and `\"5.\"`, which `float()` also accepts, and it rejects `\"-7\"` because of the minus sign — note that limitation rather than pretending it does not exist. Module 7 replaces all of this with `try`/`except`, which is the honest way to parse."
        }
      ],
      exercises: [
        {
          title: "Grade classifier with validation",
          difficulty: 1,
          prompt:
            "Extend the worked example so it also prints a `+` or `-` modifier: A+ at 97+, A at 93–96, A- at 90–92, and the same pattern for B, C and D. Anything below 60 is F with no modifier.",
          tasks: [
            "Validate the 0–100 range first.",
            "Keep the chain ordered from highest threshold down.",
            "Test 97, 93, 90, 89, 60 and 59."
          ],
          hints: [
            "Add the modifier tests before the plain letter for each band.",
            "Every branch still assigns one variable: the final label."
          ],
          solution:
`score = 93

if not (0 <= score <= 100):
    print(f"Invalid score: {score}")
elif score >= 97:
    label = "A+"
elif score >= 93:
    label = "A"
elif score >= 90:
    label = "A-"
elif score >= 87:
    label = "B+"
elif score >= 83:
    label = "B"
elif score >= 80:
    label = "B-"
elif score >= 77:
    label = "C+"
elif score >= 73:
    label = "C"
elif score >= 70:
    label = "C-"
elif score >= 67:
    label = "D+"
elif score >= 63:
    label = "D"
elif score >= 60:
    label = "D-"
else:
    label = "F"

print(f"Score {score}: {label}")`,
          explanation:
            "With thirteen bands the chain is long but flat, and every threshold is still a single number. The alternative — computing `label = letter + sign` — needs a second chain for the sign plus special cases at the boundaries, and boundary logic is where bugs live. Long flat chains are cheap; subtle arithmetic on grades is not."
        },
        {
          title: "Triangle validity",
          difficulty: 2,
          prompt:
            "Read three side lengths and decide whether they form a triangle. The rule: all sides positive and each side less than the sum of the other two. Print a specific message for each failure.",
          tasks: [
            "Guard against non-positive sides first.",
            "Test all three inequalities, not just one.",
            "Report the triangle type: equilateral, isosceles or scalene."
          ],
          hints: [
            "One failing inequality is enough to reject — that is an `or`, not an `and`.",
            "Equilateral is three equal sides; isosceles is exactly two; scalene is none."
          ],
          solution:
`a, b, c = 3, 4, 5

if a <= 0 or b <= 0 or c <= 0:
    print("Sides must be positive")
elif not (a + b > c and a + c > b and b + c > a):
    print(f"{a}, {b}, {c} cannot form a triangle")
elif a == b == c:
    print("Equilateral")
elif a == b or b == c or a == c:
    print("Isosceles")
else:
    print("Scalene")`,
          explanation:
            "The inequality test looks like it should be `and` in the failure case, and that is the classic error: you reject when **any** inequality fails, so the condition is `not (all three hold)`. Note also the order of the type tests — equilateral is a special case of isosceles, so it must be checked first or every equilateral triangle reports as isosceles."
        },
        {
          title: "Fix the shipping calculator",
          difficulty: 2,
          prompt:
            "The shipping tiers below charge the wrong band for several weights. Find the unreachable branch, fix the ranges so they are mutually exclusive, and verify with weights 0.5, 4.9, 5, 20 and 21.",
          tasks: [
            "Rewrite each range with an explicit lower and upper bound.",
            "Keep the free band for weights under 1 kg.",
            "Comment each tier with its bounds."
          ],
          hints: [
            "`weight >= 1` catches 21 kg as well, so the heavy tier never runs.",
            "Use `1 <= weight < 5` style bounds and let the final `else` handle the rest."
          ],
          starter:
`weight = 21

if weight >= 1:
    cost = 4.99
elif weight >= 5:
    cost = 9.99
elif weight >= 20:
    cost = 14.99
else:
    cost = 0.00

print(f"{weight} kg: {cost:.2f}")`,
          solution:
`weight = 21

if weight < 0:
    cost = None
elif weight < 1:
    cost = 0.00          # 0 <= w < 1
elif weight < 5:
    cost = 4.99          # 1 <= w < 5
elif weight < 20:
    cost = 9.99          # 5 <= w < 20
else:
    cost = 14.99         # w >= 20

if cost is None:
    print("Weight cannot be negative")
else:
    print(f"{weight} kg: {cost:.2f}")`,
          explanation:
            "Two changes: order from lightest to heaviest and make each bound exclusive at the top, so the ranges cannot overlap. The `weight < 0` guard keeps nonsense input from being charged nothing. When a tier list is long, deriving bounds from a table is better than hand-writing them — that refactor arrives in module 6."
        },
        {
          title: "A form validator",
          difficulty: 3,
          prompt:
            "Validate a signup form with three fields: `username` (3–16 characters, letters and digits only), `age` (whole number, 13 or older) and `newsletter` (`yes`/`no`, case-insensitive). Print one specific error for the first failure found, or a success summary with the normalised values.",
          tasks: [
            "Check presence first, then shape, then range, then cross-field rules.",
            "Normalise `newsletter` with `.strip().lower()` before testing.",
            "Print a success summary that includes the normalised username and age."
          ],
          hints: [
            "`username.isalnum()` covers letters and digits but also accepts non-ASCII — fine here.",
            "Length checks use `len()`, and they belong before the character check.",
            "There is one cross-field rule: a user under 16 cannot subscribe for themselves."
          ],
          solution:
`username = "  Ada_2026  "
age_text = "17"
newsletter = " YES "

name = username.strip()
age_ok = age_text.strip().isdigit()
newsletter_choice = newsletter.strip().lower()

if not name:
    print("username: required")
elif not (3 <= len(name) <= 16):
    print(f"username: must be 3-16 characters, got {len(name)}")
elif not name.isalnum():
    print(f"username: {name!r} may contain letters and digits only")
elif not age_ok:
    print(f"age: {age_text!r} is not a whole number")
elif int(age_text) < 13:
    print(f"age: must be 13 or older, got {age_text}")
elif newsletter_choice not in ("yes", "no"):
    print(f"newsletter: {newsletter!r} is not yes or no")
elif newsletter_choice == "yes" and int(age_text) < 16:
    print("newsletter: parental consent needed under 16")
else:
    print(f"Welcome {name}, age {int(age_text)}, "
          f"newsletter={'yes' if newsletter_choice == 'yes' else 'no'}")
# Welcome Ada_2026, age 17, newsletter=yes`,
          explanation:
            "The order encodes a real policy: presence, shape, range, then the cross-field rule last, because it needs both values to be known-valid. `Ada_2026` fails `isalnum()` — an underscore is not alphanumeric — and the message names the offending character class rather than saying \"invalid\", which is what makes validation messages useful. Note the failure: the sample input is rejected, and that is the correct outcome for the rule as written."
        }
      ],
      quiz: [
        {
          question: "Why is `if total == 9.99:` unreliable when `total` is computed from floats?",
          options: [
            "`==` is not defined for floats",
            "Representation error means the stored value may be a fraction off",
            "Python rounds all floats to two decimals",
            "It raises `TypeError`"
          ],
          answer: 1,
          why:
            "Floats are binary approximations, so a computed total may be `9.989999999999998`. Use integer cents for money, or `math.isclose` for measurements. `==` is perfectly well defined — it just answers a stricter question than you meant to ask."
        },
        {
          question: "1900 is divisible by 4. Is it a leap year?",
          options: [
            "Yes, because 1900 % 4 == 0",
            "No, because it is a century not divisible by 400",
            "Yes, because it is not divisible by 100",
            "It depends on the calendar system"
          ],
          answer: 1,
          why:
            "Centuries are skipped unless divisible by 400: 1900 fails, 2000 passes. The bug is testing `year % 4 == 0` and stopping there, which is exactly the mistake the ordered chain in the worked example prevents."
        }
      ],
      checklist: [
        "You validate the range before you classify.",
        "You never compare computed floats with `==`.",
        "You test each branch with a value just below and exactly at its boundary.",
        "You can explain why the leap-year chain must test 400 before 100."
      ]
    }
  ]
});
