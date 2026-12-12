export type ProgramCategory =
  | 'Basics'
  | 'Math & Logic'
  | 'Loops'
  | 'Strings'
  | 'Lists & Dicts'
  | 'Functions';

export interface PythonProgram {
  id: number;
  title: string;
  category: ProgramCategory;
  description: string;
  code: string;
  sampleOutput: string;
}

export interface LongPythonProgram {
  id: string;
  title: string;
  topic: string;
  lines: number;
  description: string;
  code: string;
  sampleOutput: string;
}

export const PROGRAMS_50: PythonProgram[] = [
  {
    id: 1,
    title: 'Hello World',
    category: 'Basics',
    description: 'Print a formatted welcome message using an f-string.',
    code: `name = "World"
print(f"Hello, {name}!")`,
    sampleOutput: 'Hello, World!',
  },
  {
    id: 2,
    title: 'Add Two Numbers',
    category: 'Basics',
    description: 'Store two integers and display their sum.',
    code: `a = 14
b = 28
print("Sum:", a + b)`,
    sampleOutput: 'Sum: 42',
  },
  {
    id: 3,
    title: 'Swap Two Variables',
    category: 'Basics',
    description: 'Swap two values cleanly using Python tuple unpacking.',
    code: `x = 10
y = 25
x, y = y, x
print("x =", x, "y =", y)`,
    sampleOutput: 'x = 25 y = 10',
  },
  {
    id: 4,
    title: 'Celsius to Fahrenheit',
    category: 'Math & Logic',
    description: 'Convert a temperature from Celsius to Fahrenheit.',
    code: `celsius = 30
fahrenheit = (celsius * 9 / 5) + 32
print(f"{celsius}C = {fahrenheit}F")`,
    sampleOutput: '30C = 86.0F',
  },
  {
    id: 5,
    title: 'Area of a Circle',
    category: 'Math & Logic',
    description: 'Calculate circle area using radius and pi.',
    code: `pi = 3.14159
radius = 5
area = round(pi * (radius ** 2), 2)
print("Area:", area)`,
    sampleOutput: 'Area: 78.54',
  },
  {
    id: 6,
    title: 'Even or Odd Check',
    category: 'Math & Logic',
    description: 'Use the modulo operator to test parity.',
    code: `num = 17
if num % 2 == 0:
    print(num, "is Even")
else:
    print(num, "is Odd")`,
    sampleOutput: '17 is Odd',
  },
  {
    id: 7,
    title: 'Positive, Negative, or Zero',
    category: 'Math & Logic',
    description: 'Classify a number using if, elif, and else.',
    code: `n = -12
if n > 0:
    print("Positive")
elif n < 0:
    print("Negative")
else:
    print("Zero")`,
    sampleOutput: 'Negative',
  },
  {
    id: 8,
    title: 'Largest of Three Numbers',
    category: 'Math & Logic',
    description: 'Find the maximum value among three integers.',
    code: `a, b, c = 18, 42, 31
largest = max(a, b, c)
print("Largest:", largest)`,
    sampleOutput: 'Largest: 42',
  },
  {
    id: 9,
    title: 'Leap Year Checker',
    category: 'Math & Logic',
    description: 'Check divisibility rules to verify a leap year.',
    code: `year = 2024
is_leap = (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)
print(year, "Leap year?", is_leap)`,
    sampleOutput: '2024 Leap year? True',
  },
  {
    id: 10,
    title: 'Simple Interest Calculator',
    category: 'Math & Logic',
    description: 'Compute simple interest from principal, rate, and years.',
    code: `principal = 1000
rate = 5
time = 3
interest = (principal * rate * time) / 100
print("Simple Interest:", interest)`,
    sampleOutput: 'Simple Interest: 150.0',
  },
  {
    id: 11,
    title: 'Print Numbers 1 to 10',
    category: 'Loops',
    description: 'Iterate through range(1, 11) with a for loop.',
    code: `for i in range(1, 11):
    print(i)`,
    sampleOutput: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
  },
  {
    id: 12,
    title: 'Countdown with While Loop',
    category: 'Loops',
    description: 'Count down from 5 to 1 before printing Start.',
    code: `count = 5
while count > 0:
    print(count)
    count = count - 1
print("Start!")`,
    sampleOutput: '5\n4\n3\n2\n1\nStart!',
  },
  {
    id: 13,
    title: 'Multiplication Table',
    category: 'Loops',
    description: 'Print a formatted multiplication table for 7.',
    code: `n = 7
for i in range(1, 6):
    print(f"{n} x {i} = {n * i}")`,
    sampleOutput: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35',
  },
  {
    id: 14,
    title: 'Sum of First N Numbers',
    category: 'Loops',
    description: 'Accumulate the sum of integers from 1 to 10.',
    code: `total = 0
for i in range(1, 11):
    total = total + i
print("Total:", total)`,
    sampleOutput: 'Total: 55',
  },
  {
    id: 15,
    title: 'Factorial of a Number',
    category: 'Loops',
    description: 'Multiply sequential integers to compute 5!.',
    code: `n = 5
fact = 1
for i in range(1, n + 1):
    fact = fact * i
print("Factorial:", fact)`,
    sampleOutput: 'Factorial: 120',
  },
  {
    id: 16,
    title: 'Fibonacci Sequence',
    category: 'Loops',
    description: 'Generate the first 7 terms of the Fibonacci series.',
    code: `a, b = 0, 1
for i in range(7):
    print(a)
    a, b = b, a + b`,
    sampleOutput: '0\n1\n1\n2\n3\n5\n8',
  },
  {
    id: 17,
    title: 'Prime Number Check',
    category: 'Math & Logic',
    description: 'Test whether a number has any divisors besides 1 and itself.',
    code: `n = 29
is_prime = True
for i in range(2, n):
    if n % i == 0:
        is_prime = False
        break
print(n, "is prime?", is_prime)`,
    sampleOutput: '29 is prime? True',
  },
  {
    id: 18,
    title: 'Primes Under 30',
    category: 'Loops',
    description: 'Collect every prime number below 30 into a list.',
    code: `primes = []
for num in range(2, 30):
    ok = True
    for d in range(2, num):
        if num % d == 0:
            ok = False
            break
    if ok:
        primes.append(num)
print(primes)`,
    sampleOutput: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]',
  },
  {
    id: 19,
    title: 'Sum of Digits',
    category: 'Math & Logic',
    description: 'Extract and add all digits of an integer.',
    code: `num = 4825
total = 0
while num > 0:
    total = total + (num % 10)
    num = num // 10
print("Digit sum:", total)`,
    sampleOutput: 'Digit sum: 19',
  },
  {
    id: 20,
    title: 'Reverse an Integer',
    category: 'Math & Logic',
    description: 'Reverse the digits of a positive number.',
    code: `num = 1234
rev = 0
while num > 0:
    rev = rev * 10 + (num % 10)
    num = num // 10
print("Reversed:", rev)`,
    sampleOutput: 'Reversed: 4321',
  },
  {
    id: 21,
    title: 'Star Triangle Pattern',
    category: 'Loops',
    description: 'Print an ascending star pyramid using string multiplication.',
    code: `for row in range(1, 6):
    print("*" * row)`,
    sampleOutput: '*\n**\n***\n****\n*****',
  },
  {
    id: 22,
    title: 'String Length & Case',
    category: 'Strings',
    description: 'Inspect length and transform text casing.',
    code: `text = "Python Learning"
print("Length:", len(text))
print("Upper:", text.upper())
print("Lower:", text.lower())`,
    sampleOutput: 'Length: 15\nUpper: PYTHON LEARNING\nLower: python learning',
  },
  {
    id: 23,
    title: 'Reverse a String',
    category: 'Strings',
    description: 'Reverse any string using slice notation [::-1].',
    code: `word = "python"
print("Reversed:", word[::-1])`,
    sampleOutput: 'Reversed: nohtyp',
  },
  {
    id: 24,
    title: 'Palindrome Check',
    category: 'Strings',
    description: 'Check if a word reads the same forward and backward.',
    code: `word = "radar"
is_pal = word == word[::-1]
print(word, "palindrome?", is_pal)`,
    sampleOutput: 'radar palindrome? True',
  },
  {
    id: 25,
    title: 'Count Vowels in Text',
    category: 'Strings',
    description: 'Loop over characters and count vowels.',
    code: `sentence = "Learn Python Step by Step"
vowels = "aeiouAEIOU"
count = 0
for ch in sentence:
    if ch in vowels:
        count = count + 1
print("Vowels:", count)`,
    sampleOutput: 'Vowels: 6',
  },
  {
    id: 26,
    title: 'Trim Whitespace',
    category: 'Strings',
    description: 'Clean leading and trailing spaces with strip().',
    code: `raw = "   hello python   "
cleaned = raw.strip()
print(f"[{cleaned}]")`,
    sampleOutput: '[hello python]',
  },
  {
    id: 27,
    title: 'Split and Join Words',
    category: 'Strings',
    description: 'Break a sentence into words and join with hyphens.',
    code: `line = "learn code build"
words = line.split(" ")
slug = "-".join(words)
print(slug)`,
    sampleOutput: 'learn-code-build',
  },
  {
    id: 28,
    title: 'Replace Substring',
    category: 'Strings',
    description: 'Substitute one word for another inside a sentence.',
    code: `msg = "I like Java"
updated = msg.replace("Java", "Python")
print(updated)`,
    sampleOutput: 'I like Python',
  },
  {
    id: 29,
    title: 'Count Word Occurrences',
    category: 'Strings',
    description: 'Count how many words appear in a short phrase.',
    code: `quote = "Practice makes progress every day"
words = quote.split(" ")
print("Word count:", len(words))`,
    sampleOutput: 'Word count: 5',
  },
  {
    id: 30,
    title: 'Anagram Checker',
    category: 'Strings',
    description: 'Compare sorted characters to verify an anagram.',
    code: `a = "listen"
b = "silent"
print("Anagram?", sorted(a) == sorted(b))`,
    sampleOutput: 'Anagram? True',
  },
  {
    id: 31,
    title: 'List Creation & Append',
    category: 'Lists & Dicts',
    description: 'Create a list and append a new item.',
    code: `fruits = ["apple", "banana"]
fruits.append("mango")
print(fruits)`,
    sampleOutput: "['apple', 'banana', 'mango']",
  },
  {
    id: 32,
    title: 'List Slicing & Negative Index',
    category: 'Lists & Dicts',
    description: 'Access the last item and slice a sublist.',
    code: `nums = [10, 20, 30, 40, 50]
print("Last:", nums[-1])
print("Middle:", nums[1:4])`,
    sampleOutput: 'Last: 50\nMiddle: [20, 30, 40]',
  },
  {
    id: 33,
    title: 'Sum & Average of a List',
    category: 'Lists & Dicts',
    description: 'Compute total and mean using sum() and len().',
    code: `marks = [85, 90, 78, 92]
avg = sum(marks) / len(marks)
print("Sum:", sum(marks), "Average:", avg)`,
    sampleOutput: 'Sum: 345 Average: 86.25',
  },
  {
    id: 34,
    title: 'Min and Max in a List',
    category: 'Lists & Dicts',
    description: 'Find smallest and largest values in a collection.',
    code: `scores = [14, 99, 45, 7, 63]
print("Min:", min(scores), "Max:", max(scores))`,
    sampleOutput: 'Min: 7 Max: 99',
  },
  {
    id: 35,
    title: 'Remove Duplicates with Set',
    category: 'Lists & Dicts',
    description: 'Convert a list to a set to keep only unique items.',
    code: `items = [1, 2, 2, 3, 4, 4, 5]
unique = sorted(list(set(items)))
print(unique)`,
    sampleOutput: '[1, 2, 3, 4, 5]',
  },
  {
    id: 36,
    title: 'List Comprehension Squares',
    category: 'Lists & Dicts',
    description: 'Generate squares of numbers 1 to 5 in one line.',
    code: `squares = [x ** 2 for x in range(1, 6)]
print(squares)`,
    sampleOutput: '[1, 4, 9, 16, 25]',
  },
  {
    id: 37,
    title: 'Filter Even Numbers',
    category: 'Lists & Dicts',
    description: 'Filter a list using a conditional list comprehension.',
    code: `nums = [1, 2, 3, 4, 5, 6, 7, 8]
evens = [n for n in nums if n % 2 == 0]
print(evens)`,
    sampleOutput: '[2, 4, 6, 8]',
  },
  {
    id: 38,
    title: 'Sort a List in Place',
    category: 'Lists & Dicts',
    description: 'Order numbers from lowest to highest using sort().',
    code: `ages = [32, 19, 45, 24]
ages.sort()
print(ages)`,
    sampleOutput: '[19, 24, 32, 45]',
  },
  {
    id: 39,
    title: 'Dictionary Lookup & Update',
    category: 'Lists & Dicts',
    description: 'Store student info in a dictionary and update a field.',
    code: `student = {"name": "Ali", "score": 88}
student["score"] = 94
print(student["name"], student["score"])`,
    sampleOutput: 'Ali 94',
  },
  {
    id: 40,
    title: 'Safe Dictionary Access',
    category: 'Lists & Dicts',
    description: 'Use .get() with a fallback value for missing keys.',
    code: `user = {"name": "Maken"}
role = user.get("role", "Student")
print("Role:", role)`,
    sampleOutput: 'Role: Student',
  },
  {
    id: 41,
    title: 'Loop Through Dictionary',
    category: 'Lists & Dicts',
    description: 'Print every key and value pair in a dictionary.',
    code: `prices = {"apple": 2, "bread": 3, "milk": 4}
for item in prices:
    print(item, "->", prices[item])`,
    sampleOutput: 'apple -> 2\nbread -> 3\nmilk -> 4',
  },
  {
    id: 42,
    title: 'Enumerate List Items',
    category: 'Lists & Dicts',
    description: 'Print index and value together using enumerate().',
    code: `topics = ["Variables", "Loops", "Functions"]
for idx, topic in enumerate(topics):
    print(idx + 1, topic)`,
    sampleOutput: '1 Variables\n2 Loops\n3 Functions',
  },
  {
    id: 43,
    title: 'Basic Function Definition',
    category: 'Functions',
    description: 'Define a greet function with a parameter.',
    code: `def greet(user):
    return f"Welcome, {user}!"

print(greet("Sharjeel"))`,
    sampleOutput: 'Welcome, Sharjeel!',
  },
  {
    id: 44,
    title: 'Default Parameter Value',
    category: 'Functions',
    description: 'Provide a default argument when none is passed.',
    code: `def power(base, exp=2):
    return base ** exp

print(power(5))
print(power(2, 4))`,
    sampleOutput: '25\n16',
  },
  {
    id: 45,
    title: 'Recursive Factorial',
    category: 'Functions',
    description: 'Solve factorial with a self-calling recursive function.',
    code: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print("5! =", factorial(5))`,
    sampleOutput: '5! = 120',
  },
  {
    id: 46,
    title: 'Absolute & Rounded Values',
    category: 'Math & Logic',
    description: 'Use built-in abs() and round() math helpers.',
    code: `diff = -17.456
print("abs:", abs(diff))
print("round:", round(abs(diff), 1))`,
    sampleOutput: 'abs: 17.456\nround: 17.5',
  },
  {
    id: 47,
    title: 'Check Membership with in',
    category: 'Basics',
    description: 'Verify whether an element exists inside a list.',
    code: `langs = ["Python", "SQL", "HTML"]
print("Python" in langs)
print("Ruby" in langs)`,
    sampleOutput: 'True\nFalse',
  },
  {
    id: 48,
    title: 'FizzBuzz Challenge',
    category: 'Loops',
    description: 'Classic FizzBuzz loop from 1 to 15.',
    code: `for i in range(1, 16):
    if i % 15 == 0:
        print("FizzBuzz")
    elif i % 3 == 0:
        print("Fizz")
    elif i % 5 == 0:
        print("Buzz")
    else:
        print(i)`,
    sampleOutput: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
  },
  {
    id: 49,
    title: 'Grade Calculator Function',
    category: 'Functions',
    description: 'Map a numeric score to a letter grade.',
    code: `def get_grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    return "Needs Practice"

print("84 ->", get_grade(84))`,
    sampleOutput: '84 -> B',
  },
  {
    id: 50,
    title: 'Simple Contact Lookup',
    category: 'Lists & Dicts',
    description: 'Search a contact book dictionary and format output.',
    code: `contacts = {
    "Amina": "0300-1122334",
    "Bilal": "0321-5566778"
}
for name in contacts:
    print(f"{name}: {contacts[name]}")`,
    sampleOutput: 'Amina: 0300-1122334\nBilal: 0321-5566778',
  },
];

export const LONG_PROGRAMS: LongPythonProgram[] = [
  {
    id: 'grade-manager',
    title: 'Student Gradebook Manager',
    topic: 'Lists, Dictionaries & Statistics',
    lines: 24,
    description:
      'Computes class average, top student, and pass/fail summaries from structured student records.',
    code: `students = [
    {"name": "Amina", "marks": [88, 92, 95]},
    {"name": "Bilal", "marks": [72, 68, 75]},
    {"name": "Zara", "marks": [94, 96, 91]},
    {"name": "Omar", "marks": [64, 58, 70]}
]

def average(nums):
    return round(sum(nums) / len(nums), 2)

top_name = ""
top_avg = 0

for s in students:
    avg = average(s["marks"])
    status = "Pass" if avg >= 70 else "Review"
    print(f"{s['name']}: avg={avg} ({status})")
    if avg > top_avg:
        top_avg = avg
        top_name = s["name"]

print("Top student:", top_name, "with", top_avg)`,
    sampleOutput:
      'Amina: avg=91.67 (Pass)\nBilal: avg=71.67 (Pass)\nZara: avg=93.67 (Pass)\nOmar: avg=64.0 (Review)\nTop student: Zara with 93.67',
  },
  {
    id: 'atm-simulator',
    title: 'ATM Banking Simulator',
    topic: 'Functions & State Management',
    lines: 26,
    description:
      'Simulates deposits, balance checks, and guarded withdrawals with insufficient-fund protection.',
    code: `balance = 500

def deposit(current, amount):
    if amount <= 0:
        print("Invalid deposit amount")
        return current
    print(f"Deposited \${amount}")
    return current + amount

def withdraw(current, amount):
    if amount > current:
        print(f"Declined \${amount}: insufficient funds")
        return current
    print(f"Withdrew \${amount}")
    return current - amount

balance = deposit(balance, 250)
balance = withdraw(balance, 120)
balance = withdraw(balance, 900)
print(f"Final balance: \${balance}")`,
    sampleOutput:
      'Deposited $250\nWithdrew $120\nDeclined $900: insufficient funds\nFinal balance: $630',
  },
  {
    id: 'word-frequency',
    title: 'Word Frequency Analyzer',
    topic: 'Strings & Dictionaries',
    lines: 22,
    description:
      'Normalizes text, counts word occurrences, and prints a clean frequency summary.',
    code: `article = "Python is simple and Python is powerful because Python teaches clear thinking"
words = article.lower().split(" ")
counts = {}

for w in words:
    if w in counts:
        counts[w] = counts[w] + 1
    else:
        counts[w] = 1

print("Total words:", len(words))
print("Unique words:", len(counts))
for word in counts:
    if counts[word] > 1:
        print(f"Repeated -> {word}: {counts[word]} times")`,
    sampleOutput:
      'Total words: 12\nUnique words: 9\nRepeated -> python: 3 times\nRepeated -> is: 2 times',
  },
  {
    id: 'expense-tracker',
    title: 'Weekly Expense & Budget Tracker',
    topic: 'Loops, Filtering & Summaries',
    lines: 23,
    description:
      'Tracks categorized expenses against a weekly budget and highlights the largest expense.',
    code: `budget = 200
expenses = [
    {"item": "Groceries", "cost": 65},
    {"item": "Internet", "cost": 40},
    {"item": "Books", "cost": 55},
    {"item": "Transit", "cost": 22}
]

spent = 0
highest_item = ""
highest_cost = 0

for entry in expenses:
    spent = spent + entry["cost"]
    if entry["cost"] > highest_cost:
        highest_cost = entry["cost"]
        highest_item = entry["item"]

remaining = budget - spent
print(f"Total spent: \${spent} / \${budget}")
print(f"Remaining budget: \${remaining}")
print(f"Top expense: {highest_item} (\${highest_cost})")`,
    sampleOutput:
      'Total spent: $182 / $200\nRemaining budget: $18\nTop expense: Groceries ($65)',
  },
  {
    id: 'shopping-cart',
    title: 'E-Commerce Cart & Tax Checkout',
    topic: 'Dictionaries & Calculations',
    lines: 22,
    description:
      'Calculates line totals, applies a member discount, and outputs an itemized receipt.',
    code: `cart = [
    {"title": "Notebook", "qty": 3, "price": 6},
    {"title": "Pen Set", "qty": 2, "price": 8},
    {"title": "Desk Lamp", "qty": 1, "price": 34}
]

subtotal = 0
for item in cart:
    line_total = item["qty"] * item["price"]
    subtotal = subtotal + line_total
    print(f"{item['title']} x{item['qty']} = \${line_total}")

discount = round(subtotal * 0.10, 2)
final_total = round(subtotal - discount, 2)
print(f"Subtotal: \${subtotal}")
print(f"10% Student Discount: -\${discount}")
print(f"Total Due: \${final_total}")`,
    sampleOutput:
      'Notebook x3 = $18\nPen Set x2 = $16\nDesk Lamp x1 = $34\nSubtotal: $68\n10% Student Discount: -$6.8\nTotal Due: $61.2',
  },
  {
    id: 'quiz-evaluator',
    title: 'Automated Quiz Grader',
    topic: 'Lists, Tuples & Scoring',
    lines: 24,
    description:
      'Compares student answers against an answer key and computes percentage accuracy.',
    code: `answer_key = ["B", "C", "A", "D", "B"]
student_answers = ["B", "A", "A", "D", "B"]

correct = 0
for idx in range(len(answer_key)):
    expected = answer_key[idx]
    given = student_answers[idx]
    if given == expected:
        correct = correct + 1
        print(f"Q{idx + 1}: Correct ({given})")
    else:
        print(f"Q{idx + 1}: Missed (got {given}, expected {expected})")

percent = round((correct / len(answer_key)) * 100, 1)
print(f"Final Score: {correct}/{len(answer_key)} ({percent}%)")`,
    sampleOutput:
      'Q1: Correct (B)\nQ2: Missed (got A, expected C)\nQ3: Correct (A)\nQ4: Correct (D)\nQ5: Correct (B)\nFinal Score: 4/5 (80.0%)',
  },
];
