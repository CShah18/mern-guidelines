# JavaScript Fundamentals

> Core language features, data types, operators, and control flow in JavaScript.

## Purpose

Understanding JavaScript fundamentals is the foundation of all MERN development. Every React component, Node.js server, and Express middleware is JavaScript at its core.

---

## Variables

### var vs let vs const

| Feature | `var` | `let` | `const` |
|---------|-------|-------|---------|
| Scope | Function | Block | Block |
| Hoisting | Yes (undefined) | Yes (TDZ) | Yes (TDZ) |
| Re-declaration | ✅ Yes | ❌ No | ❌ No |
| Re-assignment | ✅ Yes | ✅ Yes | ❌ No |
| Use in 2025 | ❌ Never | ✅ When reassigning | ✅ Default choice |

```javascript
// ❌ Bad: Using var
var name = 'John';
var name = 'Jane'; // No error — silent bug

// ✅ Good: Using const (default) and let (when needed)
const name = 'John';
let count = 0;
count++;  // ✅ Reassignment is fine with let
```

**Rule: Use `const` by default. Use `let` only when reassignment is needed. Never use `var`.**

---

## Data Types

### Primitive Types (7)

```javascript
// String
const name = 'John';
const greeting = `Hello, ${name}!`; // Template literal

// Number (integer + float, same type)
const age = 30;
const price = 9.99;
const hex = 0xFF;

// BigInt (arbitrary precision integers)
const bigNumber = 9007199254740991n;

// Boolean
const isActive = true;

// null (intentional absence)
const data = null;

// undefined (uninitialized)
let result; // undefined

// Symbol (unique identifier)
const id = Symbol('id');
```

### Reference Types

```javascript
// Object
const user = { name: 'John', age: 30 };

// Array (special object)
const items = [1, 2, 3];

// Function (first-class object)
const greet = (name) => `Hello, ${name}`;

// Date
const now = new Date();

// Map (key-value, any type as key)
const map = new Map([['key', 'value']]);

// Set (unique values)
const set = new Set([1, 2, 3, 3]); // {1, 2, 3}
```

### Type Checking

```javascript
typeof 'hello'     // 'string'
typeof 42          // 'number'
typeof true        // 'boolean'
typeof undefined   // 'undefined'
typeof null        // 'object' ← Historical bug!
typeof {}          // 'object'
typeof []          // 'object' ← Use Array.isArray()
typeof function(){} // 'function'

// Proper checks
Array.isArray([1, 2])     // true
value === null             // Check for null
value instanceof Date      // Check for Date
```

---

## Equality

```javascript
// ❌ == (loose equality — coerces types)
0 == ''       // true  ← WAT?
0 == false    // true
'' == false   // true
null == undefined // true
[] == false   // true

// ✅ === (strict equality — no coercion)
0 === ''      // false ✅
0 === false   // false ✅
null === undefined // false ✅

// Rule: ALWAYS use === and !==
```

---

## Arrays — Essential Methods

```javascript
const numbers = [1, 2, 3, 4, 5];

// Immutable operations (return new array — preferred)
numbers.map(n => n * 2);           // [2, 4, 6, 8, 10]
numbers.filter(n => n > 3);        // [4, 5]
numbers.find(n => n === 3);        // 3
numbers.findIndex(n => n === 3);   // 2
numbers.some(n => n > 4);          // true
numbers.every(n => n > 0);         // true
numbers.reduce((sum, n) => sum + n, 0); // 15
numbers.includes(3);              // true
numbers.flat();                    // Flatten nested arrays
numbers.flatMap(n => [n, n * 2]); // [1,2,2,4,3,6,4,8,5,10]

// Mutable operations (modify original — use with caution)
numbers.push(6);    // Add to end
numbers.pop();      // Remove from end
numbers.unshift(0); // Add to beginning
numbers.shift();    // Remove from beginning
numbers.splice(1, 1); // Remove 1 element at index 1
numbers.sort((a, b) => a - b); // Sort (mutates!)

// ✅ Good: Create new sorted array
const sorted = [...numbers].sort((a, b) => a - b);
```

