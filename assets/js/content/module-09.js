/* Module 9 — OOP II: Inheritance, Composition & Design */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 9,
  slug: "oop-advanced",
  title: "OOP II: Inheritance, Composition & Design",
  tagline: "Share behaviour without copying it, and learn when an object should hold another object instead.",
  level: "Advanced",
  minutes: 195,
  summary:
    "Inheritance is the loudest feature in object-oriented programming and the one most often misused. This module teaches it properly, then teaches the alternatives that working programmers reach for more: duck typing, abstract interfaces, composition, and dependency injection. It closes by modelling a small domain end to end — the direct rehearsal for the capstone.",
  objectives: [
    "Subclass and override methods correctly, including calling `super().__init__`.",
    "Use abstract base classes to enforce an interface, and know when duck typing is enough.",
    "Refactor an inheritance tree into composition when the is-a claim is false.",
    "Implement `__len__`, `__getitem__`, `__iter__`, `__add__` and `__lt__` so your objects behave like built-ins.",
    "Design four or five collaborating classes from a written brief, with validation and an enum."
  ],
  lessons: [
    {
      id: "9.1",
      title: "Inheritance and super()",
      about: "Subclassing, overriding, extending, and the is-a test that keeps hierarchies honest.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Create a subclass that reuses and extends a parent's behaviour.",
        "Call `super().__init__` correctly and explain what it does.",
        "Decide between overriding a method and extending it.",
        "Recognise an is-a claim that is false in behaviour."
      ],
      blocks: [
        {
          type: "p",
          text: "Inheritance says: this class **is a** more specific version of that one, and it should behave the same way wherever the general one is accepted. A manager is an employee. A savings account is an account. If the sentence sounds wrong, the inheritance is wrong."
        },
        {
          type: "code",
          caption: "employees.py",
          code:
`class Employee:
    def __init__(self, name, salary):
        if salary < 0:
            raise ValueError("salary cannot be negative")
        self.name = name
        self.salary = salary

    def monthly_pay(self):
        return round(self.salary / 12, 2)

    def describe(self):
        return f"{self.name} ({self.salary:.0f}/yr)"


class Manager(Employee):
    def __init__(self, name, salary, team_size, bonus_rate=0.1):
        super().__init__(name, salary)          # let the parent validate
        self.team_size = team_size
        self.bonus_rate = bonus_rate

    def monthly_pay(self):
        base = super().monthly_pay()            # reuse, do not recalculate
        return round(base * (1 + self.bonus_rate), 2)

    def describe(self):
        return f"{super().describe()}, manages {self.team_size}"


e = Employee("Ada", 72000)
m = Manager("Grace", 90000, 4)
print(e.describe(), e.monthly_pay())
print(m.describe(), m.monthly_pay())`
        },
        {
          type: "p",
          text: "`super()` returns the parent as seen from this instance, so `super().__init__(name, salary)` runs the parent's validation and nothing else. If `Employee.__init__` later gains a new required attribute, `Manager` inherits the requirement automatically instead of silently missing it — that is the main reason to call `super()` rather than assigning the fields again."
        },
        {
          type: "table",
          head: ["Action", "How", "Effect"],
          rows: [
            ["Inherit", "do nothing in the subclass", "parent behaviour is used unchanged"],
            ["Extend", "call `super().method()` then add", "parent behaviour is kept and wrapped"],
            ["Override", "define the method without `super()`", "parent behaviour is replaced entirely"]
          ]
        },
        {
          type: "p",
          text: "Extending is usually the safer of the two, because the parent's guarantees survive. `Manager.monthly_pay` reuses `Employee.monthly_pay` and then adjusts it; if the parent ever changes how a monthly figure is derived, managers follow along."
        },
        {
          type: "p",
          text: "`super()` is not a synonym for \"the parent class\"; it means \"the next class in the method resolution order\". With single inheritance those are the same thing, so reading it as the parent is safe for now — the difference only appears with multiple inheritance, which is one more reason to keep hierarchies simple. The practical rule stands: use `super()` so you never name the parent twice and can rename it later without breaking children."
        },
        { type: "h", text: "Substitution: the real test" },
        {
          type: "code",
          caption: "payroll.py — imports the file above",
          code:
`from employees import Employee, Manager


def total_payroll(staff):
    return sum(person.monthly_pay() for person in staff)


staff = [Employee("Ada", 72000), Manager("Grace", 90000, 4), Employee("Alan", 60000)]
print(total_payroll(staff))          # 17200.0

for person in staff:
    print(f"{type(person).__name__:<9} {person.describe()}")

print(isinstance(staff[1], Employee))    # True
print(isinstance(staff[0], Manager))     # False`
        },
        {
          type: "p",
          text: "`total_payroll` knows nothing about `Manager`. It only requires a `monthly_pay` method, and every subclass provides one. That is polymorphism in its plainest form: the loop does not branch on type because each object answers the same question in its own way."
        },
        {
          type: "callout",
          kind: "warn",
          title: "The square-and-rectangle problem",
          text:
            "A square *is* a rectangle mathematically, but not behaviourally: `set_width` on a square must also change its height, which breaks any code written against `Rectangle`. This is the Liskov substitution principle in one example — a subclass must be usable anywhere the parent is, without surprises. When the sentence forces an exception, use composition instead (lesson 9.3)."
        },
        {
          type: "p",
          text: "Before writing `class B(A)`, ask three questions. Does `B` pass every behaviour test that `A` passes? Will `B` be used wherever `A` is accepted, with no special cases? Does `B` genuinely *have* the parent's data, rather than merely needing one of its methods? Two yeses and a maybe is usually the signal to compose instead."
        },
        {
          type: "code",
          caption: "square_trap.py",
          code:
`class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height


class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)

    def set_width(self, value):
        self.width = value
        self.height = value       # surprises every caller of set_width


sq = Square(3)
sq.set_width(5)
print(sq.area())      # 25 — a caller expecting 5 * 3 would be wrong`
        },
        { type: "h", text: "Extending through hooks" },
        {
          type: "p",
          text: "A base class can define an algorithm and let subclasses fill in the steps. This is the most valuable form of inheritance, because the subclasses cannot get the ordering wrong."
        },
        {
          type: "code",
          caption: "exporter.py",
          code:
`class Exporter:
    def export(self, rows):
        lines = [self.header()]
        lines.extend(self.format_row(row) for row in rows)
        return self.wrap(lines)

    def header(self):
        return "value"

    def format_row(self, row):
        raise NotImplementedError("subclasses must format rows")

    def wrap(self, lines):
        return "\\n".join(lines)


class CsvExporter(Exporter):
    def format_row(self, row):
        return ",".join(str(value) for value in row)


class ListExporter(Exporter):
    def format_row(self, row):
        return " | ".join(str(value) for value in row)

    def wrap(self, lines):
        return lines


print(CsvExporter().export([[1, 2], [3, 4]]))
print(ListExporter().export([[1, 2]]))`
        },
        {
          type: "p",
          text: "`export` is written once and never duplicated; each subclass supplies only the part that differs. `NotImplementedError` marks the required step — lesson 9.2 turns that convention into something Python enforces at construction time."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Keep hierarchies shallow",
          text:
            "Two levels are easy to reason about; four levels mean every method lives somewhere you have to hunt for, and `super()` chains become fragile. If you need a fourth level, the design usually wants composition plus a couple of small classes."
        },
        {
          type: "p",
          text: "One warning about the hook style: the base class now calls methods it does not implement, so reading `export` alone is not enough to understand the program — you have to know which subclass is running. That indirection is worth it at three or more subclasses; with two, a plain function taking a `format_row` callable is simpler and easier to follow."
        }
      ],
      exercises: [
        {
          title: "A manager is an employee",
          difficulty: 1,
          prompt:
            "Write `Employee` with `name` and `salary`, a `monthly_pay()` method, and a `describe()`. Then write `Manager(Employee)` that adds `team_size` and a 15% bonus, calling `super().__init__`.",
          tasks: [
            "Validate a negative salary in the parent only.",
            "`Manager.monthly_pay` must reuse the parent's calculation.",
            "Print both objects and show `isinstance(manager, Employee)` is `True`."
          ],
          hints: [
            "`super().__init__(name, salary)` before assigning the subclass's own fields.",
            "`super().monthly_pay() * 1.15` avoids duplicating the /12 logic."
          ],
          solution:
`class Employee:
    def __init__(self, name, salary):
        if salary < 0:
            raise ValueError("salary cannot be negative")
        self.name = name
        self.salary = salary

    def monthly_pay(self):
        return round(self.salary / 12, 2)

    def describe(self):
        return f"{self.name}: {self.salary:.0f}/yr"


class Manager(Employee):
    def __init__(self, name, salary, team_size):
        super().__init__(name, salary)
        self.team_size = team_size

    def monthly_pay(self):
        return round(super().monthly_pay() * 1.15, 2)

    def describe(self):
        return f"{super().describe()}, manages {self.team_size}"


e = Employee("Ada", 72000)
m = Manager("Grace", 90000, 4)
print(e.describe(), e.monthly_pay())
print(m.describe(), m.monthly_pay())
print(isinstance(m, Employee))`,
          explanation:
            "Reusing `super().monthly_pay()` means the division by twelve exists in one place only. If the company later moves to 26 pay periods, `Manager` needs no change. Note the validation stayed in the parent too — a subclass that re-validates the same field is how the two rules drift apart."
        },
        {
          title: "The subclass that forgot super()",
          difficulty: 2,
          prompt:
            "This subclass raises `AttributeError` because `name` was never set. Fix it without duplicating the parent's assignment logic, and explain in a comment why the parent's validation matters here.",
          tasks: [
            "Add exactly one line that fixes the missing attribute.",
            "Confirm invalid data is still rejected when constructing a `Manager`.",
            "Show that a negative salary raises before any object exists."
          ],
          hints: [
            "The parent has an `__init__` that sets `name` and `salary`.",
            "`super().__init__(name, salary)` must come before using `self.name`."
          ],
          starter:
`class Employee:
    def __init__(self, name, salary):
        if salary < 0:
            raise ValueError("salary cannot be negative")
        self.name = name
        self.salary = salary


class Manager(Employee):
    def __init__(self, name, salary, team_size):
        self.team_size = team_size

    def describe(self):
        return f"{self.name} manages {self.team_size}"


m = Manager("Grace", 90000, 4)
print(m.describe())`,
          solution:
`class Employee:
    def __init__(self, name, salary):
        if salary < 0:
            raise ValueError("salary cannot be negative")
        self.name = name
        self.salary = salary


class Manager(Employee):
    def __init__(self, name, salary, team_size):
        super().__init__(name, salary)   # without this, name/salary never exist
        self.team_size = team_size

    def describe(self):
        return f"{self.name} manages {self.team_size}"


m = Manager("Grace", 90000, 4)
print(m.describe())

try:
    Manager("Bad", -5, 1)
except ValueError as err:
    print(f"rejected: {err}")`,
          explanation:
            "A subclass that defines `__init__` replaces the parent's, so the parent's assignments never run unless you call `super().__init__`. That also removes the parent's validation — the second half of this exercise. The rule: if you override a constructor, your first statement is `super().__init__(...)`."
        },
        {
          title: "Pull the duplication up",
          difficulty: 2,
          prompt:
            "`CsvReport` and `JsonReport` repeat the same filename handling and header logic. Extract a base class with the shared parts, leaving each subclass only its own formatting.",
          tasks: [
            "The base should own `self.path` and the `save()` orchestration.",
            "Each subclass implements only `render(rows)`.",
            "A bad extension must be rejected once, in the base constructor."
          ],
          hints: [
            "`save` can call `self.render(rows)` without knowing which subclass it is in.",
            "Put the extension check in the base `__init__` and call `super().__init__` from both subclasses."
          ],
          starter:
`class CsvReport:
    def __init__(self, path):
        if not path.endswith(".csv"):
            raise ValueError("csv report needs a .csv path")
        self.path = path

    def render(self, rows):
        return "\\n".join(",".join(str(v) for v in row) for row in rows)

    def save(self, rows):
        text = self.render(rows)
        print(f"writing {len(text)} chars to {self.path}")
        return text


class JsonReport:
    def __init__(self, path):
        if not path.endswith(".json"):
            raise ValueError("json report needs a .json path")
        self.path = path

    def render(self, rows):
        import json
        return json.dumps(rows)

    def save(self, rows):
        text = self.render(rows)
        print(f"writing {len(text)} chars to {self.path}")
        return text`,
          solution:
`class Report:
    extension = ""

    def __init__(self, path):
        if not path.endswith(self.extension):
            raise ValueError(f"{type(self).__name__} needs a {self.extension} path")
        self.path = path

    def render(self, rows):
        raise NotImplementedError("subclasses implement render")

    def save(self, rows):
        text = self.render(rows)
        print(f"writing {len(text)} chars to {self.path}")
        return text


class CsvReport(Report):
    extension = ".csv"

    def render(self, rows):
        return "\\n".join(",".join(str(v) for v in row) for row in rows)


class JsonReport(Report):
    extension = ".json"

    def render(self, rows):
        import json
        return json.dumps(rows)


print(CsvReport("out.csv").save([[1, 2], [3, 4]]))
print(JsonReport("out.json").save([[1, 2]]))

try:
    JsonReport("out.csv")
except ValueError as err:
    print(f"rejected: {err}")`,
          explanation:
            "The base class now owns the template: validate the path, render, then write. Subclasses supply a class attribute and one method, and cannot accidentally skip the validation. This is the template-method shape from the lesson, and `type(self).__name__` makes the error message name the actual class."
        },
        {
          title: "Design a payment hierarchy",
          difficulty: 3,
          prompt:
            "Create `Payment` with `amount`, a `fee()` method and `net()`. Add `CardPayment` (2.9% + 0.30) and `BankTransfer` (flat 0.50, but 0 fee above 500). Write a loop over a mixed list reporting each payment's fee and total fees.",
          tasks: [
            "`net()` belongs in the base and must call `self.fee()`.",
            "Override `fee()` only — not `net()` — in each subclass.",
            "Reject a non-positive amount once, in the base constructor.",
            "Add a short comment saying why a class per currency would be a mistake here."
          ],
          hints: [
            "Fees must be rounded at the end, not at each step.",
            "`round(amount * 0.029 + 0.30, 2)` for cards; a conditional expression for transfers."
          ],
          solution:
`class Payment:
    def __init__(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.amount = round(float(amount), 2)

    def fee(self):
        raise NotImplementedError("subclasses implement fee")

    def net(self):
        # defined once: every payment subtracts its own fee from the gross
        return round(self.amount - self.fee(), 2)

    def describe(self):
        return f"{type(self).__name__:<13} gross {self.amount:>8.2f} fee {self.fee():>6.2f} net {self.net():>8.2f}"


class CardPayment(Payment):
    def fee(self):
        return round(self.amount * 0.029 + 0.30, 2)


class BankTransfer(Payment):
    def fee(self):
        # flat 50 cents, waived for large transfers
        return 0.0 if self.amount > 500 else 0.50


# A class per currency would multiply every payment type for one field.
# Currency belongs as an attribute (or a Money value object), not a subclass.
payments = [CardPayment(120.0), BankTransfer(120.0), BankTransfer(900.0), CardPayment(9.99)]
for payment in payments:
    print(payment.describe())
print(f"total fees: {sum(p.fee() for p in payments):.2f}")`,
          explanation:
            "Defining `net()` once in the base is the whole point: subclasses override a narrow hook and cannot disagree about what net means. The currency comment is the design judgement being tested — inheritance is for behaviour that differs, not for every attribute that varies."
        }
      ],
      quiz: [
        {
          question: "A subclass defines `__init__` but never calls `super().__init__()`. What is the likely outcome?",
          options: [
            "Python calls the parent constructor automatically",
            "The parent's attributes are missing and the parent's validation never runs",
            "The subclass cannot be instantiated at all",
            "Only the parent's attributes exist, not the subclass's"
          ],
          answer: 1,
          why:
            "Defining `__init__` replaces the inherited one entirely. Python does not chain constructors for you, so the parent's assignments and validation are skipped until you call `super().__init__(...)` yourself."
        },
        {
          question: "Why is `Square(Rectangle)` a poor subclass when `set_width` exists?",
          options: [
            "Because a square has fewer attributes",
            "Because overriding `set_width` to change both sides breaks callers' expectations of `Rectangle`",
            "Because Python does not allow overriding setters",
            "Because `area` would be calculated incorrectly"
          ],
          answer: 1,
          why:
            "Substitution means code written for `Rectangle` must keep working, and code doing `r.set_width(5)` expects the height to stay put. A square cannot honour that contract, so the is-a claim is false in behaviour. Composition — a `Square` that holds its side length — avoids the contradiction."
        }
      ],
      checklist: [
        "Every subclass constructor you write begins with `super().__init__(...)`.",
        "You can name the difference between extending and overriding a method.",
        "You have spotted at least one false is-a relationship in your own code.",
        "You can explain what `isinstance` does across a hierarchy."
      ]
    },

    {
      id: "9.2",
      title: "Polymorphism and abstract base classes",
      about: "Duck typing is the default; ABCs make the contract explicit when it matters.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Write code that works with any object providing the right methods.",
        "Use `abc.ABC` and `@abstractmethod` to enforce an interface.",
        "Choose between duck typing, an ABC, and `NotImplementedError`.",
        "Remove `isinstance` branching by pushing behaviour into the objects."
      ],
      blocks: [
        {
          type: "p",
          text: "Python's polymorphism does not require a common ancestor. If an object has the method you call, it works — the phrase is *duck typing*: if it walks like a duck and quacks like a duck, treat it as one. No interface declaration, no cast."
        },
        {
          type: "code",
          caption: "duck.py",
          code:
`class Circle:
    def __init__(self, r):
        self.r = r

    def area(self):
        return 3.14159 * self.r ** 2


class Rect:
    def __init__(self, w, h):
        self.w = w
        self.h = h

    def area(self):
        return self.w * self.h


class Blob:                     # nothing in common with the others
    def __init__(self, squares):
        self.squares = squares

    def area(self):
        return self.squares


def total_area(shapes):
    return round(sum(s.area() for s in shapes), 2)


print(total_area([Circle(2), Rect(3, 4), Blob(5)]))`
        },
        {
          type: "p",
          text: "`total_area` never asks what type it received. That is a strength — you can pass a test double, a wrapper, or a class written years later — and a weakness, because a typo shows up only when the line runs. The trade-off is explicit."
        },
        {
          type: "p",
          text: "Duck typing is not a loophole, it is a design stance: the interface is a set of method names documented in prose rather than enforced by a base class. The cost is that a rename cannot be caught statically; the benefit is that anything can participate — a database row wrapper, a mock in a test, a proxy that logs calls."
        },
        {
          type: "code",
          caption: "boundary.py",
          code:
`class ApiUser:
    def __init__(self, name):
        self.name = name

    def describe(self):
        return f"user {self.name}"


class DbRow:
    def __init__(self, row):
        self.row = row

    def describe(self):
        return f"row {self.row['id']}"


def describe_all(items):
    return [item.describe() for item in items]


print(describe_all([ApiUser("Ada"), DbRow({"id": 7})]))


def parse_item(raw):
    # isinstance is fine at a boundary, where the shape is unknown
    if isinstance(raw, dict):
        return DbRow(raw)
    return ApiUser(raw)


print(parse_item({"id": 9}).describe())
print(parse_item("Grace").describe())`
        },
        {
          type: "p",
          text: "Note where `isinstance` is acceptable here: at the boundary, converting untrusted input into one of your own types. Inside the program, once everything is a domain object, branching on type is a sign that a method should be doing the work instead."
        },
        { type: "h", text: "Making the contract explicit with ABCs" },
        {
          type: "p",
          text: "When you are the one publishing the base class, `abc` turns a convention into a rule: an abstract method cannot be left unimplemented, and the base itself cannot be instantiated."
        },
        {
          type: "code",
          caption: "shapes.py",
          code:
`from abc import ABC, abstractmethod


class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

    @abstractmethod
    def perimeter(self):
        ...

    def describe(self):
        return f"{type(self).__name__}: area {self.area():.2f}, perimeter {self.perimeter():.2f}"


class Circle(Shape):
    def __init__(self, r):
        self.r = r

    def area(self):
        return 3.14159 * self.r ** 2

    def perimeter(self):
        return 2 * 3.14159 * self.r


class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2


print(Circle(2).describe())

try:
    Square(3)
except TypeError as err:
    print(f"blocked: {err}")

try:
    Shape()
except TypeError as err:
    print(f"blocked: {err}")`
        },
        {
          type: "p",
          text: "Note the failure point: `Square(3)` raises at construction, not three hundred lines later when `perimeter()` is called. Failing early is the entire benefit. `describe` is concrete, written once, and calls the abstract methods it can rely on existing."
        },
        {
          type: "table",
          head: ["Approach", "Fails when", "Use when"],
          rows: [
            ["Duck typing", "the missing method is first called", "you consume objects others define; tests and adapters"],
            ["`ABC` + `@abstractmethod`", "at instantiation of an incomplete subclass", "you own the base class and expect subclasses"],
            ["`NotImplementedError`", "when the method is called", "small internal hierarchies, or a temporary placeholder"],
            ["`typing.Protocol`", "in a type checker, never at runtime", "static analysis without runtime coupling"]
          ]
        },
        {
          type: "callout",
          kind: "tip",
          title: "An ABC is a promise about the future",
          text:
            "Adding an abstract method to a published base class breaks every existing subclass — that is the cost of the guarantee. For a base used in one codebase, `NotImplementedError` is often enough. Reach for `abc` when you want the guarantee and control the subclasses."
        },
        {
          type: "p",
          text: "A practical default follows from that: write duck-typed consumer code — functions that simply call the methods they need — and define an ABC only for the base class you publish. The loose end stays flexible, the strict end stays honest, and neither decision leaks into code that only wanted to sum some areas."
        },
        { type: "h", text: "Stop branching on type" },
        {
          type: "p",
          text: "The classic misuse of inheritance is a base class plus a chain of `isinstance` checks. Each new subclass forces an edit in the dispatcher, which is the opposite of what polymorphism is for."
        },
        {
          type: "code",
          caption: "before_after.py",
          code:
`# Before: every new employee type edits this function
def monthly_pay(person):
    if isinstance(person, Manager):
        return person.salary / 12 * 1.15
    if isinstance(person, Contractor):
        return person.hourly * person.hours
    return person.salary / 12


# After: the object answers for itself
def total_payroll(staff):
    return sum(person.monthly_pay() for person in staff)`
        },
        {
          type: "p",
          text: "The second version has no branch, no import of the subclasses, and no edit when a new kind of staff member appears. The cost is that the behaviour is spread across classes rather than visible in one place — usually a trade worth making, because behaviour belongs next to the data it uses."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "An abstract class with no abstract methods is just a base class",
          text:
            "If every method has a body, `ABC` adds nothing except the inability to instantiate it. That is occasionally useful, but do not expect the `abstractmethod` decorator to be enforced anywhere except on the decorated methods themselves."
        }
      ],
      exercises: [
        {
          title: "One loop, two pay types",
          difficulty: 1,
          prompt:
            "Write `Salaried` (annual salary, monthly pay = salary / 12) and `Hourly` (rate and hours per month), both with `monthly_pay()` and `describe()`. Loop over a mixed list and print a payroll total without any `isinstance`.",
          tasks: [
            "No `if` on types anywhere in the loop.",
            "Each class validates its own numbers in `__init__`.",
            "Print a total for the month."
          ],
          hints: [
            "The loop should only call `monthly_pay()` and `describe()`.",
            "Rounding belongs in the method that computes the figure."
          ],
          solution:
`class Salaried:
    def __init__(self, name, salary):
        if salary < 0:
            raise ValueError("salary cannot be negative")
        self.name = name
        self.salary = salary

    def monthly_pay(self):
        return round(self.salary / 12, 2)

    def describe(self):
        return f"{self.name:<8} salaried {self.monthly_pay():>9.2f}"


class Hourly:
    def __init__(self, name, rate, hours):
        if rate < 0 or hours < 0:
            raise ValueError("rate and hours must be non-negative")
        self.name = name
        self.rate = rate
        self.hours = hours

    def monthly_pay(self):
        return round(self.rate * self.hours, 2)

    def describe(self):
        return f"{self.name:<8} hourly   {self.monthly_pay():>9.2f}"


staff = [Salaried("Ada", 72000), Hourly("Alan", 22.5, 140), Salaried("Grace", 90000)]
for person in staff:
    print(person.describe())
print(f"total: {sum(p.monthly_pay() for p in staff):.2f}")`,
          explanation:
            "The two classes share no ancestor and do not need one — they agree on a method name. This is duck typing doing real work: adding a `Commissioned` class tomorrow requires no edit to the loop. If you later need a guarantee, promote the shared shape into an ABC."
        },
        {
          title: "Turn a silent base into an ABC",
          difficulty: 2,
          prompt:
            "This base returns 0 for `area`, so a subclass that forgets to implement it produces wrong totals instead of an error. Convert it to an abstract base class so an incomplete subclass cannot be instantiated.",
          tasks: [
            "Import `ABC` and `abstractmethod` from `abc`.",
            "Mark `area` abstract and delete the misleading `return 0`.",
            "Show the `TypeError` for an incomplete subclass, then implement it properly."
          ],
          hints: [
            "Subclass `ABC` or use `metaclass=ABCMeta`; subclassing `ABC` is simpler.",
            "A method body of `...` is conventional for abstract methods."
          ],
          starter:
`class Shape:
    def area(self):
        return 0

    def describe(self):
        return f"area {self.area()}"


class Circle(Shape):
    def __init__(self, r):
        self.r = r


print(Circle(2).describe())`,
          solution:
`from abc import ABC, abstractmethod


class Shape(ABC):
    @abstractmethod
    def area(self):
        """Return the shape's area in square units."""

    def describe(self):
        return f"area {self.area():.2f}"


class Circle(Shape):
    def __init__(self, r):
        self.r = r

    def area(self):
        return 3.14159 * self.r ** 2


class Triangle(Shape):
    def __init__(self, base, height):
        self.base = base
        self.height = height


print(Circle(2).describe())

try:
    Triangle(3, 4)
except TypeError as err:
    print(f"blocked: {err}")`,
          explanation:
            "Returning 0 is worse than raising, because the wrong answer flows onward silently — a total of zero looks like a data problem, not a missing method. The ABC moves the failure to construction time, where the traceback points at the class that is incomplete rather than at the arithmetic that used it."
        },
        {
          title: "Accept anything with .area()",
          difficulty: 2,
          prompt:
            "Write `total_area(shapes)` that works with a `Circle`, a `Rect`, and a class you define that does not inherit from anything. Then add a guard that raises a clear `TypeError` when an item lacks an `area` method.",
          tasks: [
            "Use `getattr` or `hasattr` for the guard, or rely on the natural `AttributeError`.",
            "Return the total rounded to two decimals.",
            "Show the error message for a `str` passed by mistake."
          ],
          hints: [
            "`hasattr(item, \"area\")` is enough; you do not need `callable` for this exercise.",
            "Name the offending type in the error message using `type(item).__name__`."
          ],
          solution:
`class Circle:
    def __init__(self, r):
        self.r = r

    def area(self):
        return 3.14159 * self.r ** 2


class Rect:
    def __init__(self, w, h):
        self.w = w
        self.h = h

    def area(self):
        return self.w * self.h


class Polygon:                     # unrelated to the other two
    def __init__(self, sides):
        self.sides = sides

    def area(self):
        return self.sides * 1.5


def total_area(shapes):
    for item in shapes:
        if not hasattr(item, "area"):
            raise TypeError(f"{type(item).__name__} has no area()")
    return round(sum(item.area() for item in shapes), 2)


print(total_area([Circle(2), Rect(3, 4), Polygon(6)]))

try:
    total_area([Circle(1), "not a shape"])
except TypeError as err:
    print(f"rejected: {err}")`,
          explanation:
            "The guard converts a confusing `AttributeError` inside a generator into a message that names the problem — worth doing in library code, optional in a script. Checking `hasattr` up front also avoids the halfway-through failure that a lazy generator would otherwise produce on a large list."
        },
        {
          title: "A pluggable exporter registry",
          difficulty: 3,
          prompt:
            "Build an abstract `Exporter` with an abstract `render(rows)` and a concrete `export(rows)` that returns a string. Implement `CsvExporter` and `JsonExporter`, then select one by name through a registry dictionary with no `if`/`elif` chain.",
          tasks: [
            "`export` must be implemented once in the base.",
            "The registry maps `\"csv\"` and `\"json\"` to classes, not instances.",
            "An unknown format must raise `KeyError` with the available options listed."
          ],
          hints: [
            "Store classes: `{\"csv\": CsvExporter, \"json\": JsonExporter}` and instantiate on use.",
            "`\", \".join(sorted(REGISTRY))` builds the list of valid keys."
          ],
          solution:
`import json
from abc import ABC, abstractmethod


class Exporter(ABC):
    @abstractmethod
    def render(self, rows):
        """Return the rows serialised as text."""

    def export(self, rows):
        return self.render(rows)


class CsvExporter(Exporter):
    def render(self, rows):
        return "\\n".join(",".join(str(v) for v in row) for row in rows)


class JsonExporter(Exporter):
    def render(self, rows):
        return json.dumps(rows, indent=2)


REGISTRY = {"csv": CsvExporter, "json": JsonExporter}


def export(rows, fmt):
    try:
        exporter_class = REGISTRY[fmt]
    except KeyError:
        options = ", ".join(sorted(REGISTRY))
        raise KeyError(f"unknown format {fmt!r}; choose from {options}") from None
    return exporter_class().export(rows)


rows = [[1, "Ada"], [2, "Grace"]]
print(export(rows, "csv"))
print(export(rows, "json"))

try:
    export(rows, "xml")
except KeyError as err:
    print(f"rejected: {err}")`,
          explanation:
            "The registry is the open/closed idea in miniature: a new format means one new class and one dictionary entry, with no existing code edited. `raise ... from None` hides the original `KeyError` from the lookup, replacing it with a message that tells the user what to do — a small but real usability decision."
        }
      ],
      quiz: [
        {
          question: "What does `@abstractmethod` actually prevent?",
          options: [
            "The method being overridden",
            "Instantiating a subclass that has not implemented it",
            "Calling the method on an instance",
            "Importing the module"
          ],
          answer: 1,
          why:
            "The check happens when the class is instantiated, which is why you get a `TypeError` rather than a silent wrong answer later. It does not stop overriding — overriding is the point — and it has no effect on a subclass that supplies the method."
        },
        {
          question: "When is duck typing the better choice over an ABC?",
          options: [
            "When you want subclasses to be forced to implement methods",
            "When you consume objects you do not define, such as test doubles or third-party classes",
            "When you need `isinstance` checks to work",
            "When performance matters"
          ],
          answer: 1,
          why:
            "An ABC requires the object to inherit from your base, which you cannot demand of someone else's class or a simple fake. Duck typing lets any object with the right method participate. The trade-off is that mistakes surface at call time instead of construction."
        }
      ],
      checklist: [
        "You can write a function that accepts any object with a given method.",
        "You know the difference between an ABC and `NotImplementedError`.",
        "You have replaced an `isinstance` chain with a method call.",
        "You can name the cost of adding a method to a published ABC."
      ]
    },

    {
      id: "9.3",
      title: "Composition over inheritance",
      about: "Has-a beats is-a more often than object-oriented tutorials admit.",
      kind: "Workshop",
      minutes: 40,
      objectives: [
        "Distinguish has-a from is-a and choose accordingly.",
        "Delegate behaviour to a contained object instead of inheriting it.",
        "Refactor an inheritance tree into composition.",
        "Inject a collaborator so a class can be configured or tested."
      ],
      blocks: [
        {
          type: "p",
          text: "Inheritance says *is a*. Composition says *has a* and forwards work to it. A car is not an engine; a car has one. Getting this wrong produces hierarchies where a subclass inherits twenty methods it does not want and cannot refuse."
        },
        {
          type: "code",
          caption: "car.py",
          code:
`class Engine:
    def __init__(self, horsepower, fuel):
        self.horsepower = horsepower
        self.fuel = fuel
        self.running = False

    def start(self):
        self.running = True
        return f"{self.fuel} engine ({self.horsepower} hp) started"

    def stop(self):
        self.running = False
        return "engine stopped"


class Wheel:
    def __init__(self, size):
        self.size = size

    def describe(self):
        return f"{self.size}in wheel"


class Car:
    def __init__(self, model, engine):
        self.model = model
        self.engine = engine                 # has-a
        self.wheels = [Wheel(17) for _ in range(4)]

    def start(self):
        return f"{self.model}: {self.engine.start()}"      # delegation

    def describe(self):
        sizes = {wheel.size for wheel in self.wheels}
        return f"{self.model}, {self.engine.horsepower} hp, wheels {sorted(sizes)}"


car = Car("Hatchback", Engine(120, "petrol"))
print(car.start())
print(car.describe())
print(len(car.wheels))`
        },
        {
          type: "p",
          text: "`Car.start` does not reimplement starting; it delegates and adds context. That one-line method is the difference between composition and a pile of objects — without delegation the caller has to know that `car.engine.start()` is the real API, and the abstraction leaks."
        },
        { type: "h", text: "Refactoring a wrong hierarchy" },
        {
          type: "p",
          text: "Here is the shape of a hierarchy that has gone wrong: a subclass that needs one feature of its parent and inherits all the rest, plus a constructor that has to accept arguments it will never use."
        },
        {
          type: "code",
          caption: "before.py",
          code:
`class FileStore:
    def __init__(self, path, mode="r", encoding="utf-8", compress=False):
        self.path = path
        self.mode = mode
        self.encoding = encoding
        self.compress = compress

    def read(self):
        return f"reading {self.path}"

    def write(self, text):
        return f"writing {len(text)} chars to {self.path}"

    def rotate(self):
        return "rotating log files"


class AuditLog(FileStore):          # an audit log is not a file store
    def __init__(self, path):
        super().__init__(path, mode="a", encoding="utf-8", compress=False)
        self.entries = []

    def record(self, message):
        self.entries.append(message)
        return self.write(message)


log = AuditLog("audit.log")
log.rotate()          # inherited, meaningless, and now part of the API`
        },
        {
          type: "p",
          text: "`AuditLog` inherits `rotate`, which makes no sense for it, and its constructor must supply three arguments it does not care about. Composition fixes both: the log holds a store and decides which operations to expose."
        },
        {
          type: "code",
          caption: "after.py",
          code:
`class FileStore:
    def __init__(self, path, mode="r", encoding="utf-8"):
        self.path = path
        self.mode = mode
        self.encoding = encoding

    def write(self, text):
        return f"writing {len(text)} chars to {self.path}"

    def rotate(self):
        return "rotating log files"


class AuditLog:
    def __init__(self, path, store=None):
        self.store = store or FileStore(path, mode="a")
        self.entries = []

    def record(self, message):
        self.entries.append(message)
        return self.store.write(message)

    def __len__(self):
        return len(self.entries)


log = AuditLog("audit.log")
log.record("login")
print(len(log))       # 1

try:
    log.rotate()
except AttributeError as err:
    print(f"not part of the API: {err}")`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Inheritance publishes the parent's whole surface",
          text:
            "Every public method of a superclass becomes part of the subclass's API forever. Removing one later is a breaking change, even if nobody uses it. Composition lets you expose exactly the operations that make sense, which is why it is the safer default."
        },
        {
          type: "p",
          text: "There is a quieter benefit: composition is testable in isolation. A `Report` holding a formatter can be checked with a formatter that returns a fixed string — no filesystem, no subclassing, no inherited constructor. It is also the reason module 12 puts the database behind a repository: the service can be tested with a fake that never touches SQL."
        },
        { type: "h", text: "Injecting the collaborator" },
        {
          type: "p",
          text: "The `store=None` parameter above is dependency injection in its simplest form: the class accepts the object it works with instead of constructing a fixed one. It makes the class configurable and, more importantly, testable without touching the filesystem."
        },
        {
          type: "code",
          caption: "policies.py",
          code:
`class NoDiscount:
    def apply(self, amount):
        return amount


class PercentDiscount:
    def __init__(self, rate):
        self.rate = rate

    def apply(self, amount):
        return round(amount * (1 - self.rate), 2)


class Order:
    def __init__(self, items, discount=None):
        self.items = list(items)
        self.discount = discount or NoDiscount()

    def total(self):
        return self.discount.apply(sum(self.items))


print(Order([10.0, 5.0]).total())                        # 15.0
print(Order([10.0, 5.0], PercentDiscount(0.2)).total())  # 12.0


class FakeDiscount:                    # a test double, no inheritance needed
    def apply(self, amount):
        return 1.0


print(Order([99.0], FakeDiscount()).total())             # 1.0`
        },
        {
          type: "p",
          text: "The policy object satisfies the same informal interface as the real one, so it slots straight in. This is where duck typing and composition reinforce each other: no base class, no registration, just an object with the right method."
        },
        {
          type: "list",
          items: [
            "You write `super().__init__(...)` with arguments the subclass never uses.",
            "The subclass needs one method and inherits ten it will never call.",
            "You want to combine two behaviours that have no is-a relationship at all.",
            "You cannot test the subclass without constructing the parent's dependencies."
          ]
        },
        {
          type: "p",
          text: "The opposite failure exists too: composition applied to everything, so a `Person` holds an `Address` that holds a `Street` that holds a `Postcode`. Objects should be as small as their rules require and no smaller — a value object that exists only to wrap one string is indirection with no payoff."
        },
        {
          type: "callout",
          kind: "note",
          title: "Mixins in three sentences",
          text:
            "A mixin is a small class holding one reusable behaviour, combined through multiple inheritance as `class Thing(LoggingMixin, Base)`. It is useful when the behaviour is genuinely orthogonal (serialisation, comparison, logging) and hostile when it carries state or expects a specific parent. If you cannot explain the mixin's contract in one line, write a helper object instead."
        }
      ],
      exercises: [
        {
          title: "A car has an engine",
          difficulty: 1,
          prompt:
            "Build `Engine` with `start()` and `stop()`, and `Car` that holds an engine plus four wheels. `Car.start()` must delegate to the engine and include the model name.",
          tasks: [
            "`Car` must not inherit from `Engine`.",
            "`Wheel` needs only a `size` and a `describe()`.",
            "Print the start message, stop the car, and count the wheels with `len()`."
          ],
          hints: [
            "Pass an `Engine` instance into `Car.__init__`.",
            "`[Wheel(17) for _ in range(4)]` builds the four wheels."
          ],
          solution:
`class Engine:
    def __init__(self, horsepower):
        self.horsepower = horsepower
        self.running = False

    def start(self):
        self.running = True
        return f"{self.horsepower} hp engine started"

    def stop(self):
        self.running = False
        return "engine stopped"


class Wheel:
    def __init__(self, size):
        self.size = size

    def describe(self):
        return f"{self.size}in wheel"


class Car:
    def __init__(self, model, engine):
        self.model = model
        self.engine = engine
        self.wheels = [Wheel(17) for _ in range(4)]

    def start(self):
        return f"{self.model}: {self.engine.start()}"

    def stop(self):
        return f"{self.model}: {self.engine.stop()}"

    def describe(self):
        return f"{self.model} on {', '.join(w.describe() for w in self.wheels)}"


car = Car("Hatchback", Engine(120))
print(car.start())
print(car.stop())
print(car.describe())
print(len(car.wheels))`,
          explanation:
            "`Car.stop()` delegating in one line is what keeps the abstraction honest — a caller never has to know that an engine exists. If `Engine` later gains a `hybrid` flag, `Car` needs no change, which is exactly what inheritance would not give you here."
        },
        {
          title: "Break up the wrong inheritance",
          difficulty: 2,
          prompt:
            "`Report` inherits `CsvFile` only to reuse its writing, and now exposes file rotation. Refactor to composition: `Report` holds a formatter and writes through a store, exposing only `render` and `save`.",
          tasks: [
            "No inheritance between `Report` and `CsvFile`.",
            "The formatter must be swappable without editing `Report`.",
            "`Report` must not expose `rotate`."
          ],
          hints: [
            "Accept a formatter and a store as constructor arguments with sensible defaults.",
            "Delegation is one line: `return self.store.write(...)`."
          ],
          starter:
`class CsvFile:
    def __init__(self, path):
        self.path = path

    def write(self, text):
        return f"writing {len(text)} chars to {self.path}"

    def rotate(self):
        return "rotating"


class Report(CsvFile):
    def __init__(self, path, rows):
        super().__init__(path)
        self.rows = rows

    def render(self):
        return "\\n".join(",".join(str(v) for v in row) for row in self.rows)

    def save(self):
        return self.write(self.render())


r = Report("out.csv", [[1, 2]])
print(r.save())
print(r.rotate())`,
          solution:
`class FileStore:
    def __init__(self, path):
        self.path = path

    def write(self, text):
        return f"writing {len(text)} chars to {self.path}"

    def rotate(self):
        return "rotating"


class CsvFormatter:
    def render(self, rows):
        return "\\n".join(",".join(str(v) for v in row) for row in rows)


class Report:
    def __init__(self, path, rows, formatter=None, store=None):
        self.rows = rows
        self.formatter = formatter or CsvFormatter()
        self.store = store or FileStore(path)

    def render(self):
        return self.formatter.render(self.rows)

    def save(self):
        return self.store.write(self.render())


r = Report("out.csv", [[1, 2], [3, 4]])
print(r.save())

try:
    r.rotate()
except AttributeError as err:
    print(f"not part of the API: {err}")`,
          explanation:
            "The report no longer claims to be a file, so `rotate` is gone from its surface — that removal is the point of the refactor, not a side effect. Both collaborators are injected, which means a test can pass a formatter that returns a fixed string and a store that records calls."
        },
        {
          title: "Inject the discount policy",
          difficulty: 2,
          prompt:
            "Write `Order` that takes a list of item prices and an optional discount policy object with an `apply(amount)` method. Provide `NoDiscount` and `PercentDiscount`, and a test double returning a fixed value.",
          tasks: [
            "Default to `NoDiscount` when none is supplied.",
            "`total()` must not contain any `if` about discount types.",
            "Show three orders producing three different totals."
          ],
          hints: [
            "`self.discount = discount or NoDiscount()` keeps the constructor simple.",
            "The fake only needs an `apply` method — no base class."
          ],
          solution:
`class NoDiscount:
    def apply(self, amount):
        return amount


class PercentDiscount:
    def __init__(self, rate):
        if not 0 <= rate < 1:
            raise ValueError("rate must be between 0 and 1")
        self.rate = rate

    def apply(self, amount):
        return round(amount * (1 - self.rate), 2)


class FakeDiscount:
    def apply(self, amount):
        return 1.0


class Order:
    def __init__(self, items, discount=None):
        self.items = list(items)
        self.discount = discount or NoDiscount()

    def total(self):
        return self.discount.apply(sum(self.items))


print(Order([10.0, 5.0]).total())
print(Order([10.0, 5.0], PercentDiscount(0.2)).total())
print(Order([99.0], FakeDiscount()).total())`,
          explanation:
            "The policy is a strategy: the algorithm varies, the call site does not. Validating `rate` in the policy rather than the order keeps each object responsible for its own invariants. The fake doubles as documentation of the smallest possible interface."
        },
        {
          title: "Assemble a computer",
          difficulty: 3,
          prompt:
            "Build `CPU`, `Memory` and `Disk` parts, each with `name`, `price` and a `spec()` line. Then `Computer` holds a list of parts, computes the total price, renders a spec sheet, and can swap a part of a given type.",
          tasks: [
            "`Computer` must not inherit from any part.",
            "`total()` sums prices; `spec_sheet()` returns aligned text.",
            "`replace_part(part_type, new_part)` must refuse a mismatched type with `TypeError`.",
            "Swap the disk and show the total changes."
          ],
          hints: [
            "Give each part class a shared `Part` base only if it helps formatting — or rely on duck typing.",
            "`isinstance(new_part, part_type)` where `part_type` is a class is the check you want."
          ],
          solution:
`class CPU:
    def __init__(self, name, price, cores):
        self.name = name
        self.price = price
        self.cores = cores

    def spec(self):
        return f"{self.name:<18} {self.cores} cores  {self.price:>8.2f}"


class Memory:
    def __init__(self, name, price, gb):
        self.name = name
        self.price = price
        self.gb = gb

    def spec(self):
        return f"{self.name:<18} {self.gb} GB     {self.price:>8.2f}"


class Disk:
    def __init__(self, name, price, gb):
        self.name = name
        self.price = price
        self.gb = gb

    def spec(self):
        return f"{self.name:<18} {self.gb} GB     {self.price:>8.2f}"


class Computer:
    def __init__(self, parts):
        self.parts = list(parts)

    def total(self):
        return round(sum(part.price for part in self.parts), 2)

    def spec_sheet(self):
        lines = [part.spec() for part in self.parts]
        lines.append(f"{'TOTAL':<29}{self.total():>8.2f}")
        return "\\n".join(lines)

    def replace_part(self, part_type, new_part):
        if not isinstance(new_part, part_type):
            raise TypeError(f"expected {part_type.__name__}, got {type(new_part).__name__}")
        for index, part in enumerate(self.parts):
            if isinstance(part, part_type):
                self.parts[index] = new_part
                return
        raise LookupError(f"no {part_type.__name__} to replace")


build = Computer([
    CPU("Ryzen 5", 199.0, 6),
    Memory("DDR5 32GB", 110.0, 32),
    Disk("NVMe 1TB", 89.0, 1000),
])
print(build.spec_sheet())
print(f"total {build.total():.2f}")

build.replace_part(Disk, Disk("NVMe 2TB", 149.0, 2000))
print(f"after swap {build.total():.2f}")

try:
    build.replace_part(Disk, Memory("DDR5 64GB", 220.0, 64))
except TypeError as err:
    print(f"rejected: {err}")`,
          explanation:
            "`replace_part` is the interesting method: it type-checks the replacement and searches by type, so the caller does not need to know index positions. The `TypeError` versus `LookupError` split says whether the argument was wrong or the machine lacked a slot — precise errors are a design feature, not politeness."
        }
      ],
      quiz: [
        {
          question: "When should `Report` **not** inherit from `FileStore`?",
          options: [
            "When the report needs to write to the file",
            "When the report only uses one or two methods and inherits unrelated ones",
            "When `FileStore` has no constructor",
            "When the report is used in more than one module"
          ],
          answer: 1,
          why:
            "Inheritance publishes the parent's entire public surface and forces the subclass to accept its constructor. If you need one behaviour out of five, holding a `FileStore` and delegating is both smaller and reversible. Sharing a verb (`write`) is not an is-a relationship."
        },
        {
          question: "What does passing `discount=None` and defaulting to `NoDiscount()` buy you?",
          options: [
            "Fewer imports in the module",
            "The order works without configuration but can be specialised without editing the class",
            "Faster runtime because the branch is avoided",
            "It prevents the policy from being changed later"
          ],
          answer: 1,
          why:
            "The default keeps simple call sites simple, while the parameter allows a different policy — including a test double — without subclassing `Order` or editing `total()`. This is dependency injection in miniature; the null-object pattern removes any need for an `if discount is None` inside `total`."
        }
      ],
      checklist: [
        "You can state an is-a versus has-a decision in one sentence.",
        "You have delegated at least one method rather than reimplementing it.",
        "You can refactor a subclass into a contained object.",
        "You know what a test double needs to satisfy: just the method."
      ]
    },

    {
      id: "9.4",
      title: "Dunder methods and operator overloading",
      about: "Make your objects behave like built-ins: length, indexing, iteration, addition, sorting.",
      kind: "Concept + practice",
      minutes: 40,
      objectives: [
        "Implement `__len__`, `__getitem__` and `__iter__` on a collection class.",
        "Make a value object support `+` and comparison.",
        "Explain why `__getitem__` alone makes an object iterable.",
        "Apply the rule that overloading must be obvious."
      ],
      blocks: [
        {
          type: "p",
          text: "Dunder methods are the hooks Python's syntax calls. `len(x)` calls `__len__`, `x[i]` calls `__getitem__`, `for item in x` calls `__iter__`, and `x + y` calls `__add__`. Implementing them lets your class participate in the language instead of forcing callers to use bespoke method names."
        },
        {
          type: "table",
          head: ["You write", "Python calls", "So that"],
          rows: [
            ["`len(obj)`", "`__len__`", "the object can be measured"],
            ["`obj[i]`", "`__getitem__`", "indexing and slicing work"],
            ["`for x in obj`", "`__iter__`", "iteration works"],
            ["`x in obj`", "`__contains__`", "membership is fast or custom"],
            ["`a + b`", "`__add__`", "concatenation or arithmetic"],
            ["`sorted(items)`", "`__lt__`", "ordered comparisons"]
          ]
        },
        {
          type: "p",
          text: "Six hooks cover most of what makes a class feel native. The point of implementing them is not decoration: once `len()`, iteration and `in` work, every helper in the standard library that expects a collection works on your object too — `list(p)`, `sum(...)`, `enumerate(...)`, `any(...)` and comprehensions all become available for free."
        },
        {
          type: "code",
          caption: "playlist.py",
          code:
`class Playlist:
    def __init__(self, name, tracks=None):
        self.name = name
        self.tracks = list(tracks or [])

    def add(self, title):
        self.tracks.append(title)

    def __len__(self):
        return len(self.tracks)

    def __getitem__(self, index):
        return self.tracks[index]          # slices work for free

    def __iter__(self):
        return iter(self.tracks)

    def __contains__(self, title):
        return title in self.tracks

    def __repr__(self):
        return f"Playlist({self.name!r}, {len(self)} tracks)"


p = Playlist("Focus", ["Alpha", "Beta", "Gamma"])
print(len(p))                 # 3
print(p[0], p[-1])            # Alpha Gamma
print(p[1:])                  # ['Beta', 'Gamma']
print("Beta" in p)            # True

for index, title in enumerate(p, start=1):
    print(index, title)`
        },
        {
          type: "p",
          text: "`__getitem__` accepting a slice is free: Python passes a `slice` object and the list handles it, so `p[1:]` returns a plain list. `__iter__` returns an iterator, and the simplest implementation is `iter(self.tracks)` — a generator method would work equally well."
        },
        {
          type: "p",
          text: "Membership is worth a note on cost. Without `__contains__`, `in` falls back to iterating and comparing every element: O(n) per check. If your class holds a large collection and membership is queried often, keep a `set` alongside the list and implement `__contains__` against it — the same O(1) lookup you get from a plain set, without changing the call site at all."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Old-style iteration",
          text:
            "If a class defines `__getitem__` but no `__iter__`, `for` still works: Python calls `__getitem__(0)`, `__getitem__(1)`, and so on until `IndexError`. That is legacy behaviour worth knowing when you read old code, but write `__iter__` explicitly — relying on it means an infinite loop the day indexing stops raising."
        },
        {
          type: "p",
          text: "Indexing is the protocol that surprises people most. `__getitem__` does not have to take an integer — whatever appears in the brackets arrives as the argument, which is how a grid can accept `grid[1, 2]` and how a dict-like class can accept string keys."
        },
        {
          type: "code",
          caption: "grid.py",
          code:
`class Grid:
    def __init__(self, rows, cols, fill=0):
        self.rows = rows
        self.cols = cols
        self.cells = [[fill] * cols for _ in range(rows)]

    def __getitem__(self, key):
        row, col = key
        return self.cells[row][col]

    def __setitem__(self, key, value):
        row, col = key
        self.cells[row][col] = value

    def __len__(self):
        return self.rows * self.cols


g = Grid(3, 4)
g[1, 2] = 9
print(g[1, 2])        # 9
print(len(g))         # 12
print(g[0, 0])        # 0`
        },
        { type: "h", text: "Value objects with operators" },
        {
          type: "code",
          caption: "money.py",
          code:
`class Money:
    def __init__(self, amount, currency="EUR"):
        self.amount = round(float(amount), 2)
        self.currency = currency

    def __repr__(self):
        return f"Money({self.amount:.2f}, {self.currency!r})"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.amount == other.amount and self.currency == other.currency

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        if other.currency != self.currency:
            raise ValueError(f"cannot add {other.currency} to {self.currency}")
        return Money(self.amount + other.amount, self.currency)

    def __mul__(self, factor):
        if not isinstance(factor, (int, float)):
            return NotImplemented
        return Money(self.amount * factor, self.currency)


total = Money(10) + Money(2.5)
print(total)                 # Money(12.50, 'EUR')
print(total * 3)             # Money(37.50, 'EUR')
try:
    Money(5) + Money(5, "GBP")
except ValueError as err:
    print(f"rejected: {err}")`
        },
        {
          type: "p",
          text: "`__add__` returning a **new** object rather than mutating is what makes `a + b` behave like arithmetic. Returning `NotImplemented` for unknown types lets Python try the reflected operation before raising `TypeError`, which is the difference between a clean failure and a confusing one."
        },
        {
          type: "p",
          text: "Two consistency rules apply to value objects. If you define `__eq__` you must define `__hash__` over the same fields, or the type becomes unhashable and unusable in sets. And every operator you implement should agree with equality: if `a + b` produces a value equal to `c`, then `a + b == c` must be `True`. Violating either rule produces objects that behave differently in a dict than in a list, which is the hardest kind of bug to explain."
        },
        {
          type: "code",
          caption: "sorting.py",
          code:
`class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def __repr__(self):
        return f"{self.name} ({self.salary})"

    def __lt__(self, other):
        if not isinstance(other, Employee):
            return NotImplemented
        return self.salary < other.salary


staff = [Employee("Ada", 72000), Employee("Grace", 90000), Employee("Alan", 60000)]
print(sorted(staff))
print(max(staff).name)
print(sorted(staff, reverse=True)[0].name)`
        },
        {
          type: "p",
          text: "With `__lt__` defined, `sorted`, `min`, `max` and `reverse=True` all work. Note that `key=lambda e: e.salary` would achieve the same sorting without touching the class — prefer that when the ordering is incidental to one report, and define `__lt__` when the class has one obvious natural order."
        },
        {
          type: "p",
          text: "A natural order is a promise about the whole class, so make it total and consistent: for any two employees, exactly one of `a < b`, `a == b` or `a > b` should hold. Comparing salaries alone breaks that when two people are paid the same — they compare as equal under `__lt__` but unequal under the generated `__eq__`. Add the name as a tiebreaker (`(self.salary, self.name) < (other.salary, other.name)`) and sorting stops being arbitrary."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Only overload when the meaning is obvious",
          text:
            "`Money + Money` is arithmetic; `Playlist + Playlist` as concatenation is defensible; `User + User` is not, and neither is `__add__` on a database connection. If a reader has to check the docs to know what `+` does to your type, use a named method (`merge_with`, `combine`) instead. Operators are a compression of meaning, not a shortcut to avoid naming things."
        }
      ],
      exercises: [
        {
          title: "A cart you can loop over",
          difficulty: 1,
          prompt:
            "Write `Cart` holding `(name, price)` items, with `__len__`, `__iter__`, `__contains__` (by item name) and a `total()` method. Loop over it and print each item.",
          tasks: [
            "`for item in cart` must yield `(name, price)` tuples.",
            "`\"Coffee\" in cart` must check names, not tuples.",
            "Show `len(cart)` before and after adding."
          ],
          hints: [
            "`__iter__` can simply return `iter(self.items)`.",
            "`__contains__` compares against `name` for each tuple."
          ],
          solution:
`class Cart:
    def __init__(self):
        self.items = []

    def add(self, name, price):
        if price <= 0:
            raise ValueError("price must be positive")
        self.items.append((name, price))

    def __len__(self):
        return len(self.items)

    def __iter__(self):
        return iter(self.items)

    def __contains__(self, name):
        return any(item_name == name for item_name, _ in self.items)

    def total(self):
        return round(sum(price for _, price in self.items), 2)


cart = Cart()
cart.add("Coffee", 3.5)
cart.add("Sandwich", 6.0)

print(len(cart))
for name, price in cart:
    print(f"{name:<10}{price:>6.2f}")
print("Coffee" in cart, "Tea" in cart)
print(f"total {cart.total():.2f}")`,
          explanation:
            "Iteration and membership are separate hooks: `in` does not use `__iter__` when `__contains__` exists, which is why the name check works rather than comparing tuples. Defining `__len__` also makes the object truthy only when non-empty, which is convenient at call sites."
        },
        {
          title: "Vector arithmetic",
          difficulty: 2,
          prompt:
            "Implement `Vector` with `x` and `y`, supporting `+` for addition, `*` by a scalar, `==` by value, and a readable `__repr__`. Adding a non-Vector must fail cleanly.",
          tasks: [
            "`__add__` and `__mul__` return new objects, never mutate.",
            "Use `NotImplemented` for foreign types, not `False`.",
            "Show `v + w`, `v * 3`, `v == Vector(...)` and one failing case."
          ],
          hints: [
            "Order matters: `v * 3` calls `__mul__`; `3 * v` would call `__rmul__`.",
            "A `TypeError` is what Python raises when both operands return `NotImplemented`."
          ],
          solution:
`class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector({self.x!r}, {self.y!r})"

    def __eq__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __add__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x + other.x, self.y + other.y)

    def __mul__(self, factor):
        if not isinstance(factor, (int, float)):
            return NotImplemented
        return Vector(self.x * factor, self.y * factor)


v = Vector(1, 2)
w = Vector(3, 5)
print(v + w)
print(v * 3)
print(v == Vector(1, 2), v == Vector(2, 1))

try:
    v + 5
except TypeError as err:
    print(f"rejected: {err}")`,
          explanation:
            "Both operands returning `NotImplemented` is what produces the standard `TypeError: unsupported operand type(s)`, which is far more useful than a custom message nobody expects. Note `__mul__` accepts numbers rather than defining `__rmul__`: supporting `3 * v` needs the reflected method, a deliberate omission you can add later."
        },
        {
          title: "Sortable staff records",
          difficulty: 2,
          prompt:
            "Add `__lt__` to an `Employee` class so `sorted()` orders by salary, then print the three highest earners. Explain in a comment when you would use a key function instead.",
          tasks: [
            "Ties must not crash: comparing salaries only is fine.",
            "Use `sorted(staff, reverse=True)[:3]` for the top three.",
            "Show `max(staff)` returns the highest paid."
          ],
          hints: [
            "`__lt__` must return a bool, so compare and return the result directly.",
            "A key function is preferable when the order is specific to one report."
          ],
          solution:
`class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def __repr__(self):
        return f"Employee({self.name!r}, {self.salary})"

    def __lt__(self, other):
        if not isinstance(other, Employee):
            return NotImplemented
        return self.salary < other.salary


# A key function is better when the ordering is incidental to one report:
#   sorted(staff, key=lambda e: e.salary)
# Define __lt__ when the class has one obvious natural order.
staff = [
    Employee("Ada", 72000),
    Employee("Grace", 90000),
    Employee("Alan", 60000),
    Employee("Katherine", 95000),
]

for person in sorted(staff, reverse=True)[:3]:
    print(person)
print(f"highest: {max(staff).name}")`,
          explanation:
            "`sorted` uses `__lt__` only, so the class can define one natural order and nothing else — no `__gt__` needed. The comment is the real lesson: the same result via `key=` keeps the ordering out of the class when only one report needs it."
        },
        {
          title: "Extend the playlist",
          difficulty: 3,
          prompt:
            "Starting from the `Playlist` in the lesson, add slicing that returns a new `Playlist`, `+` to concatenate two playlists, and a `shuffle()` method that reorders in place while keeping iteration working.",
          tasks: [
            "`playlist[1:3]` must return a `Playlist`, not a list.",
            "`p1 + p2` must return a new playlist and leave both operands unchanged.",
            "`shuffle()` uses `random.shuffle` on the internal list."
          ],
          hints: [
            "In `__getitem__`, check `isinstance(index, slice)` and build a new object from the result.",
            "Return `Playlist(f\"{self.name} + {other.name}\", self.tracks + other.tracks)` from `__add__`."
          ],
          solution:
`import random


class Playlist:
    def __init__(self, name, tracks=None):
        self.name = name
        self.tracks = list(tracks or [])

    def __len__(self):
        return len(self.tracks)

    def __getitem__(self, index):
        if isinstance(index, slice):
            return Playlist(f"{self.name}[{index.start}:{index.stop}]", self.tracks[index])
        return self.tracks[index]

    def __iter__(self):
        return iter(self.tracks)

    def __add__(self, other):
        if not isinstance(other, Playlist):
            return NotImplemented
        return Playlist(f"{self.name} + {other.name}", self.tracks + other.tracks)

    def shuffle(self):
        random.shuffle(self.tracks)
        return self

    def __repr__(self):
        return f"Playlist({self.name!r}, {len(self)} tracks)"


focus = Playlist("Focus", ["Alpha", "Beta", "Gamma", "Delta"])
calm = Playlist("Calm", ["Epsilon"])

print(focus[1:3])
print(focus + calm)
print(len(focus), len(calm), len(focus + calm))

random.seed(7)
print(focus.shuffle().tracks)`,
          explanation:
            "The slice branch is where most `__getitem__` implementations leave a hole: returning a plain list breaks the abstraction and callers lose the methods. `random.seed(7)` makes the shuffle reproducible, which is how you would test it — an untestable randomised method is a latent flaky test."
        }
      ],
      quiz: [
        {
          question: "You define `__getitem__` but not `__iter__`. What happens with `for x in obj`?",
          options: [
            "`TypeError: object is not iterable`",
            "It works — Python calls `obj[0]`, `obj[1]`, and so on until `IndexError`",
            "It iterates the object's `__dict__`",
            "It calls `__len__` and loops that many times"
          ],
          answer: 1,
          why:
            "The legacy iteration protocol falls back to integer indexing until `IndexError`. It works, which is why old code gets away with it, but it is fragile: infinite iteration if indexing never raises, and no support for lazy sequences. Writing `__iter__` is the explicit choice."
        },
        {
          question: "Why return `NotImplemented` instead of `False` from `__eq__` for an unknown type?",
          options: [
            "It is faster",
            "It lets Python try the other operand's reflected comparison before failing",
            "It raises a clearer exception automatically",
            "It makes the object unhashable"
          ],
          answer: 1,
          why:
            "`NotImplemented` is a signal to the interpreter, not a value: Python then tries `other.__eq__(self)`, which is how comparisons work across types that know about each other. Returning `False` silently ends the negotiation and can produce wrong answers for the other type."
        }
      ],
      checklist: [
        "Your collection classes support `len()`, iteration and membership.",
        "Your value objects return new instances from operators.",
        "You know `__getitem__` alone makes an object iterable, and why you still write `__iter__`.",
        "You can justify each operator you overload in one sentence."
      ]
    },

    {
      id: "9.5",
      title: "Modelling a domain end to end",
      about: "From a written brief to five collaborating classes, with validation and an enum.",
      kind: "Workshop",
      minutes: 45,
      objectives: [
        "Turn a requirements list into a small class diagram.",
        "Assign each responsibility to exactly one class.",
        "Implement collaborating classes with validation and enum-backed status.",
        "Use a service class to coordinate objects without owning their data."
      ],
      blocks: [
        {
          type: "p",
          text: "This lesson is a rehearsal for the capstone: a short brief, a design decided before any code, then one file that actually runs. Read the brief, sketch the classes yourself, and only then compare with the implementation."
        },
        { type: "h3", text: "The brief" },
        {
          type: "list",
          items: [
            "A library lends **books** to **members** for 14 days.",
            "A book has a title, an author and a copy id; only one member may hold a copy at a time.",
            "A member may hold at most three books. A member with overdue loans cannot borrow more.",
            "A **loan** records which member took which book, when it was borrowed, and when it was returned.",
            "The library must list active loans, flag overdue ones, and print a per-member summary."
          ]
        },
        {
          type: "p",
          text: "A reliable way to start is to mine the brief for nouns and verbs. Nouns that the system must remember become classes or attributes: book, member, loan, copy id, due date. Verbs that change state become methods: borrow, return, check out, flag. Nouns that are really just values — a title, a copy id — stay as fields rather than becoming classes of their own."
        },
        {
          type: "p",
          text: "Then ask one question per rule: *whose data decides this?* The borrowing limit is decided by a member's own loans, so it belongs to `Member`. Whether a copy is available is decided by the set of active loans, so it belongs to the coordinator. Answering that question before writing code is what prevents the 400-line `Library` class that knows everything about everyone."
        },
        { type: "h3", text: "The design, before the code" },
        {
          type: "code",
          caption: "class diagram",
          code:
`Book        title, author, copy_id            -- identity, no behaviour beyond __str__
Member      name, member_id, loans[]          -- knows its own loans, its own limit
Loan        book, member, borrowed_on, due_on, returned_on
            is_overdue(today), days_late(today), close(today)
Library     books{}, members{}, loans[]       -- coordinates; owns no book data of its own
Status      enum: ON_LOAN, RETURNED, OVERDUE  -- derived, never stored

Rules live where the data lives:
  Member.borrow(book)      enforces the limit of three
  Loan.is_overdue(today)   the only place the due date is compared
  Library.checkout(...)    checks availability and creates the Loan`
        },
        {
          type: "p",
          text: "Two decisions are worth defending. First, `Library` holds indexes (`books`, `members`) but does not duplicate their attributes — it is a coordinator, not a god object. Second, `Status` is **derived** from dates rather than stored, so it can never contradict them; that is the same single-source-of-truth rule as lesson 8.5."
        },
        {
          type: "p",
          text: "Notice what is deliberately missing. There is no `Library.remove_member`, because removing a member with active loans is a policy question the brief never answers. There is no base class shared by `Book` and `Member`, because they have nothing in common beyond both being dataclasses. Restraint is a design skill: every class you add is another thing to keep consistent, and the smallest model that satisfies the brief is usually the one that survives contact with real requirements."
        },
        {
          type: "code",
          caption: "library.py (part 1 — the model)",
          code:
`from dataclasses import dataclass, field
from datetime import date, timedelta
from enum import Enum


class Status(Enum):
    ON_LOAN = "on loan"
    RETURNED = "returned"
    OVERDUE = "overdue"


@dataclass(frozen=True)
class Book:
    title: str
    author: str
    copy_id: str

    def __post_init__(self):
        if not self.copy_id.strip():
            raise ValueError("copy_id is required")

    def __str__(self):
        return f"{self.title} by {self.author} [{self.copy_id}]"


@dataclass
class Loan:
    book: Book
    member_name: str
    borrowed_on: date
    returned_on: date = None
    loan_days: int = 14

    def __post_init__(self):
        if self.loan_days <= 0:
            raise ValueError("loan_days must be positive")

    @property
    def due_on(self):
        return self.borrowed_on + timedelta(days=self.loan_days)

    def is_overdue(self, today=None):
        today = today or date.today()
        if self.returned_on is not None:
            return False
        return today > self.due_on

    def days_late(self, today=None):
        today = today or date.today()
        if not self.is_overdue(today):
            return 0
        return (today - self.due_on).days

    def status(self, today=None):
        if self.returned_on is not None:
            return Status.RETURNED
        return Status.OVERDUE if self.is_overdue(today) else Status.ON_LOAN

    def close(self, when=None):
        if self.returned_on is not None:
            raise ValueError("loan already closed")
        self.returned_on = when or date.today()`
        },
        {
          type: "code",
          caption: "library.py (part 2 — same file, continued)",
          code:
`@dataclass
class Member:
    name: str
    member_id: str
    limit: int = 3
    loans: list = field(default_factory=list)

    @property
    def active_loans(self):
        return [loan for loan in self.loans if loan.returned_on is None]

    def has_overdue(self, today=None):
        return any(loan.is_overdue(today) for loan in self.active_loans)

    def can_borrow(self, today=None):
        return len(self.active_loans) < self.limit and not self.has_overdue(today)

    def __str__(self):
        return f"{self.name} ({self.member_id}) {len(self.active_loans)}/{self.limit}"


class Library:
    def __init__(self, name):
        self.name = name
        self.books = {}
        self.members = {}
        self.loans = []

    def add_book(self, book):
        if book.copy_id in self.books:
            raise ValueError(f"duplicate copy id {book.copy_id}")
        self.books[book.copy_id] = book

    def register(self, member):
        self.members[member.member_id] = member

    def checkout(self, member_id, copy_id, today=None):
        today = today or date.today()
        member = self.members.get(member_id)
        if member is None:
            raise KeyError(f"unknown member {member_id}")
        book = self.books.get(copy_id)
        if book is None:
            raise KeyError(f"unknown copy {copy_id}")
        if not member.can_borrow(today):
            raise ValueError(f"{member.name} cannot borrow: limit reached or overdue items")
        if any(loan.book.copy_id == copy_id and loan.returned_on is None for loan in self.loans):
            raise ValueError(f"{book.title} is already on loan")

        loan = Loan(book, member.name, today)
        self.loans.append(loan)
        member.loans.append(loan)
        return loan

    def checkin(self, copy_id, today=None):
        for loan in self.loans:
            if loan.book.copy_id == copy_id and loan.returned_on is None:
                loan.close(today)
                return loan
        raise ValueError(f"{copy_id} is not on loan")

    def overdue(self, today=None):
        return [loan for loan in self.loans if loan.is_overdue(today)]

    def summary(self):
        lines = [f"{self.name}: {len(self.books)} copies, {len(self.members)} members"]
        for member in self.members.values():
            lines.append(f"  {member}")
        return "\\n".join(lines)`
        },
        {
          type: "p",
          text: "The demo below jumps forward in time by passing explicit dates. That single design choice — dates enter as arguments rather than being read inside the methods — means the whole scenario is reproducible, and a test can assert on exact output. It also makes the code honest about a dependency many programs hide until it bites them."
        },
        {
          type: "code",
          caption: "demo.py — fixed dates, no clock",
          code:
`from datetime import date, timedelta

from library import Book, Library, Member

lib = Library("City Library")
lib.add_book(Book("Dune", "Herbert", "D-01"))
lib.add_book(Book("Solaris", "Lem", "S-01"))
lib.register(Member("Ada", "M1"))
lib.register(Member("Grace", "M2"))

start = date(2026, 1, 5)
loan = lib.checkout("M1", "D-01", today=start)
print(f"due {loan.due_on}  status {loan.status(start).value}")

lib.checkout("M1", "S-01", today=start)
lib.checkin("S-01", today=start + timedelta(days=3))

print(lib.summary())
print(f"overdue: {[str(l.book) for l in lib.overdue(date(2026, 2, 1))]}")
print(f"days late: {loan.days_late(date(2026, 2, 1))}")

try:
    lib.checkout("M2", "D-01", today=start)
except ValueError as err:
    print(f"refused: {err}")`
        },
        {
          type: "p",
          text: "Passing `today` into methods instead of calling `date.today()` inside them is what makes this code testable: the test suite can pretend it is January forever. Production call sites simply omit the argument. This one decision is the difference between a project you can verify and one you can only hope about."
        },
        {
          type: "table",
          head: ["Class", "Owns", "Enforces"],
          rows: [
            ["`Book`", "title, author, copy id", "a non-empty copy id"],
            ["`Member`", "its own loans, its limit", "at most three active loans, no borrowing while overdue"],
            ["`Loan`", "the two dates and the return date", "positive loan period, no double close, due date arithmetic"],
            ["`Library`", "the indexes and the loan list", "one active loan per copy, known ids, availability"],
            ["`Status`", "nothing", "the mapping from dates to a label"]
          ]
        },
        {
          type: "callout",
          kind: "tip",
          title: "This is the capstone in miniature",
          text:
            "Module 12 keeps exactly these four responsibilities and adds two more: a repository that stores loans in SQLite, and a CLI that parses commands. Your model classes will not need to change at all when the storage does — that is the payoff of putting rules next to data and keeping coordination in one service."
        }
      ],
      exercises: [
        {
          title: "A member who knows its limits",
          difficulty: 1,
          prompt:
            "Implement `Member` with a name, an id, a borrowing limit of three, and a list of loans. `active_loans` must ignore returned ones, and `can_borrow()` must return `False` at the limit or when anything is overdue.",
          tasks: [
            "Do not store an `active_count` attribute — derive it.",
            "Use a minimal `Loan`-like stand-in with `returned_on` and `is_overdue()` for the test.",
            "Print a summary line in the form `Ada (M1) 2/3`."
          ],
          hints: [
            "A list comprehension filtering `returned_on is None` gives active loans.",
            "`any(...)` over the active loans answers the overdue question."
          ],
          solution:
`from dataclasses import dataclass, field


@dataclass
class FakeLoan:
    returned_on: object = None
    overdue: bool = False

    def is_overdue(self, today=None):
        return self.overdue and self.returned_on is None


@dataclass
class Member:
    name: str
    member_id: str
    limit: int = 3
    loans: list = field(default_factory=list)

    @property
    def active_loans(self):
        return [loan for loan in self.loans if loan.returned_on is None]

    def has_overdue(self, today=None):
        return any(loan.is_overdue(today) for loan in self.active_loans)

    def can_borrow(self, today=None):
        return len(self.active_loans) < self.limit and not self.has_overdue(today)

    def __str__(self):
        return f"{self.name} ({self.member_id}) {len(self.active_loans)}/{self.limit}"


m = Member("Ada", "M1")
m.loans.append(FakeLoan())
m.loans.append(FakeLoan())
print(m, m.can_borrow())

m.loans.append(FakeLoan())
print(m, m.can_borrow())          # at the limit

m.loans[0].returned_on = "2026-02-01"
print(m, m.can_borrow())          # space freed

m.loans[1].overdue = True
print(m, m.can_borrow())          # blocked by an overdue item`,
          explanation:
            "Deriving `active_loans` instead of storing a count removes the drift risk — there is no counter to forget to decrement. The fake loan also shows why duck typing matters: `Member` needs two members of the interface, not a base class. Note that returning one book frees a slot even while an overdue item still blocks borrowing."
        },
        {
          title: "Loans, due dates and lateness",
          difficulty: 2,
          prompt:
            "Implement `Loan` with `book`, `member_name`, `borrowed_on`, an optional `returned_on`, and a 14-day period. Add `due_on`, `is_overdue(today)`, `days_late(today)`, a derived `status` using an enum, and a `close(when)` that refuses to close twice.",
          tasks: [
            "`due_on` must be a property, not a stored field.",
            "A returned loan is never overdue, however late it was.",
            "Test with fixed dates so the output never changes."
          ],
          hints: [
            "`borrowed_on + timedelta(days=self.loan_days)`.",
            "Compare `today > self.due_on`; equality means due today, not overdue."
          ],
          solution:
`from dataclasses import dataclass
from datetime import date, timedelta
from enum import Enum


class Status(Enum):
    ON_LOAN = "on loan"
    RETURNED = "returned"
    OVERDUE = "overdue"


@dataclass
class Loan:
    book: str
    member_name: str
    borrowed_on: date
    returned_on: date = None
    loan_days: int = 14

    def __post_init__(self):
        if self.loan_days <= 0:
            raise ValueError("loan_days must be positive")

    @property
    def due_on(self):
        return self.borrowed_on + timedelta(days=self.loan_days)

    def is_overdue(self, today=None):
        if self.returned_on is not None:
            return False
        today = today or date.today()
        return today > self.due_on

    def days_late(self, today=None):
        today = today or date.today()
        if not self.is_overdue(today):
            return 0
        return (today - self.due_on).days

    def status(self, today=None):
        if self.returned_on is not None:
            return Status.RETURNED
        return Status.OVERDUE if self.is_overdue(today) else Status.ON_LOAN

    def close(self, when=None):
        if self.returned_on is not None:
            raise ValueError("loan already closed")
        self.returned_on = when or date.today()


loan = Loan("Dune", "Ada", date(2026, 1, 5))
print(loan.due_on, loan.status(date(2026, 1, 6)).value)
print(loan.is_overdue(date(2026, 1, 19)), loan.days_late(date(2026, 1, 19)))
print(loan.is_overdue(date(2026, 1, 23)), loan.days_late(date(2026, 1, 23)))

loan.close(date(2026, 1, 30))
print(loan.status(date(2026, 3, 1)).value, loan.is_overdue(date(2026, 3, 1)))

try:
    loan.close()
except ValueError as err:
    print(f"rejected: {err}")`,
          explanation:
            "The due date on the last day is not overdue because the comparison is strict — an off-by-one that matters in real loans and is worth testing explicitly. Returning a `Status` enum instead of a string means callers compare `Status.OVERDUE`, so a typo fails loudly instead of silently never matching."
        },
        {
          title: "The library service",
          difficulty: 2,
          prompt:
            "Write `Library` with `add_book`, `register`, `checkout`, `checkin`, `overdue` and `summary`. Checkout must reject unknown ids, a copy already on loan, and a member at their limit. Take `today` as an optional argument everywhere a date matters.",
          tasks: [
            "Index books and members by id in dictionaries.",
            "Raise `KeyError` for unknown ids and `ValueError` for rule violations.",
            "Show a refusal, an overdue list and a per-member summary."
          ],
          hints: [
            "A loan is active when `returned_on is None`.",
            "`checkin` should raise if no active loan matches the copy id."
          ],
          solution:
`from dataclasses import dataclass, field
from datetime import date, timedelta


@dataclass
class Book:
    title: str
    author: str
    copy_id: str

    def __str__(self):
        return f"{self.title} [{self.copy_id}]"


@dataclass
class Loan:
    book: Book
    member_name: str
    borrowed_on: date
    returned_on: date = None
    loan_days: int = 14

    @property
    def due_on(self):
        return self.borrowed_on + timedelta(days=self.loan_days)

    def is_overdue(self, today=None):
        if self.returned_on is not None:
            return False
        return (today or date.today()) > self.due_on


@dataclass
class Member:
    name: str
    member_id: str
    limit: int = 3
    loans: list = field(default_factory=list)

    @property
    def active_loans(self):
        return [loan for loan in self.loans if loan.returned_on is None]

    def can_borrow(self, today=None):
        return len(self.active_loans) < self.limit and not any(
            loan.is_overdue(today) for loan in self.active_loans
        )


class Library:
    def __init__(self, name):
        self.name = name
        self.books = {}
        self.members = {}
        self.loans = []

    def add_book(self, book):
        if book.copy_id in self.books:
            raise ValueError(f"duplicate copy id {book.copy_id}")
        self.books[book.copy_id] = book

    def register(self, member):
        self.members[member.member_id] = member

    def checkout(self, member_id, copy_id, today=None):
        today = today or date.today()
        if member_id not in self.members:
            raise KeyError(f"unknown member {member_id}")
        if copy_id not in self.books:
            raise KeyError(f"unknown copy {copy_id}")
        member = self.members[member_id]
        if not member.can_borrow(today):
            raise ValueError(f"{member.name} cannot borrow now")
        if any(l.book.copy_id == copy_id and l.returned_on is None for l in self.loans):
            raise ValueError(f"{copy_id} already on loan")

        loan = Loan(self.books[copy_id], member.name, today)
        self.loans.append(loan)
        member.loans.append(loan)
        return loan

    def checkin(self, copy_id, today=None):
        for loan in self.loans:
            if loan.book.copy_id == copy_id and loan.returned_on is None:
                loan.returned_on = today or date.today()
                return loan
        raise ValueError(f"{copy_id} is not on loan")

    def overdue(self, today=None):
        return [loan for loan in self.loans if loan.is_overdue(today)]

    def summary(self):
        rows = [f"{self.name}"]
        for member in self.members.values():
            rows.append(f"  {member.name}: {len(member.active_loans)}/{member.limit}")
        return "\\n".join(rows)


lib = Library("City Library")
lib.add_book(Book("Dune", "Herbert", "D-01"))
lib.register(Member("Ada", "M1"))
start = date(2026, 1, 5)

lib.checkout("M1", "D-01", today=start)
try:
    lib.checkout("M1", "D-01", today=start)
except ValueError as err:
    print(f"refused: {err}")

print(lib.summary())
print([str(l.book) for l in lib.overdue(date(2026, 2, 1))])

lib.checkin("D-01", today=date(2026, 1, 20))
print(lib.summary())`,
          explanation:
            "The service checks membership and availability, but the *limit* stays in `Member.can_borrow` — splitting the rules this way keeps each one testable in isolation. Note `summary()` returning text instead of printing it: a class that returns its data can be reused by a CLI, a test, or a web page, while one that prints is a dead end."
        },
        {
          title: "Extend the domain",
          difficulty: 3,
          prompt:
            "Extend the library with reservations and fines: a member may reserve a copy that is on loan; when it is returned the earliest reservation is reported; overdue loans accrue 0.50 per day late, capped at 10.00. Keep the existing API working.",
          tasks: [
            "Reservations stored as a dict of copy id to a list of member ids, first come first served.",
            "`checkin` returns the loan and also reports who is next in the queue.",
            "`fine_for(loan, today)` computes the capped fine without mutating the loan.",
            "Refuse a reservation for a copy that is not on loan."
          ],
          hints: [
            "Use `collections.deque` per copy, or a list and `pop(0)` — mention which you chose.",
            "`min(days * 0.5, 10.0)` caps the fine; round at the end."
          ],
          solution:
`from collections import deque
from dataclasses import dataclass, field
from datetime import date, timedelta


@dataclass
class Book:
    title: str
    copy_id: str


@dataclass
class Loan:
    book: Book
    member_name: str
    borrowed_on: date
    returned_on: date = None
    loan_days: int = 14

    @property
    def due_on(self):
        return self.borrowed_on + timedelta(days=self.loan_days)

    def is_overdue(self, today=None):
        if self.returned_on is not None:
            return False
        return (today or date.today()) > self.due_on

    def days_late(self, today=None):
        today = today or date.today()
        return max(0, (today - self.due_on).days)


class Library:
    FINE_PER_DAY = 0.50
    FINE_CAP = 10.0

    def __init__(self):
        self.loans = []
        self.queues = {}

    def _active_loan(self, copy_id):
        for loan in self.loans:
            if loan.book.copy_id == copy_id and loan.returned_on is None:
                return loan
        return None

    def checkout(self, book, member_name, today=None):
        if self._active_loan(book.copy_id):
            raise ValueError(f"{book.copy_id} already on loan")
        loan = Loan(book, member_name, today or date.today())
        self.loans.append(loan)
        return loan

    def reserve(self, copy_id, member_name):
        if not self._active_loan(copy_id):
            raise ValueError(f"{copy_id} is not on loan; just borrow it")
        queue = self.queues.setdefault(copy_id, deque())
        queue.append(member_name)
        return len(queue)

    def checkin(self, copy_id, today=None):
        loan = self._active_loan(copy_id)
        if loan is None:
            raise ValueError(f"{copy_id} is not on loan")
        loan.returned_on = today or date.today()
        queue = self.queues.get(copy_id)
        next_in_line = queue.popleft() if queue else None
        return loan, next_in_line

    def fine_for(self, loan, today=None):
        days = loan.days_late(today)
        return round(min(days * self.FINE_PER_DAY, self.FINE_CAP), 2)


lib = Library()
book = Book("Dune", "D-01")
loan = lib.checkout(book, "Ada", today=date(2026, 1, 5))

print(lib.reserve("D-01", "Grace"))
print(lib.reserve("D-01", "Alan"))

returned, next_member = lib.checkin("D-01", today=date(2026, 1, 25))
print(f"returned by {returned.member_name}, next: {next_member}")
print(f"fine: {lib.fine_for(returned, date(2026, 1, 25)):.2f}")

long_overdue = lib.checkout(book, "Ada", today=date(2026, 1, 1))
print(f"capped fine: {lib.fine_for(long_overdue, date(2026, 3, 1)):.2f}")

try:
    lib.reserve("D-99", "Grace")
except ValueError as err:
    print(f"refused: {err}")`,
          explanation:
            "`fine_for` is a pure calculation over the loan — no mutation, so you can quote a fine without charging it, and the cap is one `min`. The reservation queue is intentionally kept out of `Book`, because a book should not know who is waiting; coordination belongs to the service. Using `deque` makes `popleft` O(1), which matters once a popular title has a long queue."
        }
      ],
      quiz: [
        {
          question: "Why is `Status` derived from dates instead of stored on the loan?",
          options: [
            "Enums cannot be stored in databases",
            "A stored status can contradict the dates, while a derived one cannot",
            "Derived values are faster to compute",
            "Because `Status` is frozen"
          ],
          answer: 1,
          why:
            "Any duplicated fact can drift — a loan marked `ON_LOAN` whose due date has passed is an inconsistency with no correct answer. Deriving the label from the dates keeps one source of truth. The cost is recomputation, which is trivial here and is the same trade-off as lesson 8.5's properties."
        },
        {
          question: "Which class should enforce the three-book borrowing limit?",
          options: [
            "`Library`, because it sees all the loans",
            "`Member`, because it owns that member's loans and limit",
            "`Loan`, because it records the transaction",
            "`Book`, because the copy is being lent"
          ],
          answer: 1,
          why:
            "The rule is about one member's own state, so it belongs with the data that decides it — `Member.can_borrow`. The service still calls it, but does not reimplement it. Putting the rule in `Library` means any other path to borrowing must duplicate the check."
        }
      ],
      checklist: [
        "You sketched the classes before writing any code.",
        "Every rule lives in exactly one class.",
        "Date-dependent methods accept an optional `today` for testability.",
        "Your service returns data instead of printing it."
      ]
    }
  ]
});
