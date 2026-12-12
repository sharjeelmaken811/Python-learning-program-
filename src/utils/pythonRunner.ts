export interface PythonRunResult {
  output: string[];
  error?: string;
}

type PyValue =
  | number
  | string
  | boolean
  | null
  | PyValue[]
  | Record<string, unknown>;

interface PyFunc {
  params: Array<{ name: string; defaultVal?: PyValue }>;
  body: Array<{ indent: number; line: string }>;
}

class ReturnSignal {
  value: PyValue;
  constructor(value: PyValue) {
    this.value = value;
  }
}

class BreakSignal {}
class ContinueSignal {}

function formatPyValue(val: PyValue, insideCollection = false): string {
  if (val === null || val === undefined) return 'None';
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'string') return insideCollection ? `'${val}'` : val;
  if (Array.isArray(val)) {
    return `[${val.map((item) => formatPyValue(item, true)).join(', ')}]`;
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val).map(
      ([k, v]) => `'${k}': ${formatPyValue(v as PyValue, true)}`
    );
    return `{${entries.join(', ')}}`;
  }
  return String(val);
}

function isTruthy(val: PyValue): boolean {
  if (val === null || val === undefined || val === false || val === 0 || val === '') {
    return false;
  }
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === 'object') return Object.keys(val).length > 0;
  return true;
}

function splitTopLevel(expr: string, delimiter = ','): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    const prev = i > 0 ? expr[i - 1] : '';

    if (quote) {
      current += ch;
      if (ch === quote && prev !== '\\') {
        quote = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }

    if (ch === '(' || ch === '[' || ch === '{') depth++;
    if (ch === ')' || ch === ']' || ch === '}') depth--;

    if (depth === 0 && expr.slice(i, i + delimiter.length) === delimiter) {
      parts.push(current.trim());
      current = '';
      i += delimiter.length - 1;
      continue;
    }

    current += ch;
  }

  if (current.trim() !== '') {
    parts.push(current.trim());
  }
  return parts;
}

function stripComment(line: string): string {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const prev = i > 0 ? line[i - 1] : '';
    if (quote) {
      if (ch === quote && prev !== '\\') quote = null;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '#') return line.slice(0, i);
    }
  }
  return line;
}

function findTopLevelOperator(expr: string, operators: string[]): { index: number; op: string } | null {
  let depth = 0;
  let quote: '"' | "'" | null = null;

  // Scan right-to-left for left-associative operators
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    // Handle quotes cleanly via forward pass instead when needed
    void ch;
  }

  // Forward pass tracking last match at depth 0
  let lastMatch: { index: number; op: string } | null = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    const prev = i > 0 ? expr[i - 1] : '';
    if (quote) {
      if (ch === quote && prev !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') {
      depth++;
      continue;
    }
    if (ch === ')' || ch === ']' || ch === '}') {
      depth--;
      continue;
    }
    if (depth !== 0) continue;

    for (const op of operators) {
      if (expr.slice(i, i + op.length) === op) {
        // Avoid matching unary minus or + inside **, //, ==, !=, <=, >=
        if ((op === '-' || op === '+') && i === 0) continue;
        if (op === '*' && (expr[i + 1] === '*' || expr[i - 1] === '*')) continue;
        if (op === '/' && (expr[i + 1] === '/' || expr[i - 1] === '/')) continue;
        if ((op === '>' || op === '<') && expr[i + 1] === '=') continue;
        if ((op === '-' || op === '+') && /[*\/%+\-<>=!,(]/.test(expr.slice(0, i).trim().slice(-1))) continue;
        lastMatch = { index: i, op };
        i += op.length - 1;
        break;
      }
    }
  }
  return lastMatch;
}

