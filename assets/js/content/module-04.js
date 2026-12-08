/* Module 4 — Loops & Iteration */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 4,
  slug: "loops",
  title: "Loops & Iteration",
  tagline: "Repeat work without repeating code: counters, sentinels, early exits and the patterns you will reuse forever.",
  level: "Core",
  minutes: 160,
  summary:
    "A loop is how one line of code does a thousand things. This module covers both kinds of repetition — `for` when you have a collection, `while` when you have a condition — and then the control tools that decide when to stop early or skip a step. It ends with the five patterns that account for almost every loop you will ever write.",
  objectives: [
    "Write `for` loops over strings, ranges and other sequences without managing a counter by hand.",
    "Use `range(start, stop, step)` correctly, including counting down.",
    "Build a running total, a count, and a maximum using the accumulator pattern.",
    "Write condition-driven `while` loops with sentinel values, and escape an accidental infinite loop.",
    "Use `break`, `continue` and the loop `else` clause deliberately rather than by accident.",
    "Iterate with `enumerate` and `zip` when you need positions or pairs.",
    "Recognise and reuse the count, sum, filter, max and build-incrementally patterns."
  ],
  lessons: [
    {
      id: "4.1",
      title: "for loops and range()",
      about: "Iterate over what you already have, and generate numbers when you do not.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Write a `for` loop over a string and explain what is iterated.",
        "Use all three forms of `range()` and predict their output.",
        "Apply the accumulator pattern to total, count and compare values.",
        "Explain why changing the loop variable inside the body does nothing."
      ],
      blocks: [
        {
          type: "p",
          text: "A `for` loop takes a sequence and runs its body once for each item, binding that item to a name you choose. There is no counter to initialise, no condition to test, and no increment to forget — Python hands you the items directly."
        },
        {
          type: "code",
          caption: "letters.py",
          code:
`word = "loop"

for letter in word:
    print(letter)

# l
# o
# o
# p`
        },
        {
          type: "p",
          text: "The same shape works for any sequence. The loop variable — `letter` above — is an ordinary variable that happens to be reassigned on each pass. Name it after one item, in the singular: `letter`, `price`, `student`. Names like `x` or `i` are only appropriate when the value really is just a position."
        },
        { type: "h", text: "range() generates numbers on demand" },
        {
          type: "p",
          text: "When there is no collection to walk, `range()` produces a sequence of integers. It has three forms, and the third argument — the step — is the one people forget."
        },
        {
          type: "code",
          caption: "ranges.py",
          code:
`print(list(range(5)))          # [0, 1, 2, 3, 4]
print(list(range(1, 6)))       # [1, 2, 3, 4, 5]
print(list(range(0, 11, 2)))   # [0, 2, 4, 6, 8, 10]
print(list(range(5, 0, -1)))   # [5, 4, 3, 2, 1]
print(list(range(3, 3)))       # []`
        },
        {
          type: "table",
          head: ["Call", "Produces", "Use when"],
          rows: [
            ["`range(n)`", "`0 … n-1`", "You need n repetitions"],
            ["`range(a, b)`", "`a … b-1`", "You need a number range that starts at a"],
            ["`range(a, b, k)`", "`a, a+k, …` below `b`", "Every k-th value, or counting down with `k = -1`"]
          ]
        },
        {
          type: "p",
          text: "`range()` does not build a list. It stores three numbers and produces each value only when the loop asks for it, so `range(1_000_000_000)` costs the same memory as `range(3)`. `len()` and membership tests are answered from those three numbers directly, without iterating anything."
        },
        {
          type: "code",
          caption: "lazy_range.py",
          code:
`big = range(1_000_000_000)

print(len(big))            # 1000000000, instantly
print(5 in big)            # True
print(big[0], big[-1])     # 0 999999999
print(list(big[:3]))       # [0, 1, 2]`
        },
        {
          type: "p",
          text: "This laziness is also why printing a range does not show you numbers: `print(range(5))` gives `range(0, 5)`. Wrap it in `list()` when you want to inspect the contents — and only when the range is small enough to afford the memory."
        },
        {
          type: "callout",
          kind: "note",
          title: "Underscores in numeric literals",
          text:
            "`1_000_000_000` is the same integer as `1000000000`; the underscores exist for human eyes and are ignored by Python. You will meet them in real code for timeouts, byte sizes and large constants, where they make the digit count checkable at a glance."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "range() excludes its stop value",
          text:
            "`range(1, 10)` ends at **9**. This is not a quirk to memorise but a rule that makes `range(len(items))` correct: the largest valid index is `len(items) - 1`. When a loop runs one time too many or too few, check the stop value first."
        },
        { type: "h", text: "The accumulator pattern" },
        {
          type: "p",
          text: "Most loops exist to reduce many values into one: a total, a count, a winner. The shape is always the same — create the result **before** the loop, update it **inside**, use it **after**."
        },
        {
          type: "code",
          caption: "total.py",
          code:
`prices = [3.50, 12.00, 4.25]

total = 0                    # 1. before the loop
for price in prices:
    total = total + price    # 2. inside: update with the current item
print(f"Total: {total:.2f}") # 3. after: the result is ready

# Total: 19.75`
        },
        {
          type: "callout",
          kind: "tip",
          title: "The variable survives the loop",
          text:
            "`total` is defined before the loop and still holds its value afterwards. So does the loop variable: after the loop above, `price` is `4.25`. That is useful, and it is also how a loop that never ran can leave a variable undefined — think about the empty case."
        },
        {
          type: "p",
          text: "Counting is the same pattern with a different update. So is finding a maximum, except the update is conditional:"
        },
        {
          type: "code",
          caption: "count_and_max.py",
          code:
`sentence = "the quick brown fox jumps over the lazy dog"

vowels = 0
for ch in sentence:
    if ch in "aeiou":
        vowels = vowels + 1
print(vowels)          # 11

scores = [72, 88, 95, 61]
best = None
for score in scores:
    if best is None or score > best:
        best = score
print(best)            # 95`
        },
        {
          type: "p",
          text: "Starting `best` at `None` rather than `0` matters: with `0` the loop gives the wrong answer for a list of negative numbers, and it cannot distinguish \"nothing scored zero\" from \"nothing was checked\"."
        },
        { type: "h", text: "What the loop variable is not" },
        {
          type: "p",
          text: "Reassigning the loop variable inside the body does not affect the next iteration. On the next pass Python takes the next item from the sequence and overwrites whatever you did."
        },
        {
          type: "code",
          caption: "no_effect.py",
          code:
`for i in range(3):
    print(i)
    i = 100        # pointless: overwritten at the top of the next pass

# 0
# 1
# 2`
        },
        {
          type: "p",
          text: "This trips people up when they try to skip ahead or rewind a `for` loop. `for` always visits every item exactly once; if you need to skip or stop, that is lesson 4.3."
        }
      ],
      exercises: [
        {
          title: "Total 1 to 100, and the even numbers only",
          difficulty: 1,
          prompt:
            "Using `range()` and an accumulator, print the sum of the integers 1 to 100, then the sum of only the even integers in that same range. Do not use `sum()`.",
          tasks: [
            "One loop for the total, one for the even total.",
            "Even numbers satisfy `n % 2 == 0`.",
            "Check your answers against 5050 and 2550."
          ],
          hints: [
            "`range(1, 101)` gives 1 through 100 inclusive.",
            "You can compute the even sum in the same loop with an extra `if`, or in a second loop with `range(2, 101, 2)`."
          ],
          solution:
`total = 0
for n in range(1, 101):
    total = total + n
print(f"Sum 1..100: {total}")          # 5050

even_total = 0
for n in range(2, 101, 2):
    even_total = even_total + n
print(f"Sum of evens: {even_total}")   # 2550`,
          explanation:
            "Both loops use the same three-part shape: initialise, update, report. The second uses the step argument, which is worth preferring over an `if` filter when the sequence itself can express the rule — it skips half the iterations and reads more directly."
        },
        {
          title: "Count digits in mixed text",
          difficulty: 2,
          prompt:
            "Given `serial = \"AB12-CD34-EF56\"`, count how many characters are digits, how many are letters, and how many are neither. Print one line with all three counts.",
          tasks: [
            "Use `ch.isdigit()` and `ch.isalpha()`.",
            "Remember that `-` is neither, so the counts should not add up to the length.",
            "Print a single summary line."
          ],
          hints: [
            "Three accumulator variables, all updated inside one loop.",
            "Use `elif` for the letter check so a digit is not counted twice."
          ],
          solution:
`serial = "AB12-CD34-EF56"

digits = 0
letters = 0
other = 0

for ch in serial:
    if ch.isdigit():
        digits = digits + 1
    elif ch.isalpha():
        letters = letters + 1
    else:
        other = other + 1

print(f"digits={digits} letters={letters} other={other}")`
,
          explanation:
            "The `elif` is doing real work: with two separate `if` statements a character would still only match one branch here, but the moment the categories overlap you would double count. Classifying with one `if`/`elif`/`else` chain guarantees each item lands in exactly one bucket — the same idea as module 3's exclusive conditions."
        },
        {
          title: "Off-by-one: the total that is 10 short",
          difficulty: 2,
          prompt:
            "This program should total the numbers 1 through 10 and print 55, but prints 45. Explain exactly what is wrong, fix it, and state the rule you will use in future.",
          tasks: [
            "Predict the output before running it.",
            "Fix the range without changing the loop body.",
            "Write the rule as a comment in the file."
          ],
          hints: [
            "Print `i` on each pass to see which values are actually visited.",
            "`range` stops *before* its second argument."
          ],
          starter:
`total = 0
for i in range(1, 10):
    total = total + i
print(total)      # 45, but we wanted 1..10`,
          solution:
`total = 0
for i in range(1, 11):     # stop is exclusive: 1..10
    total = total + i
print(total)               # 55

# Rule: range(a, b) yields a up to b - 1. To include n, stop at n + 1.`,
          explanation:
            "The loop visited 1 through 9, so the total was short by exactly 10 — and the difference is a useful diagnostic clue: a result that is off by the last value usually means the last value was never visited. Reading the loop variable's values with a temporary print settles this in seconds."
        },
        {
          title: "A temperature conversion table",
          difficulty: 3,
          prompt:
            "Print a conversion table from Celsius to Fahrenheit for 0, 20, 40, 60, 80 and 100 degrees. Align the columns, and mark any row at or above 100°F with `hot`.",
          tasks: [
            "Use `range(0, 101, 20)` so the values come from the loop, not a list.",
            "Convert with `f = c * 9 / 5 + 32`.",
            "Columns must line up: use f-string padding such as `{value:>5}` and `{value:>7.1f}`."
          ],
          hints: [
            "`{c:>4}` right-aligns a number in four characters.",
            "A conditional expression `\"hot\" if f >= 100 else \"\"` keeps the row printing to one statement."
          ],
          solution:
`print(f"{'C':>4}{'F':>8}  note")
print("-" * 22)

for c in range(0, 101, 20):
    f = c * 9 / 5 + 32
    note = "hot" if f >= 100 else ""
    print(f"{c:>4}{f:>8.1f}  {note}")

#    C       F  note
# ----------------------
#    0    32.0
#   20    68.0
#   40   104.0  hot
#   60   140.0  hot
#   80   176.0  hot
#  100   212.0  hot`,
          explanation:
            "Formatting belongs in the print call, not in the data: keep `c` and `f` as numbers so you could still do arithmetic with them. The conditional expression is a preview of a module 3 tool used for layout, and it is the cleanest way to print an optional tag without a second `if`."
        }
      ],
      quiz: [
        {
          question: "How many lines does this print?\n\n```\nfor i in range(2, 10, 3):\n    print(i)\n```",
          options: ["Three", "Four", "Eight", "Two"],
          answer: 0,
          why:
            "The values are 2, 5, 8 — the next step would be 11, which is not below 10. Three lines. The tempting wrong answer is four, from assuming both ends are inclusive."
        },
        {
          question: "Why does starting `best = 0` break a maximum-finding loop?",
          options: [
            "Zero is not allowed as an initial value in Python",
            "The loop will run one extra time",
            "A list of all-negative numbers would report 0, which is not in the list",
            "It changes the comparison operator from `>` to `>=`"
          ],
          answer: 2,
          why:
            "With `best = 0`, no negative score ever beats the starting value, so the loop reports 0 instead of the true maximum. `None` (or the first item) avoids inventing a value that was never in the data."
        }
      ],
      checklist: [
        "You can write `range(10, 0, -2)` and say what it yields without running it.",
        "You have written a loop that totals, one that counts, and one that finds a maximum.",
        "You know the stop value of `range` is excluded.",
        "You have seen that reassigning the loop variable inside the body does nothing."
      ]
    },

    {
      id: "4.2",
      title: "while loops and sentinel values",
      about: "Repeat while something is true — and stop safely when it stops being true.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Write a `while` loop whose condition is genuinely re-evaluated each pass.",
        "Use a sentinel value to end a loop driven by user input.",
        "Diagnose and break out of an infinite loop.",
        "Predict and fix off-by-one errors in while conditions."
      ],
      blocks: [
        {
          type: "p",
          text: "A `for` loop knows in advance how many items it will visit. A `while` loop does not: it repeats as long as a condition stays true, and the condition is re-checked before every pass. That makes it the right tool when the number of repetitions is unknown — reading input until the user is finished, halving a number until it reaches zero, retrying until something succeeds."
        },
        {
          type: "code",
          caption: "countdown.py",
          code:
`count = 5
while count > 0:
    print(count)
    count = count - 1     # must move toward making the condition false
print("Liftoff")`
        },
        {
          type: "p",
          text: "Three things have to be true for a `while` loop to terminate: the condition must eventually become false, something in the body must cause that, and that something must actually run on every pass. Remove any one and the loop runs forever."
        },
        { type: "h", text: "Sentinels: stopping on a special value" },
        {
          type: "p",
          text: "A **sentinel** is a value that means *stop* — `\"done\"`, `-1`, an empty line. It is the standard way to loop until a human decides to stop. The body reads the value, uses it, then reads the next one, so the same `input()` line appears twice. That duplication is the price of not having `break` yet; lesson 4.3 removes it."
        },
        {
          type: "code",
          caption: "amounts.py (needs a real terminal)",
          code:
`total = 0
entry = input("Amount, or 'done': ").strip()

while entry.lower() != "done":
    total = total + float(entry)
    entry = input("Amount, or 'done': ").strip()

print(f"Total: {total:.2f}")`
        },
        {
          type: "callout",
          kind: "warn",
          title: "input() needs a terminal",
          text:
            "`input()` waits for a real keyboard. In VS Code press `F5` or use the integrated terminal; some run configurations and notebook cells behave differently. If you cannot run it interactively, replace the `input()` calls with values from a list while you practise the logic."
        },
        {
          type: "p",
          text: "The sentinel has to be checked **before** converting. `float(\"done\")` raises `ValueError`, which is why the condition compares strings and the conversion only happens inside the body. Checking and converting in the right order is the whole trick."
        },
        { type: "h", text: "The infinite loop, and how to survive one" },
        {
          type: "p",
          text: "An infinite loop is normal, not shameful — every programmer writes several a week. What matters is recognising it immediately and knowing the exit."
        },
        {
          type: "code",
          caption: "stuck.py",
          code:
`count = 5
while count > 0:
    print(count)
    # count is never changed: prints 5 forever`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Ctrl+C stops it",
          text:
            "In the terminal, `Ctrl+C` interrupts the running program and returns you to the prompt. In VS Code's debugger, press the red stop square or `Shift+F5`. If the window is unresponsive, close the terminal panel and open a new one — the process dies with it."
        },
        {
          type: "p",
          text: "When a loop will not end, ask one question: *which line was supposed to make the condition false, and did it run?* The answer is almost always a missing increment, an increment in the wrong branch, or a condition that tests a variable the body never touches."
        },
        { type: "h", text: "Off-by-one in a while condition" },
        {
          type: "p",
          text: "`for` loops hide boundary errors inside `range`. `while` loops put them in plain sight, which makes them easier to fix but easier to write wrong."
        },
        {
          type: "code",
          caption: "fencepost.py",
          code:
`n = 1
while n <= 3:
    print(n)
    n = n + 1
# 1
# 2
# 3      -> three passes, because the condition is checked before each one

n = 1
while n < 3:
    print(n)
    n = n + 1
# 1
# 2      -> two passes`
        },
        {
          type: "p",
          text: "Read a `while` condition as *keep going while this is true*, and test the boundary explicitly: what happens when `n` equals the limit? At `n = 3` the first loop's condition `3 <= 3` is still true, so it runs a third time. That is usually what you want when the limit is a value to include."
        },
        {
          type: "callout",
          kind: "note",
          title: "Prefer for when the count is known",
          text:
            "If you find yourself writing `i = 0` … `while i < len(items)` … `i += 1`, you are hand-building a `for` loop and adding three chances to get it wrong. Use `for` for collections and counts; reserve `while` for genuinely condition-driven repetition."
        }
      ],
      exercises: [
        {
          title: "Countdown with a warning",
          difficulty: 1,
          prompt:
            "Write a countdown from 10 to 1 that prints each number on its own line, prints `T-minus 3` when it reaches 3, and prints `Liftoff` after the loop.",
          tasks: [
            "Use a `while` loop, not `for`.",
            "The `T-minus 3` line replaces the plain `3` line.",
            "Confirm the loop body runs exactly ten times."
          ],
          hints: [
            "Check `if count == 3` before printing the number, then skip the plain print for that pass.",
            "Decrement at the end of the body, unconditionally."
          ],
          solution:
`count = 10
while count > 0:
    if count == 3:
        print("T-minus 3")
    else:
        print(count)
    count = count - 1
print("Liftoff")`,
          explanation:
            "The decrement sits at the end of the body, outside the `if`, so it runs on every pass — putting it inside a branch is the classic way to create an infinite loop. Ten passes is confirmed by the final value of `count` being 0."
        },
        {
          title: "Sum amounts until the sentinel",
          difficulty: 2,
          prompt:
            "Write a script that repeatedly asks for an amount and adds it to a total, stopping when the user types `done`. Accept `DONE` and `Done` too, and print the total with two decimals.",
          tasks: [
            "Use a sentinel-driven `while` loop.",
            "Convert to `float` only after the sentinel check.",
            "Print the number of entries as well as the total."
          ],
          hints: [
            "`.strip()` removes stray spaces from typed input.",
            "`.lower()` normalises the case before comparing to `\"done\"`."
          ],
          solution:
`total = 0.0
count = 0
entry = input("Amount, or 'done': ").strip().lower()

while entry != "done":
    total = total + float(entry)
    count = count + 1
    entry = input("Amount, or 'done': ").strip().lower()

print(f"{count} entries, total {total:.2f}")`,
          explanation:
            "Normalising with `.strip().lower()` at the point of input means the rest of the code never has to think about case or spaces — a recurring theme in module 2. Note that the loop is driven entirely by `entry`; if you forgot to reassign it at the end of the body, the loop would never end."
        },
        {
          title: "Two bugs, one loop",
          difficulty: 2,
          prompt:
            "This program should print the numbers 1 to 5 and then their total (15), but it never finishes. Find both defects, fix them, and say which one caused the hang.",
          tasks: [
            "Run it, then stop it with `Ctrl+C`.",
            "Fix the loop so it terminates.",
            "Fix the total so it equals 15, not 21."
          ],
          hints: [
            "One bug is about `n` changing; the other is about where the total is updated.",
            "`total = total + n` should happen once per pass, and `n` must advance."
          ],
          starter:
`n = 1
total = 0
while n <= 5:
    total = total + n
    print(n)
print(total)`,
          solution:
`n = 1
total = 0
while n <= 5:
    total = total + n
    print(n)
    n = n + 1          # without this, n stays 1 forever
print(total)           # 15`,
          explanation:
            "The missing increment caused the hang; the total bug was invisible because the program never finished. This is why you fix one problem at a time and re-run: two overlapping defects make every observation unreliable. Note that `total` would have been 21 with `<= 6`, a classic boundary slip."
        },
        {
          title: "Collatz steps",
          difficulty: 3,
          prompt:
            "The Collatz rule: if a number is even, halve it; if odd, triple it and add one. Starting from any positive integer, count how many steps it takes to reach 1. Print the steps for 27, and also the largest value reached.",
          tasks: [
            "Use a `while n != 1` loop.",
            "Track `steps` and `largest` as accumulators.",
            "27 takes 111 steps and peaks at 9232 — check both."
          ],
          hints: [
            "Use `n // 2` for halving so the result stays an int.",
            "Update `largest` after every change to `n`, not just on the odd branch."
          ],
          solution:
`n = 27
steps = 0
largest = n

while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    steps = steps + 1
    if n > largest:
        largest = n

print(f"steps={steps} largest={largest}")   # steps=111 largest=9232`,
          explanation:
            "This loop cannot be written as a `for`: nobody knows in advance how many steps it will take, which is exactly when `while` earns its place. `n // 2` rather than `n / 2` matters — `/` produces a float and the loop would never hit exactly `1`."
        }
      ],
      quiz: [
        {
          question: "Which condition guarantees the loop below terminates?\n\n```\nn = 10\nwhile n > 0:\n    n = n - 2\n```",
          options: [
            "None needed — `while` stops automatically at zero",
            "`n` decreases by 2 each pass and the condition fails at 0",
            "`n > 0` becomes false as soon as `n` is 1",
            "The loop never terminates because 10 is even"
          ],
          answer: 1,
          why:
            "`n` takes the values 10, 8, 6, 4, 2, then 0, at which point `0 > 0` is false. Subtracting an odd step from an odd start would skip over 1 and keep going negative forever without the condition catching it — a real hazard if the step and start do not share a factor."
        },
        {
          question: "Why does the sentinel version check `entry != \"done\"` before calling `float(entry)`?",
          options: [
            "`float()` is slower than a string comparison",
            "Because `float(\"done\")` raises `ValueError`",
            "Because `input()` returns a number when it looks numeric",
            "To allow negative amounts"
          ],
          answer: 1,
          why:
            "The sentinel is not a number, so it must be tested on the string form and never converted. `input()` always returns a string, which is why the wrong answer about numeric input is tempting."
        }
      ],
      checklist: [
        "You have written a sentinel loop that stops on `done`.",
        "You have caused an infinite loop and escaped it with `Ctrl+C`.",
        "You can explain the difference between `<=` and `<` in a while condition.",
        "You know why the increment belongs outside any `if` branch."
      ]
    },

    {
      id: "4.3",
      title: "break, continue and loop else",
      about: "Leaving early, skipping a pass, and the search idiom almost nobody knows.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Exit a loop early with `break` at the point the answer is known.",
        "Skip an iteration with `continue` without breaking the loop's bookkeeping.",
        "Use the `else` clause on a loop to express \"searched, never found\".",
        "Explain why `break` only affects the innermost loop."
      ],
      blocks: [
        {
          type: "p",
          text: "A loop normally runs to completion. Often you know the answer halfway through and continuing is wasted work — or the remaining items are unusable and should be skipped. `break` and `continue` are the two exits; the loop's `else` clause tells you which one happened."
        },
        { type: "h", text: "break: stop now" },
        {
          type: "code",
          caption: "first_negative.py",
          code:
`readings = [4, 9, -2, 7, -5]

for value in readings:
    if value < 0:
        print(f"First fault: {value}")
        break
print("Scan finished")

# First fault: -2
# Scan finished`
        },
        {
          type: "p",
          text: "`break` leaves the loop immediately and execution continues after it. Note that `Scan finished` still prints: `break` exits the loop, not the program. If you need to stop the whole program, that is `sys.exit()` from module 1."
        },
        { type: "h", text: "continue: skip this one, keep going" },
        {
          type: "p",
          text: "`continue` abandons the current pass and jumps to the next item. It is how you filter inside a loop without wrapping the entire body in an `if`."
        },
        {
          type: "code",
          caption: "totals.py",
          code:
`entries = ["12", "", "7", "n/a", "30"]

total = 0
for entry in entries:
    if not entry.isdigit():
        continue                  # unusable: go to the next entry
    total = total + int(entry)

print(total)                      # 49`
        },
        {
          type: "callout",
          kind: "warn",
          title: "continue skips the rest of the body — including your update",
          text:
            "In a `while` loop, a `continue` placed **before** the increment skips the increment and can turn the loop infinite. In a `for` loop this cannot happen because Python advances the sequence itself. This is one of several reasons to prefer `for` when you can."
        },
        { type: "h", text: "The while True + break shape" },
        {
          type: "p",
          text: "A sentinel loop repeats its `input()` call twice: once before the loop and once at the end of the body. Most real menus avoid that duplication by looping forever and deciding to leave from the middle of the body, where the decision is actually made."
        },
        {
          type: "code",
          caption: "menu.py (needs a real terminal)",
          code:
`while True:
    command = input("command (help, add, quit): ").strip().lower()

    if command == "quit":
        break
    if command == "help":
        print("commands: help, add, quit")
        continue
    print(f"unknown command: {command}")

print("goodbye")`
        },
        {
          type: "callout",
          kind: "tip",
          title: "while True needs a visible exit",
          text:
            "Put the `break` as close to the top of the body as the logic allows, and make quitting the first thing a reader sees. A `while True` whose exit is buried between forty lines of work is a loop nobody can verify — the condition has been replaced by hope."
        },
        {
          type: "p",
          text: "Notice the `continue` after the help branch: without it the unknown-command message would print as well. This is the guard idea again — handle the special case, then get out of the way so the rest of the body describes the normal path."
        },
        { type: "h", text: "The loop else clause" },
        {
          type: "p",
          text: "An `else` attached to a loop runs only if the loop finished **without hitting `break`**. That is precisely the \"searched everything, found nothing\" case, and it removes the need for a found-flag."
        },
        {
          type: "code",
          caption: "search.py",
          code:
`names = ["ada", "grace", "alan"]
target = "grace"

for name in names:
    if name == target:
        print(f"Found {name}")
        break
else:
    print(f"{target} not in list")

# --- the flag version, for comparison ---
found = False
for name in names:
    if name == target:
        found = True
        break
if not found:
    print(f"{target} not in list")`
        },
        {
          type: "p",
          text: "Both versions work. The `for`/`else` version has one fewer variable and no chance of checking the flag before the loop ends. The cost is readability for people who have not seen the construct — so when you use it, add a short comment saying why."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "else on a loop is not \"if the loop was empty\"",
          text:
            "It runs whenever no `break` occurred — including a loop that ran a million times and simply finished. If you want the empty case specifically, test `len(items) == 0` before the loop. The name `else` here is notoriously misleading, which is why some style guides ban it entirely."
        },
        { type: "h", text: "Nested loops: break only exits one level" },
        {
          type: "code",
          caption: "nested_break.py",
          code:
`for row in range(1, 4):
    for col in range(1, 4):
        if col == 2:
            break               # exits the inner loop only
        print(f"{row},{col}", end="  ")
    print()

# 1,1
# 2,1
# 3,1`
        },
        {
          type: "p",
          text: "Each row stops as soon as `col` reaches 2, then the outer loop starts the next row. To leave both loops, set a flag in the inner loop and check it in the outer one — or, better, move the search into a function and `return` from it, which module 5 makes possible."
        },
        {
          type: "code",
          caption: "break_out.py",
          code:
`target = 6
found = None

for row in range(1, 5):
    for col in range(1, 5):
        if row * col == target:
            found = (row, col)
            break
    if found:
        break

print(found)        # (2, 3)`
        }
      ],
      exercises: [
        {
          title: "Stop at the first failure",
          difficulty: 1,
          prompt:
            "Given a list of response times, print each one until you meet a value above 500 ms, print `Timeout at <value>`, and stop. Print `All within budget` only if no value exceeded the limit.",
          tasks: [
            "Use `break` to stop scanning.",
            "Use `for`/`else` to print the all-clear message.",
            "Do not print the timeout value twice."
          ],
          hints: [
            "The `else` belongs to the loop, at the same indentation as `for`.",
            "Test it with and without an over-limit value."
          ],
          solution:
`times = [120, 240, 510, 180, 90]

for t in times:
    if t > 500:
        print(f"Timeout at {t}")
        break
    print(t)
else:
    print("All within budget")

# 120
# 240
# Timeout at 510`,
          explanation:
            "The plain values print inside the loop *after* the check, so a failing value is never also printed as a normal reading. The `else` runs only on a clean sweep — remove the 510 and it prints `All within budget` after all five values."
        },
        {
          title: "Skip the unusable rows",
          difficulty: 2,
          prompt:
            "You have a list of raw records, some blank and some marked `n/a`. Skip those with `continue` and print a numbered list of the valid ones.",
          tasks: [
            "Skip empty strings and `n/a` (any case).",
            "Number the output starting at 1, counting only valid records.",
            "Use `continue` rather than wrapping the print in an `if`."
          ],
          hints: [
            "Two separate reasons to skip can share one condition with `or`.",
            "Increment the counter after the skip checks, so skipped rows do not consume a number."
          ],
          solution:
`records = ["alpha", "", "n/a", "beta", "N/A", "gamma"]

shown = 0
for record in records:
    cleaned = record.strip().lower()
    if not cleaned or cleaned == "n/a":
        continue
    shown = shown + 1
    print(f"{shown}. {record}")

# 1. alpha
# 2. beta
# 3. gamma`,
          explanation:
            "Placing `continue` first keeps the happy path unindented — the reader sees the main work at one indentation level instead of inside an `if`. The counter increments after the guards, which is what makes the numbering dense rather than skipping numbers."
        },
        {
          title: "Replace the flag with for/else",
          difficulty: 2,
          prompt:
            "Refactor this working code to use the loop `else` clause instead of the `found` flag. Behaviour must be identical, including the message when the user is absent.",
          tasks: [
            "Delete the flag completely.",
            "Keep both messages exactly as they are.",
            "Add a one-line comment explaining why `else` is safe here."
          ],
          hints: [
            "The `else` goes after the loop body, at the indentation of `for`.",
            "`break` must stay inside the `if` or the `else` will never run."
          ],
          starter:
`users = ["ada", "grace", "alan"]
lookup = "linus"

found = False
for user in users:
    if user == lookup:
        found = True
        print(f"User {user} exists")
        break

if not found:
    print(f"No such user: {lookup}")`,
          solution:
`users = ["ada", "grace", "alan"]
lookup = "linus"

for user in users:
    if user == lookup:
        print(f"User {user} exists")
        break
else:
    # runs only when the loop completed without break
    print(f"No such user: {lookup}")`,
          explanation:
            "The flag version evaluates `not found` after the loop regardless of how it ended; the `else` version encodes the same rule structurally, so the two cannot drift apart. If someone later deletes the `break`, both versions change behaviour — this refactor does not make the code immune, only shorter and harder to misread."
        },
        {
          title: "Find the first pair that sums to a target",
          difficulty: 3,
          prompt:
            "Given a list of numbers and a target, find the first pair of values (in list order) that add up to the target. Print the pair and stop searching entirely. If no pair exists, print `no pair`.",
          tasks: [
            "Use nested loops to compare each value with each later value.",
            "Break out of both loops once the pair is found.",
            "Use the loop `else` clause on the outer loop for the no-pair message."
          ],
          hints: [
            "The inner loop should start after the outer value to avoid pairing a number with itself and to avoid duplicate reversed pairs.",
            "An inner `break` alone leaves the outer loop running — the outer `else` will then still fire."
          ],
          solution:
`numbers = [3, 8, 12, 5, 9]
target = 17

for i in range(len(numbers)):
    pair = None
    for j in range(i + 1, len(numbers)):
        if numbers[i] + numbers[j] == target:
            pair = (numbers[i], numbers[j])
            break
    if pair:
        print(f"pair: {pair}")
        break
else:
    print("no pair")

# pair: (8, 9)`,
          explanation:
            "The outer `else` fires only if the outer loop never hit its own `break`, which is why breaking from the inner loop alone would print both `pair` and `no pair`. This is the case where a function with `return` is genuinely cleaner, and it is the first thing to refactor once module 5 is done."
        }
      ],
      quiz: [
        {
          question: "When does `else` on a `for` loop run?",
          options: [
            "Only when the loop body never executed",
            "Whenever the loop finishes without hitting `break`",
            "Only when the loop hits `break`",
            "After every iteration"
          ],
          answer: 1,
          why:
            "The rule is about `break`, not about emptiness. A loop that ran fully and found nothing runs the `else`; a loop that broke out — even on the first item — does not. The \"never executed\" wording is the tempting misreading, and it is why many teams forbid the construct."
        },
        {
          question: "In a nested loop, what does `break` do?",
          options: [
            "Exits both loops immediately",
            "Exits the loop it is written in, leaving the outer loop running",
            "Restarts the inner loop from the first item",
            "Raises an exception"
          ],
          answer: 1,
          why:
            "`break` is local to its innermost enclosing loop. Leaving both requires a flag checked in the outer loop, or moving the search into a function and returning — the approach module 5 introduces."
        }
      ],
      checklist: [
        "You can explain the difference between `break` and `continue` in one sentence each.",
        "You have used `for`/`else` to report \"not found\".",
        "You know `break` affects only the innermost loop.",
        "You know why `continue` before an increment is dangerous in a `while` loop."
      ]
    },

    {
      id: "4.4",
      title: "Iterating with index and pairs",
      about: "enumerate, zip, dict items, and the mutation bug that bites everyone once.",
      kind: "Skill drill",
      minutes: 30,
      objectives: [
        "Use `enumerate` when the position is needed alongside the value.",
        "Pair two sequences with `zip` and predict what happens when lengths differ.",
        "Iterate a dictionary's keys and values together with `.items()`.",
        "Explain why removing items from a list while looping over it misbehaves."
      ],
      blocks: [
        {
          type: "p",
          text: "Sometimes the value alone is not enough — you need its position for numbering, or you need two sequences walked in step. Python has a built-in for each, and both are better than hand-rolled indexing."
        },
        { type: "h", text: "enumerate: value plus position" },
        {
          type: "p",
          text: "The beginner instinct is `for i in range(len(items))` and then `items[i]`. It works, but it is three separate opportunities for an off-by-one error. `enumerate` hands you both parts at once."
        },
        {
          type: "code",
          caption: "numbered.py",
          code:
`tasks = ["write", "test", "ship"]

for index, task in enumerate(tasks):
    print(index, task)
# 0 write
# 1 test
# 2 ship

for position, task in enumerate(tasks, start=1):
    print(f"{position}. {task}")
# 1. write
# 2. test
# 3. ship`
        },
        {
          type: "callout",
          kind: "tip",
          title: "start= is not a re-index",
          text:
            "`enumerate(tasks, start=1)` does not change the list; it only changes the counter it produces. The values are unchanged and no copy is made. Use it whenever output is numbered for a human."
        },
        { type: "h", text: "zip: walk two sequences together" },
        {
          type: "code",
          caption: "pairs.py",
          code:
`names = ["Ada", "Grace", "Alan"]
scores = [91, 88, 95]

for name, score in zip(names, scores):
    print(f"{name}: {score}")

# Ada: 91
# Grace: 88
# Alan: 95`
        },
        {
          type: "p",
          text: "`zip` stops at the shortest sequence. It does not pad, and it does not warn — a silently dropped value is one of the quieter bugs in Python."
        },
        {
          type: "code",
          caption: "truncation.py",
          code:
`names = ["Ada", "Grace", "Alan", "Linus"]
scores = [91, 88]

print(list(zip(names, scores)))     # [('Ada', 91), ('Grace', 88)]
print(len(list(zip(names, scores))))  # 2 — Alan and Linus vanish`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Zip truncation is silent",
          text:
            "If the two sequences are supposed to be the same length, assert it before zipping: `assert len(names) == len(scores)`. That single line turns a wrong report into an immediate, locatable failure. For deliberately ragged data, `itertools.zip_longest` fills the gaps — it is in the standard library, worth looking up when you need it."
        },
        { type: "h", text: "Dictionaries: keys and values together" },
        {
          type: "p",
          text: "Looping a dictionary directly gives you keys. To get both, use `.items()` — we cover dictionaries properly in module 6, but the iteration idiom is worth learning now because you will use it constantly."
        },
        {
          type: "code",
          caption: "stock.py",
          code:
`stock = {"apples": 12, "pears": 4, "plums": 0}

for fruit in stock:
    print(fruit)                  # keys only

for fruit, count in stock.items():
    print(f"{fruit}: {count}")

for fruit, count in stock.items():
    if count == 0:
        print(f"out of stock: {fruit}")`
        },
        { type: "h", text: "reversed() and what else you can iterate" },
        {
          type: "p",
          text: "`reversed()` gives you the same items in the opposite order without copying the list. Loop over it directly, or combine it with `enumerate` when you need positions in the reversed order — but remember that the positions count up from zero again, not down from the original length."
        },
        {
          type: "code",
          caption: "backwards.py",
          code:
`letters = ["a", "b", "c"]

for letter in reversed(letters):
    print(letter)              # c b a

for position, letter in enumerate(reversed(letters), start=1):
    print(position, letter)    # 1 c, 2 b, 3 a

print(letters)                 # ['a', 'b', 'c'] unchanged`
        },
        {
          type: "p",
          text: "Everything you have looped over so far is an **iterable**: strings, ranges, lists, and the results of `zip`. Files join that list in module 7, which is why `for line in open(...)` can read a file a line at a time without loading all of it into memory."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Some iterables can only be consumed once",
          text:
            "`zip`, `reversed`, `map` and `filter` return iterators, not lists. Looping over a `zip` object a second time yields nothing, silently, with no error to tell you why. Store the result with `list(...)` if you need to walk it twice."
        },
        {
          type: "p",
          text: "One caution about positions: the number `enumerate` gives you is a position in the sequence, not a stable identifier. Remove an item and re-number, and every later position shifts by one — which is the next section, and the reason real systems assign IDs once and never reuse them."
        },
        { type: "h", text: "The mutation bug" },
        {
          type: "p",
          text: "Removing items from a list while looping over it produces a result that looks random until you know why. The loop tracks a position, and removal shifts every later element one place left, so the element that slides into the current position is skipped."
        },
        {
          type: "code",
          caption: "remove_bug.py",
          code:
`numbers = [2, 4, 6, 8]

for n in numbers:
    if n % 2 == 0:
        numbers.remove(n)

print(numbers)      # [4, 8] — not []`
        },
        {
          type: "p",
          text: "Walk through it: the loop reads index 0 (`2`), removes it, and the list becomes `[4, 6, 8]`. The loop then moves to index 1, which now holds `6`, so `4` is never examined. Build a new list instead — filtering is a decision about what to keep, not an edit in place."
        },
        {
          type: "code",
          caption: "remove_fixed.py",
          code:
`numbers = [2, 4, 6, 8]

kept = []
for n in numbers:
    if n % 2 != 0:
        kept.append(n)

print(kept)          # []

# module 6 rewrites this as: [n for n in numbers if n % 2 != 0]`
        }
      ],
      exercises: [
        {
          title: "A numbered menu",
          difficulty: 1,
          prompt:
            "Print a numbered menu from a list of options, starting at 1, with a closing prompt line. Then print only the third option using the number the user would type.",
          tasks: [
            "Use `enumerate(options, start=1)`.",
            "Format as `1) Option text`.",
            "Use `options[2]` for the third item and label it `choice 3`."
          ],
          hints: [
            "The human-visible number and the list index differ by one — say so in a comment.",
            "`f\"{position}) {option}\"` is enough formatting."
          ],
          solution:
`options = ["New game", "Load game", "Settings", "Quit"]

for position, option in enumerate(options, start=1):
    print(f"{position}) {option}")

print("Choose 1-4")

# index 2 is the third item; the menu calls it 3
print(f"choice 3 = {options[2]}")`,
          explanation:
            "Keeping both numbering schemes in mind is the point: `enumerate(..., start=1)` for display, zero-based indexing for lookup. When you later map a keystroke to an option, subtract one at the boundary — `options[int(choice) - 1]` — rather than sprinkling the adjustment through the program."
        },
        {
          title: "Pair names with scores, carefully",
          difficulty: 2,
          prompt:
            "Given names and scores of possibly different lengths, print pairs until one sequence runs out, then print how many names were not paired. Do not let the program crash.",
          tasks: [
            "Use `zip` for the pairs.",
            "Compute the number of skipped items without indexing either list.",
            "Print a clear warning when the lists differ in length."
          ],
          hints: [
            "`len(a) - len(b)` can be negative; only the positive case matters.",
            "`abs()` turns a negative difference positive, but think about which list is longer before using it."
          ],
          solution:
`names = ["Ada", "Grace", "Alan", "Linus"]
scores = [91, 88]

paired = 0
for name, score in zip(names, scores):
    print(f"{name}: {score}")
    paired = paired + 1

skipped = len(names) - paired
if skipped:
    print(f"warning: {skipped} name(s) had no score")`,
          explanation:
            "Counting the pairs actually made is more robust than assuming `min(len(names), len(scores))`, because it keeps working if you later filter the pairs. The silent truncation is the hazard: without the warning, this report looks complete while quietly omitting two students."
        },
        {
          title: "Fix the disappearing filter",
          difficulty: 2,
          prompt:
            "This code intends to remove all blank lines from a list but leaves one behind. Explain why, then fix it without using `remove` inside the loop.",
          tasks: [
            "Predict the output before running.",
            "Rewrite it to build a new list.",
            "Add a comment naming the mechanism in one sentence."
          ],
          hints: [
            "Trace the indices: after the first removal, what value sits at the position the loop visits next?",
            "`append` to a fresh list is the safe pattern."
          ],
          starter:
`lines = ["title", "", "body", "", "footer"]

for line in lines:
    if line == "":
        lines.remove(line)

print(lines)     # ['title', 'body', '', 'footer']`,
          solution:
`lines = ["title", "", "body", "", "footer"]

cleaned = []
for line in lines:
    if line != "":
        cleaned.append(line)

print(cleaned)   # ['title', 'body', 'footer']

# Removing while iterating shifts the remaining items left, so the element
# that replaces the removed one is never visited.`,
          explanation:
            "Two blank lines were adjacent, and after removing the first, the second slid into an already-visited position. The new-list version has no such interaction because the loop's sequence never changes. The general rule: **iterate to read, build to write.**"
        },
        {
          title: "A ranked leaderboard",
          difficulty: 3,
          prompt:
            "Combine `enumerate` and `zip` to print a ranked table: rank, name, score, and the gap to the leader. Use the data below and align the columns. The top score should show `--` as its gap.",
          tasks: [
            "Pair names and scores with `zip`.",
            "Number the rows from 1 using `enumerate(..., start=1)` on the zipped pairs.",
            "Compute the gap against the highest score, not against the previous row."
          ],
          hints: [
            "`zip` returns pairs you can pass straight to `enumerate`.",
            "Find the leader with the max pattern from lesson 4.1 before printing."
          ],
          solution:
`names = ["Ada", "Grace", "Alan", "Linus"]
scores = [91, 88, 95, 72]

leader = None
for score in scores:
    if leader is None or score > leader:
        leader = score

print(f"{'#':>2}  {'name':<8}{'score':>6}{'gap':>6}")
print("-" * 24)

for rank, (name, score) in enumerate(zip(names, scores), start=1):
    gap = "--" if score == leader else f"-{leader - score}"
    print(f"{rank:>2}  {name:<8}{score:>6}{gap:>6}")`,
          explanation:
            "`for rank, (name, score) in enumerate(zip(...))` unpacks the outer tuple and then the inner pair — read it inside-out. Computing the gap from the leader rather than the row above is what makes the numbers independent of sort order; get that wrong and every gap is correct only if the list happens to be sorted."
        }
      ],
      quiz: [
        {
          question: "What does `list(zip([1, 2, 3], \"ab\"))` return?",
          options: [
            "`[(1, 'a'), (2, 'b'), (3, '')]`",
            "`[(1, 'a'), (2, 'b')]`",
            "`[(1, 'a'), (2, 'b'), (3, None)]`",
            "A `ValueError` because the lengths differ"
          ],
          answer: 1,
          why:
            "`zip` stops at the shortest input and does not pad. It also does not raise, which is exactly why the truncation is dangerous: nothing in the output tells you that `3` was dropped."
        },
        {
          question: "Why does this loop fail to remove every even number?\n\n```\nnums = [2, 4, 6, 8]\nfor n in nums:\n    if n % 2 == 0:\n        nums.remove(n)\n```",
          options: [
            "`remove` only works on the first element",
            "Each removal shifts later elements left, skipping the next one",
            "`for` loops cannot modify lists at all",
            "Even numbers cannot be removed while iterating"
          ],
          answer: 1,
          why:
            "The loop tracks positions, not values. Removing index 0 pulls everything left, so the new index 1 is skipped. `for` can modify lists in general — the failure is specifically about removing during iteration."
        }
      ],
      checklist: [
        "You reach for `enumerate` instead of `range(len(...))`.",
        "You know `zip` truncates to the shorter sequence.",
        "You have used `.items()` to walk a dictionary.",
        "You can explain the mutation bug without looking at the notes."
      ]
    },

    {
      id: "4.5",
      title: "The five loop patterns you will reuse",
      about: "Count, total, filter, find the best, build something — plus your first nested grid.",
      kind: "Workshop",
      minutes: 40,
      objectives: [
        "Recognise the five common loop shapes and write each from memory.",
        "Combine patterns in one loop without confusing the accumulators.",
        "Build a list or string incrementally and know when that is expensive.",
        "Use nested loops to produce a two-dimensional table."
      ],
      blocks: [
        {
          type: "p",
          text: "Almost every loop you write for the rest of this course is one of five shapes. Learn them as templates and you stop inventing loops from scratch, which is where most loop bugs come from."
        },
        { type: "table", head: ["Pattern", "Starts as", "Updates with"], rows: [
          ["Count", "`count = 0`", "`count += 1`"],
          ["Total", "`total = 0`", "`total += value`"],
          ["Filter", "`kept = []`", "`kept.append(value)` when it qualifies"],
          ["Best", "`best = None`", "replace when the value beats `best`"],
          ["Build text", "`out = \"\"`", "`out += piece`"]
        ] },
        { type: "h", text: "1–2. Count and total" },
        {
          type: "code",
          caption: "count_total.py",
          code:
`orders = [12.50, 0.00, 7.25, 30.00, 0.00]

paid = 0
revenue = 0.0

for amount in orders:
    if amount > 0:
        paid = paid + 1
        revenue = revenue + amount

print(f"{paid} paid orders, revenue {revenue:.2f}")   # 3 paid orders, revenue 49.75`
        },
        {
          type: "p",
          text: "Two accumulators in one loop are fine — they are just two variables with independent jobs. What is not fine is reusing one variable for two meanings. If you find yourself wondering whether `total` means \"sum of all\" or \"sum of valid\", rename it."
        },
        { type: "h", text: "3. Filter: keep what qualifies" },
        {
          type: "code",
          caption: "filter.py",
          code:
`words = ["loop", "if", "iteration", "for", "recursion"]

long_words = []
for word in words:
    if len(word) > 3:
        long_words.append(word)

print(long_words)      # ['loop', 'iteration', 'recursion']`
        },
        {
          type: "p",
          text: "The filter pattern always builds a **new** collection rather than deleting from the old one, which is the fix for the mutation bug in lesson 4.4. Module 6 turns this exact loop into a one-line comprehension; the loop is the version you should be able to write first."
        },
        { type: "h", text: "4. Best: keep the winner's position too" },
        {
          type: "code",
          caption: "best.py",
          code:
`temps = [14, 21, 19, 27, 23]
hottest_day = None
hottest_temp = None

for day, temp in enumerate(temps, start=1):
    if hottest_temp is None or temp > hottest_temp:
        hottest_temp = temp
        hottest_day = day

print(f"Day {hottest_day} was hottest at {hottest_temp}")   # Day 4 was hottest at 27`
        },
        {
          type: "callout",
          kind: "note",
          title: "Two accumulators, updated together",
          text:
            "`hottest_temp` and `hottest_day` must always describe the same item. Update them inside the same `if` — if you update the temperature but forget the day, you get the right value attributed to the wrong position, a bug that survives casual testing."
        },
        { type: "h", text: "5. Build a string, and the cost of += " },
        {
          type: "code",
          caption: "build.py",
          code:
`tags = ["python", "loops", "practice"]

line = ""
for tag in tags:
    if line:
        line = line + ", "
    line = line + tag

print(line)              # python, loops, practice
print(", ".join(tags))   # the idiomatic version, same output`
        },
        {
          type: "p",
          text: "Joining by hand is worth writing once so you understand the separator problem: you need a comma *between* items but not before the first, which is why the `if line:` guard exists. In real code use `\", \".join(tags)` — it is shorter, and it does not rebuild the whole string on every pass."
        },
        {
          type: "callout",
          kind: "warn",
          title: "+= on a string is quadratic",
          text:
            "Each `+=` copies the entire string built so far, so building a 10,000-character string one piece at a time copies roughly 50 million characters. For ten items nobody cares; for ten thousand, use a list and `join` at the end. This is your first concrete example of an algorithmic cost hiding in ordinary syntax."
        },
        { type: "h", text: "Before you loop: check the builtin" },
        {
          type: "p",
          text: "These five patterns are worth writing by hand once, because they are the shape of every loop whose rule is not built in. For the plain version of each, though, Python already has a function — shorter, faster, and far less likely to be wrong."
        },
        {
          type: "code",
          caption: "builtins.py",
          code:
`scores = [72, 88, 95, 61]

print(len(scores))       # 4
print(sum(scores))       # 316
print(max(scores))       # 95
print(min(scores))       # 61
print(sorted(scores))    # [61, 72, 88, 95]`
        },
        {
          type: "p",
          text: "The distinction worth keeping: `max` cannot tell you *which day* was hottest, and `sum` cannot total only the orders that were paid. Use the builtin when the rule is exactly \"the largest\", and write the loop when the rule has a condition or you need the position alongside the value."
        },
        {
          type: "callout",
          kind: "note",
          title: "Builtins are implemented in C",
          text:
            "`sum` over a million numbers is much quicker than an accumulator loop written in Python, because the repetition happens outside the interpreter. Readability is the real reason to prefer builtins; the speed is a free bonus that module 10 gives you the vocabulary for."
        },
        { type: "h", text: "Nested loops: a grid" },
        {
          type: "p",
          text: "A nested loop is a loop inside a loop. The inner loop completes fully for every single pass of the outer one, so the body runs `outer × inner` times. That multiplication is why nesting turns cheap loops into slow ones — module 10 makes this precise."
        },
        {
          type: "code",
          caption: "grid.py",
          code:
`for row in range(1, 4):
    for col in range(1, 4):
        print(f"{row * col:>4}", end="")
    print()          # end the row

#    1   2   3
#    2   4   6
#    3   6   9`
        },
        {
          type: "p",
          text: "The `print()` after the inner loop is not decoration: without it every cell lands on one endless line. This row-terminator pattern appears in every table, grid and matrix you will ever print."
        }
      ],
      exercises: [
        {
          title: "A 5×5 multiplication table",
          difficulty: 1,
          prompt:
            "Print a multiplication table for 1 to 5 with a header row and column, aligned so every cell occupies the same width.",
          tasks: [
            "Use nested loops, not a hard-coded string.",
            "Print a header row showing the column numbers.",
            "Use `{value:>4}` so columns line up for every product."
          ],
          hints: [
            "Print the header before the outer loop, with an empty leading cell.",
            "Each row needs a trailing `print()` to move to the next line."
          ],
          solution:
`print("    " + "".join(f"{c:>4}" for c in range(1, 6)))

for row in range(1, 6):
    line = f"{row:>4}"
    for col in range(1, 6):
        line = line + f"{row * col:>4}"
    print(line)`,
          explanation:
            "Building each row into a string and printing once is easier to align than printing cell by cell with `end=\"\"`, because the row number and the cells can use the same width constant. The generator inside `\"\".join(...)` is a preview — module 6 covers comprehensions properly."
        },
        {
          title: "Statistics with the position of the maximum",
          difficulty: 2,
          prompt:
            "For a list of daily step counts, print the number of days, the total, the mean to one decimal, and which day had the most steps and how many. Use exactly three accumulator loops or one loop with three accumulators — your choice, but no `sum`, `max` or `len`.",
          tasks: [
            "Count, total and best in whatever structure you find clearest.",
            "Number the days from 1.",
            "Guard against an empty list by printing `no data` and stopping."
          ],
          hints: [
            "`len(steps)` is allowed for the empty check even though you cannot use it for the count.",
            "The mean is `total / count` — divide by your own counter, not by a literal."
          ],
          solution:
`steps = [8200, 10450, 6890, 12030, 9750]

if len(steps) == 0:
    print("no data")
else:
    count = 0
    total = 0
    best_day = None
    best_steps = None

    for day, value in enumerate(steps, start=1):
        count = count + 1
        total = total + value
        if best_steps is None or value > best_steps:
            best_steps = value
            best_day = day

    print(f"days: {count}")
    print(f"total: {total}")
    print(f"mean: {total / count:.1f}")
    print(f"best: day {best_day} with {best_steps}")`,
          explanation:
            "Dividing by `count` rather than a literal keeps the mean correct if you later filter the data. The `None` sentinels matter here: with `best_steps = 0` and an all-zero week you could not tell \"day 1 had zero steps\" from \"nothing was tracked\"."
        },
        {
          title: "Refactor the tangle",
          difficulty: 2,
          prompt:
            "This script works but is written as one undifferentiated loop. Rewrite it using the five named patterns, with a variable for each job, and add a summary line with the count of passing and failing scores.",
          tasks: [
            "Keep an explicit list for passing and failing names.",
            "Compute the average once, at the end.",
            "Do not change the program's output for the given data beyond the added summary."
          ],
          hints: [
            "Name the accumulators after their meaning: `passing`, `total`, `average`.",
            "A filter that appends to one of two lists is still the filter pattern."
          ],
          starter:
`results = [("Ada", 91), ("Grace", 58), ("Alan", 74), ("Linus", 45)]
t = 0
c = 0
s = ""
for r in results:
    t = t + r[1]
    c = c + 1
    if r[1] >= 60:
        s = s + r[0] + " "
print(t / c)
print(s)`,
          solution:
`results = [("Ada", 91), ("Grace", 58), ("Alan", 74), ("Linus", 45)]

total = 0
count = 0
passing = []
failing = []

for name, score in results:
    total = total + score
    count = count + 1
    if score >= 60:
        passing.append(name)
    else:
        failing.append(name)

average = total / count
print(f"average: {average:.1f}")
print(f"passing ({len(passing)}): {', '.join(passing)}")
print(f"failing ({len(failing)}): {', '.join(failing)}")`,
          explanation:
            "The original used single letters that say nothing, built a string by concatenation with a trailing space, and printed the average unformatted. Naming the accumulators is not cosmetic: `s` holding a name string while `t` holds a total is how the wrong variable gets updated six weeks later. The tuple unpacking in the `for` line is module 6 material, but it removes the `r[0]`/`r[1]` indexing that made the original hard to scan."
        },
        {
          title: "Prime numbers with a nested loop",
          difficulty: 3,
          prompt:
            "Print every prime below 50. For each candidate, test divisibility by every integer from 2 up to the candidate's square root, and use the loop `else` clause to decide it is prime. Also count how many candidates you tested.",
          tasks: [
            "Outer loop over candidates, inner loop over possible divisors.",
            "Use `for`/`else` so a found divisor skips the prime branch.",
            "Stop the inner loop early with `break` when a divisor is found."
          ],
          hints: [
            "`int(n ** 0.5) + 1` is enough of a bound for this exercise.",
            "Anything that breaks the inner loop is composite; only a clean inner loop reaches the outer `else`."
          ],
          solution:
`primes = []
tested = 0

for n in range(2, 50):
    tested = tested + 1
    for divisor in range(2, int(n ** 0.5) + 1):
        if n % divisor == 0:
            break
    else:
        primes.append(n)

print(primes)
print(f"tested {tested} candidates, found {len(primes)} primes")

# [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
# tested 48 candidates, found 15 primes`,
          explanation:
            "This is the clearest legitimate use of `for`/`else`: \"no divisor was found\" is exactly \"the loop completed without break\". The square-root bound is a real algorithmic improvement — testing every divisor up to `n` still works, but does about twice as much work for large `n`, and module 10 gives you the vocabulary for that difference."
        }
      ],
      quiz: [
        {
          question: "A loop has both a `count` and a `total` accumulator. Which statement is true?",
          options: [
            "They must be updated in separate loops",
            "They can share one loop because each has its own independent job",
            "`total` must be updated before `count`",
            "Only one accumulator may be a number"
          ],
          answer: 1,
          why:
            "Accumulators are ordinary variables; one loop can maintain as many as it needs. The rule that matters is that each variable has exactly one meaning — sharing a name between jobs, not sharing a loop, is what causes bugs."
        },
        {
          question: "Why is `line += piece` inside a loop on a large string a problem?",
          options: [
            "Strings are immutable, so each `+=` builds a new string and copies everything so far",
            "It silently truncates the string at 255 characters",
            "`+=` is not allowed on strings in Python 3",
            "It converts the string to a list"
          ],
          answer: 0,
          why:
            "Immutability means `+=` cannot append in place; it creates a new string and copies the old contents. The total work grows with the square of the length. Collecting pieces in a list and calling `join` once is the fix."
        }
      ],
      checklist: [
        "You can write all five patterns from memory without notes.",
        "You have printed an aligned grid with nested loops.",
        "You know why `+=` on a large string is expensive.",
        "You have refactored a single-letter-variable script into named accumulators."
      ]
    }
  ]
});