---

## Objects — Essential Operations

```javascript
const user = { name: 'John', age: 30, email: 'john@example.com' };

// Access
user.name;         // 'John'
user['name'];      // 'John' (dynamic key access)

// Destructuring
const { name, age } = user;
const { name: userName, ...rest } = user; // Rename + rest

// Spread (shallow copy)
const updated = { ...user, age: 31 };

// Object methods
Object.keys(user);    // ['name', 'age', 'email']
Object.values(user);  // ['John', 30, 'john@example.com']
Object.entries(user);  // [['name','John'], ['age',30], ['email','john@example.com']]
Object.fromEntries([['a', 1], ['b', 2]]); // { a: 1, b: 2 }

// Optional chaining
const street = user?.address?.street; // undefined (no error)
const first = users?.[0]?.name;       // Safe array access

// Nullish coalescing
const port = config.port ?? 3000; // 3000 if port is null/undefined
// Different from ||: 0 ?? 3000 = 0, but 0 || 3000 = 3000
```

---

## Functions

```javascript
// Function declaration (hoisted)
function add(a, b) {
  return a + b;
}

// Function expression (not hoisted)
const add = function (a, b) {
  return a + b;
};

// Arrow function (lexical `this`, concise)
const add = (a, b) => a + b;

// Default parameters
const greet = (name = 'World') => `Hello, ${name}!`;

// Rest parameters
const sum = (...numbers) => numbers.reduce((a, b) => a + b, 0);
sum(1, 2, 3, 4); // 10

// IIFE (Immediately Invoked Function Expression)
(function () {
  console.log('Runs immediately');
})();
```

### Arrow Functions vs Regular Functions

| Feature | Arrow Function | Regular Function |
|---------|---------------|-----------------|
| `this` binding | Lexical (parent scope) | Dynamic (caller) |
| `arguments` | ❌ No | ✅ Yes |
| Constructor | ❌ Can't use `new` | ✅ Can use `new` |
| Syntax | Concise | Verbose |
| Use case | Callbacks, React | Methods, constructors |

---

## Control Flow

```javascript
// Ternary
const status = age >= 18 ? 'adult' : 'minor';

// Short-circuit evaluation
const name = user?.name || 'Anonymous';
const value = data ?? 'default'; // Only null/undefined

// for...of (arrays, iterables)
for (const item of items) {
  console.log(item);
}

// for...in (object keys — rarely use, prefer Object.keys())
for (const key in obj) {
  if (obj.hasOwnProperty(key)) {
    console.log(key, obj[key]);
  }
}
```

---

## Interview Questions

1. **What is the difference between `==` and `===`?** — `==` performs type coercion before comparison; `===` compares both value and type without coercion. Always use `===`.

2. **What is the difference between `null` and `undefined`?** — `undefined` means a variable has been declared but not assigned. `null` is an intentional assignment representing "no value". Both are falsy.

3. **Explain `const` with objects.** — `const` prevents reassignment of the variable, not mutation of the value. `const obj = {}; obj.key = 'value'` is valid. `const obj = {}; obj = {}` throws an error.

4. **What does `Array.isArray()` solve that `typeof` doesn't?** — `typeof []` returns `'object'`, not `'array'`. `Array.isArray([])` correctly returns `true`.

5. **What is the difference between `??` and `||`?** — `||` returns the right side for any falsy value (0, '', false, null, undefined). `??` only returns the right side for null/undefined. Use `??` when 0 or '' are valid values.

## Checklist

- [ ] Using `const` by default, `let` when needed, never `var`
- [ ] Using `===` for all comparisons
- [ ] Using template literals for string interpolation
- [ ] Using array methods (map, filter, reduce) over for loops
- [ ] Using destructuring for objects and arrays
- [ ] Using optional chaining (`?.`) for safe property access
- [ ] Using nullish coalescing (`??`) over `||` for defaults
- [ ] Understanding the difference between value and reference types

## References

- [MDN JavaScript Reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference)
- [JavaScript.info](https://javascript.info/)
