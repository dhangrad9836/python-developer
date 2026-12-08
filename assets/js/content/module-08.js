/* Module 8 — OOP I: Classes & Objects */
window.COURSE = window.COURSE || { title: "Python, Properly", modules: [] };

window.COURSE.modules.push({
  id: 8,
  slug: "oop-basics",
  title: "OOP I: Classes & Objects",
  tagline: "Bundle data with the rules that protect it, and stop passing dictionaries between a dozen functions.",
  level: "Core",
  minutes: 185,
  summary:
    "Object-oriented programming is not a syntax feature, it is a way of keeping related data and behaviour in one place. This module starts from the real problem — dictionaries passed around by convention — and builds up to classes with validated state, readable printing, value equality, and computed properties. Everything here is the raw material for the capstone in module 12.",
  objectives: [
    "Explain when a class is the right tool and when a function and a dict are enough.",
    "Write a class with `__init__`, instance attributes and methods that maintain an invariant.",
    "Distinguish instance attributes from class attributes and avoid the shared-mutable trap.",
    "Implement `__str__`, `__repr__` and `__eq__`, and know when `@dataclass` is the better choice.",
    "Use `@property` for computed values and for validated assignment."
  ],
  lessons: [
    {
      id: "8.1",
      title: "Why objects exist",
      about: "The dictionary-and-functions pattern, where it breaks, and what a class actually buys you.",
      kind: "Concept + practice",
      minutes: 30,
      objectives: [
        "Identify the coupling that appears when several functions share one dictionary's keys.",
        "Rewrite a dict-plus-functions design as a class with methods.",
        "Name the parts: class, instance, attribute, method.",
        "Judge when a class is unnecessary."
      ],
      blocks: [
        {
          type: "p",
          text: "Here is a design you have already written, probably this week: keep a record in a dictionary, then write functions that take that dictionary and do things to it."
        },
        {
          type: "code",
          caption: "accounts_before.py",
          code:
`account = {"owner": "Ada", "balance": 120.0, "overdraft": 50.0}


def deposit(acc, amount):
    acc["balance"] = acc["balance"] + amount


def withdraw(acc, amount):
    if acc["balance"] - amount < -acc["overdraft"]:
        raise ValueError("overdraft limit exceeded")
    acc["balance"] = acc["balance"] - amount


def describe(acc):
    return f"{acc['owner']}: {acc['balance']:.2f}"


deposit(account, 30)
withdraw(account, 150)
print(describe(account))`
        },
        {
          type: "p",
          text: "This works, and for one record in one file it is the correct choice. The trouble starts when there are three kinds of record and ten functions. Every function must remember the exact key names, so that knowledge is duplicated a dozen times, and Python cannot help you because a dictionary does not know which keys it is supposed to have."
        },
        {
          type: "code",
          caption: "terminal",
          code:
`>>> account["balanse"]
KeyError: 'balanse'

>>> account["balance"] = "120"
>>> deposit(account, 30)
TypeError: can only concatenate str (not "int") to str`
        },
        {
          type: "p",
          text: "Both mistakes were legal at the moment they were made. Nothing checks that `balance` exists, that it is a number, or that the overdraft rule holds. A class closes those gaps because the data and the code that enforces the rules live in the same place — and every instance is born with the right shape."
        },
        { type: "h", text: "The same thing as an object" },
        {
          type: "code",
          caption: "accounts_after.py",
          code:
`class Account:
    def __init__(self, owner, balance=0.0, overdraft=50.0):
        self.owner = owner
        self.balance = float(balance)
        self.overdraft = float(overdraft)

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("withdrawal must be positive")
        if self.balance - amount < -self.overdraft:
            raise ValueError(f"overdraft limit is {self.overdraft:.2f}")
        self.balance -= amount

    def describe(self):
        return f"{self.owner}: {self.balance:.2f}"


acc = Account("Ada", 120.0)
acc.deposit(30)
acc.withdraw(150)
print(acc.describe())`
        },
        {
          type: "p",
          text: "Two changes matter more than the syntax. First, `amount` is validated in both methods — the rule travels with the account instead of living in whoever called it. Second, the call site reads as a sentence: `acc.withdraw(150)` says what happens, while `withdraw(account, 150)` says how it is implemented."
        },
        {
          type: "table",
          head: ["Term", "Meaning", "In the example"],
          rows: [
            ["class", "The blueprint: what every account has, and what it can do", "`Account`"],
            ["instance", "One concrete thing built from the blueprint", "`acc`"],
            ["attribute", "Data attached to one instance", "`acc.balance`"],
            ["method", "A function that belongs to the class and receives the instance", "`acc.deposit(30)`"]
          ]
        },
        { type: "h", text: "What you gain, concretely" },
        {
          type: "list",
          items: [
            "**Validation in one place.** Every `Account` ever created runs the same `__init__`.",
            "**A discoverable vocabulary.** `dir(acc)` and autocomplete list the operations instead of leaving you to guess keys.",
            "**Safe change.** Rename `balance` inside one class and every caller keeps working.",
            "**Composition.** An `Account` can hold a list of `Transaction` objects; a dict of dicts quickly becomes unreadable."
          ]
        },
        {
          type: "p",
          text: "One warning before you convert everything: a class that only holds attributes is a dictionary wearing a costume. Behaviour is what earns the class. If the only methods are `__init__` and `describe`, a dataclass (lesson 8.4) is the honest choice — and if the class never protects a rule, ask whether you needed a class at all."
        },
        {
          type: "p",
          text: "The moment a class starts answering questions about itself, the design pays off. A method like `can_afford` reads as a sentence at the call site, and the rule behind it lives in exactly one place:"
        },
        {
          type: "code",
          caption: "behaviour.py",
          code:
`class Wallet:
    def __init__(self, balance=0.0, overdraft=0.0):
        self.balance = float(balance)
        self.overdraft = float(overdraft)

    def can_afford(self, price):
        return price <= self.balance + self.overdraft

    def spend(self, price):
        if not self.can_afford(price):
            raise ValueError(f"cannot afford {price:.2f}")
        self.balance -= price


wallet = Wallet(20.0, 5.0)
print(wallet.can_afford(24.0))     # True
wallet.spend(24.0)
print(wallet.balance)              # -4.0
print(wallet.can_afford(2.0))      # False — only 1.0 of room left`
        },
        {
          type: "p",
          text: "`spend` did not restate the rule; it called `can_afford`. One method to change, one behaviour to test, and a caller can write `if wallet.can_afford(price)` without knowing how the limit is calculated. That is the value proposition of objects in three lines — and it is why the rule should never be copied into a second method."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Do not class-ify everything",
          text:
            "A class earns its keep when data has rules, when several functions operate on the same record, or when you need many of them. A single transformation (`def vat(amount)`) should stay a function. A fixed record with no behaviour is often better as a `NamedTuple` or a dataclass — you meet both in 8.4 and module 9."
        },
        {
          type: "p",
          text: "The habit to build: whenever you catch yourself writing `record[\"key\"]` in more than two functions, that record wants to be a class. The same signal applies to parallel lists — `names[i]` and `scores[i]` are an object that has not been written yet."
        }
      ],
      exercises: [
        {
          title: "From dict to class",
          difficulty: 1,
          prompt:
            "Rewrite this dictionary-and-function pair as a `Book` class with a `describe()` method. Creating a `Book` must require a title and an author, and pages must default to 0.",
          tasks: [
            "Give `__init__` the signature `(self, title, author, pages=0)`.",
            "Move `describe` into the class and use `self` instead of dictionary keys.",
            "Create two books and print both descriptions."
          ],
          hints: [
            "Inside a method, `self.title` replaces `book[\"title\"]`.",
            "Methods take `self` first, but you do not pass it when calling `book.describe()`."
          ],
          starter:
`book = {"title": "Dune", "author": "Herbert", "pages": 412}


def describe(b):
    return f"{b['title']} by {b['author']} ({b['pages']} pp.)"


print(describe(book))`,
          solution:
`class Book:
    def __init__(self, title, author, pages=0):
        self.title = title
        self.author = author
        self.pages = pages

    def describe(self):
        return f"{self.title} by {self.author} ({self.pages} pp.)"


dune = Book("Dune", "Herbert", 412)
notes = Book("Thinking in Systems", "Meadows")

print(dune.describe())
print(notes.describe())`,
          explanation:
            "The behaviour is identical, but `notes` now gets `pages=0` from the default, and a caller cannot invent an unexpected key. Notice the call site: `dune.describe()` needs no argument, because the instance already knows which book it is."
        },
        {
          title: "Two parallel lists, one class",
          difficulty: 2,
          prompt:
            "This code keeps names and scores in separate lists and loops by index. Replace both lists with a list of `Student` objects, each with a `name`, a `score`, and an `is_passing()` method (60 or above).",
          tasks: [
            "Define `Student` with `__init__(self, name, score)`.",
            "Build the list from the same five pairs of data.",
            "Print each student's name, score and pass/fail status using a method, not an index."
          ],
          hints: [
            "`for name, score in zip(names, scores)` is fine for building the objects.",
            "A method returning a bool reads better at the call site than an inline comparison."
          ],
          starter:
`names = ["Ada", "Grace", "Alan", "Katherine", "Linus"]
scores = [91, 84, 58, 97, 61]

for i in range(len(names)):
    status = "pass" if scores[i] >= 60 else "fail"
    print(f"{names[i]}: {scores[i]} ({status})")`,
          solution:
`class Student:
    def __init__(self, name, score):
        self.name = name
        self.score = score

    def is_passing(self):
        return self.score >= 60

    def describe(self):
        status = "pass" if self.is_passing() else "fail"
        return f"{self.name}: {self.score} ({status})"


pairs = [("Ada", 91), ("Grace", 84), ("Alan", 58), ("Katherine", 97), ("Linus", 61)]
students = [Student(name, score) for name, score in pairs]

for student in students:
    print(student.describe())`,
          explanation:
            "Parallel lists are the classic symptom of a missing class: the pairing exists only in the programmer's head, so sorting one list silently corrupts the other. `is_passing` is now the only place the threshold lives — changing 60 to 65 is one edit, not a search across the file."
        },
        {
          title: "Where the rule should live",
          difficulty: 2,
          prompt:
            "In this shopping-cart code the 10% discount rule is repeated in two places. Refactor to a `Cart` class with `add_item(name, price)`, `subtotal()`, `total()` and `describe()`, keeping the rule in exactly one place. Reject items with a non-positive price.",
          tasks: [
            "Store items as a list of `(name, price)` tuples inside the instance.",
            "Keep the discount rate as a class-level constant.",
            "Prove the duplication is gone: change the rate once and check both `total()` call sites."
          ],
          hints: [
            "A constant written as `DISCOUNT = 0.10` inside the class body is reachable as `self.DISCOUNT`.",
            "`sum(price for name, price in self.items)` avoids building an intermediate list."
          ],
          starter:
`items = []
items.append(("Coffee", 3.5))
items.append(("Sandwich", 6.0))

subtotal = sum(price for name, price in items)
print(f"subtotal {subtotal:.2f}")
print(f"discounted {subtotal * 0.9:.2f}")

# ...later, in another function
another_subtotal = sum(price for name, price in items)
print(f"discounted again {another_subtotal * 0.9:.2f}")`,
          solution:
`class Cart:
    DISCOUNT = 0.10

    def __init__(self):
        self.items = []

    def add_item(self, name, price):
        if price <= 0:
            raise ValueError(f"price for {name!r} must be positive")
        self.items.append((name, price))

    def subtotal(self):
        return sum(price for name, price in self.items)

    def total(self):
        return round(self.subtotal() * (1 - self.DISCOUNT), 2)

    def describe(self):
        return f"{len(self.items)} items, subtotal {self.subtotal():.2f}, total {self.total():.2f}"


cart = Cart()
cart.add_item("Coffee", 3.5)
cart.add_item("Sandwich", 6.0)
print(cart.describe())`,
          explanation:
            "The discount is now a single constant and a single expression. `self.DISCOUNT` reads the class attribute, so a subclass can override it later without touching `total()` — a small example of the extensibility you get in module 9. Validation in `add_item` is the second win: an invalid cart can no longer be built."
        },
        {
          title: "Rescue a script with a global",
          difficulty: 3,
          prompt:
            "This script keeps its state in module-level globals, which means two wallets cannot exist and any function can corrupt the balance. Refactor it to a `Wallet` class with `earn`, `spend` and `statement`, where spending more than the balance raises `ValueError`.",
          tasks: [
            "No `global` statements may remain.",
            "`history` starts empty as an instance attribute and records `(\"earn\", amount)` or `(\"spend\", amount)`.",
            "Create two wallets and show that their balances are independent."
          ],
          hints: [
            "The bug that lets the balance go negative is a missing check in `spend`, not a problem with `global` itself.",
            "`history` must be created inside `__init__`, or both wallets will share one list."
          ],
          starter:
`balance = 0.0
history = []


def earn(amount):
    global balance
    balance += amount
    history.append(("earn", amount))


def spend(amount):
    global balance
    balance -= amount
    history.append(("spend", amount))


earn(100)
spend(140)
print(balance)`,
          solution:
`class Wallet:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0.0
        self.history = []

    def earn(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.balance += amount
        self.history.append(("earn", amount))

    def spend(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        if amount > self.balance:
            raise ValueError(f"insufficient funds: balance {self.balance:.2f}")
        self.balance -= amount
        self.history.append(("spend", amount))

    def statement(self):
        lines = [f"{self.owner}'s wallet"]
        for kind, amount in self.history:
            sign = "+" if kind == "earn" else "-"
            lines.append(f"  {sign}{amount:.2f}")
        lines.append(f"  balance {self.balance:.2f}")
        return "\\n".join(lines)


ada = Wallet("Ada")
grace = Wallet("Grace")
ada.earn(100)
ada.spend(40)
grace.earn(10)
print(ada.statement())
print(grace.statement())`,
          explanation:
            "The original let `spend(140)` drive the balance to -40 because nothing guarded it. The class version makes the invariant explicit and testable, and a per-instance `history` is what makes two wallets possible at all — a real bug that module-level state makes unavoidable. This is the point where `global` becomes a code smell rather than a style preference."
        }
      ],
      quiz: [
        {
          question: "Which symptom most reliably means a dictionary should become a class?",
          options: [
            "The dictionary has more than three keys",
            "Several functions take the same dictionary and depend on its exact key names",
            "The dictionary is created inside a loop",
            "The dictionary contains a list"
          ],
          answer: 1,
          why:
            "Duplicated key knowledge is the real coupling cost: rename one key and every function breaks at runtime. Size alone is not the signal — a five-key dictionary used by one function is fine, and a two-key one used by eight functions is not."
        },
        {
          question: "What is the difference between `account.balance` and `account.withdraw(20)`?",
          options: [
            "Nothing — both change the account's state",
            "One is an attribute lookup, the other is a method call that can enforce rules",
            "Attributes are read-only, methods are writable",
            "`balance` is copied, so changing it has no effect"
          ],
          answer: 1,
          why:
            "Both can change state, which is exactly the danger: reaching into `balance` skips whatever checks the class enforces. Methods exist so every state change runs the same rule. Option 4 is false — assigning to `account.balance` really does change that instance."
        }
      ],
      checklist: [
        "You can state the difference between a class and an instance without looking it up.",
        "You have converted at least one dict-plus-functions design into a class.",
        "You can name one case where a plain function is still the better choice.",
        "You can explain why parallel lists are a design smell."
      ]
    },

    {
      id: "8.2",
      title: "Classes, instances and __init__",
      about: "What `self` really is, how instances are built, and the shared-mutable trap.",
      kind: "Concept + practice",
      minutes: 35,
      objectives: [
        "Write a class with an `__init__` that sets up its own attributes.",
        "Explain what `self` refers to and why it is explicit.",
        "Distinguish instance attributes from class attributes and predict which is shared.",
        "Recognise and fix a mutable class attribute used as per-instance state."
      ],
      blocks: [
        {
          type: "p",
          text: "A class describes a shape; each instance is one thing of that shape. `__init__` is the method Python calls automatically right after creating the instance, and it is where you give that instance its starting state."
        },
        {
          type: "code",
          caption: "book.py",
          code:
`class Book:
    def __init__(self, title, author, pages):
        self.title = title
        self.author = author
        self.pages = pages

    def describe(self):
        return f"{self.title} by {self.author}, {self.pages} pages"


a = Book("Dune", "Herbert", 412)
b = Book("Solaris", "Lem", 204)

print(a.describe())
print(b.describe())
print(a.title, "|", b.title)`
        },
        {
          type: "p",
          text: "`self` is the instance the method was called on. It is an ordinary parameter that Python fills in for you, which is why `a.describe()` works although `describe` is declared with one parameter. Writing the call by hand makes the mechanism plain:"
        },
        {
          type: "code",
          caption: "REPL — self is not magic",
          code:
`>>> a.describe()
'Dune by Herbert, 412 pages'
>>> Book.describe(a)          # exactly the same call
'Dune by Herbert, 412 pages'`
        },
        {
          type: "p",
          text: "Each instance keeps its **own** dictionary of attributes, which is what makes two books independent:"
        },
        {
          type: "code",
          caption: "REPL",
          code:
`>>> a.__dict__
{'title': 'Dune', 'author': 'Herbert', 'pages': 412}
>>> b.__dict__
{'title': 'Solaris', 'author': 'Lem', 'pages': 204}
>>> a.pages = 500
>>> b.pages
204`
        },
        {
          type: "p",
          text: "The name `self` is a convention, not a keyword — but rename it and every Python programmer will wince, so keep it."
        },
        {
          type: "p",
          text: "Two smaller facts save time later. `__init__` runs on every call to the class, so a validation error means no object exists at all — you never end up holding a half-built instance. And because attributes live in `__dict__`, a typo on read raises immediately (`self.pirce`), while a typo on write silently creates a new attribute. That asymmetry is worth remembering when an attribute seems to vanish."
        },
        { type: "h", text: "Instance attributes vs class attributes" },
        {
          type: "p",
          text: "An attribute assigned through `self` belongs to one instance. An attribute defined in the class body belongs to the class itself and is visible to every instance through lookup. That is useful for constants and for counters."
        },
        {
          type: "code",
          caption: "shelf.py",
          code:
`class Shelf:
    library_name = "City Library"        # class attribute: shared
    created = 0                          # class attribute: counter

    def __init__(self, label):
        self.label = label               # instance attribute
        Shelf.created += 1

    def describe(self):
        return f"{self.label} @ {self.library_name}"


s1 = Shelf("Fiction")
s2 = Shelf("Science")
print(s1.describe())
print(s1.label, s2.label)
print(Shelf.created)        # 2
print(s1.created)           # 2 — found on the class`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Read class state through the class name",
          text:
            "`Shelf.created` says *this is class-level state*. `s1.created` happens to work by lookup, but if anyone later writes `s1.created = 5`, they create an instance attribute that shadows the class one and the counter quietly forks. Always read and write class state through the class name."
        },
        {
          type: "p",
          text: "Class attributes are the right home for exactly two things: constants every instance shares (`DISCOUNT`, `MAX_RETRIES`) and a small amount of class-wide bookkeeping such as an id counter. Anything that describes one object — a name, a balance, a list of items — must be assigned in `__init__`, because that is the only code that runs once per object."
        },
        { type: "h", text: "The shared-mutable trap" },
        {
          type: "p",
          text: "The dangerous case is a mutable class attribute that was meant to be per-instance — a list, dict or set defined in the class body. Every instance without its own copy shares the same object."
        },
        {
          type: "code",
          caption: "bug.py",
          code:
`class Team:
    members = []          # intended: one list per team

    def __init__(self, name):
        self.name = name

    def add(self, person):
        self.members.append(person)


a = Team("Alpha")
b = Team("Beta")
a.add("Ada")
print(a.members)        # ['Ada']
print(b.members)        # ['Ada']  <- wrong team`
        },
        {
          type: "p",
          text: "`a.add(\"Ada\")` mutates the single list owned by the class, so `b` sees it too. The fix is one line: create the list inside `__init__`, which runs once per instance."
        },
        {
          type: "code",
          caption: "fixed.py",
          code:
`class Team:
    def __init__(self, name, members=None):
        self.name = name
        self.members = list(members) if members else []

    def add(self, person):
        self.members.append(person)


a = Team("Alpha")
b = Team("Beta")
a.add("Ada")
print(a.members)        # ['Ada']
print(b.members)        # []`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Never use a mutable default argument",
          text:
            "Writing `def __init__(self, members=[])` creates the same trap a second way: default arguments are evaluated once, when the function is defined, so every call that omits the argument gets the same list. The `None`-then-build pattern above is the standard fix, and it applies to every function, not just `__init__`."
        },
        { type: "h", text: "__init__ is not a constructor" },
        {
          type: "p",
          text: "By the time `__init__` runs, the object already exists — Python created it with `__new__` and then passes it in. That is why `__init__` may not return anything except `None`, and why validating in it is the right habit: an object that cannot be valid should never finish being built."
        },
        {
          type: "code",
          caption: "validated.py",
          code:
`class Temperature:
    def __init__(self, celsius):
        celsius = float(celsius)
        if celsius < -273.15:
            raise ValueError("below absolute zero")
        self.celsius = celsius


t = Temperature(21.5)
print(t.celsius)

try:
    t2 = Temperature(-300)
except ValueError as err:
    print(f"rejected: {err}")`
        },
        {
          type: "callout",
          kind: "tip",
          title: "Keep __init__ boring",
          text:
            "Assign, validate, and nothing else. Network calls, file reads and expensive computation belong in a separate method or a classmethod factory, so constructing an object in a test stays instant and free of side effects. You will rely on this rule in module 12's repository layer."
        }
      ],
      exercises: [
        {
          title: "A Book with a required shape",
          difficulty: 1,
          prompt:
            "Write a `Book` class whose `__init__` takes `title`, `author`, `pages` and `year`. `pages` and `year` should default to `None`. Add a `describe()` returning one line, and create three books, one of them omitting the optional fields.",
          tasks: [
            "Everything must be set through `self` inside `__init__`.",
            "`describe()` must handle a `None` year without printing the word None.",
            "Print `book.__dict__` for one instance to see the stored attributes."
          ],
          hints: [
            "A conditional expression keeps `describe()` to one return: `self.year if self.year else 'unknown'`.",
            "`__dict__` shows instance attributes only, not methods."
          ],
          solution:
`class Book:
    def __init__(self, title, author, pages=None, year=None):
        self.title = title
        self.author = author
        self.pages = pages
        self.year = year

    def describe(self):
        pages = f"{self.pages} pp." if self.pages else "pages unknown"
        year = self.year if self.year else "year unknown"
        return f"{self.title} by {self.author} ({pages}, {year})"


dune = Book("Dune", "Herbert", 412, 1965)
solaris = Book("Solaris", "Lem", 204)
unknown = Book("Draft", "You")

print(dune.describe())
print(solaris.describe())
print(unknown.describe())
print(dune.__dict__)`,
          explanation:
            "Defaults of `None` let you distinguish *not supplied* from a real value, which matters more as classes grow. Printing `__dict__` is the quickest way to see what an instance actually stores — a habit worth keeping when `__init__` gets long."
        },
        {
          title: "Fix the shared list",
          difficulty: 2,
          prompt:
            "The `Playlist` class below leaks songs between playlists. Fix it without changing the public API (`name` in the constructor, `add`, `titles`), and explain in a comment which line caused the bug.",
          tasks: [
            "Do not use a mutable default argument in the fix.",
            "Verify with two playlists: add a song to one and print both.",
            "Also make `titles()` return a copy so callers cannot mutate internal state."
          ],
          hints: [
            "The list lives in the class body, so it is created once for the whole class.",
            "`return list(self.songs)` hands out a copy."
          ],
          starter:
`class Playlist:
    songs = []

    def __init__(self, name):
        self.name = name

    def add(self, title):
        self.songs.append(title)

    def titles(self):
        return self.songs`,
          solution:
`class Playlist:
    def __init__(self, name):
        self.name = name
        self.songs = []          # was: songs = [] in the class body

    def add(self, title):
        self.songs.append(title)

    def titles(self):
        return list(self.songs)  # copy, so callers cannot mutate our list


road_trip = Playlist("Road trip")
study = Playlist("Study")
road_trip.add("Highway Star")
study.add("Nocturne")

print(road_trip.titles())    # ['Highway Star']
print(study.titles())        # ['Nocturne']
print(len(road_trip.songs))  # 1`,
          explanation:
            "`songs = []` in the class body executes exactly once, when the class is created, so all playlists shared it. Returning a copy from `titles()` is the second half of the fix: if a caller could run `playlist.titles().clear()`, the invariant would break from outside the class. This bug ships in real code more often than you would believe."
        },
        {
          title: "Class-level counter, instance-level data",
          difficulty: 2,
          prompt:
            "Build a `Ticket` class with an id generated from a class attribute counter starting at 1000. Each ticket stores its own seat and price. Print all tickets and the total number issued.",
          tasks: [
            "Increment the counter through the class name, not the instance.",
            "Assign the id before incrementing so the first ticket is 1000.",
            "Create four tickets and print a small table."
          ],
          hints: [
            "`Ticket.next_id += 1` inside `__init__` works; `self.next_id += 1` does not do what you want.",
            "Read the counter back with `Ticket.next_id`, not `ticket.next_id`."
          ],
          solution:
`class Ticket:
    next_id = 1000

    def __init__(self, seat, price):
        if price < 0:
            raise ValueError("price cannot be negative")
        self.ticket_id = Ticket.next_id
        Ticket.next_id += 1
        self.seat = seat
        self.price = price

    def describe(self):
        return f"#{self.ticket_id} seat {self.seat} at {self.price:.2f}"


tickets = [Ticket("A1", 45.0), Ticket("A2", 45.0), Ticket("B7", 30.0), Ticket("C3", 30.0)]
for t in tickets:
    print(t.describe())
print(f"issued: {Ticket.next_id - 1000}")`,
          explanation:
            "`self.next_id += 1` would read the class value and then create an instance attribute, leaving the class counter frozen — a silent bug that only shows up from the second ticket onward. Incrementing through the class name is the rule. The same pattern gives you auto-incrementing ids in the capstone, though a database sequence does it better."
        },
        {
          title: "Inventory from a dict of dicts",
          difficulty: 3,
          prompt:
            "Convert this nested dictionary into `Product` instances. Add a `restock(n)` method that rejects non-positive quantities and a `value()` returning price times quantity. Keep the report working and sort it by total value, highest first.",
          tasks: [
            "One `Product` per entry, built from the dictionary data.",
            "Reject a non-positive restock with `ValueError`.",
            "Print the total stock value at the end."
          ],
          hints: [
            "Build objects with a list comprehension over `catalog.items()`.",
            "`sorted(products, key=lambda p: p.value(), reverse=True)` sorts without touching the class."
          ],
          starter:
`catalog = {
    "KB-01": {"name": "Keyboard", "price": 49.9, "qty": 12},
    "MS-02": {"name": "Mouse", "price": 24.5, "qty": 30},
    "MN-03": {"name": "Monitor", "price": 189.0, "qty": 4},
}

for sku, data in catalog.items():
    print(f"{sku} {data['name']:<10} {data['qty']:>3} x {data['price']:.2f}")`,
          solution:
`class Product:
    def __init__(self, sku, name, price, qty=0):
        if price < 0:
            raise ValueError("price cannot be negative")
        if qty < 0:
            raise ValueError("qty cannot be negative")
        self.sku = sku
        self.name = name
        self.price = price
        self.qty = qty

    def restock(self, amount):
        if amount <= 0:
            raise ValueError("restock amount must be positive")
        self.qty += amount

    def value(self):
        return round(self.price * self.qty, 2)

    def describe(self):
        return f"{self.sku} {self.name:<10} {self.qty:>3} x {self.price:>7.2f} = {self.value():>9.2f}"


catalog = {
    "KB-01": {"name": "Keyboard", "price": 49.9, "qty": 12},
    "MS-02": {"name": "Mouse", "price": 24.5, "qty": 30},
    "MN-03": {"name": "Monitor", "price": 189.0, "qty": 4},
}

products = [Product(sku, data["name"], data["price"], data["qty"]) for sku, data in catalog.items()]
products[2].restock(6)

for product in sorted(products, key=lambda p: p.value(), reverse=True):
    print(product.describe())

print(f"total stock value: {sum(p.value() for p in products):.2f}")`,
          explanation:
            "The dictionary of dictionaries was not wrong, just fragile: nothing stopped `qty` becoming a string. Converting at the boundary means validation happens once. Note `key=lambda p: p.value()` — the class does not need to know it will be sorted, which is the healthy separation and a preview of module 10's comparison methods."
        }
      ],
      quiz: [
        {
          question: "What is `self` inside a method?",
          options: [
            "A keyword that refers to the class object",
            "The instance the method was called on, passed automatically",
            "A copy of the object made for the call",
            "The module the class is defined in"
          ],
          answer: 1,
          why:
            "`a.describe()` is equivalent to `Book.describe(a)`, which is why the parameter exists at all. It is not a keyword (you could name it `this`), and no copy is made — mutations through `self` affect the original instance."
        },
        {
          question: "Why does `songs = []` in a class body cause playlists to share songs?",
          options: [
            "Because lists are immutable and get cached",
            "Because the assignment runs once when the class is created, so every instance looks up the same list",
            "Because Python copies lists lazily on first append",
            "Because `__init__` is called only once per class"
          ],
          answer: 1,
          why:
            "Class body statements execute a single time, at class creation. Instance attributes must be assigned through `self` inside `__init__` to exist per object. Option 3 is the reverse of the truth: an append mutates the shared object immediately."
        }
      ],
      checklist: [
        "You can explain why `a.method()` needs no explicit `self` argument.",
        "You know where instance attributes are created and where class attributes live.",
        "You can spot a mutable class attribute in under five seconds.",
        "Your `__init__` methods only validate and assign."
      ]
    },

    {
      id: "8.3",
      title: "Methods, state and invariants",
      about: "Methods as the only door to state, with an account that cannot be overdrawn.",
      kind: "Workshop",
      minutes: 40,
      objectives: [
        "Separate methods that read state from methods that change it.",
        "State and enforce an invariant in one place.",
        "Explain why direct attribute mutation from outside the class is a defect.",
        "Keep a history of state changes inside the object that owns the state."
      ],
      blocks: [
        {
          type: "p",
          text: "An **invariant** is something that must be true about an object at all times: a balance never below its overdraft limit, a quantity never negative, an end date never before a start date. Methods are the mechanism that keeps invariants true — every method must leave the object valid, whatever it was handed."
        },
        {
          type: "code",
          caption: "account.py",
          code:
`class BankAccount:
    def __init__(self, owner, balance=0.0, overdraft=100.0):
        if balance < 0:
            raise ValueError("opening balance cannot be negative")
        if overdraft < 0:
            raise ValueError("overdraft limit cannot be negative")
        self.owner = owner
        self.balance = float(balance)
        self.overdraft = float(overdraft)

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("withdrawal must be positive")
        if self.balance - amount < -self.overdraft:
            raise ValueError(f"declined: overdraft limit is {self.overdraft:.2f}")
        self.balance -= amount

    def available(self):
        return self.balance + self.overdraft

    def __str__(self):
        return f"{self.owner}: {self.balance:.2f} (available {self.available():.2f})"


acc = BankAccount("Ada", 120.0, 50.0)
acc.deposit(30)
acc.withdraw(180)
print(acc)

try:
    acc.withdraw(50)
except ValueError as err:
    print(f"refused: {err}")`
        },
        {
          type: "table",
          head: ["Method", "Reads state", "Changes state", "Rule enforced"],
          rows: [
            ["`deposit`", "no", "yes", "amount > 0"],
            ["`withdraw`", "yes", "yes", "amount > 0 and balance stays within overdraft"],
            ["`available`", "yes", "no", "none — pure calculation"],
            ["`__str__`", "yes", "no", "none — formatting only"]
          ]
        },
        {
          type: "p",
          text: "Read-only methods are the easiest to test and the safest to call from anywhere. Aim for most of a class to be read-only calculation, with a small number of carefully guarded mutators. A class where every method changes state is a class whose behaviour you can never fully predict."
        },
        {
          type: "callout",
          kind: "tip",
          title: "One rule, one place",
          text:
            "Notice that `withdraw` is the only place the overdraft limit is checked, and `deposit` is the only place positivity is checked. If a second method ever needs the same rule, it should call the first method rather than copy the check — two copies of a rule always drift apart."
        },
        { type: "h", text: "Why outside mutation is a defect" },
        {
          type: "p",
          text: "Python will not stop anyone from assigning to `acc.balance` directly. That is a language fact, not an accident, and it means the invariant holds only if callers cooperate. A single careless line undoes every guard you wrote:"
        },
        {
          type: "code",
          caption: "terminal",
          code:
`>>> acc = BankAccount("Ada", 120.0, 50.0)
>>> acc.balance -= 500
>>> acc.balance
-380.0
>>> acc.withdraw(10)          # now the object is already invalid
ValueError: declined: overdraft limit is 50.00`
        },
        {
          type: "p",
          text: "The lesson is not to add `private` keywords — Python has none. The lesson is that **attributes are a public API**: code outside the class may read them, but changes should go through methods that keep the rules. Lesson 8.5 shows how properties let you enforce that for assignment as well."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "A failed withdrawal must not partially apply",
          text:
            "Check every condition **before** the first mutation. If you decrement the balance and then discover the overdraft is exceeded, you have already corrupted the object and an exception cannot undo it. Validate, then act — the same ordering you will need for database transactions in module 11."
        },
        { type: "h", text: "Recording changes inside the object" },
        {
          type: "p",
          text: "If two attributes must stay consistent — a balance and the transactions that produced it — the object should own both and update them together. That is how a statement becomes possible later, and it is the small version of an event log."
        },
        {
          type: "code",
          caption: "account_history.py",
          code:
`class BankAccount:
    def __init__(self, owner, balance=0.0):
        self.owner = owner
        self.balance = float(balance)
        self.history = [("open", float(balance))]

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount
        self.history.append(("deposit", amount))

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("withdrawal must be positive")
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        self.history.append(("withdraw", amount))

    def statement(self):
        rows = [f"{'kind':<10}{'amount':>10}"]
        for kind, amount in self.history:
            rows.append(f"{kind:<10}{amount:>10.2f}")
        rows.append(f"{'balance':<10}{self.balance:>10.2f}")
        return "\\n".join(rows)


acc = BankAccount("Ada", 100)
acc.deposit(40)
acc.withdraw(25)
print(acc.statement())`
        },
        {
          type: "p",
          text: "Should a failed withdrawal raise, or return `False`? Raise, when the failure is exceptional and the caller cannot sensibly continue — an overdraft is exactly that, and an ignored `False` becomes a silent bug. Reserve return values for outcomes the caller must handle routinely, such as a lookup that may legitimately find nothing:"
        },
        {
          type: "code",
          caption: "raise_vs_return.py",
          code:
`class Account:
    def __init__(self, balance):
        self.balance = balance

    def try_withdraw(self, amount):
        """Return what was actually withdrawn; 0.0 means refused."""
        if amount > self.balance:
            return 0.0
        self.balance -= amount
        return amount


acc = Account(50.0)
print(acc.try_withdraw(90))     # 0.0 — a refusal the caller must handle
print(acc.balance)              # 50.0 — untouched


def withdraw_strict(account, amount):
    if amount > account.balance:
        raise ValueError("insufficient funds")
    account.balance -= amount


try:
    withdraw_strict(acc, 90)
except ValueError as err:
    print(f"refused: {err}")`
        },
        {
          type: "p",
          text: "The two designs answer different questions. `try_withdraw` says *how much of this request could I satisfy*, which suits a batch payment run that should keep going. `withdraw_strict` says *this operation is invalid*, which suits an interactive command. Choose one per operation and stay consistent: mixing both is how callers learn to ignore real failures."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Floats are not money",
          text:
            "`0.1 + 0.2` is not exactly `0.3`, so a bank built on floats will eventually disagree with itself by a cent. Real systems store integer cents (`1250` for 12.50) or use `decimal.Decimal`. For this course, rounding at the boundary with `round(x, 2)` is acceptable — just know why it is a compromise."
        }
      ],
      exercises: [
        {
          title: "An account that cannot be overdrawn",
          difficulty: 1,
          prompt:
            "Write `BankAccount` with `owner`, `balance`, `deposit(amount)`, `withdraw(amount)` and `available()`. Withdrawal beyond the balance must raise `ValueError`. Both methods reject non-positive amounts.",
          tasks: [
            "Validate before mutating, never after.",
            "`available()` returns the balance without changing anything.",
            "Prove the guard works with a `try`/`except` block that prints the refusal."
          ],
          hints: [
            "Two separate `if` checks per method: one for sign, one for the balance rule.",
            "Include the attempted amount in the error message so the output is useful."
          ],
          solution:
`class BankAccount:
    def __init__(self, owner, balance=0.0):
        if balance < 0:
            raise ValueError("opening balance cannot be negative")
        self.owner = owner
        self.balance = float(balance)

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("withdrawal must be positive")
        if amount > self.balance:
            raise ValueError(f"cannot withdraw {amount:.2f} from {self.balance:.2f}")
        self.balance -= amount

    def available(self):
        return self.balance


acc = BankAccount("Ada", 100)
acc.deposit(40)
try:
    acc.withdraw(500)
except ValueError as err:
    print(f"refused: {err}")
print(f"{acc.owner}: {acc.balance:.2f}")`,
          explanation:
            "Checking before mutating is the whole discipline. If the balance check came after `self.balance -= amount`, the exception would leave the account wrong and no caller could repair it. Note the error message names both numbers — a refusal that cannot be acted on is not much better than silence."
        },
        {
          title: "Fix an account with three holes",
          difficulty: 2,
          prompt:
            "This class accepts negative deposits, allows unlimited withdrawal, and prints a balance that drifts after a failed call. Fix all three, keeping the method names and constructor signature.",
          tasks: [
            "Add the missing validation to `deposit` and `withdraw`.",
            "Make sure a refused withdrawal leaves `balance` untouched.",
            "Keep the `report()` output format identical."
          ],
          hints: [
            "One of the three bugs is ordering: the mutation happens before the check.",
            "`deposit(-50)` would currently make the owner poorer by depositing."
          ],
          starter:
`class BankAccount:
    def __init__(self, owner, balance=0.0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        self.balance -= amount
        if self.balance < 0:
            raise ValueError("insufficient funds")

    def report(self):
        return f"{self.owner}: {self.balance:.2f}"`,
          solution:
`class BankAccount:
    def __init__(self, owner, balance=0.0):
        if balance < 0:
            raise ValueError("opening balance cannot be negative")
        self.owner = owner
        self.balance = float(balance)

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("withdrawal must be positive")
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount

    def report(self):
        return f"{self.owner}: {self.balance:.2f}"


acc = BankAccount("Ada", 100)
acc.deposit(20)
try:
    acc.withdraw(1000)
except ValueError as err:
    print(f"refused: {err}")
print(acc.report())`,
          explanation:
            "The ordering bug is the instructive one: `self.balance -= amount` followed by a check means a failed withdrawal still takes the money, and the exception only reports the damage. This is why the rule is *validate, then act*. The third hole, an unvalidated opening balance, is the kind of thing a test suite catches in seconds."
        },
        {
          title: "Add a statement",
          difficulty: 2,
          prompt:
            "Extend your `BankAccount` with a `history` list and a `statement()` method that prints every entry aligned in two columns, then the final balance. Failed operations must not appear in the history.",
          tasks: [
            "Record `(\"open\", amount)` at construction, then one entry per successful operation.",
            "Format with `{kind:<10}{amount:>10.2f}` so the columns line up.",
            "Show that a refused withdrawal leaves the history unchanged."
          ],
          hints: [
            "Append only after the guard passes — appending before is the same ordering bug in a different place.",
            "`\"\\n\".join(rows)` builds the multi-line text without repeated prints."
          ],
          solution:
`class BankAccount:
    def __init__(self, owner, balance=0.0):
        if balance < 0:
            raise ValueError("opening balance cannot be negative")
        self.owner = owner
        self.balance = float(balance)
        self.history = [("open", float(balance))]

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount
        self.history.append(("deposit", amount))

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("withdrawal must be positive")
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        self.history.append(("withdraw", amount))

    def statement(self):
        rows = [f"{'kind':<10}{'amount':>10}"]
        rows.append("-" * 20)
        for kind, amount in self.history:
            rows.append(f"{kind:<10}{amount:>10.2f}")
        rows.append("-" * 20)
        rows.append(f"{'balance':<10}{self.balance:>10.2f}")
        return "\\n".join(rows)


acc = BankAccount("Ada", 100)
acc.deposit(40)
try:
    acc.withdraw(500)
except ValueError:
    pass
acc.withdraw(25)
print(acc.statement())
print(f"entries: {len(acc.history)}")   # 3: open, deposit, withdraw`,
          explanation:
            "The history is a second copy of the truth, so it must be updated in the same method that changes the balance — otherwise the two disagree. Printing three entries after a failed withdrawal proves the guard runs before both mutations. This same shape becomes the transaction ledger in module 11."
        },
        {
          title: "A savings plan with a monthly rule",
          difficulty: 3,
          prompt:
            "Build a `SavingsPlan` class that starts with a balance and, for a number of months, applies monthly interest then a fixed fee. The balance must never go negative: if the fee would overdraw it, raise `ValueError` naming the month.",
          tasks: [
            "Constructor: `(name, balance, annual_rate, monthly_fee)`.",
            "`simulate(months)` applies interest then the fee, mutating state, and returns the final balance.",
            "Reject a negative rate or fee at construction; keep a list of `(month, balance)` snapshots."
          ],
          hints: [
            "Monthly rate is `annual_rate / 12`; apply it before the fee so the fee cannot be paid from interest you did not earn.",
            "Check `balance - fee < 0` and raise before subtracting."
          ],
          solution:
`class SavingsPlan:
    def __init__(self, name, balance, annual_rate, monthly_fee):
        if balance < 0:
            raise ValueError("balance cannot be negative")
        if annual_rate < 0:
            raise ValueError("rate cannot be negative")
        if monthly_fee < 0:
            raise ValueError("fee cannot be negative")
        self.name = name
        self.balance = float(balance)
        self.annual_rate = annual_rate
        self.monthly_fee = monthly_fee
        self.snapshots = []

    def simulate(self, months):
        if months < 0:
            raise ValueError("months cannot be negative")
        for month in range(1, months + 1):
            self.balance *= 1 + self.annual_rate / 12
            if self.balance - self.monthly_fee < 0:
                raise ValueError(f"month {month}: balance {self.balance:.2f} cannot cover the fee")
            self.balance -= self.monthly_fee
            self.snapshots.append((month, round(self.balance, 2)))
        return round(self.balance, 2)


plan = SavingsPlan("Rainy day", 1000.0, 0.04, 2.0)
print(plan.simulate(3))
print(plan.snapshots)

fragile = SavingsPlan("Too thin", 1.0, 0.0, 5.0)
try:
    fragile.simulate(1)
except ValueError as err:
    print(f"stopped: {err}")`,
          explanation:
            "The snapshots make a simulation debuggable: you can see which month broke rather than only the final number. Note the ordering decision — interest first, fee second — is a business rule, so it lives in exactly one method and can be argued about in one place. Rounding only at the boundary keeps the running total from drifting."
        }
      ],
      quiz: [
        {
          question: "A `withdraw` method subtracts the amount and *then* checks whether the balance went negative. What is wrong?",
          options: [
            "Nothing — the exception stops the program, so the balance does not matter",
            "The object is already corrupted when the exception is raised, and no caller can repair it",
            "It is slower than checking first",
            "`ValueError` should be raised before subtracting for style reasons only"
          ],
          answer: 1,
          why:
            "An exception does not roll back a mutation. If the object is left in an invalid state, every later method inherits the problem, which is the definition of a broken invariant. This is the same reason database transactions commit only after all checks pass."
        },
        {
          question: "Why is reading `acc.balance` acceptable while assigning to it is discouraged?",
          options: [
            "Reading is faster than writing",
            "Reading cannot break an invariant; assigning can bypass every rule the class enforces",
            "Python marks attributes read-only after `__init__`",
            "Assignments are checked by the type system"
          ],
          answer: 1,
          why:
            "A read cannot corrupt state, and callers legitimately need to display values. Assignment is the dangerous half because it skips the checks in `deposit` and `withdraw`. There is no enforcement — Python has no private attributes — so the discipline is convention plus, in 8.5, properties."
        }
      ],
      checklist: [
        "You validate before mutating, always, in every mutator.",
        "You can name the invariant of each class you write in one sentence.",
        "You have added a history list that stays consistent with the main state.",
        "You know why floats are a compromise for money."
      ]
    },

    {
      id: "8.4",
      title: "__str__, __repr__, __eq__ and dataclasses",
      about: "Make your objects print usefully, compare by value, and skip the boilerplate when you can.",
      kind: "Concept + practice",
      minutes: 40,
      objectives: [
        "Explain the difference between `__str__` and `__repr__` and implement both.",
        "Implement value equality with `__eq__`, including the `isinstance` guard.",
        "Explain why defining `__eq__` affects hashing and sets.",
        "Replace boilerplate with `@dataclass` and add validation via `__post_init__`."
      ],
      blocks: [
        {
          type: "p",
          text: "Print an object without teaching it how to print itself and Python gives you this:"
        },
        {
          type: "code",
          caption: "terminal",
          code:
`>>> from book import Book
>>> b = Book("Dune", "Herbert", 412)
>>> print(b)
<__main__.Book object at 0x104a3f0d0>
>>> b
<__main__.Book object at 0x104a3f0d0>`
        },
        {
          type: "p",
          text: "An address in memory is useless to a human and useless in a log. Two dunder methods fix it, and they serve different audiences."
        },
        {
          type: "table",
          head: ["Method", "Audience", "Called by", "Should look like"],
          rows: [
            ["`__str__`", "end users of your program", "`str(x)`, `print(x)`, f-strings", "readable prose"],
            ["`__repr__`", "developers, logs, the REPL", "`repr(x)`, the REPL, containers", "unambiguous, ideally rebuildable"]
          ]
        },
        {
          type: "code",
          caption: "printable.py",
          code:
`class Book:
    def __init__(self, title, author, pages):
        self.title = title
        self.author = author
        self.pages = pages

    def __str__(self):
        return f"{self.title} by {self.author}"

    def __repr__(self):
        return f"Book(title={self.title!r}, author={self.author!r}, pages={self.pages})"


b = Book("Dune", "Herbert", 412)
print(b)             # Dune by Herbert
print([b])           # [Book(title='Dune', author='Herbert', pages=412)]
print(repr(b))       # Book(title='Dune', author='Herbert', pages=412)`
        },
        {
          type: "p",
          text: "Notice the container in the second print: `print` on a list uses the **repr** of its elements, not the str. That is why a good `__repr__` matters even if you never call `repr()` directly — every list, dict and traceback shows it. Use `!r` in f-strings so strings keep their quotes and the difference between `\"42\"` and `42` stays visible."
        },
        {
          type: "callout",
          kind: "tip",
          title: "If you only write one, write __repr__",
          text:
            "Python falls back to `__repr__` when `__str__` is missing, so a single good `__repr__` makes both `print` and containers readable. The reverse is not true: with only `__str__`, lists and logs still show memory addresses."
        },
        {
          type: "p",
          text: "That asymmetry has a practical consequence worth internalising: `__repr__` is what appears in tracebacks, debuggers, log lines and assertion failures. When a test fails with `AssertionError: Money(10.0, 'EUR') != Money(10.0, 'USD')`, the repr is doing the explaining. Half the value of a good `__repr__` is paid out on the days something breaks."
        },
        { type: "h", text: "Equality is identity by default" },
        {
          type: "code",
          caption: "terminal",
          code:
`>>> a = Book("Dune", "Herbert", 412)
>>> c = Book("Dune", "Herbert", 412)
>>> a == c
False
>>> a is c
False`
        },
        {
          type: "p",
          text: "Two objects with identical data are not equal, because `==` falls back to identity. For value objects — money, coordinates, records — that is wrong. Implement `__eq__` and decide what \"the same\" means:"
        },
        {
          type: "code",
          caption: "equality.py",
          code:
`class Money:
    def __init__(self, amount, currency="EUR"):
        self.amount = round(float(amount), 2)
        self.currency = currency

    def __repr__(self):
        return f"Money({self.amount!r}, {self.currency!r})"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.amount == other.amount and self.currency == other.currency

    def __hash__(self):
        return hash((self.amount, self.currency))


a = Money(10, "EUR")
b = Money(10.004, "EUR")
c = Money(10, "USD")

print(a == b)          # True  — both round to 10.0
print(a == c)          # False — different currencies
print(a == 10)         # False — not a Money
print(len({a, b, c}))  # 2     — b is a duplicate of a`
        },
        {
          type: "callout",
          kind: "warn",
          title: "Defining __eq__ silently removes hashing",
          text:
            "Python sets `__hash__ = None` on any class that defines `__eq__`, because equal objects must hash equally. The practical effect: your objects can no longer go in a `set` or be used as dict keys, and you get `TypeError: unhashable type`. Add `__hash__` over the same fields when you need that, as `Money` does above."
        },
        {
          type: "p",
          text:             "Returning `NotImplemented` rather than `False` for a foreign type is not pedantry: it lets Python try the other operand's `__eq__` before giving up, which is how `Money(10) == some_other_type` can behave correctly in both directions."
        },
        {
          type: "p",
          text: "A third printing hook exists, `__format__`, which controls f-string format specs such as `{value:>10}`. You rarely implement it by hand, but if you do, delegate with `format(str(self), spec)` so your type behaves like everything else when someone pads it into a column — and remember that `{value!r}` bypasses `__str__` and `__format__` entirely."
        },
        { type: "h", text: "Dataclasses remove the boilerplate" },
        {
          type: "p",
          text: "Most of what you just wrote is mechanical. `@dataclass` generates `__init__`, `__repr__` and `__eq__` from annotated fields, and leaves you the interesting parts:"
        },
        {
          type: "code",
          caption: "dataclass_version.py",
          code:
`from dataclasses import dataclass


@dataclass(frozen=True)
class Point:
    x: float
    y: float

    def distance_to(self, other):
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5


p = Point(0, 0)
q = Point(3, 4)
print(p)                       # Point(x=0, y=0)
print(p == Point(0, 0))        # True
print(p.distance_to(q))        # 5.0
print({Point(0, 0), Point(0, 0)})   # one element — hashable`
        },
        {
          type: "p",
          text: "`frozen=True` makes instances immutable and hashable, which is exactly right for a coordinate. For mutable records, drop it and use `__post_init__` to validate after the generated `__init__` has assigned the fields:"
        },
        {
          type: "code",
          caption: "validated_dataclass.py",
          code:
`from dataclasses import dataclass, field


@dataclass
class Order:
    customer: str
    items: list = field(default_factory=list)
    discount: float = 0.0

    def __post_init__(self):
        if not self.customer.strip():
            raise ValueError("customer is required")
        if not 0 <= self.discount < 1:
            raise ValueError("discount must be between 0 and 1")

    def total(self):
        return round(sum(self.items) * (1 - self.discount), 2)


o = Order("Ada", [10.0, 5.5], 0.1)
print(o)
print(o.total())

try:
    bad = Order("Ada", [1.0], 1.5)
except ValueError as err:
    print(f"rejected: {err}")`
        },
        {
          type: "table",
          head: ["Situation", "Use"],
          rows: [
            ["A record with fields and little behaviour", "`@dataclass`"],
            ["Immutable value in sets or as a dict key", "`@dataclass(frozen=True)`"],
            ["Complex construction, invariants across several steps", "Explicit class"],
            ["Inheritance with different constructor shapes", "Explicit class"],
            ["Need `__str__` different from `__repr__`", "`@dataclass` plus a hand-written `__str__`"]
          ]
        },
        {
          type: "p",
          text: "The generated `__init__` also imposes field ordering: fields with defaults must come after fields without them, checked when the class is created. Fighting that is usually a sign that the field should be derived rather than stored — move it into a property and both the ordering error and the possibility of drift disappear."
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Mutable defaults in dataclasses",
          text:
            "`items: list = []` raises `ValueError: mutable default <class 'list'> for field items is not allowed` at class definition time. Dataclasses forbid it precisely because of the shared-state bug from lesson 8.2. Use `field(default_factory=list)`, which builds a new list per instance."
        }
      ],
      exercises: [
        {
          title: "Make a product printable",
          difficulty: 1,
          prompt:
            "Add `__str__` and `__repr__` to this `Product` class. The str form should read as a sentence; the repr should show the constructor arguments so it could be pasted back into code.",
          tasks: [
            "`str(product)` must produce `Wireless mouse — 24.50` (two decimals).",
            "`repr(product)` must produce `Product('Wireless mouse', 24.5, 30)`.",
            "Print a list of two products and confirm it shows the repr forms."
          ],
          hints: [
            "Use `!r` on the name so quotes appear in the repr.",
            "A list printed with `print` calls repr on each element."
          ],
          starter:
`class Product:
    def __init__(self, name, price, qty):
        self.name = name
        self.price = price
        self.qty = qty


p = Product("Wireless mouse", 24.5, 30)
print(p)`,
          solution:
`class Product:
    def __init__(self, name, price, qty):
        self.name = name
        self.price = price
        self.qty = qty

    def __str__(self):
        return f"{self.name} \u2014 {self.price:.2f}"

    def __repr__(self):
        return f"Product({self.name!r}, {self.price!r}, {self.qty!r})"


p = Product("Wireless mouse", 24.5, 30)
print(p)
print([p, Product("Keyboard", 49.9, 12)])
print(repr(p))`,
          explanation:
            "The repr is deliberately valid-looking Python: `Product('Wireless mouse', 24.5, 30)` could almost be pasted into a session, which is the standard to aim for. `print` on a list shows reprs, so this is the version your debugging output will actually use."
        },
        {
          title: "Value equality for money",
          difficulty: 2,
          prompt:
            "Write a `Money` class with `amount` and `currency`. Two instances are equal only when both fields match, and equal amounts in the same currency must collapse to one element in a set.",
          tasks: [
            "Round amounts to two decimals in `__init__`.",
            "`__eq__` must return `NotImplemented` for a non-`Money` operand.",
            "Add `__hash__` over the same fields and show a set removing a duplicate."
          ],
          hints: [
            "Hashing uses a tuple of the same fields the equality check uses.",
            "Without `__hash__`, `set()` raises `TypeError: unhashable type: 'Money'`."
          ],
          solution:
`class Money:
    def __init__(self, amount, currency="EUR"):
        self.amount = round(float(amount), 2)
        self.currency = currency

    def __repr__(self):
        return f"Money({self.amount!r}, {self.currency!r})"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.amount == other.amount and self.currency == other.currency

    def __hash__(self):
        return hash((self.amount, self.currency))


a = Money(10, "EUR")
b = Money(10.004, "EUR")
c = Money(10, "GBP")

print(a == b, a == c, a == 10)
print({a, b, c})
print(len({a, b, c}))`,
          explanation:
            "Rounding in the constructor means every comparison works on the same representation — otherwise `10.0` and `10.004` would be unequal for reasons a user cannot see. Equality and hashing must use the same fields, or a set will keep duplicates it should merge. `NotImplemented` (not `False`) keeps comparison working for the other operand's type."
        },
        {
          title: "Turn boilerplate into a dataclass",
          difficulty: 2,
          prompt:
            "This class is all boilerplate plus one rule. Rewrite it as a dataclass with a default-free `list` field, keeping the validation and the `total()` method, and make the printed form show the fields.",
          tasks: [
            "Use `field(default_factory=list)` for the items.",
            "Validate in `__post_init__`: a blank customer or a discount outside 0-1 must raise.",
            "Confirm the generated `__eq__` compares values, not identity."
          ],
          hints: [
            "`__post_init__` runs after the generated `__init__` assigns the fields.",
            "The generated repr already shows `Order(customer=...)`, so you do not need to write one."
          ],
          starter:
`class Order:
    def __init__(self, customer, items=None, discount=0.0):
        if not customer.strip():
            raise ValueError("customer is required")
        if not 0 <= discount < 1:
            raise ValueError("bad discount")
        self.customer = customer
        self.items = items or []
        self.discount = discount

    def total(self):
        return round(sum(self.items) * (1 - self.discount), 2)


o = Order("Ada", [10.0, 5.5], 0.1)
print(o.customer, o.total())`,
          solution:
`from dataclasses import dataclass, field


@dataclass
class Order:
    customer: str
    items: list = field(default_factory=list)
    discount: float = 0.0

    def __post_init__(self):
        if not self.customer.strip():
            raise ValueError("customer is required")
        if not 0 <= self.discount < 1:
            raise ValueError("bad discount")

    def total(self):
        return round(sum(self.items) * (1 - self.discount), 2)


o = Order("Ada", [10.0, 5.5], 0.1)
print(o)
print(o == Order("Ada", [10.0, 5.5], 0.1))
print(o.total())`,
          explanation:
            "The generated `__eq__` compares every field, which is usually what a record wants — and unlike a hand-written `__eq__` it cannot forget a field you add later. `field(default_factory=list)` is mandatory here: a plain `[]` default is rejected at class creation for the same reason it causes shared state in a normal class."
        },
        {
          title: "A frozen value with a computed field",
          difficulty: 3,
          prompt:
            "Build a `Money` as a frozen dataclass with `amount` (in cents, an int) and `currency`. Add a read-only `major` property returning the amount as a float in the main unit, and a `plus(other)` method that refuses mixed currencies.",
          tasks: [
            "Instances must be immutable and hashable.",
            "`major` must be computed, not stored, and must not appear in the constructor.",
            "`plus` returns a new `Money`, leaving both originals untouched."
          ],
          hints: [
            "A frozen dataclass blocks assignment, so a property works and a setter would not.",
            "Return `Money(self.amount + other.amount, self.currency)` — do not mutate `self`."
          ],
          solution:
`from dataclasses import dataclass


@dataclass(frozen=True)
class Money:
    amount: int              # cents
    currency: str = "EUR"

    @property
    def major(self):
        return self.amount / 100

    def plus(self, other):
        if not isinstance(other, Money):
            raise TypeError("can only add Money to Money")
        if other.currency != self.currency:
            raise ValueError(f"cannot add {other.currency} to {self.currency}")
        return Money(self.amount + other.amount, self.currency)


a = Money(1050)
b = Money(275)
c = a.plus(b)
print(a, a.major)
print(c, c.major)
print(a == Money(1050))
print({a, Money(1050)})`,
          explanation:
            "Storing integer cents makes arithmetic exact, and computing `major` on demand removes a second source of truth that could drift — the same reasoning as lesson 8.5's properties. `frozen=True` gives you hashability for free, which is what lets the set collapse the duplicate. Returning a new object from `plus` rather than mutating is the value-object convention."
        }
      ],
      quiz: [
        {
          question: "You print a list of your objects and see memory addresses. Which method is missing?",
          options: [
            "`__init__`",
            "`__str__`",
            "`__repr__`",
            "`__eq__`"
          ],
          answer: 2,
          why:
            "Containers format their elements with repr, so `__str__` alone changes nothing inside a list. A good `__repr__` fixes both the list output and the REPL, and `print(obj)` still falls back to it when `__str__` is absent."
        },
        {
          question: "After adding `__eq__` to a class, `set(objects)` raises `TypeError: unhashable type`. Why?",
          options: [
            "Sets require `__lt__` as well as `__eq__`",
            "Defining `__eq__` sets `__hash__` to None unless you define it",
            "Sets cannot hold custom objects",
            "The objects must be frozen dataclasses"
          ],
          answer: 1,
          why:
            "Python removes the default hash when equality is customised, because equal objects must produce equal hashes. Define `__hash__` over the same fields, or use `@dataclass(frozen=True)` which generates a consistent pair. Sets hold custom objects fine — they just need a hash."
        }
      ],
      checklist: [
        "You can say which of `__str__` and `__repr__` a list uses.",
        "Your value objects compare by content, not identity.",
        "You know that `__eq__` implies writing `__hash__` when hashing is needed.",
        "You can convert a boilerplate record class to a dataclass and add `__post_init__` validation."
      ]
    },

    {
      id: "8.5",
      title: "Encapsulation and properties",
      about: "Underscore conventions, computed attributes, and setters that refuse bad values.",
      kind: "Concept + practice",
      minutes: 40,
      objectives: [
        "Explain Python's convention-based approach to privacy.",
        "Use `@property` to expose a computed value as an attribute.",
        "Add a setter that validates before assigning.",
        "Avoid Java-style getter and setter noise."
      ],
      blocks: [
        {
          type: "p",
          text: "Encapsulation usually means two things: hiding data so callers cannot break it, and exposing a smaller, safer interface. Python does the first by convention and the second with `@property`."
        },
        {
          type: "code",
          caption: "convention.py",
          code:
`class Account:
    def __init__(self, owner, balance):
        self.owner = owner
        self._balance = balance      # single underscore: internal

    @property
    def balance(self):
        return self._balance


acc = Account("Ada", 100)
print(acc.balance)        # 100 — looks like an attribute

try:
    acc.balance = 500
except AttributeError as err:
    print(f"read-only: {err}")`
        },
        {
          type: "table",
          head: ["Convention", "Meaning", "Enforced by Python?"],
          rows: [
            ["`name`", "public API — safe to use and document", "no"],
            ["`_name`", "internal; may change without notice", "no, a warning to readers"],
            ["`__name`", "name-mangled to `_Class__name` inside a class", "partially, by renaming"],
            ["`name` defined as a property", "a method that behaves like an attribute", "yes — no setter means no assignment"]
          ]
        },
        {
          type: "p",
          text: "Name mangling is the closest Python gets to enforcement: inside a class, an attribute written `__secret` is stored as `_Class__secret`, which makes accidental collisions between base classes unlikely. Treat it as a collision-avoidance device, not a security feature — the value is still readable to anyone who knows the mangled name."
        },
        {
          type: "p",
          text: "The single underscore is a promise, not a lock. Anyone can still write `acc._balance = 0`. Its value is social: it tells every reader that the value is an implementation detail, and tools such as linters will warn when code outside the class touches it."
        },
        {
          type: "callout",
          kind: "warn",
          title: "Accessing a property is not free",
          text:
            "A property is a method in disguise: every read runs code, so a property that sorts a list or queries a database makes a loop over it accidentally quadratic. Properties should be cheap calculations over existing state. If the work is expensive, expose a method whose name says so."
        },
        { type: "h", text: "Computed values as properties" },
        {
          type: "p",
          text: "The strongest reason to use a property is to avoid storing something that can be derived. Storing both parts of a derivation means they can disagree; computing one from the other makes disagreement impossible."
        },
        {
          type: "code",
          caption: "person.py",
          code:
`class Person:
    def __init__(self, first, last, birth_year):
        self.first = first
        self.last = last
        self.birth_year = birth_year

    @property
    def full_name(self):
        return f"{self.first} {self.last}"

    @property
    def initials(self):
        return f"{self.first[0]}{self.last[0]}".upper()

    def age_in(self, year):
        return year - self.birth_year


p = Person("Ada", "Lovelace", 1815)
print(p.full_name, p.initials)
p.first = "Augusta"
print(p.full_name)          # updates automatically`
        },
        {
          type: "p",
          text: "Had `full_name` been assigned in `__init__`, changing `first` would leave it stale. Derivation removes an entire category of bug, the same way a formula cell in a spreadsheet beats a typed number."
        },
        { type: "h", text: "Setters that refuse bad values" },
        {
          type: "p",
          text: "A setter gives you the guard rail that direct attribute assignment lacks. The property name stays the same, so existing code keeps working — which is exactly how you add validation to a class already in use."
        },
        {
          type: "code",
          caption: "temperature.py",
          code:
`class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius          # goes through the setter

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        value = float(value)
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32


t = Temperature(21.5)
print(f"{t.celsius:.1f}C = {t.fahrenheit:.1f}F")

t.celsius = 30
print(t.fahrenheit)          # 86.0

try:
    t.celsius = -400
except ValueError as err:
    print(f"rejected: {err}")
print(t.celsius)             # still 30 — validation ran before assignment`
        },
        {
          type: "p",
          text: "Note that the constructor assigns `self.celsius`, not `self._celsius`, so construction runs the same validation as later assignment. A class with two entry points for the same field is a class with a hole in it."
        },
        {
          type: "callout",
          kind: "tip",
          title: "Properties keep the call site stable",
          text:
            "Converting a public attribute into a property is a change no caller notices: `obj.name` reads the same. That is the real argument for starting with plain attributes and adding properties only when a rule appears — you are never trapped by the earlier decision."
        },
        {
          type: "p",
          text: "The naming test settles most cases: a property should read like a noun the object *has* — `area`, `full_name`, `balance` — while a method should read like something the object *does* — `send`, `recalculate`, `save`. If your property would need a verb, it should be a method; and if it needs arguments, it cannot be a property at all."
        },
        { type: "h", text: "Do not write Java in Python" },
        {
          type: "p",
          text: "Writing `get_balance()` and `set_balance()` for every field adds noise without adding safety: if the getter simply returns the field and the setter simply assigns it, the caller may as well use the attribute. Add a property when there is a rule, a computation, or a name that must stay stable — not to satisfy a habit."
        },
        {
          type: "code",
          caption: "noise_vs_value.py",
          code:
`# Noise: no rule, no computation, no benefit
class A:
    def get_name(self):
        return self._name

    def set_name(self, value):
        self._name = value


# Value: the rule and the derivation are real
class B:
    def __init__(self, name):
        self.name = name

    @property
    def name(self):
        return self._name

    @name.setter
    def name(self, value):
        if not value.strip():
            raise ValueError("name cannot be empty")
        self._name = value.strip().title()`
        },
        {
          type: "callout",
          kind: "gotcha",
          title: "Recursion in a setter",
          text:
            "Inside `@celsius.setter`, assigning `self.celsius = value` calls the setter again, forever, until `RecursionError`. Always store into the underscore attribute (`self._celsius`) and read from that too. This mistake is common enough to recognise on sight."
        }
      ],
      exercises: [
        {
          title: "A rectangle that cannot have a negative side",
          difficulty: 1,
          prompt:
            "Write `Rectangle` with `width` and `height` as validated properties (positive only) and a read-only `area` property. Setting `rectangle.width = -2` must raise `ValueError` and leave the old value in place.",
          tasks: [
            "Assign through the property names in `__init__`.",
            "Make `area` computed, with no setter.",
            "Print the area, then attempt a negative assignment inside `try`/`except` and print the unchanged width."
          ],
          hints: [
            "Store into `self._width` inside the setter to avoid infinite recursion.",
            "A property without a setter raises `AttributeError` on assignment."
          ],
          solution:
`class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    @property
    def width(self):
        return self._width

    @width.setter
    def width(self, value):
        if value <= 0:
            raise ValueError("width must be positive")
        self._width = float(value)

    @property
    def height(self):
        return self._height

    @height.setter
    def height(self, value):
        if value <= 0:
            raise ValueError("height must be positive")
        self._height = float(value)

    @property
    def area(self):
        return self._width * self._height

    def __str__(self):
        return f"{self._width} x {self._height} = {self.area}"


r = Rectangle(3, 4)
print(r.area)
try:
    r.width = -2
except ValueError as err:
    print(f"rejected: {err}")
print(r)`,
          explanation:
            "Because the setter validates before assigning, a rejected value leaves the object exactly as it was — the same validate-then-act rule from 8.3, now applied to assignment. `area` has no setter, so `r.area = 10` fails with `AttributeError`, which is the correct response to a derived value."
        },
        {
          title: "Full name and initials",
          difficulty: 2,
          prompt:
            "Build `Person` with `first` and `last`, plus read-only `full_name` and `initials` properties. Changing `first` must change both derived values immediately, and assigning to `full_name` must fail.",
          tasks: [
            "Both derived values must be computed, never stored.",
            "Handle a single-word last name without crashing on `[0]`.",
            "Show that `person.full_name = \"X Y\"` raises `AttributeError`."
          ],
          hints: [
            "Guard with `if not self.last: return self.first[0].upper()`.",
            "A property with no setter is read-only from the outside."
          ],
          solution:
`class Person:
    def __init__(self, first, last=""):
        self.first = first
        self.last = last

    @property
    def full_name(self):
        return f"{self.first} {self.last}".strip()

    @property
    def initials(self):
        if not self.last:
            return self.first[0].upper()
        return (self.first[0] + self.last[0]).upper()

    def __repr__(self):
        return f"Person({self.first!r}, {self.last!r})"


p = Person("Ada", "Lovelace")
print(p.full_name, p.initials)
p.first = "Augusta"
print(p.full_name, p.initials)

try:
    p.full_name = "Someone Else"
except AttributeError as err:
    print(f"read-only: {err}")`,
          explanation:
            "Computed properties cannot go stale, which is their entire value. Guarding the empty last name matters in practice: `\"\"[0]` raises `IndexError`, and a class that crashes on a mononym is a class nobody wants to use. Read-only is enforced here by the absence of a setter, not by a flag."
        },
        {
          title: "One source of truth",
          difficulty: 2,
          prompt:
            "This class stores both Celsius and Fahrenheit, so assigning one leaves the other wrong. Rewrite it so only Celsius is stored and Fahrenheit is a property. Keep the constructor accepting `celsius`.",
          tasks: [
            "Remove the `fahrenheit` attribute entirely.",
            "Expose `fahrenheit` as a computed property with the standard conversion.",
            "Show that setting `celsius` immediately changes the reported Fahrenheit."
          ],
          hints: [
            "Celsius is the storage; Fahrenheit is a view of it.",
            "The formula is `c * 9 / 5 + 32`."
          ],
          starter:
`class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius
        self.fahrenheit = celsius * 9 / 5 + 32

    def set_celsius(self, value):
        self.celsius = value


t = Temperature(20)
t.set_celsius(30)
print(t.celsius, t.fahrenheit)      # 30, 68.0 -> wrong`,
          solution:
`class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        value = float(value)
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32


t = Temperature(20)
t.celsius = 30
print(t.celsius, t.fahrenheit)      # 30.0 86.0
try:
    t.celsius = -500
except ValueError as err:
    print(f"rejected: {err}")`,
          explanation:
            "The original bug is not that it forgot to update — it is that two fields encoded the same fact, so they could disagree. A derived property makes that impossible by construction. This is the same reasoning that keeps a database's primary key as the only identifier, rather than duplicating it in three tables."
        },
        {
          title: "Refactor the getter museum",
          difficulty: 3,
          prompt:
            "This class has a getter and setter for every field, two of which do nothing. Refactor it: keep validation where it is real, expose plain attributes where it is not, and turn the derived value into a property. Update the demo code so it still works.",
          tasks: [
            "Remove getters and setters that only return or assign.",
            "Keep a validated setter for `email` (must contain an `@`).",
            "Replace `get_total_price()` with a `total_price` property and justify it in a comment."
          ],
          hints: [
            "If a getter body is `return self._x`, the attribute is already the right interface.",
            "Rename call sites: `p.get_name()` becomes `p.name`."
          ],
          starter:
`class Product:
    def __init__(self, name, price, qty, email):
        self._name = name
        self._price = price
        self._qty = qty
        self._email = email

    def get_name(self):
        return self._name

    def set_name(self, value):
        self._name = value

    def get_price(self):
        return self._price

    def get_qty(self):
        return self._qty

    def get_email(self):
        return self._email

    def set_email(self, value):
        self._email = value

    def get_total_price(self):
        return self._price * self._qty


p = Product("Mouse", 24.5, 3, "ada@example.com")
p.set_email("ada@example.com")
print(p.get_name(), p.get_total_price())`,
          solution:
`class Product:
    def __init__(self, name, price, qty, email):
        self.name = name
        self.price = price
        self.qty = qty
        self.email = email

    @property
    def email(self):
        return self._email

    @email.setter
    def email(self, value):
        if "@" not in value:
            raise ValueError("email must contain @")
        self._email = value

    @property
    def total_price(self):
        # derived, so it can never disagree with price and qty
        return round(self.price * self.qty, 2)


p = Product("Mouse", 24.5, 3, "ada@example.com")
print(p.name, p.total_price)

try:
    p.email = "not-an-email"
except ValueError as err:
    print(f"rejected: {err}")
print(p.email)`,
          explanation:
            "Deleting code is the point here: four accessors disappeared and nothing was lost. The email setter stays because it enforces a real rule; the total becomes a property because it is derived. Notice the demo code got shorter and reads better — a reliable sign that the refactor was worth it."
        }
      ],
      quiz: [
        {
          question: "What does a single leading underscore on an attribute actually prevent?",
          options: [
            "All access from outside the class",
            "Assignment from subclasses",
            "Nothing at runtime — it is a convention warning readers it is internal",
            "Serialisation by the `json` module"
          ],
          answer: 2,
          why:
            "Python has no enforced privacy for single underscores; `obj._x` works from anywhere. Tools and reviewers treat it as an implementation detail, which is why changing it later is socially acceptable. Only properties (or name mangling, weakly) block assignment."
        },
        {
          question: "Inside a `@celsius.setter` you write `self.celsius = value`. What happens?",
          options: [
            "The value is stored directly",
            "Infinite recursion until `RecursionError`",
            "The setter is skipped and the old value is kept",
            "An `AttributeError` is raised immediately"
          ],
          answer: 1,
          why:
            "Assigning to the property name invokes the setter again, which assigns again. The setter must store into the backing attribute: `self._celsius = value`. The same trap appears in `__init__` only if the backing attribute is named identically to the property."
        }
      ],
      checklist: [
        "You know the difference between `_name`, `__name` and a property.",
        "You have converted a stored derived value into a computed property.",
        "You validate in setters before assigning.",
        "You have deleted at least one getter that only returned a field."
      ]
    }
  ]
});
