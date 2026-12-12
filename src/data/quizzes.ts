export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
}

export interface QuizTestPack {
  id: 't1' | 't2' | 't3';
  label: string;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
}

const RAW_QUESTIONS: Array<[string, string, number]> = [
  // Test 1: Python Fundamentals (1 - 30)
  ['What is the file extension of Python files?', '.pt|.pyt|.py|.python', 2],
  ['Who created Python?', 'James Gosling|Guido van Rossum|Linus Torvalds|Dennis Ritchie', 1],
  ['Which symbol starts a single-line comment?', '//|--|#|/*', 2],
  ['What is 2 ** 3?', '6|8|5|9', 1],
  ['What is 10 // 3?', '3|3.33|4|1', 0],
  ['What is 10 % 3?', '3|0|1|2', 2],
  ['What is the type of True?', 'int|str|bool|float', 2],
  ['Which function reads user input?', 'scan()|input()|read()|get()', 1],
  ['Which function gives the type of a value?', 'typeof()|type()|kind()|class()', 1],
  ['What does len([1, 2, 3]) return?', '2|4|3|Error', 2],
  ['Which is a valid variable name?', '1name|my-name|my_name|my name', 2],
  ['Which keyword starts a condition?', 'when|if|case|check', 1],
  ['Which keyword loops over a sequence?', 'for|loop|each|repeat', 0],
  ['Which keyword exits a loop early?', 'stop|exit|break|end', 2],
  ['Which keyword skips to the next loop iteration?', 'next|continue|skip|pass', 1],
  ['Which statement does nothing (a placeholder)?', 'skip|none|pass|null', 2],
  ['What does range(3) produce?', '1, 2, 3|0, 1, 2|0, 1, 2, 3|1, 2', 1],
  ['Which operator checks equality?', '=|==|!=|=>', 1],
  ['Which operator means not equal?', '<>|=!|!=|~=', 2],
  ['Which keyword is the logical AND?', '&&|and|&|AND', 1],
  ['Which keyword reverses a boolean value?', 'not|!|neg|invert', 0],
  ['What is the result of bool(0)?', 'True|False|0|None', 1],
  ['What is None in Python?', 'A null value|Zero|An empty string|An error', 0],
  ['Which function converts a value to an integer?', 'integer()|int()|num()|toint()', 1],
  ['Which function converts a value to a string?', 'string()|text()|str()|tostr()', 2],
  ['What does abs(-5) return?', '-5|5|0|Error', 1],
  ['Which function rounds a number?', 'round()|rnd()|fix()|cut()', 0],
  ['Which function displays text to the console?', 'echo()|console.log()|print()|write()', 2],
  ['What is the output of type(3.14)?', '<class \'int\'>|<class \'float\'>|<class \'decimal\'>|<class \'double\'>', 1],
  ['How do you write an f-string in Python?', 'f"Hello {name}"|"Hello $name"|s"Hello {name}"|fmt("Hello", name)', 0],

  // Test 2: Data Structures & Strings (31 - 60)
  ['Which of these is mutable?', 'tuple|string|list|int', 2],
  ['Which of these is immutable?', 'list|dict|set|tuple', 3],
  ['How do you create an empty dictionary?', '[]|{}|()|<>', 1],
  ['How do you create a tuple?', '[1, 2]|{1, 2}|(1, 2)|<1, 2>', 2],
  ['Which method adds an item to the end of a list?', 'add()|append()|insert_end()|push()', 1],
  ['Which method removes the last item of a list?', 'pop()|remove_last()|delete()|cut()', 0],
  ['What does [1, 2, 3][-1] return?', '1|2|3|Error', 2],
  ['What does [1, 2, 3, 4][1:3] return?', '[1, 2, 3]|[2, 3]|[2, 3, 4]|[1, 2]', 1],
  ['Which method sorts a list in place?', 'sorted()|order()|arrange()|sort()', 3],
  ['What does the upper() method do to a string?', 'Makes letters capital|Makes letters small|Reverses it|Counts letters', 0],
  ['Which method removes spaces from both ends of a string?', 'trim()|strip()|cut()|clean()', 1],
  ['Which method splits a string into a list?', 'split()|divide()|cut()|break()', 0],
  ['Which method joins a list of strings?', 'merge()|concat()|join()|add()', 2],
  ['What does the replace() method do?', 'Replaces part of a string|Deletes a string|Counts a word|Reverses a string', 0],
  ['Which function returns the largest item?', 'big()|max()|top()|high()', 1],
  ['Which function returns the sum of a list?', 'total()|add()|sum()|plus()', 2],
  ['Which function returns a new sorted list?', 'sort()|order()|sorted()|arrange()', 2],
  ['What does enumerate() give?', 'Index and value pairs|Only values|Only keys|The length', 0],
  ['What is a list comprehension?', 'A short way to build lists|A list method|A loop keyword|A module', 0],
  ['What is the output of [x * 2 for x in [1, 2, 3]]?', '[1, 2, 3]|[2, 4, 6]|[2, 4]|[1, 4, 9]', 1],
  ['Which type holds unique items only?', 'list|tuple|set|str', 2],
  ['How do you get all keys of a dictionary d?', 'd.keys()|d.all()|d.names()|d.get_keys()', 0],
  ['Which method safely gets a dictionary value?', 'd.find()|d.get()|d.take()|d.fetch()', 1],
  ['What does "abc"[::-1] return?', 'abc|cba|cab|Error', 1],
  ['Which operator checks if an item exists in a list?', 'has|exists|in|contains', 2],
  ['What does len({"a": 1, "b": 2}) return?', '4|1|2|3', 2],
  ['How do you create an empty set?', '{}|set()|[]|empty()', 1],
  ['Which method inserts an item at a specific list index?', 'insert()|push_at()|place()|add_at()', 0],
  ['What does "py" * 3 evaluate to?', 'py3|pypypy|Error|py py py', 1],
  ['Which method converts a string to lowercase?', 'small()|down()|lower()|casefold_up()', 2],

  // Test 3: Functions, OOP, Modules, Files & Errors (61 - 90)
  ['Which keyword defines a function?', 'function|def|fun|define', 1],
  ['Which keyword sends a value back from a function?', 'return|send|give|output', 0],
  ['What is a parameter?', 'A variable in a function definition|A loop|A comment|A file', 0],
  ['What does a function return if it has no return statement?', '0|None|False|Empty string', 1],
  ['Which keyword creates a class?', 'object|class|struct|new', 1],
  ['What is the name of the constructor method?', '__init__|__new_obj__|init|constructor', 0],
  ['What does self refer to in a class method?', 'The class name|The module|The current object|The parent', 2],
  ['Which keyword imports a module?', 'include|using|import|require', 2],
  ['Which module gives math functions like sqrt?', 'calc|math|number|algebra', 1],
  ['Which function from the random module gives a random float?', 'random.random()|random.make()|random.get()|rand.new()', 0],
  ['Which keyword starts error handling?', 'catch|try|handle|error', 1],
  ['Which block runs when an exception happens?', 'except|catch|rescue|fail', 0],
  ['Which block always runs?', 'always|final|finally|done', 2],
  ['Which keyword raises an exception?', 'throw|raise|error|fail', 1],
  ['Which error does 1 / 0 cause?', 'ValueError|TypeError|ZeroDivisionError|NameError', 2],
  ['Which error occurs when a variable is not defined?', 'NameError|ValueError|KeyError|IndexError', 0],
  ['Which error occurs for a missing dictionary key?', 'IndexError|KeyError|NameError|TypeError', 1],
  ['Which error occurs for a list index out of range?', 'KeyError|ValueError|IndexError|SyntaxError', 2],
  ['Which function opens a file?', 'file()|open()|load()|read_file()', 1],
  ['Which mode opens a file for writing?', 'r|w|d|s', 1],
  ['Which mode appends to a file?', 'a|w|r|x', 0],
  ['Which statement closes a file automatically?', 'with|using|auto|safe', 0],
  ['Which method reads the whole file?', 'readall()|read()|get()|load()', 1],
  ['Which keyword creates an anonymous function?', 'anon|lambda|func|inline', 1],
  ['What does *args allow?', 'Any number of positional arguments|Only keyword arguments|A fixed pair of values|Class inheritance', 0],
  ['What does **kwargs allow?', 'Positional integers only|Any number of keyword arguments|Global variables|Loop unrolling', 1],
  ['Which keyword imports only one function from a module?', 'take|from|only|extract', 1],
  ['What does the else block in try/except do?', 'Runs only if no exception occurred|Runs only on error|Always replaces finally|Stops the program', 0],
  ['Which built-in function returns pairs from two lists?', 'pair()|zip()|combine()|merge()', 1],
  ['Which statement imports the json module with alias j?', 'import json as j|alias json j|use json = j|from json import j', 0],
];

const QUESTIONS: QuizQuestion[] = RAW_QUESTIONS.map(([question, opts, answerIndex], index) => ({
  id: index + 1,
  question,
  options: opts.split('|'),
  answerIndex,
}));

export const QUIZ_TESTS: QuizTestPack[] = [
  {
    id: 't1',
    label: 'Test 1',
    title: 'Python Fundamentals',
    subtitle: 'Variables, operators, control flow & built-in helpers',
    questions: QUESTIONS.slice(0, 30),
  },
  {
    id: 't2',
    label: 'Test 2',
    title: 'Data Structures & Strings',
    subtitle: 'Lists, slicing, tuples, sets, dictionaries & string methods',
    questions: QUESTIONS.slice(30, 60),
  },
  {
    id: 't3',
    label: 'Test 3',
    title: 'Functions, OOP & Files',
    subtitle: 'Functions, classes, modules, file I/O & exception handling',
    questions: QUESTIONS.slice(60, 90),
  },
];
