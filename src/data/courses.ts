export interface CourseItem {
  id: string;
  level: 'Beginner' | 'Intermediate' | 'Projects' | string;
  title: string;
  desc: string;
  lessons: string[];
  starterCode: string;
  isCustom?: boolean;
}

export const DEFAULT_COURSES: CourseItem[] = [
  {
    id: 'python-basics',
    level: 'Beginner',
    title: 'Python Basics',
    desc: 'Variables, loops, functions and data types.',
    lessons: [
      '01. Variables, numbers & strings',
      '02. Conditional logic with if, elif, else',
      '03. For & while loops with range()',
      '04. Writing reusable functions with def',
    ],
    starterCode: `name = "Sharjeel"
age = 20
print(f"Hello, {name}!")
for step in range(1, 4):
    print("Lesson step:", step)`,
  },
  {
    id: 'data-and-files',
    level: 'Intermediate',
    title: 'Data & Files',
    desc: 'Lists, dictionaries, files and working with data.',
    lessons: [
      '01. Lists, slicing & comprehensions',
      '02. Dictionaries, sets & key lookups',
      '03. Reading & writing text files with with open()',
      '04. Handling exceptions cleanly with try / except',
    ],
    starterCode: `scores = [88, 92, 79, 95, 84]
passed = [s for s in scores if s >= 80]
print("Passed scores:", passed)
print("Average:", sum(scores) / len(scores))`,
  },
  {
    id: 'build-real-apps',
    level: 'Projects',
    title: 'Build Real Apps',
    desc: 'Small games, scrapers and web apps.',
    lessons: [
      '01. CLI number guessing & quiz engines',
      '02. Classes & object-oriented modeling',
      '03. Building modular utility scripts',
      '04. Structuring multi-function applications',
    ],
    starterCode: `def calculate_discount(price, percent):
    saved = price * (percent / 100)
    return round(price - saved, 2)

total = calculate_discount(120, 15)
print(f"Final price: \${total}")`,
  },
];