function normalizeBalancedParens(expr: string): string {
  let trimmed = expr.trim();
  while (trimmed.startsWith('(') && trimmed.endsWith(')')) {
    let depth = 0;
    let quote: '"' | "'" | null = null;
    let wrapsWhole = true;
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      const prev = i > 0 ? trimmed[i - 1] : '';
      if (quote) {
        if (ch === quote && prev !== '\\') quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }
      if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0 && i < trimmed.length - 1) {
          wrapsWhole = false;
          break;
        }
      }
    }
    if (!wrapsWhole) break;
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function runPythonSnippet(code: string): PythonRunResult {
  const output: string[] = [];
  const rawLines = code.replace(/\r\n/g, '\n').split('\n');

  // Join multi-line brackets/braces into logical lines
  const logicalLines: Array<{ indent: number; line: string }> = [];
  let buffer = '';
  let bufferIndent = 0;
  let bracketBalance = 0;

  for (const raw of rawLines) {
    const noComment = stripComment(raw);
    if (!noComment.trim() && bracketBalance === 0) continue;

    const indent = raw.search(/\S/);
    if (bracketBalance === 0) {
      buffer = noComment.trim();
      bufferIndent = indent === -1 ? 0 : indent;
    } else {
      buffer += ' ' + noComment.trim();
    }

    let quote: '"' | "'" | null = null;
    bracketBalance = 0;
    for (let i = 0; i < buffer.length; i++) {
      const ch = buffer[i];
      const prev = i > 0 ? buffer[i - 1] : '';
      if (quote) {
        if (ch === quote && prev !== '\\') quote = null;
      } else {
        if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '(' || ch === '[' || ch === '{') bracketBalance++;
        else if (ch === ')' || ch === ']' || ch === '}') bracketBalance--;
      }
    }

    if (bracketBalance <= 0) {
      bracketBalance = 0;
      if (buffer.trim()) {
        logicalLines.push({ indent: bufferIndent, line: buffer.trim() });
      }
      buffer = '';
    }
  }

  const globals: Record<string, PyValue> = {};
  const functions: Record<string, PyFunc> = {};
  let opsCount = 0;
  const MAX_OPS = 5000;

  function tick() {
    opsCount++;
    if (opsCount > MAX_OPS) {
      throw new Error('Execution limit reached (possible infinite loop).');
    }
  }

  function evalExpr(rawExpr: string, env: Record<string, PyValue>): PyValue {
    tick();
    const expr = normalizeBalancedParens(rawExpr);
    if (expr === '') return null;

    // Ternary: a if cond else b
    const ternaryMatch = findTopLevelOperator(expr, [' if ']);
    if (ternaryMatch) {
      const thenPart = expr.slice(0, ternaryMatch.index).trim();
      const rest = expr.slice(ternaryMatch.index + 4);
      const elseMatch = findTopLevelOperator(rest, [' else ']);
      if (elseMatch) {
        const condPart = rest.slice(0, elseMatch.index).trim();
        const elsePart = rest.slice(elseMatch.index + 6).trim();
        return isTruthy(evalExpr(condPart, env))
          ? evalExpr(thenPart, env)
          : evalExpr(elsePart, env);
      }
    }

    // Boolean or / and
    const orMatch = findTopLevelOperator(expr, [' or ']);
    if (orMatch) {
      const left = evalExpr(expr.slice(0, orMatch.index), env);
      return isTruthy(left) ? left : evalExpr(expr.slice(orMatch.index + 4), env);
    }

    const andMatch = findTopLevelOperator(expr, [' and ']);
    if (andMatch) {
      const left = evalExpr(expr.slice(0, andMatch.index), env);
      return !isTruthy(left) ? left : evalExpr(expr.slice(andMatch.index + 5), env);
    }

    if (expr.startsWith('not ')) {
      return !isTruthy(evalExpr(expr.slice(4), env));
    }

    // Comparisons
    const cmpMatch = findTopLevelOperator(expr, ['==', '!=', '<=', '>=', '<', '>', ' not in ', ' in ']);
    if (cmpMatch) {
      const left = evalExpr(expr.slice(0, cmpMatch.index), env);
      const right = evalExpr(expr.slice(cmpMatch.index + cmpMatch.op.length), env);
      switch (cmpMatch.op) {
        case '==':
          return JSON.stringify(left) === JSON.stringify(right);
        case '!=':
          return JSON.stringify(left) !== JSON.stringify(right);
        case '<=':
          return Number(left) <= Number(right);
        case '>=':
          return Number(left) >= Number(right);
        case '<':
          return Number(left) < Number(right);
        case '>':
          return Number(left) > Number(right);
        case ' in ':
          if (typeof right === 'string') return right.includes(String(left));
          if (Array.isArray(right)) return right.some((x) => JSON.stringify(x) === JSON.stringify(left));
          if (right && typeof right === 'object') return String(left) in right;
          return false;
        case ' not in ':
          if (typeof right === 'string') return !right.includes(String(left));
          if (Array.isArray(right)) return !right.some((x) => JSON.stringify(x) === JSON.stringify(left));
          if (right && typeof right === 'object') return !(String(left) in right);
          return true;
      }
    }

    // Arithmetic + / -
    const addMatch = findTopLevelOperator(expr, ['+', '-']);
    if (addMatch) {
      const left = evalExpr(expr.slice(0, addMatch.index), env);
      const right = evalExpr(expr.slice(addMatch.index + 1), env);
      if (addMatch.op === '+') {
        if (typeof left === 'string' && typeof right === 'string') return left + right;
        if (Array.isArray(left) && Array.isArray(right)) return [...left, ...right];
        return Number(left) + Number(right);
      }
      return Number(left) - Number(right);
    }

    // Arithmetic *, /, //, %
    const mulMatch = findTopLevelOperator(expr, ['//', '*', '/', '%']);
    if (mulMatch) {
      const left = evalExpr(expr.slice(0, mulMatch.index), env);
      const right = evalExpr(expr.slice(mulMatch.index + mulMatch.op.length), env);
      if (mulMatch.op === '*') {
        if (typeof left === 'string' && typeof right === 'number') return left.repeat(Math.max(0, right));
        if (typeof left === 'number' && typeof right === 'string') return right.repeat(Math.max(0, left));
        return Number(left) * Number(right);
      }
      if (mulMatch.op === '//') {
        if (Number(right) === 0) throw new Error('ZeroDivisionError: integer division by zero');
        return Math.floor(Number(left) / Number(right));
      }
      if (mulMatch.op === '/') {
        if (Number(right) === 0) throw new Error('ZeroDivisionError: division by zero');
        return Number(left) / Number(right);
      }
      if (mulMatch.op === '%') {
        if (Number(right) === 0) throw new Error('ZeroDivisionError: modulo by zero');
        return Number(left) % Number(right);
      }
    }

    // Power **
    const powMatch = findTopLevelOperator(expr, ['**']);
    if (powMatch) {
      const left = evalExpr(expr.slice(0, powMatch.index), env);
      const right = evalExpr(expr.slice(powMatch.index + 2), env);
      return Math.pow(Number(left), Number(right));
    }

    // Unary minus
    if (expr.startsWith('-')) {
      return -Number(evalExpr(expr.slice(1), env));
    }

    // f-string
    if ((expr.startsWith('f"') && expr.endsWith('"')) || (expr.startsWith("f'") && expr.endsWith("'"))) {
      const inner = expr.slice(2, -1);
      let out = '';
      for (let i = 0; i < inner.length; i++) {
        if (inner[i] === '\\' && inner[i + 1] === '$') {
          out += '$';
          i++;
          continue;
        }
        if (inner[i] === '{') {
          const end = inner.indexOf('}', i + 1);
          if (end !== -1) {
            const subExpr = inner.slice(i + 1, end);
            out += formatPyValue(evalExpr(subExpr, env));
            i = end;
            continue;
          }
        }
        out += inner[i];
      }
      return out.replace(/\\\$/g, '$');
    }

    // Regular string literal
    if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
      return expr.slice(1, -1).replace(/\\n/g, '\n').replace(/\\\$/g, '$');
    }

    // Numeric literal
    if (/^-?\d+(\.\d+)?$/.test(expr)) {
      return Number(expr);
    }

    if (expr === 'True') return true;
    if (expr === 'False') return false;
    if (expr === 'None') return null;

    // List literal or list comprehension
    if (expr.startsWith('[') && expr.endsWith(']')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return [];
      const compMatch = findTopLevelOperator(inner, [' for ']);
      if (compMatch) {
        const bodyExpr = inner.slice(0, compMatch.index).trim();
        const rest = inner.slice(compMatch.index + 5).trim();
        const inMatch = findTopLevelOperator(rest, [' in ']);
        if (inMatch) {
          const varName = rest.slice(0, inMatch.index).trim();
          let iterPart = rest.slice(inMatch.index + 4).trim();
          let filterPart: string | null = null;
          const ifMatch = findTopLevelOperator(iterPart, [' if ']);
          if (ifMatch) {
            filterPart = iterPart.slice(ifMatch.index + 4).trim();
            iterPart = iterPart.slice(0, ifMatch.index).trim();
          }
          const iterable = evalExpr(iterPart, env);
          if (!Array.isArray(iterable)) throw new Error('TypeError: object is not iterable');
          const result: PyValue[] = [];
          for (const item of iterable) {
            const localEnv = { ...env, [varName]: item };
            if (!filterPart || isTruthy(evalExpr(filterPart, localEnv))) {
              result.push(evalExpr(bodyExpr, localEnv));
            }
          }
          return result;
        }
      }
      return splitTopLevel(inner, ',').map((part) => evalExpr(part, env));
    }

    // Dict literal
    if (expr.startsWith('{') && expr.endsWith('}')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return {};
      const obj: Record<string, PyValue> = {};
      for (const pair of splitTopLevel(inner, ',')) {
        const colon = pair.indexOf(':');
        if (colon === -1) continue;
        const k = String(evalExpr(pair.slice(0, colon), env));
        const v = evalExpr(pair.slice(colon + 1), env);
        obj[k] = v;
      }
      return obj;
    }

    // Tuple literal
    if (expr.includes(',') && !expr.includes('(') && !expr.includes('[')) {
      return splitTopLevel(expr, ',').map((p) => evalExpr(p, env));
    }

    // Method calls / Function calls / Indexing
    // Check trailing call (...) or index [...]
    const suffixStart = findTrailingAccessor(expr);
    if (suffixStart !== null) {
      const baseExpr = expr.slice(0, suffixStart.pos).trim();
      const suffix = expr.slice(suffixStart.pos).trim();

      if (suffixStart.kind === 'call') {
        const argsRaw = suffix.slice(1, -1).trim();
        const args = argsRaw ? splitTopLevel(argsRaw, ',').map((a) => evalExpr(a, env)) : [];

        // Method call obj.method(...)
        const dotPos = findLastTopLevelDot(baseExpr);
        if (dotPos !== -1) {
          const targetObj = evalExpr(baseExpr.slice(0, dotPos), env);
          const method = baseExpr.slice(dotPos + 1).trim();
          return invokeMethod(targetObj, method, args);
        }

        // Builtin or user function
        return invokeFunction(baseExpr, args, env);
      }

      if (suffixStart.kind === 'index') {
        const target = evalExpr(baseExpr, env);
        const indexInner = suffix.slice(1, -1).trim();

        // Slice [a:b:c]
        if (indexInner.includes(':')) {
          const parts = indexInner.split(':');
          const seq = Array.isArray(target) ? target : typeof target === 'string' ? target.split('') : [];
          const len = seq.length;
          const step = parts[2] && parts[2].trim() ? Number(evalExpr(parts[2], env)) : 1;
          let start = parts[0].trim() ? Number(evalExpr(parts[0], env)) : step < 0 ? len - 1 : 0;
          let end = parts[1].trim() ? Number(evalExpr(parts[1], env)) : step < 0 ? -len - 1 : len;
          if (start < 0) start = Math.max(0, len + start);
          if (parts[1].trim() && end < 0) end = Math.max(0, len + end);

          const sliced: unknown[] = [];
          if (step > 0) {
            for (let i = start; i < Math.min(end, len); i += step) sliced.push(seq[i]);
          } else if (step < 0) {
            for (let i = Math.min(start, len - 1); i > end && i >= 0; i += step) sliced.push(seq[i]);
          }
          return typeof target === 'string' ? sliced.join('') : (sliced as PyValue[]);
        }

        const idxVal = evalExpr(indexInner, env);
        if (Array.isArray(target) || typeof target === 'string') {
          let i = Number(idxVal);
          if (i < 0) i = target.length + i;
          if (i < 0 || i >= target.length) throw new Error('IndexError: index out of range');
          return target[i] as PyValue;
        }
        if (target && typeof target === 'object') {
          const key = String(idxVal);
          if (!(key in target)) throw new Error(`KeyError: '${key}'`);
          return (target as Record<string, PyValue>)[key];
        }
      }
    }

    // Variable lookup
    if (expr in env) return env[expr];
    if (expr in globals) return globals[expr];

    throw new Error(`NameError: name '${expr}' is not defined`);
  }

  function findLastTopLevelDot(s: string): number {
    let depth = 0;
    let quote: '"' | "'" | null = null;
    let last = -1;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      const prev = i > 0 ? s[i - 1] : '';
      if (quote) {
        if (ch === quote && prev !== '\\') quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth--;
      else if (ch === '.' && depth === 0) last = i;
    }
    return last;
  }

  function findTrailingAccessor(s: string): { pos: number; kind: 'call' | 'index' } | null {
    const trimmed = s.trim();
    const lastChar = trimmed[trimmed.length - 1];
    if (lastChar !== ')' && lastChar !== ']') return null;
    const openChar = lastChar === ')' ? '(' : '[';
    let depth = 0;
    let quote: '"' | "'" | null = null;
    for (let i = trimmed.length - 1; i >= 0; i--) {
      const ch = trimmed[i];
      const prev = i > 0 ? trimmed[i - 1] : '';
      if (quote) {
        if (ch === quote && prev !== '\\') quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }
      if (ch === lastChar) depth++;
      else if (ch === openChar) {
        depth--;
        if (depth === 0) {
          if (i === 0) return null;
          return { pos: i, kind: lastChar === ')' ? 'call' : 'index' };
        }
      }
    }
    return null;
  }

  function invokeMethod(target: PyValue, method: string, args: PyValue[]): PyValue {
    if (typeof target === 'string') {
      switch (method) {
        case 'upper': return target.toUpperCase();
        case 'lower': return target.toLowerCase();
        case 'strip': return target.trim();
        case 'split': return args.length ? target.split(String(args[0])) : target.trim().split(/\s+/);
        case 'join': {
          const list = Array.isArray(args[0]) ? args[0] : [];
          return list.map((x) => formatPyValue(x)).join(target);
        }
        case 'replace': return target.split(String(args[0])).join(String(args[1]));
      }
    }
    if (Array.isArray(target)) {
      switch (method) {
        case 'append': target.push(args[0]); return null;
        case 'pop': return target.length ? (target.pop() as PyValue) : null;
        case 'sort':
          target.sort((a, b) => (Number(a) < Number(b) ? -1 : Number(a) > Number(b) ? 1 : String(a).localeCompare(String(b))));
          return null;
      }
    }
    if (target && typeof target === 'object' && !Array.isArray(target)) {
      const rec = target as Record<string, PyValue>;
      switch (method) {
        case 'get': return args[0] !== undefined && String(args[0]) in rec ? rec[String(args[0])] : (args[1] ?? null);
        case 'keys': return Object.keys(rec);
        case 'values': return Object.values(rec);
      }
    }
    throw new Error(`AttributeError: unsupported method '${method}'`);
  }

  function invokeFunction(name: string, args: PyValue[], env: Record<string, PyValue>): PyValue {
    switch (name) {
      case 'print':
        output.push(args.map((a) => formatPyValue(a)).join(' '));
        return null;
      case 'len':
        if (typeof args[0] === 'string' || Array.isArray(args[0])) return args[0].length;
        if (args[0] && typeof args[0] === 'object') return Object.keys(args[0]).length;
        throw new Error('TypeError: object has no len()');
      case 'range': {
        let start = 0;
        let stop = 0;
        let step = 1;
        if (args.length === 1) stop = Number(args[0]);
        else if (args.length === 2) {
          start = Number(args[0]);
          stop = Number(args[1]);
        } else if (args.length >= 3) {
          start = Number(args[0]);
          stop = Number(args[1]);
          step = Number(args[2]);
        }
        const res: number[] = [];
        if (step > 0) for (let i = start; i < stop; i += step) res.push(i);
        else if (step < 0) for (let i = start; i > stop; i += step) res.push(i);
        return res;
      }
      case 'sum':
        return Array.isArray(args[0]) ? args[0].reduce<number>((acc, x) => acc + Number(x), 0) : 0;
      case 'min': {
        const arr = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        return Math.min(...arr.map(Number));
      }
      case 'max': {
        const arr = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        return Math.max(...arr.map(Number));
      }
      case 'abs':
        return Math.abs(Number(args[0]));
      case 'round': {
        const digits = args[1] !== undefined ? Number(args[1]) : 0;
        const factor = Math.pow(10, digits);
        return Math.round(Number(args[0]) * factor) / factor;
      }
      case 'int':
        return Math.trunc(Number(args[0]));
      case 'float':
        return Number(args[0]);
      case 'str':
        return formatPyValue(args[0]);
      case 'bool':
        return isTruthy(args[0]);
      case 'list':
        if (Array.isArray(args[0])) return [...args[0]];
        if (typeof args[0] === 'string') return args[0].split('');
        return [];
      case 'set':
        if (Array.isArray(args[0])) {
          const seen = new Set<string>();
          const unique: PyValue[] = [];
          for (const item of args[0]) {
            const key = JSON.stringify(item);
            if (!seen.has(key)) {
              seen.add(key);
              unique.push(item);
            }
          }
          return unique;
        }
        return [];
      case 'sorted': {
        const arr = typeof args[0] === 'string' ? args[0].split('') : Array.isArray(args[0]) ? [...args[0]] : [];
        return arr.sort((a, b) =>
          typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))
        );
      }
      case 'enumerate': {
        const arr = Array.isArray(args[0]) ? args[0] : [];
        return arr.map((v, i) => [i, v]);
      }
      case 'type':
        if (typeof args[0] === 'boolean') return "<class 'bool'>";
        if (typeof args[0] === 'number') return Number.isInteger(args[0]) ? "<class 'int'>" : "<class 'float'>";
        if (typeof args[0] === 'string') return "<class 'str'>";
        if (Array.isArray(args[0])) return "<class 'list'>";
        if (args[0] === null) return "<class 'NoneType'>";
        return "<class 'dict'>";
    }

    if (functions[name]) {
      const fn = functions[name];
      const localEnv: Record<string, PyValue> = {};
      fn.params.forEach((p, idx) => {
        localEnv[p.name] = idx < args.length ? args[idx] : (p.defaultVal ?? null);
      });
      try {
        execBlock(fn.body, localEnv);
      } catch (sig) {
        if (sig instanceof ReturnSignal) return sig.value;
        throw sig;
      }
      return null;
    }

    void env;
    throw new Error(`NameError: function '${name}' is not defined`);
  }

  function extractSubBlock(
    lines: Array<{ indent: number; line: string }>,
    startIdx: number,
    parentIndent: number
  ): { block: Array<{ indent: number; line: string }>; nextIdx: number } {
    const block: Array<{ indent: number; line: string }> = [];
    let i = startIdx;
    while (i < lines.length && lines[i].indent > parentIndent) {
      block.push(lines[i]);
      i++;
    }
    return { block, nextIdx: i };
  }

  function execBlock(lines: Array<{ indent: number; line: string }>, env: Record<string, PyValue>) {
    let i = 0;
    while (i < lines.length) {
      tick();
      const { indent, line } = lines[i];

      if (line === 'pass') {
        i++;
        continue;
      }
      if (line === 'break') throw new BreakSignal();
      if (line === 'continue') throw new ContinueSignal();
      if (line.startsWith('return ')) {
        throw new ReturnSignal(evalExpr(line.slice(7), env));
      }
      if (line === 'return') {
        throw new ReturnSignal(null);
      }

      // Function definition
      if (line.startsWith('def ') && line.endsWith(':')) {
        const sig = line.slice(4, -1).trim();
        const parenIdx = sig.indexOf('(');
        const fnName = sig.slice(0, parenIdx).trim();
        const paramsStr = sig.slice(parenIdx + 1, -1).trim();
        const params = paramsStr
          ? splitTopLevel(paramsStr, ',').map((p) => {
              const eq = p.indexOf('=');
              if (eq === -1) return { name: p.trim() };
              return {
                name: p.slice(0, eq).trim(),
                defaultVal: evalExpr(p.slice(eq + 1), env),
              };
            })
          : [];
        const { block, nextIdx } = extractSubBlock(lines, i + 1, indent);
        functions[fnName] = { params, body: block };
        i = nextIdx;
        continue;
      }

      // if / elif / else chain
      if (line.startsWith('if ') && line.endsWith(':')) {
        let executed = false;
        const cond = line.slice(3, -1).trim();
        const first = extractSubBlock(lines, i + 1, indent);
        if (isTruthy(evalExpr(cond, env))) {
          execBlock(first.block, env);
          executed = true;
        }
        i = first.nextIdx;

        while (i < lines.length && lines[i].indent === indent && (lines[i].line.startsWith('elif ') || lines[i].line === 'else:')) {
          const branchLine = lines[i].line;
          const branch = extractSubBlock(lines, i + 1, indent);
          if (!executed) {
            if (branchLine === 'else:') {
              execBlock(branch.block, env);
              executed = true;
            } else {
              const elifCond = branchLine.slice(5, -1).trim();
              if (isTruthy(evalExpr(elifCond, env))) {
                execBlock(branch.block, env);
                executed = true;
              }
            }
          }
          i = branch.nextIdx;
        }
        continue;
      }

      // for loop
      if (line.startsWith('for ') && line.endsWith(':')) {
        const header = line.slice(4, -1).trim();
        const inIdx = header.indexOf(' in ');
        const targetPart = header.slice(0, inIdx).trim();
        const iterExpr = header.slice(inIdx + 4).trim();
        const iterable = evalExpr(iterExpr, env);
        const { block, nextIdx } = extractSubBlock(lines, i + 1, indent);

        const targetVars = splitTopLevel(targetPart, ',');
        let items: PyValue[] = [];
        if (Array.isArray(iterable)) items = iterable;
        else if (typeof iterable === 'string') items = iterable.split('');
        else if (iterable && typeof iterable === 'object') items = Object.keys(iterable);

        for (const item of items) {
          if (targetVars.length > 1 && Array.isArray(item)) {
            targetVars.forEach((v, idx) => {
              env[v] = item[idx] ?? null;
            });
          } else {
            env[targetPart] = item;
          }
          try {
            execBlock(block, env);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        i = nextIdx;
        continue;
      }

      // while loop
      if (line.startsWith('while ') && line.endsWith(':')) {
        const cond = line.slice(6, -1).trim();
        const { block, nextIdx } = extractSubBlock(lines, i + 1, indent);
        while (isTruthy(evalExpr(cond, env))) {
          tick();
          try {
            execBlock(block, env);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        i = nextIdx;
        continue;
      }

      // Assignment (excluding ==, !=, <=, >=)
      const eqPos = findAssignmentEquals(line);
      if (eqPos !== -1) {
        const lhs = line.slice(0, eqPos).trim();
        const rhs = line.slice(eqPos + 1).trim();
        const rhsVal = evalExpr(rhs, env);

        const lhsVars = splitTopLevel(lhs, ',');
        if (lhsVars.length > 1 && Array.isArray(rhsVal)) {
          lhsVars.forEach((name, idx) => {
            env[name] = rhsVal[idx] ?? null;
          });
        } else if (lhs.endsWith(']') && lhs.includes('[')) {
          const open = lhs.lastIndexOf('[');
          const container = evalExpr(lhs.slice(0, open), env);
          const key = evalExpr(lhs.slice(open + 1, -1), env);
          if (Array.isArray(container)) {
            container[Number(key)] = rhsVal;
          } else if (container && typeof container === 'object') {
            (container as Record<string, PyValue>)[String(key)] = rhsVal;
          }
        } else {
          env[lhs] = rhsVal;
        }
        i++;
        continue;
      }

      // Expression statement
      evalExpr(line, env);
      i++;
    }
  }

  function findAssignmentEquals(s: string): number {
    let depth = 0;
    let quote: '"' | "'" | null = null;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      const prev = i > 0 ? s[i - 1] : '';
      if (quote) {
        if (ch === quote && prev !== '\\') quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth--;
      else if (ch === '=' && depth === 0) {
        const next = s[i + 1];
        if (next === '=' || prev === '!' || prev === '<' || prev === '>' || prev === '=') {
          if (next === '=') i++;
          continue;
        }
        return i;
      }
    }
    return -1;
  }

  try {
    execBlock(logicalLines, globals);
    return { output };
  } catch (err) {
    return {
      output,
      error: err instanceof Error ? err.message : 'Unable to execute snippet.',
    };
  }
}
