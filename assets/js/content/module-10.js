/* Module 10 — Algorithms, Complexity & Recursion */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 10,
  slug: "algorithms",
  title: "Algorithms, Complexity & Recursion",
  tagline: "Reason about speed before you measure it, then pick the structure that makes the answer obvious.",
  level: "Advanced",
  minutes: 180,
  summary:
    "Correct code that takes four minutes on real data is a bug. This module gives you the vocabulary to predict cost without a stopwatch: growth classes, operation counts, and the two or three shapes that cover almost every loop you will ever write. Then it turns recursion from a party trick into a tool, and finishes by choosing between lists, sets, dictionaries, deques and heaps for the job at hand.",
  objectives: [
    "Read a loop nest and state its Big-O growth class without running it.",
    "Explain why wall-clock timing is a poor way to compare two algorithms.",
    "Implement and trace linear search, binary search, merge sort and quicksort.",
    "Write recursive functions with a correct base case, and add memoisation when the recursion repeats work.",
    "Choose between list scans, set membership, dictionary lookup and `bisect` with a reason.",
    "Recognise when an O(n²) solution is genuinely the right call."
  ],
  lessons: [
    {
      id: "10.1",
      title: "Measuring growth",
      about: "Why timing lies, and how to count operations instead.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Explain why wall-clock timing misleads when comparing algorithms.",
        "Count operations and use the count to predict behaviour at scale.",
        "Name the five growth classes and map code shapes onto them.",
        "Drop constants and non-dominant terms to write a Big-O bound.",
        "State best, average and worst case, and reason about space as well as time."
      ],
      blocks: [
        {
          type: "p",
          text: "Two functions can both return the correct answer and still differ by a factor of ten thousand on real data. Algorithm analysis is the discipline of predicting that difference *before* you run anything, so you do not spend an afternoon optimising the wrong line."
        },
        {
          type: "code",
          caption: "timing.py",
          code:
`import time

data = list(range(200_000))
needle = 199_999

start = time.perf_counter()
found = needle in data          # scans from the front: worst case
elapsed = time.perf_counter() - start
print(found, f"{elapsed * 1000:.1f} ms")`
        },
        {
          type: "p",
          text: "Run that twice and you get two different numbers. The second run is faster because the list is already in the CPU cache; a slower laptop would give something else entirely. Wall-clock time measures **your machine on this input**, not the algorithm."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Timing is an experiment, not a proof",
          text:
            "Timing is still worth doing — but as a *check* on a conclusion you reached by counting, never as the way you reach it. If you do time code, use `time.perf_counter()`, repeat the measurement, and test at several input sizes."
        },
        { type: "h", text: "Count operations instead" },
        {
          type: "p",
          text: "The alternative is to count how many *elementary steps* a function performs as a function of the input size `n`. For `needle in data`, the count is easy: one comparison per element, so between 1 and 200,000 comparisons. Instrumenting a loop by hand is the most reliable way to feel this."
        },
        {
          type: "code",
          caption: "count_steps.py",
          code:
`def count_comparisons(data, needle):
    steps = 0
    for item in data:
        steps += 1
        if item == needle:
            return steps, True
    return steps, False

for n in (10, 100, 1_000, 10_000):
    data = list(range(n))
    steps, found = count_comparisons(data, n - 1)   # worst case: last element
    print(f"n={n:>6}  comparisons={steps:>6}  found={found}")`
        },
        {
          type: "p",
          text: "The comparison count equals `n` exactly, every time, on every machine. That is the quantity Big-O describes: **how the work grows as the input grows**, with machine speed factored out."
        },
        { type: "h", text: "The five classes you will actually meet" },
        {
          type: "table",
          head: ["Notation", "Name", "Shape of the code", "Work at n = 1,000,000"],
          rows: [
            ["O(1)", "constant", "index, dict lookup, arithmetic", "1 step"],
            ["O(log n)", "logarithmic", "halving the range each pass", "~20 steps"],
            ["O(n)", "linear", "one loop over the data", "1,000,000 steps"],
            ["O(n log n)", "linearithmic", "sorting, divide and conquer", "~20,000,000 steps"],
            ["O(n²)", "quadratic", "loop inside a loop over the same data", "1,000,000,000,000 steps"]
          ]
        },
        {
          type: "code",
          caption: "classes.py",
          code:
`def constant(items):                 # O(1): one operation, whatever n is
    return items[0] if items else None

def logarithmic(sorted_items, target):   # O(log n): the range halves
    low, high = 0, len(sorted_items) - 1
    while low <= high:
        mid = (low + high) // 2
        if sorted_items[mid] == target:
            return mid
        if sorted_items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

def linear(items):                   # O(n): touch each element once
    return sum(items)

def linearithmic(items):             # O(n log n): sort dominates
    return sorted(items)

def quadratic(items):                # O(n^2): n passes of n work
    pairs = []
    for a in items:
        for b in items:
            pairs.append((a, b))
    return pairs`
        },
        {
          type: "p",
          text: "The quadratic example is worth running with a small `n` and watching the time roughly quadruple when you double `n`. That factor of four is the signature of a loop nest, and it is also the reason a 10,000-row report that felt instant at 100 rows takes minutes."
        },
        { type: "h", text: "Drop constants, keep the dominant term" },
        {
          type: "p",
          text: "Big-O describes the *shape* of growth, so constant factors disappear. A function that does `3n² + 5n + 2` operations is O(n²): at large `n`, the squared term swamps everything else."
        },
        {
          type: "code",
          caption: "dominant.py",
          code:
`def work(n):
    steps = 0
    for _ in range(n):           # n
        steps += 1
    for _ in range(n):           # n
        steps += 1
    for _ in range(n):           # n
        steps += 1
    for i in range(n):           # n * n
        for j in range(n):
            steps += 1
    return steps                 # 3n + n^2 + 2  ->  O(n^2)

for n in (10, 50, 100):
    print(n, work(n))`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Constants still decide small inputs",
          text:
            "O(n²) is not automatically slower than O(n). For `n = 20`, a tight quadratic loop in C can beat an interpreted linear one. The asymptotic advantage only takes over past some crossover point — which is why a script that processes forty rows needs no cleverness at all."
        },
        { type: "h", text: "Best, average and worst case" },
        {
          type: "p",
          text: "The same function can have different costs on different inputs of the same size. Linear search finds the first element in one comparison, the last in `n`, and on average in `n/2`. We normally quote the worst case, because that is the guarantee you can build on."
        },
        {
          type: "code",
          caption: "cases.py",
          code:
`def linear_search(items, target):
    for index, item in enumerate(items):
        if item == target:
            return index
    return -1

data = list(range(1000))
print(linear_search(data, 0))        # best case:    1 comparison
print(linear_search(data, 500))      # average case: ~500 comparisons
print(linear_search(data, 9999))     # worst case:   1000 comparisons, not found`
        },
        {
          type: "p",
          text: "Be precise when you talk about complexity: \"quicksort is O(n log n)\" is shorthand for *average* case, and its worst case is O(n²) on already-sorted input with a naive pivot. Saying which case you mean is the difference between a claim and a guess."
        },
        { type: "h", text: "Space complexity" },
        {
          type: "p",
          text: "Time is not the only resource. Space complexity asks how much extra memory the algorithm allocates as `n` grows. `items.reverse()` is O(n) time and O(1) extra space; `sorted(items)` is O(n log n) time and O(n) extra space because it builds a new list. A recursive function also uses stack space proportional to its depth — relevant in lesson 10.4."
        },
        {
          type: "code",
          caption: "space.py",
          code:
`import sys

items = list(range(100_000))

copy = items[:]              # O(n) extra space: a second list of pointers
items.reverse()              # O(1) extra space: reorder in place

print(len(copy), sys.getsizeof(copy), "bytes for the pointer array")
print(len(items), items[0])  # 99999`
        },
        {
          type: "p",
          text: "Note that `sys.getsizeof` on a list reports the pointer array only, roughly 8 bytes per element — the integers themselves live elsewhere. That is enough to compare two containers, but do not read it as the whole memory footprint."
        }
      ],
      exercises: [
        {
          title: "Count the steps and name the class",
          difficulty: 1,
          prompt:
            "Instrument each of these three functions with a `steps` counter, run them for `n = 10, 100, 1000`, and state each one's growth class. The counter must increment on every inner-loop body, not once per function call.",
          tasks: [
            "Return `(result, steps)` from each function so you can print both.",
            "Print a small table of `n` against `steps` for each function.",
            "Write the class (O(1), O(n) or O(n²)) as a comment above each function."
          ],
          hints: [
            "For `has_pair_sum`, the counter goes inside the nested loops.",
            "If steps double when n doubles, it is linear; if they quadruple, it is quadratic."
          ],
          starter:
`def total(items):
    result = 0
    for item in items:
        result += item
    return result


def first_item(items):
    return items[0]


def has_pair_sum(items, target):
    for a in items:
        for b in items:
            if a + b == target:
                return True
    return False`,
          solution:
`def total(items):
    """O(n): one pass over the data."""
    steps = 0
    result = 0
    for item in items:
        steps += 1
        result += item
    return result, steps


def first_item(items):
    """O(1): a single index operation."""
    return items[0], 1


def has_pair_sum(items, target):
    """O(n^2): n outer iterations, each doing up to n inner ones."""
    steps = 0
    for a in items:
        for b in items:
            steps += 1
            if a + b == target:
                return True, steps
    return False, steps


for n in (10, 100, 1_000):
    data = list(range(n))
    print(f"n={n:>5}  total={total(data)[1]:>8}  pair_sum={has_pair_sum(data, 2 * n)[1]:>8}")`,
          explanation:
            "The measured numbers are the argument: `total` grows in lockstep with `n`, while `has_pair_sum` on a target it never finds performs exactly `n²` inner iterations. Note that `has_pair_sum(data, 0)` would return after one step — the O(n²) claim is about the *worst* case, which is what you should quote."
        },
        {
          title: "Classify eight snippets",
          difficulty: 2,
          prompt:
            "For each snippet, write the Big-O growth class in a comment and a one-line justification. Do not run anything — the point is to read the loop structure.",
          tasks: [
            "Decide whether the loops are nested or sequential.",
            "Check whether the range halves, stays the same, or depends on `n`.",
            "For snippet 5, remember that `in` on a list is a scan."
          ],
          hints: [
            "Two loops one after another add: O(n) + O(n) is still O(n).",
            "A loop that halves its bound is logarithmic even though it is written as `while`."
          ],
          starter:
`# 1
def a(items):
    return items[-1]

# 2
def b(items):
    total = 0
    for item in items:
        total += item
    return total

# 3
def c(items):
    for item in items:
        print(item)

# 4
def d(items):
    out = []
    for item in items:
        out.append(item * 2)
    return out

# 5
def e(items, target):
    return target in items

# 6
def f(n):
    count = 0
    while n > 1:
        n //= 2
        count += 1
    return count

# 7
def g(items):
    return sorted(items)

# 8
def h(items):
    out = []
    for a in items:
        for b in items:
            out.append(a + b)
    return out`,
          solution:
`# 1  O(1)      a single index; list length is irrelevant
def a(items):
    return items[-1]


# 2  O(n)      one pass, constant work per element
def b(items):
    total = 0
    for item in items:
        total += item
    return total


# 3  O(n)      one pass; print cost is constant per call
def c(items):
    for item in items:
        print(item)


# 4  O(n)      append is amortised O(1), so n appends cost n
def d(items):
    out = []
    for item in items:
        out.append(item * 2)
    return out


# 5  O(n)      "in" on a list scans element by element
def e(items, target):
    return target in items


# 6  O(log n)  the bound halves each iteration
def f(n):
    count = 0
    while n > 1:
        n //= 2
        count += 1
    return count


# 7  O(n log n)  Timsort worst case; O(n) on already-sorted data
def g(items):
    return sorted(items)


# 8  O(n^2)    nested loops over the same collection
def h(items):
    out = []
    for a in items:
        for b in items:
            out.append(a + b)
    return out`,
          explanation:
            "The two easy mistakes: treating `target in items` as O(1) because it reads like a lookup (it is a scan on a list, O(1) only on a set or dict), and assuming `sorted` is O(n²) because the loop inside Timsort looks nested. Also note snippet 7 is the only one where the **best** case is better than the worst: sorted input takes linear time."
        },
        {
          title: "Fix the quadratic duplicate check",
          difficulty: 2,
          prompt:
            "`first_duplicate` is O(n²) because it scans a growing list on every iteration. Rewrite it to be O(n) with a set, keep the same return value, and prove the improvement by counting membership checks for `n = 2000`.",
          tasks: [
            "Use a `set` for membership and a list only if you need ordering.",
            "Count how many `in` checks each version performs.",
            "Keep the function's name, parameters and return value identical."
          ],
          hints: [
            "Adding to a set and testing membership are both O(1) on average.",
            "You do not need to keep the list at all if the set answers both questions."
          ],
          starter:
`def first_duplicate(values):
    seen = []
    for value in values:
        if value in seen:       # O(n) scan, inside an O(n) loop
            return value
        seen.append(value)
    return None`,
          solution:
`def first_duplicate_slow(values):
    seen = []
    checks = 0
    for value in values:
        checks += 1
        if value in seen:
            return value, checks
        seen.append(value)
    return None, checks


def first_duplicate(values):
    seen = set()
    for value in values:
        if value in seen:       # O(1) average
            return value
        seen.add(value)
    return None


data = list(range(2_000)) + [1_234]
print(first_duplicate_slow(data))    # (1234, 1236)  -- ~1.2 million comparisons total
print(first_duplicate(data))         # 1234`,
          explanation:
            "The set version keeps the same *semantics* — first value seen twice — while turning each membership test into a constant-time hash lookup. The trade-off is memory: the set holds one entry per distinct value, so it uses O(n) extra space. That is almost always the right trade, and it is the same trick behind `seen` flags in validation code."
        },
        {
          title: "Same answer, different space",
          difficulty: 3,
          prompt:
            "Write two versions of a function that returns the list reversed: one using slicing, one mutating in place. Measure both with `sys.getsizeof` and explain why the numbers differ, then say which one you would use inside a large loop and why.",
          tasks: [
            "Version A returns `items[::-1]`; version B reverses in place and returns `None`.",
            "Print `sys.getsizeof` for the original and the result in both cases.",
            "Write two sentences on the memory and aliasing consequences."
          ],
          hints: [
            "A slice always allocates a new list, even when the data is unchanged.",
            "In-place reverse hands back the same object — anything else holding a reference sees the change."
          ],
          solution:
`import sys

items = list(range(100_000))

copy = items[::-1]
print("slice:  ", sys.getsizeof(copy), "bytes, first =", copy[0])

items.reverse()
print("in place:", sys.getsizeof(items), "bytes, first =", items[0])

# Aliasing: reverse() changes the list everyone else can see.
alias = items
alias.reverse()
print("alias reversed items too:", items[0] == 99_999)

# slice:  800056 bytes (a second pointer array)
# in place: 800056 bytes (the same array, reordered)`,
          explanation:
            "The two lists report the same size because both are full arrays of pointers — the difference is that the slice *created* a second one while `reverse()` reused the existing allocation. The trap is aliasing: `reverse()` is visible through every reference to that list, whereas a slice is safe to hand to another function. Inside a hot loop, prefer in-place when you own the list."
        }
      ],
      quiz: [
        {
          question: "A function does `3n² + 40n + 500` operations. What is its Big-O?",
          options: ["O(n²)", "O(3n² + 40n)", "O(n² + n)", "O(500)"],
          answer: 0,
          why:
            "Big-O keeps only the fastest-growing term and drops constant factors. `O(3n² + 40n)` is not wrong arithmetic but it is not Big-O notation — the whole point is that the shape, not the coefficients, predicts large-input behaviour."
        },
        {
          question: "Why is timing two algorithms on your laptop unreliable evidence?",
          options: [
            "Python's timer has millisecond resolution",
            "It measures one input size on one machine, including cache and scheduling effects",
            "Algorithms always run faster the second time",
            "Timing only works for functions with no loops"
          ],
          answer: 1,
          why:
            "A single measurement confounds the algorithm with hardware, cache state and what else is running. Operation counting scales with `n` and is machine-independent — which is why it is the primary tool and timing is a sanity check."
        }
      ],
      checklist: [
        "You can name the five growth classes and give a code shape for each.",
        "You have instrumented a loop and watched steps grow linearly.",
        "You can explain why `3n² + 5n + 2` is O(n²).",
        "You know the difference between an algorithm's best and worst case, and which one you quote."
      ]
    },

    {
      id: "10.2",
      title: "Searching",
      about: "Linear scan, binary search, the off-by-one that hangs your program, and bisect.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Implement linear search and state when it is the only option.",
        "Implement binary search and trace it by hand on eight elements.",
        "Diagnose the two classic binary-search bugs: the missed last element and the non-terminating loop.",
        "Use `bisect` for insertion points and range queries on sorted data."
      ],
      blocks: [
        {
          type: "p",
          text: "Searching is the smallest interesting problem in computer science, and it contains almost every idea you need for the rest: invariants, loop bounds, and the difference between O(n) and O(log n) in practice."
        },
        { type: "h", text: "Linear search: the baseline" },
        {
          type: "p",
          text: "Check each element until you find the target. It needs no preconditions, works on any iterable, and is optimal when the list is short or unsorted."
        },
        {
          type: "code",
          caption: "linear.py",
          code:
`def linear_search(items, target):
    """Return the index of target, or -1. O(n) time, O(1) space."""
    for index, item in enumerate(items):
        if item == target:
            return index
    return -1

print(linear_search(["a", "b", "c"], "b"))     # 1
print(linear_search(["a", "b", "c"], "z"))     # -1`
        },
        {
          type: "p",
          text: "There is no clever version of this. If the data is unsorted, every element is equally likely to be the answer, so any correct algorithm must look at all of them in the worst case."
        },
        { type: "h", text: "Binary search: halve the problem" },
        {
          type: "p",
          text: "If the list is **sorted**, one comparison at the midpoint tells you which half the target must be in, and the other half can be discarded. Repeat and the candidate range shrinks geometrically: 1,000,000 elements need about 20 comparisons."
        },
        {
          type: "code",
          caption: "binary.py",
          code:
`def binary_search(items, target):
    """items must be sorted ascending. Returns index or -1. O(log n)."""
    low = 0
    high = len(items) - 1

    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1        # discard the left half, including mid
        else:
            high = mid - 1       # discard the right half, including mid
    return -1

numbers = [2, 5, 8, 12, 16, 23, 38, 56]
print(binary_search(numbers, 23))    # 5
print(binary_search(numbers, 17))    # -1`
        },
        { type: "h3", text: "Trace it on eight elements" },
        {
          type: "p",
          text: "Searching for `23` in `[2, 5, 8, 12, 16, 23, 38, 56]`. Write the three variables down at each step; this is the habit that makes the loop bounds obvious instead of memorised."
        },
        {
          type: "table",
          head: ["Step", "low", "high", "mid", "items[mid]", "Decision"],
          rows: [
            ["1", "0", "7", "3", "12", "12 < 23, so low = 4"],
            ["2", "4", "7", "5", "23", "found at index 5"],
            ["—", "—", "—", "—", "—", "return 5"]
          ]
        },
        {
          type: "p",
          text: "Now the same array for `17`, which is absent. Step 1 gives mid 3 (12 < 17, low = 4); step 2 gives mid 5 (23 > 17, high = 4); now `low = 4` and `high = 4` — the loop still runs because the condition is `<=`. Mid is 4, `items[4]` is 16 < 17, so `low = 5`, and now `low > high` ends the loop with -1. Three comparisons to rule out eight elements."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Binary search on unsorted data is not slow — it is wrong",
          text:
            "`binary_search([5, 2, 9, 1], 9)` can return -1 while the value is plainly there. The algorithm does not check its precondition, and it fails silently. Sorting first costs O(n log n), so search repeatedly on sorted data or not at all."
        },
        { type: "h", text: "The two bugs everyone writes" },
        {
          type: "code",
          caption: "broken.py",
          code:
`# Bug 1: high = mid can loop forever.
def broken_infinite(items, target):
    low, high = 0, len(items) - 1
    while low < high:
        mid = (low + high) // 2
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid        # when low == high - 1 and the branch repeats,
    return low                # low never advances and the range never shrinks

# Bug 2: high = len(items) - 1 with a "<" condition skips the last element.
def broken_skip(items, target):
    low, high = 0, len(items) - 1
    while low < high:         # should be <=
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

print(broken_skip([1, 3, 5], 5))    # -1 -- index 2 is never examined`
        },
        {
          type: "p",
          text: "Both bugs come from the same source: an inconsistent set of choices about whether `high` is *inclusive* or *exclusive*. Pick one convention and use it everywhere. The version in `binary.py` uses an inclusive `high` with `while low <= high` and `high = mid - 1`; that trio is self-consistent and is the safest default."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Assert the invariant while you learn",
          text:
            "Add `assert low <= high` and `assert 0 <= mid < len(items)` inside the loop. If a hand-written binary search hangs, it is always because the candidate range stopped shrinking. A print of `low, high, mid` on each iteration shows that in two lines."
        },
        { type: "h", text: "bisect: the standard library version" },
        {
          type: "p",
          text: "Python ships a correct, fast binary search. `bisect_left` returns the insertion point that keeps the list sorted — which doubles as a membership test if you then check that element."
        },
        {
          type: "code",
          caption: "bisect_demo.py",
          code:
`import bisect

scores = [55, 62, 71, 78, 84, 91, 97]

print(bisect.bisect_left(scores, 78))     # 3  (found)
print(bisect.bisect_left(scores, 80))     # 4  (would be inserted here)
print(bisect.bisect_right(scores, 78))    # 4  (after existing 78s)

def grade_for(score):
    bands = [60, 70, 80, 90]
    grades = ["F", "D", "C", "B", "A"]
    return grades[bisect.bisect_right(bands, score)]

print(grade_for(85), grade_for(59), grade_for(90))   # B F A`
        },
        {
          type: "p",
          text: "`bisect_right` on a list of boundaries is the cleanest way to bucket a value into a band, and it stays correct when someone adds a band — unlike a chain of `if`/`elif` comparisons. Insertion is O(log n) to find the position plus O(n) to shift elements, so do not use it as a hot-path insert."
        },
        {
          type: "callout",
          kind: "note",
          title: "When binary search beats a set",
          text:
            "A set gives O(1) membership but loses order and costs O(n) memory with hashing overhead. A sorted list plus `bisect` gives you O(log n) lookup *and* ordered iteration, range queries and cheap \"what is the next value above x?\" answers. For data you sort once and query many times, `bisect` is often the better trade."
        }
      ],
      exercises: [
        {
          title: "Linear search with a report",
          difficulty: 1,
          prompt:
            "Write `find_all(items, target)` that returns the list of every index where the target appears, plus a `count_checks` helper that reports how many comparisons it took. It must work on unsorted data.",
          tasks: [
            "Return `(indexes, checks)` from the function.",
            "Test with a list containing three copies of the target and one absent target.",
            "State the complexity in a comment."
          ],
          hints: [
            "`enumerate` gives you index and value in one loop.",
            "Because the data is unsorted you cannot stop early for the *all* case — you must scan to the end."
          ],
          solution:
`def find_all(items, target):
    """Return (list of indexes, number of comparisons). O(n)."""
    indexes = []
    checks = 0
    for index, item in enumerate(items):
        checks += 1
        if item == target:
            indexes.append(index)
    return indexes, checks


data = ["x", "y", "x", "z", "x"]
print(find_all(data, "x"))      # ([0, 2, 4], 5)
print(find_all(data, "q"))      # ([], 5)`,
          explanation:
            "Unlike the early-returning version, this one always performs `n` comparisons, so its best and worst cases are identical. Returning the check count alongside the result is a habit worth keeping while you learn: it turns a complexity claim into something you can verify."
        },
        {
          title: "Binary search, then trace it",
          difficulty: 2,
          prompt:
            "Implement `binary_search` without looking at the lesson, then add a `verbose` flag that prints `low`, `high` and `mid` on every iteration. Run it on a 16-element sorted list for a value that exists and one that does not, and paste the traces into a comment.",
          tasks: [
            "Return the index of the target, or -1.",
            "Print exactly one line per iteration: `low=<n> high=<n> mid=<n>`.",
            "Confirm the absent-value trace ends with `low > high`."
          ],
          hints: [
            "Use `while low <= high` and move `low`/`high` past `mid`, never onto it.",
            "For an absent target the loop must terminate after about log2(n) iterations — four for sixteen elements."
          ],
          solution:
`def binary_search(items, target, verbose=False):
    low = 0
    high = len(items) - 1

    while low <= high:
        mid = (low + high) // 2
        if verbose:
            print(f"low={low} high={high} mid={mid}")
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1


data = list(range(0, 32, 2))        # 16 sorted elements
print(binary_search(data, 20, verbose=True))
print(binary_search(data, 21, verbose=True))

# low=0 high=15 mid=7
# low=8 high=15 mid=11
# low=8 high=10 mid=9
# low=10 high=10 mid=10
# 10
# low=0 high=15 mid=7
# low=8 high=15 mid=11
# low=8 high=10 mid=9
# low=10 high=10 mid=10
# low=11 high=10            <- loop exits, return -1
# -1`,
          explanation:
            "Both traces take four iterations for sixteen elements, which is `log2(16)`. The only difference is the final `low > high` state for the missing value. If your trace shows the same `(low, high)` pair twice, you have found the non-termination bug from the lesson."
        },
        {
          title: "Fix a hanging binary search",
          difficulty: 2,
          prompt:
            "This function never returns on some inputs. Reproduce the hang with `binary_search([1, 3], 2)`, explain why it happens, and fix it without changing the function's signature.",
          tasks: [
            "Run it with a timeout or a counter so you can see it looping.",
            "Identify which assignment fails to shrink the candidate range.",
            "Add a comment above the fix naming the invariant you are preserving."
          ],
          hints: [
            "When `low = 0` and `high = 1`, `mid` is 0. If `items[0] < target`, where does `low` go?",
            "If the `else` branch sets `high = mid` while `mid` equals `low`, nothing changes."
          ],
          starter:
`def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low < high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
          solution:
`def binary_search(items, target):
    # Invariant: the target, if present, is inside items[low:high + 1].
    # The loop must strictly shrink that window to terminate.
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1


print(binary_search([1, 3], 2))      # -1
print(binary_search([1, 3], 3))      # 1`,
          explanation:
            "The original used an inclusive `high` (`len - 1`) with an exclusive-style loop condition (`<`), so a two-element list never examined index 1 — and worse, when `low == high - 1` and the `else` branch ran, `high` became `mid == low` and the range stopped shrinking. Writing the invariant as a comment makes an inconsistent pair of bounds visible instead of invisible."
        },
        {
          title: "Grade bands with bisect",
          difficulty: 3,
          prompt:
            "Replace a long `if`/`elif` grading chain with `bisect`, then use `bisect_left` and `bisect_right` to answer: how many scores fall in `[70, 80)`, and where does 79 belong in a sorted list? Write a `count_range` function.",
          tasks: [
            "Keep the grade boundaries in one list and the labels in another.",
            "`count_range(sorted_scores, low, high)` must be O(log n), not a scan.",
            "Show the result of inserting 79 into `[55, 62, 71, 78, 84]`."
          ],
          hints: [
            "`bisect_left(scores, 80) - bisect_left(scores, 70)` counts a half-open range.",
            "`bisect_right` vs `bisect_left` differ only for values equal to the boundary."
          ],
          solution:
`import bisect

BOUNDARIES = [60, 70, 80, 90]        # lower bound of each grade
LABELS = ["F", "D", "C", "B", "A"]   # one more label than boundaries


def grade_for(score):
    return LABELS[bisect.bisect_right(BOUNDARIES, score)]


def count_range(sorted_scores, low, high):
    """Count values in [low, high). O(log n) after the sort."""
    return bisect.bisect_left(sorted_scores, high) - bisect.bisect_left(sorted_scores, low)


scores = [55, 62, 71, 78, 84, 91, 97]
print(grade_for(85), grade_for(59), grade_for(90), grade_for(100))  # B F A A

in_band = [s for s in scores if 70 <= s < 80]
print(in_band, count_range(scores, 70, 80))       # [71, 78] 2

print(bisect.bisect_left(scores, 79))             # 4 -> belongs before 84
print(bisect.bisect_right(scores, 78))            # 4 -> after the existing 78`,
          explanation:
            "The chain of comparisons encodes the bands in code, so adding a band means editing control flow in several places; the `bisect` version encodes them as data in one list. `bisect_right` is the correct choice for grade boundaries because a score exactly equal to a boundary belongs to the *higher* grade."
        }
      ],
      quiz: [
        {
          question: "Binary search is O(log n). What precondition makes that possible?",
          options: [
            "The list must contain only numbers",
            "The list must be sorted",
            "The list must have no duplicates",
            "The list must be a tuple"
          ],
          answer: 1,
          why:
            "The halving step relies on \"everything left of mid is smaller\". Without order that inference is false, and the algorithm returns wrong answers *silently* rather than raising — the worst kind of failure."
        },
        {
          question: "Why can `while low < high` with `high = len(items) - 1` skip a valid element?",
          options: [
            "Because `mid` rounds up and overruns the list",
            "Because the loop exits when `low == high`, leaving that single index unexamined",
            "Because `high` is one too large",
            "Because `//` truncates the midpoint"
          ],
          answer: 1,
          why:
            "With an inclusive `high`, `low == high` still denotes one live candidate. Exiting there abandons it — exactly what happens when searching for the last element. Either use `<=` with an inclusive `high`, or use `high = len(items)` with `<`; mixing the two conventions is the bug."
        }
      ],
      checklist: [
        "You can write binary search from scratch and state its precondition.",
        "You have traced a search by hand and seen `low` pass `high`.",
        "You know both classic binary-search bugs and how to spot them.",
        "You can use `bisect` for an insertion point and for a half-open range count."
      ]
    },

    {
      id: "10.3",
      title: "Sorting",
      about: "Keys, stability, and what merge sort is actually doing.",
      kind: "Concept + practice",
      minutes: 40,
      objectives: [
        "Distinguish `sorted()` from `.sort()` and choose the right one.",
        "Sort by computed and multiple keys, including the tuple-key trick.",
        "Explain stability and use it to build multi-pass sorts.",
        "Implement merge sort and explain its O(n log n) behaviour.",
        "Describe quicksort's shape and its worst case."
      ],
      blocks: [
        {
          type: "p",
          text: "Sorting is the most-used algorithm in ordinary code, and the one where knowing a little theory pays immediately: the difference between sorting once and sorting inside a loop is usually the difference between a fast program and a slow one."
        },
        { type: "h", text: "sorted() returns, .sort() mutates" },
        {
          type: "code",
          caption: "two_ways.py",
          code:
`numbers = [3, 1, 4, 1, 5]

ascending = sorted(numbers)      # new list, original untouched
numbers.sort()                   # in place, returns None

print(numbers, ascending)        # [1, 1, 3, 4, 5] [1, 1, 3, 4, 5]
print(numbers.sort())            # None  <- a classic gotcha

descending = sorted(numbers, reverse=True)
print(descending)                # [5, 4, 3, 1, 1]`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "sort() returns None",
          text:
            "`my_list = my_list.sort()` throws away the list and leaves you with `None`. It is the same trap as `x = print(...)`. Use `.sort()` for the side effect and `sorted()` when you need a value."
        },
        {
          type: "p",
          text: "Both use Timsort: O(n log n) worst case, O(n) on data that is already sorted, and stable. That last property is more useful than it sounds."
        },
        { type: "h", text: "Keys: sort by a property" },
        {
          type: "code",
          caption: "keys.py",
          code:
`people = [
    {"name": "Ada", "age": 36, "city": "London"},
    {"name": "Grace", "age": 45, "city": "New York"},
    {"name": "Alan", "age": 41, "city": "London"},
]

by_age = sorted(people, key=lambda p: p["age"])
print([p["name"] for p in by_age])          # ['Ada', 'Alan', 'Grace']

by_city_then_age = sorted(people, key=lambda p: (p["city"], -p["age"]))
print([(p["city"], p["name"]) for p in by_city_then_age])
# [('London', 'Alan'), ('London', 'Ada'), ('New York', 'Grace')]

words = ["banana", "fig", "Apple", "date"]
print(sorted(words, key=str.lower))         # ['Apple', 'banana', 'date', 'fig']
print(sorted(words, key=len))               # ['fig', 'date', 'Apple', 'banana']`
        },
        {
          type: "p",
          text: "The `key` function is called **once per element**, not once per comparison. That is why `key=len` is cheap even on a big list, and why a key that does real work (a database call, a regex) belongs outside the sort when possible."
        },
        {
          type: "table",
          head: ["Goal", "Key"],
          rows: [
            ["Longest string first", "`key=len, reverse=True`"],
            ["Case-insensitive alphabetical", "`key=str.lower`"],
            ["Numeric string field", "`key=int`"],
            ["Two fields, one descending", "`key=lambda r: (r.city, -r.score)`"],
            ["Sort by last word of a name", "`key=lambda n: n.split()[-1]`"],
            ["Stable multi-pass", "sort by the minor key first, then the major key"]
          ]
        },
        { type: "h", text: "Stability" },
        {
          type: "p",
          text: "A stable sort keeps elements that compare equal in their original relative order. That is what makes multi-pass sorting work: sort by the least important field first, then by the most important, and the earlier order survives inside each group."
        },
        {
          type: "code",
          caption: "stable.py",
          code:
`records = [
    ("Ada", "London", 88),
    ("Grace", "New York", 88),
    ("Alan", "London", 95),
]

# Pass 1: name (minor key). Pass 2: score (major key).
by_name = sorted(records, key=lambda r: r[0])
by_score = sorted(by_name, key=lambda r: r[2], reverse=True)
print(by_score)
# [('Alan', 'London', 95), ('Ada', 'London', 88), ('Grace', 'New York', 88)]
# Ada stays ahead of Grace at the same score because pass 1 put her there.

# One-pass equivalent, clearer and faster:
print(sorted(records, key=lambda r: (-r[2], r[0])))`
        },
        {
          type: "p",
          text: "The one-pass tuple key does the whole job. Understand the two-pass version anyway: it is how you sort when keys are expensive to combine, and it is a common interview question."
        },
        { type: "h", text: "Merge sort, written out" },
        {
          type: "p",
          text: "Split the list in half, sort each half recursively, then merge the two sorted halves by repeatedly taking the smaller front element. Each level of splitting does O(n) merging work and there are log n levels, giving O(n log n) — and the merge is what makes it stable."
        },
        {
          type: "code",
          caption: "merge_sort.py",
          code:
`def merge(left, right):
    """Merge two sorted lists into one sorted list. O(len(left) + len(right))."""
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:      # <= keeps equal elements in order: stable
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])          # one side is exhausted; the rest is sorted
    result.extend(right[j:])
    return result


def merge_sort(items):
    if len(items) <= 1:              # base case: a list of 0 or 1 is sorted
        return items
    mid = len(items) // 2
    left = merge_sort(items[:mid])
    right = merge_sort(items[mid:])
    return merge(left, right)


print(merge_sort([5, 2, 9, 1, 5, 6]))
print(merge_sort([]), merge_sort([7]))`
        },
        {
          type: "p",
          text: "Trace it once on four elements by hand and the recursion stops being mysterious: `[5, 2, 9, 1]` splits into `[5, 2]` and `[9, 1]`, each splits into single elements, and then two merges rebuild the order. The recursion depth is log n, and each level touches every element once."
        },
        {
          type: "callout",
          kind: "note",
          title: "Merge sort's cost is memory",
          text:
            "Every merge allocates a new list, so merge sort needs O(n) extra space. Python's built-in Timsort also allocates, but it exploits existing runs in the data, which is why `sorted()` on nearly-sorted input is close to linear. Write merge sort to learn; use `sorted()` to ship."
        },
        { type: "h", text: "Quicksort, and why its worst case matters" },
        {
          type: "code",
          caption: "quicksort.py",
          code:
`def quicksort(items):
    if len(items) <= 1:
        return items
    pivot = items[len(items) // 2]
    lower = [x for x in items if x < pivot]
    same = [x for x in items if x == pivot]
    higher = [x for x in items if x > pivot]
    return quicksort(lower) + same + quicksort(higher)


print(quicksort([5, 2, 9, 1, 5, 6]))    # [1, 2, 5, 5, 6, 9]`
        },
        {
          type: "p",
          text: "Quicksort partitions around a pivot and recurses on both sides, with no merge step. On average the pivot lands near the middle and the depth is log n, so it is O(n log n) with better constants than merge sort and O(log n) space. But if the pivot is always the smallest element — which happens with a fixed first-element pivot on already-sorted input — one side is empty every time, giving depth n and O(n²). This three-list version always allocates, so its space is O(n) per level; real implementations partition in place."
        },
        {
          type: "callout",
          kind: "tip",
          title: "What to actually remember",
          text:
            "Merge sort: predictable O(n log n), stable, O(n) space. Quicksort: usually faster in practice, not stable, O(n²) worst case. Python's Timsort: stable, O(n log n) worst, exploits existing order. Unless you are writing a library, use `sorted()`."
        }
      ],
      exercises: [
        {
          title: "Multi-key sorting",
          difficulty: 1,
          prompt:
            "Sort a list of employee dictionaries by department alphabetically, then by salary descending inside each department, then by name ascending as a tiebreak. Do it with a single `key` function.",
          tasks: [
            "Use a tuple key with a negated numeric field for descending order.",
            "Print the result as `name (department, salary)` lines.",
            "Add a comment explaining why `-salary` works but `-name` would not."
          ],
          hints: [
            "Tuple comparison is left to right, so order the fields by priority.",
            "Negation works on numbers; for strings use `reverse=True` on a separate pass."
          ],
          solution:
`employees = [
    {"name": "Ada", "dept": "Engineering", "salary": 120_000},
    {"name": "Grace", "dept": "Engineering", "salary": 135_000},
    {"name": "Alan", "dept": "Research", "salary": 120_000},
    {"name": "Barbara", "dept": "Engineering", "salary": 120_000},
]

ordered = sorted(employees, key=lambda e: (e["dept"], -e["salary"], e["name"]))

for e in ordered:
    print(f"{e['name']} ({e['dept']}, {e['salary']})")

# Ada (Engineering, 120000) comes before Barbara: same dept, same salary,
# so the name tiebreak decides. Grace leads Engineering on -salary.
# -salary works because tuples compare numbers; -name would raise TypeError.`,
          explanation:
            "Three priorities, one key, no extra passes — this is the pattern to reach for. The `-salary` trick only works for numbers; if you need a descending *string*, either sort in two stable passes or use a wrapper class with reversed comparison."
        },
        {
          title: "Prove stability with two passes",
          difficulty: 2,
          prompt:
            "Sort a list of `(name, score)` tuples by name, then by score descending using two separate stable sorts, and confirm the name order survives inside equal scores. Then produce the same result with one tuple key.",
          tasks: [
            "Print the intermediate list after pass 1.",
            "Show the final list and point at a pair of equal scores.",
            "Confirm both approaches agree."
          ],
          hints: [
            "Sort by the *minor* key first when using two passes.",
            "With `reverse=True` on the second pass, stability still preserves the previous order."
          ],
          solution:
`records = [("Zoe", 90), ("Adam", 90), ("Mia", 95), ("Ben", 90)]

pass1 = sorted(records, key=lambda r: r[0])          # minor key: name
print(pass1)
# [('Adam', 90), ('Ben', 90), ('Mia', 95), ('Zoe', 90)]

pass2 = sorted(pass1, key=lambda r: r[1], reverse=True)   # major key: score
print(pass2)
# [('Mia', 95), ('Adam', 90), ('Ben', 90), ('Zoe', 90)]
# Adam, Ben, Zoe keep their alphabetical order at score 90.

one_pass = sorted(records, key=lambda r: (-r[1], r[0]))
print(one_pass == pass2)        # True`,
          explanation:
            "This is stability doing real work: the second sort never reorders elements it considers equal, so the first sort's decision survives. The single-pass tuple key is equivalent and faster, but two-pass sorting is the standard fallback when the combined key cannot be expressed as a tuple."
        },
        {
          title: "Implement merge sort and count the merges",
          difficulty: 2,
          prompt:
            "Write merge sort from scratch in a file called `msort.py`. Add a counter that records how many elements were appended during merging, and confirm it is close to `n log2(n)` for a shuffled list of 1,024 numbers.",
          tasks: [
            "Keep `merge` and `merge_sort` as separate functions; `merge` must not sort anything.",
            "Use a list to hold the counter (a module-level int will not work cleanly inside recursion).",
            "Print `n`, the append count and `n * log2(n)` for comparison."
          ],
          hints: [
            "Every element is appended exactly once per level of the recursion tree.",
            "`import math` then `math.log2(n)` for the expected value."
          ],
          solution:
`import math
import random

counter = []


def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    counter[0] += len(result)
    return result


def merge_sort(items):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    return merge(merge_sort(items[:mid]), merge_sort(items[mid:]))


n = 1024
data = list(range(n))
random.shuffle(data)

counter.append(0)
ordered = merge_sort(data)
print(ordered == sorted(data))
print(f"n={n}  appends={counter[0]}  n*log2(n)={int(n * math.log2(n))}")`,
          explanation:
            "The append count lands very close to `n log n`, which is the empirical version of the proof: each of the roughly log₂n levels merges every element exactly once. Note the counter is a one-element list — a plain module-level integer cannot be rebound from inside a nested function without `global`, and using a list keeps the recursion honest."
        },
        {
          title: "Sort the expensive way, then fix it",
          difficulty: 3,
          prompt:
            "The report below sorts inside a loop, which makes it O(n² log n). Restructure it so each sort happens once, and confirm the output is byte-identical. Then say which lines were the actual cost.",
          tasks: [
            "Move every `sorted` call out of the loop.",
            "Precompute anything that is recomputed per iteration.",
            "Keep the printed output in exactly the same order."
          ],
          hints: [
            "The loop only needs already-ordered data — nothing about the sort depends on the current item.",
            "Count the `sorted` calls before and after."
          ],
          starter:
`def report(orders):
    for order in orders:
        top = sorted(orders, key=lambda o: o["total"], reverse=True)[:3]
        best = sorted(orders, key=lambda o: o["total"])[0]
        print(f"{order['id']}: top={[o['id'] for o in top]} best={best['id']}")


orders = [
    {"id": "A1", "total": 120},
    {"id": "A2", "total": 90},
    {"id": "A3", "total": 260},
    {"id": "A4", "total": 40},
]
report(orders)`,
          solution:
`def report(orders):
    if not orders:
        return

    by_total_desc = sorted(orders, key=lambda o: o["total"], reverse=True)
    by_total_asc = sorted(orders, key=lambda o: o["total"])
    top_ids = [o["id"] for o in by_total_desc[:3]]
    best_id = by_total_asc[0]["id"]

    for order in orders:
        print(f"{order['id']}: top={top_ids} best={best_id}")


orders = [
    {"id": "A1", "total": 120},
    {"id": "A2", "total": 90},
    {"id": "A3", "total": 260},
    {"id": "A4", "total": 40},
]
report(orders)

# Before: 2 sorts per order -> O(n^2 log n)
# After:  2 sorts total     -> O(n log n)`,
          explanation:
            "Two `sorted` calls per iteration is the whole cost, and neither depends on the current order — so both hoist out of the loop unchanged. This refactor is extremely common in real reports: the loop is not slow, the work inside it is redundant. Note the guard for an empty list, since `by_total_asc[0]` would raise `IndexError`."
        }
      ],
      quiz: [
        {
          question: "What does `sorted(words, key=len)` do on ties between equal-length words?",
          options: [
            "Raises a `TypeError`",
            "Orders them alphabetically as a tiebreak",
            "Keeps them in their original relative order",
            "Orders them in reverse original order"
          ],
          answer: 2,
          why:
            "Timsort is stable: elements whose keys compare equal are never swapped. The alphabetical tiebreak you might expect would require an explicit tuple key like `key=lambda w: (len(w), w)`."
        },
        {
          question: "Why does merge sort need O(n) extra space?",
          options: [
            "It copies the input once before starting",
            "Each merge allocates a new list holding all the merged elements",
            "Recursion stores every element on the call stack",
            "It uses a hash table for comparisons"
          ],
          answer: 1,
          why:
            "Merging cannot be done in place without extra bookkeeping, so each merge builds a result list. The recursion stack itself is only O(log n) deep — that is a different, smaller cost, and conflating the two is the usual mistake."
        }
      ],
      checklist: [
        "You know which of `sorted()` and `.sort()` returns a value.",
        "You can write a tuple key for a three-level sort.",
        "You can explain stability in one sentence and use it for a two-pass sort.",
        "You have written merge sort and counted its merges."
      ]
    },

    {
      id: "10.4",
      title: "Recursion, memoisation and divide & conquer",
      about: "Base cases, the recursion tree, and stopping the exponential blow-up.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Write a recursive function with a correct base case and a shrinking subproblem.",
        "Read a recursion tree and count how many calls a naive recursion makes.",
        "Add memoisation with a dict and with `functools.lru_cache`.",
        "Explain recursion depth limits and why `setrecursionlimit` is not a fix.",
        "Recognise the divide-and-conquer shape."
      ],
      blocks: [
        {
          type: "p",
          text: "A recursive function solves a problem by calling itself on a smaller version of the same problem. Two things make that work: a **base case** that returns without recursing, and a subproblem that is genuinely smaller. Get either wrong and you get a crash or an infinite loop."
        },
        {
          type: "code",
          caption: "countdown.py",
          code:
`def countdown(n):
    if n == 0:              # base case: stop recursing
        print("liftoff")
        return
    print(n)
    countdown(n - 1)        # subproblem is smaller by one: guaranteed progress

countdown(5)`
        },
        {
          type: "p",
          text: "Every call waits for the one below it to finish, so the calls stack up. The depth of that stack is the recursion depth, and it is bounded — 1,000 frames by default in CPython."
        },
        { type: "h", text: "The recursion tree" },
        {
          type: "p",
          text: "For a function that makes two calls, draw it as a tree: each node is a call, each level is a depth, and the leaves are the base cases. The number of nodes is the number of calls, which is the cost."
        },
        {
          type: "code",
          caption: "factorial.py",
          code:
`def factorial(n):
    if n <= 1:                  # 1! == 0! == 1
        return 1
    return n * factorial(n - 1)  # one call per level -> n calls, O(n)

print(factorial(5))     # 120
print(factorial(20))    # 2432902008176640000`
        },
        {
          type: "p",
          text: "`factorial` makes exactly one call per level, so its tree is a straight line: n frames deep, n multiplications. But `fibonacci` calls itself twice, and the tree branches — which is where things go wrong."
        },
        {
          type: "code",
          caption: "fib_slow.py",
          code:
`import time

def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

for n in (20, 25, 30, 34):
    start = time.perf_counter()
    value = fib(n)
    print(f"fib({n}) = {value}  {time.perf_counter() - start:.3f}s")`
        },
        {
          type: "p",
          text: "Each step roughly multiplies the time by 1.6 — the golden ratio, because the number of calls grows like φⁿ. `fib(34)` recomputes `fib(2)` millions of times. Every node in that tree is a *repeated* subproblem, and that repetition is pure waste."
        },
        { type: "h", text: "Memoisation: cache the answers" },
        {
          type: "code",
          caption: "fib_memo.py",
          code:
`calls = {"count": 0}

def fib(n, memo=None):
    if memo is None:
        memo = {}
    calls["count"] += 1

    if n < 2:
        return n
    if n in memo:
        return memo[n]

    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]

print(fib(50), "calls:", calls["count"])     # 12586269025 calls: 99`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Never write `memo={}` as a default argument",
          text:
            "Default arguments are evaluated once, when the function is defined, so a mutable default is shared across every call — and your cache silently leaks between unrelated calls. Use `None` and create the dict inside, as above. Module 5 made this point about defaults in general; caching is where it bites hardest."
        },
        {
          type: "p",
          text: "Memoisation turns an exponential tree into a linear chain per distinct `n`: each value is computed once and reused. That is the whole idea behind dynamic programming, and it is one decorator away in the standard library."
        },
        {
          type: "code",
          caption: "fib_lru.py",
          code:
`from functools import lru_cache
import sys

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(100))                 # 354224848179261915075
print(fib.cache_info())         # hits=98, misses=101, maxsize=None


def count_up(n):
    return 0 if n == 0 else 1 + count_up(n - 1)

print(sys.getrecursionlimit())  # 1000 by default
try:
    count_up(2_000)
except RecursionError:
    print("too deep for the default limit")

sys.setrecursionlimit(10_000)   # raises the check, not the available stack
print(count_up(2_000))          # 2000`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "setrecursionlimit does not add memory",
          text:
            "Raising the limit lets Python *try* deeper recursion; it does not give the interpreter more C stack. Past a few thousand frames you get a hard crash (segmentation fault) instead of a catchable `RecursionError`. If a problem needs depth proportional to n, write it as a loop or as an explicit stack."
        },
        { type: "h", text: "Divide and conquer" },
        {
          type: "p",
          text: "The shape that makes recursion worth it: split the input into independent parts, solve each recursively, then combine. Binary search keeps one half (no combine), merge sort keeps both and merges, quicksort partitions before recursing. All three reduce a size-n problem to size-n/2 problems, which is where the log comes from."
        },
        {
          type: "code",
          caption: "divide_and_conquer.py",
          code:
`def fast_power(base, exponent):
    """base ** exponent in O(log exponent) multiplications instead of O(exponent)."""
    if exponent == 0:
        return 1
    if exponent % 2 == 0:
        half = fast_power(base, exponent // 2)
        return half * half                    # one recursive call, reused
    return base * fast_power(base, exponent - 1)

print(fast_power(2, 10))    # 1024, using 5 squarings rather than 10 multiplies
print(fast_power(3, 0))     # 1

# merge sort and binary search are the same shape:
#   split -> solve each half -> combine (or discard one half)`
        },
        {
          type: "p",
          text: "Notice `half * half`: the naive `fast_power(b, e//2) ** 2` would call the function twice and destroy the saving. Reusing a recursive result is the same lesson as memoisation, applied inside one function."
        }
      ],
      exercises: [
        {
          title: "Recursive sum, product and depth",
          difficulty: 1,
          prompt:
            "Write three recursive functions over a list: `total`, `product` and `depth`, where `depth` counts nested lists. Each must have an explicit base case and must not use built-in `sum` or `math.prod`.",
          tasks: [
            "Slice the list (`items[1:]`) or use an index; both are fine, and note the cost difference.",
            "`depth([])` is 1; `depth([1, [2, [3]]])` is 3.",
            "Handle the empty list in `total` and `product` explicitly."
          ],
          hints: [
            "For nested depth, recurse only on elements that are themselves lists.",
            "Slicing allocates a new list per call, so index-based recursion is the cheaper style."
          ],
          solution:
`def total(items):
    if not items:
        return 0
    return items[0] + total(items[1:])


def product(items):
    if not items:
        return 1
    return items[0] * product(items[1:])


def depth(items):
    if not isinstance(items, list):
        return 0
    if not items:
        return 1
    return 1 + max(depth(item) for item in items)


print(total([1, 2, 3, 4]))          # 10
print(product([1, 2, 3, 4]))        # 24
print(depth([]))                    # 1
print(depth([1, [2, [3]]]))         # 3`,
          explanation:
            "`total([])` must be 0 and `product([])` must be 1 — the identities that make the recursive step work. `depth` recurses only into list elements, which is why a plain integer contributes 0. Note these list-slicing versions are O(n²) in total because each slice copies; the loop version is O(n), which is the honest trade for the clearer code."
        },
        {
          title: "Count the calls, then cache them",
          difficulty: 2,
          prompt:
            "Instrument naive `fib` to count calls for `n = 10, 20, 25`, then write a memoised version and print the call count for the same `n`. Put both numbers in a table comment and explain the ratio.",
          tasks: [
            "Use a one-element list or dict for the counter so recursion can update it.",
            "Reset the counter between runs.",
            "Print `n`, naive calls, memo calls and the ratio."
          ],
          hints: [
            "Naive fib call counts satisfy `calls(n) = calls(n-1) + calls(n-2) + 1`.",
            "With memoisation, each distinct n is computed once, so the count is about n."
          ],
          solution:
`counter = []


def fib_naive(n):
    counter[0] += 1
    if n < 2:
        return n
    return fib_naive(n - 1) + fib_naive(n - 2)


def fib_memo(n, memo=None):
    if memo is None:
        memo = {}
    counter[0] += 1
    if n < 2:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]


for n in (10, 20, 25):
    counter[0] = 0
    value = fib_naive(n)
    naive = counter[0]

    counter[0] = 0
    assert fib_memo(n) == value
    memo = counter[0]

    print(f"n={n:>2}  naive={naive:>7}  memo={memo:>4}  ratio={naive / memo:>8.1f}x")

# n=10  naive=    177  memo=  19  ratio=     9.3x
# n=20  naive=  21891  memo=  39  ratio=   561.3x
# n=25  naive= 242785  memo=  49  ratio=  4954.8x`,
          explanation:
            "The naive count grows exponentially while the memoised count grows linearly, so the ratio explodes with `n` — that is the difference between O(φⁿ) and O(n). The assert confirms both versions agree; caching is only worth anything if it is still correct."
        },
        {
          title: "Fix the recursion that never ends",
          difficulty: 2,
          prompt:
            "This function raises `RecursionError` or loops forever depending on input. Explain exactly why, fix it, and add a test that would have caught the bug.",
          tasks: [
            "Run it with a small list first and read the traceback.",
            "Identify whether the base case is missing, unreachable, or the subproblem does not shrink.",
            "Add an `assert` or a printed depth counter that makes the failure obvious."
          ],
          hints: [
            "Check what happens when the middle element is not the target.",
            "Both recursive calls must receive a strictly smaller list."
          ],
          starter:
`def find_largest(items):
    if len(items) == 1:
        return items[0]
    mid = len(items) // 2
    left = find_largest(items[:mid])
    right = find_largest(items[mid:])
    return left if left > right else right`,
          solution:
`def find_largest(items, _depth=0):
    assert _depth < 100, "recursion is not shrinking the input"
    if not items:
        raise ValueError("find_largest() needs at least one item")
    if len(items) == 1:
        return items[0]

    mid = len(items) // 2
    left = find_largest(items[:mid], _depth + 1)
    right = find_largest(items[mid:], _depth + 1)
    return left if left > right else right


print(find_largest([3, 9, 2, 7]))    # 9
print(find_largest([5]))             # 5`,
          explanation:
            "The original actually works on non-empty input — the real bug is `find_largest([])`, where `len == 1` is never true and `items[:0]` and `items[0:]` are `[]` and `[]`, so it recurses on the same empty list forever. Guarding the empty case fixes it; the depth assert is the test that would have caught it, because the failure is silence followed by a crash, not a wrong answer."
        },
        {
          title: "Memoise an expensive lookup",
          difficulty: 3,
          prompt:
            "Write `word_stats(word)` that returns `(length, sorted_letters)` with an artificial 5 ms delay to simulate a slow computation. Call it 20 times on 4 distinct words with and without `lru_cache`, and time both. Then explain when caching is a bad idea.",
          tasks: [
            "Use `time.sleep(0.005)` inside the uncached version.",
            "Apply `@lru_cache(maxsize=None)` to a second function and compare total time.",
            "Print `cache_info()` and interpret `hits` and `misses`."
          ],
          hints: [
            "The decorated function is a different object; call each version separately.",
            "Warm the cache before timing if you want to isolate the cached path."
          ],
          solution:
`from functools import lru_cache
import time

def word_stats_slow(word):
    time.sleep(0.005)                       # pretend this is real work
    return len(word), tuple(sorted(word.lower()))

@lru_cache(maxsize=None)
def word_stats(word):
    time.sleep(0.005)
    return len(word), tuple(sorted(word.lower()))


words = ["alpha", "beta", "gamma", "delta"] * 5     # 20 calls, 4 distinct

start = time.perf_counter()
for w in words:
    word_stats_slow(w)
print(f"uncached: {time.perf_counter() - start:.3f}s")   # ~0.100s

start = time.perf_counter()
for w in words:
    word_stats(w)
print(f"cached:   {time.perf_counter() - start:.3f}s")   # ~0.020s
print(word_stats.cache_info())

# Caching is wrong when the result depends on mutable state or on time:
# a cache of "current price" or "rows in the table" will serve stale answers.
# It also keeps every argument alive, so an unbounded cache is a memory leak.`,
          explanation:
            "The cache turns 20 computations into 4 and the timing shows the 5× speed-up directly; `cache_info` should report `hits=16, misses=4`. The trade-offs are the real lesson: staleness when the underlying data changes, memory growth because `maxsize=None` keeps every argument, and the requirement that arguments be hashable — which rules out lists and dicts."
        }
      ],
      quiz: [
        {
          question: "What two properties must every recursive function have?",
          options: [
            "A loop and a counter",
            "A base case and a subproblem that shrinks toward it",
            "A default argument and a docstring",
            "A cache and a depth limit"
          ],
          answer: 1,
          why:
            "Without a reachable base case the recursion never stops, and if the subproblem does not strictly shrink the base case is never reached even though it exists. Both failures look identical at runtime — a `RecursionError` — which is why you check them separately."
        },
        {
          question: "Why is `def f(n, memo={})` a bug for a memoised function?",
          options: [
            "Dicts cannot be used as caches",
            "The default dict is created once and shared between all calls",
            "Python copies the dict on every call, which is slow",
            "It makes the function non-recursive"
          ],
          answer: 1,
          why:
            "Default arguments are evaluated at definition time, so every call that omits `memo` gets the *same* dictionary. Results from one computation leak into another, which is both wrong and hard to debug. Use `memo=None` and allocate inside."
        }
      ],
      checklist: [
        "You can write a recursive function and name its base case out loud.",
        "You have seen naive fibonacci's call count explode and then collapse with a cache.",
        "You know why `setrecursionlimit` can crash the interpreter.",
        "You can spot the split / solve / combine shape in binary search and merge sort."
      ]
    },

    {
      id: "10.5",
      title: "Choosing the right tool",
      about: "Sets, dicts, deques and heaps — and when slow code is fine.",
      kind: "Workshop",
      minutes: 35,
      objectives: [
        "Choose between a list scan, set membership, dict lookup and sorted list plus `bisect`.",
        "Use `collections.deque` for queues and `heapq` for top-k problems.",
        "Recognise when an O(n²) solution is the correct engineering decision.",
        "Refactor a nested-loop function into a dictionary-based one."
      ],
      blocks: [
        {
          type: "p",
          text: "Most performance problems in ordinary Python are not algorithm problems at all — they are a list used where a set belongs, or a scan inside a loop that could have been a dictionary lookup. This lesson is the decision table."
        },
        {
          type: "table",
          head: ["Need", "Structure", "Lookup", "Notes"],
          rows: [
            ["Ordered sequence, index access", "`list`", "O(1) by index, O(n) by value", "Best general default"],
            ["Membership / dedupe", "`set`", "O(1) average", "Unordered; needs hashable items"],
            ["Key to value", "`dict`", "O(1) average", "Insertion-ordered since 3.7"],
            ["Sorted data, many queries", "`list` + `bisect`", "O(log n)", "Sort once, query often"],
            ["Append/pop at both ends", "`deque`", "O(1) both ends", "A list is O(n) at the front"],
            ["Always-smallest or largest", "`heapq`", "O(log n) push/pop", "Min-heap only; negate for max"]
          ]
        },
        {
          type: "code",
          caption: "structures.py",
          code:
`import time

data = list(range(500_000))

start = time.perf_counter()
print(499_999 in data)                     # list scan
print(f"list:  {time.perf_counter() - start:.4f}s")

as_set = set(data)
start = time.perf_counter()
print(499_999 in as_set)                   # hash lookup
print(f"set:   {time.perf_counter() - start:.6f}s")`
        },
        {
          type: "p",
          text: "The difference is three or four orders of magnitude, and it costs one line to fix. The cost is memory and order: a set holds one entry per distinct value and forgets insertion order, so convert only when membership is what you need."
        },
        { type: "h", text: "Two-sum: the canonical dict win" },
        {
          type: "code",
          caption: "two_sum.py",
          code:
`def two_sum_quadratic(numbers, target):
    for i in range(len(numbers)):
        for j in range(i + 1, len(numbers)):
            if numbers[i] + numbers[j] == target:
                return i, j
    return None


def two_sum_linear(numbers, target):
    seen = {}                       # value -> index
    for index, value in enumerate(numbers):
        need = target - value
        if need in seen:
            return seen[need], index
        seen[value] = index
    return None


values = [2, 7, 11, 15, 3, 6]
print(two_sum_quadratic(values, 9))     # (0, 1)
print(two_sum_linear(values, 9))        # (0, 1)`,
        },
        {
          type: "p",
          text: "The quadratic version re-examines pairs it has already ruled out. The linear version asks a different question at each element — \"have I already seen the number that completes this pair?\" — which a dictionary answers in constant time. Trading O(n²) for O(n) usually means finding the right question, not a cleverer loop."
        },
        {
          type: "callout",
          kind: "note",
          title: "Hashability is the price of a dict key",
          text:
            "Lists, dicts and sets cannot be keys or set members because they are mutable; tuples, strings, numbers and frozen dataclasses can. If you need a composite key, build a tuple: `seen[(user_id, day)] = True`."
        },
        { type: "h", text: "deque: queues that do not shift" },
        {
          type: "code",
          caption: "deque_demo.py",
          code:
`from collections import deque

queue = deque(["a", "b", "c"])
queue.append("d")            # right end
queue.appendleft("z")        # left end, O(1)
print(queue)                 # deque(['z', 'a', 'b', 'c', 'd'])
print(queue.popleft(), queue.pop())   # z d

# A list is the wrong structure for a queue: pop(0) is O(n)
# because every remaining element has to shift left.

# Sliding window over the last 3 readings
readings = deque(maxlen=3)
for value in [10, 12, 9, 15, 11]:
    readings.append(value)
    print(list(readings), sum(readings) / len(readings))`
        },
        {
          type: "p",
          text: "`maxlen` is the quietly excellent part: the deque drops the oldest element automatically, which is exactly a rolling average or a log buffer. For breadth-first search, `deque.popleft()` is the difference between O(V+E) and O(V²)."
        },
        { type: "h", text: "heapq: keep the top few" },
        {
          type: "code",
          caption: "heap_demo.py",
          code:
`import heapq

scores = [72, 95, 61, 88, 79, 95, 84]

print(heapq.nlargest(3, scores))     # [95, 95, 88]  -- O(n log k), no full sort
print(heapq.nsmallest(2, scores))    # [61, 72]

heap = []
for score in scores:
    heapq.heappush(heap, score)
print(heapq.heappop(heap))           # 61  -- always the smallest

# Max-heap by negating: cheapest trick in the book
maxheap = []
for score in scores[:3]:
    heapq.heappush(maxheap, -score)
print(-heapq.heappop(maxheap))       # 95`
        },
        {
          type: "p",
          text: "`nlargest(k, ...)` beats `sorted(...)[:k]` when `k` is small and `n` is large, because it never sorts the whole input. Use `heapq` when items arrive over time and you need the cheapest one available at each step — schedulers, Dijkstra, rate limiters."
        },
        { type: "h", text: "When O(n²) is the right answer" },
        {
          type: "list",
          items: [
            "**n is small.** A hundred items means 10,000 comparisons — microseconds. Clarity wins.",
            "**It runs once.** A migration script that takes two seconds needs no cleverness.",
            "**It is obviously correct.** A nested loop you can verify in ten seconds beats a hash trick you have to debug at midnight.",
            "**Readability is the requirement.** Code is read far more often than profiled."
          ]
        },
        {
          type: "callout",
          kind: "tip",
          title: "Optimise in this order",
          text:
            "Measure first (does it actually matter?), then remove repeated work (cache, hoist, batch), then change the algorithm (O(n²) to O(n log n)), and only then micro-optimise. Reversing that order is how people spend a day making a function 8% faster while a redundant database call sits two lines above it."
        }
      ],
      exercises: [
        {
          title: "Dedupe and preserve order",
          difficulty: 1,
          prompt:
            "Write `unique(items)` that removes duplicates and keeps first-seen order, in O(n). Then write `unique_sorted(items)` for the case where order does not matter, and explain the trade in a comment.",
          tasks: [
            "Use a set for membership and a list for output order.",
            "Test with numbers and with strings containing duplicates.",
            "Include a version using `dict.fromkeys` and check it agrees."
          ],
          hints: [
            "`dict.fromkeys(items)` keeps insertion order and removes duplicates in one call.",
            "`set(items)` alone loses order, which is the whole problem."
          ],
          solution:
`def unique(items):
    """O(n) time, O(n) space, preserves first-seen order."""
    seen = set()
    out = []
    for item in items:
        if item not in seen:
            seen.add(item)
            out.append(item)
    return out


def unique_sorted(items):
    """O(n) time, no order guarantee — cheaper when you only need the set."""
    return list(set(items))


data = ["b", "a", "b", "c", "a"]
print(unique(data))                    # ['b', 'a', 'c']
print(sorted(unique_sorted(data)))     # ['a', 'b', 'c']
print(list(dict.fromkeys(data)))       # ['b', 'a', 'c']

# unique():      O(n) time, O(n) memory, order kept.
# unique_sorted(): O(n) time, less memory in practice, order lost.
# dict.fromkeys(): shortest correct answer when order matters.`,
          explanation:
            "`set(items)` is the fastest dedupe but destroys order, which matters far more often than people expect — first-seen order is what users read. `dict.fromkeys` is the idiomatic one-liner because dictionaries preserve insertion order, but items must be hashable."
        },
        {
          title: "Two-sum in linear time",
          difficulty: 2,
          prompt:
            "Write `two_sum(numbers, target)` returning a pair of *values* (not indexes) that sum to target, in O(n). Include an O(n²) version, assert both agree on 1,000 random cases, and handle the no-solution case.",
          tasks: [
            "Store each value in a set and check `target - value` as you go.",
            "Return `None` if no pair exists.",
            "Explain why values are easier than indexes, and what you would need for indexes."
          ],
          hints: [
            "For values, a set is enough; for indexes you need the dict from the lesson.",
            "Watch the case where the target is double the current value."
          ],
          solution:
`import random


def two_sum_slow(numbers, target):
    for i in range(len(numbers)):
        for j in range(i + 1, len(numbers)):
            if numbers[i] + numbers[j] == target:
                return numbers[i], numbers[j]
    return None


def two_sum(numbers, target):
    seen = set()
    for value in numbers:
        need = target - value
        if need in seen:
            return need, value
        seen.add(value)
    return None


random.seed(0)
for _ in range(1_000):
    numbers = [random.randint(0, 50) for _ in range(20)]
    target = random.randint(0, 100)
    slow = two_sum_slow(numbers, target)
    fast = two_sum(numbers, target)

    # The two routines may find DIFFERENT valid pairs, so compare validity,
    # not equality: either both find nothing, or both find a real pair.
    assert (slow is None) == (fast is None), (numbers, target)
    if fast is not None:
        a, b = fast
        assert a + b == target
        assert a in numbers and b in numbers

print(two_sum([2, 7, 11, 15], 9))    # (2, 7)
print(two_sum([1, 2, 3], 100))       # None`,
          explanation:
            "The assertion loop is the important part, and it deliberately checks *validity* rather than equality: with duplicates in the list several pairs can sum to the target, and the two algorithms scan in different orders, so comparing results directly would fail on correct code. For *index* pairs you need the dict form, because a set forgets where each value was; and `seen.add` must come after the lookup or a value could pair with itself."
        },
        {
          title: "Top-k with heapq",
          difficulty: 2,
          prompt:
            "Given a list of 100,000 transaction amounts, report the five largest and five smallest without sorting the whole list. Time it against `sorted()` and explain when the heap wins.",
          tasks: [
            "Use `heapq.nlargest` and `heapq.nsmallest`.",
            "Compare timings with `sorted()` for k=5.",
            "State the complexity of each approach in a comment."
          ],
          hints: [
            "`nlargest(5, data)` is O(n log 5), effectively linear.",
            "`sorted(data)` is O(n log n) regardless of k."
          ],
          solution:
`import heapq
import random
import time

random.seed(1)
amounts = [round(random.uniform(1, 500), 2) for _ in range(100_000)]

start = time.perf_counter()
top5_heap = heapq.nlargest(5, amounts)
small5_heap = heapq.nsmallest(5, amounts)
heap_time = time.perf_counter() - start

start = time.perf_counter()
ordered = sorted(amounts)
top5_sort = ordered[-5:][::-1]
small5_sort = ordered[:5]
sort_time = time.perf_counter() - start

print(top5_heap == top5_sort, small5_heap == small5_sort)
print(f"heapq: {heap_time * 1000:.2f} ms   sorted: {sort_time * 1000:.2f} ms")

# heapq.nlargest(k, n) -> O(n log k); sorting -> O(n log n).
# The gap grows as k shrinks relative to n.`,
          explanation:
            "Both produce identical answers, so the choice is purely cost: `nlargest` keeps a k-sized heap and never materialises the sorted list. The heap's advantage disappears as k approaches n, at which point just sort — and note `sorted` returns ascending order, hence the `[::-1]`."
        },
        {
          title: "Refactor a slow report",
          difficulty: 3,
          prompt:
            "This report rescans a list for every order, making it O(n²). Rewrite it to O(n) with dictionaries, keep the printed output identical, and state which lines were doing the repeated work.",
          tasks: [
            "Build lookup dictionaries once, before the loop.",
            "Keep the output format and ordering exactly the same.",
            "Handle a customer with no orders without raising `KeyError`."
          ],
          hints: [
            "One pass over orders can build both `total per customer` and `order count per customer`.",
            "`dict.get(key, 0)` avoids the missing-key crash."
          ],
          starter:
`def report(orders, customers):
    for customer in customers:
        total = 0
        count = 0
        for order in orders:
            if order["customer_id"] == customer["id"]:
                total += order["amount"]
                count += 1
        print(f"{customer['name']}: {count} orders, total {total:.2f}")


orders = [
    {"customer_id": 1, "amount": 25.0},
    {"customer_id": 2, "amount": 10.5},
    {"customer_id": 1, "amount": 7.5},
    {"customer_id": 3, "amount": 99.0},
]
customers = [
    {"id": 1, "name": "Ada"},
    {"id": 2, "name": "Grace"},
    {"id": 3, "name": "Alan"},
    {"id": 4, "name": "Barbara"},
]
report(orders, customers)`,
          solution:
`from collections import defaultdict


def report(orders, customers):
    totals = defaultdict(float)
    counts = defaultdict(int)

    for order in orders:                 # one pass over the orders
        cid = order["customer_id"]
        totals[cid] += order["amount"]
        counts[cid] += 1

    for customer in customers:           # one pass over the customers
        total = totals.get(customer["id"], 0.0)
        count = counts.get(customer["id"], 0)
        print(f"{customer['name']}: {count} orders, total {total:.2f}")


orders = [
    {"customer_id": 1, "amount": 25.0},
    {"customer_id": 2, "amount": 10.5},
    {"customer_id": 1, "amount": 7.5},
    {"customer_id": 3, "amount": 99.0},
]
customers = [
    {"id": 1, "name": "Ada"},
    {"id": 2, "name": "Grace"},
    {"id": 3, "name": "Alan"},
    {"id": 4, "name": "Barbara"},
]
report(orders, customers)`,
          explanation:
            "The inner `for order in orders` is the repeated work: it rescans every order once per customer, which is O(customers × orders). Aggregating first inverts the loop nest into two linear passes. `defaultdict` plus `.get(..., 0)` keeps the no-orders customer printing `0 orders, total 0.00` instead of crashing — the detail most rewrites get wrong."
        }
      ],
      quiz: [
        {
          question: "You need to test whether 200,000 IDs are in a list of 200,000 IDs. What is the cheapest change?",
          options: [
            "Sort the list and use binary search",
            "Convert the list to a set once and use `in`",
            "Use `list.index()` in a try block",
            "Loop in reverse, since recent IDs are at the end"
          ],
          answer: 1,
          why:
            "One O(n) conversion buys O(1) membership for every subsequent check, so the total is O(n) rather than O(n²) overall. Sorting plus `bisect` also works but costs O(n log n) and only pays off if you need order; `index()` is still a linear scan with exception handling on top."
        },
        {
          question: "When is an O(n²) solution acceptable?",
          options: [
            "Never — always use the fastest algorithm",
            "When n is small or the code runs rarely, so the cost is unmeasurable",
            "Only inside functions with no return value",
            "Whenever you are using a list rather than a set"
          ],
          answer: 1,
          why:
            "Complexity describes growth, not absolute time. At n = 50 a quadratic loop is instant, and a clearer implementation you can verify is worth more than a hash trick. The mistake is failing to *notice* the growth before n becomes 50,000."
        }
      ],
      checklist: [
        "You can name the right structure for membership, key lookup, queue and top-k.",
        "You have replaced a list scan with a set and seen the timing difference.",
        "You know why `pop(0)` on a list is O(n) and what to use instead.",
        "You can say when you would deliberately leave an O(n²) loop alone."
      ]
    }
  ]
});
