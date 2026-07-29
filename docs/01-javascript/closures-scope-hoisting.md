# Closures, Scope & Hoisting

> Understanding how JavaScript manages variable access, scope chains, and function memory.

## Purpose

Closures and scope are fundamental to how JavaScript works. They power module patterns, data privacy, React hooks, event handlers, and most callback-based patterns.

---

## Scope

### Types of Scope

```javascript
// 1. Global scope — accessible everywhere
const globalVar = 'I am global';

// 2. Function scope — accessible within the function
function myFunc() {
  const funcVar = 'I am function-scoped';
}

// 3. Block scope — let/const within { }
if (true) {
  const blockVar = 'I am block-scoped';
  let anotherBlock = 'Also block-scoped';
  var notBlock = 'I leak out!'; // var is NOT block-scoped
}
console.log(notBlock); // ✅ 'I leak out!'
console.log(blockVar); // ❌ ReferenceError
```

### Scope Chain

```javascript
const global = 'global';

function outer() {
  const outerVar = 'outer';

  function inner() {
    const innerVar = 'inner';
    console.log(innerVar);  // ✅ Own scope
    console.log(outerVar);  // ✅ Parent scope
    console.log(global);    // ✅ Global scope
  }

  inner();
  console.log(innerVar);    // ❌ ReferenceError
}
```

---

## Hoisting

```javascript
// var declarations are hoisted (initialized as undefined)
console.log(a); // undefined (not ReferenceError!)
var a = 5;
// Equivalent to:
// var a;
// console.log(a); // undefined
// a = 5;

// let/const declarations are hoisted but NOT initialized (TDZ)
console.log(b); // ❌ ReferenceError: Cannot access 'b' before initialization
let b = 5;

// Function declarations are fully hoisted
greet(); // ✅ Works!
function greet() { console.log('Hello'); }

// Function expressions are NOT hoisted
greet(); // ❌ TypeError: greet is not a function
var greet = function() { console.log('Hello'); };
```

### Temporal Dead Zone (TDZ)

```javascript
// The TDZ is the period between entering scope and declaration
{
  // TDZ starts for `x`
  console.log(x); // ❌ ReferenceError (TDZ)
  let x = 10;     // TDZ ends
  console.log(x); // ✅ 10
}
```

---

## Closures

### What Is a Closure?

A closure is a function that retains access to its outer scope's variables even after the outer function has returned.

```javascript
function createCounter() {
  let count = 0; // Enclosed variable

  return {
    increment: () => ++count,
    decrement: () => --count,
    getCount: () => count,
  };
}

const counter = createCounter();
counter.increment(); // 1
counter.increment(); // 2
counter.getCount();  // 2
// `count` is private — can't be accessed directly
```

### Practical Uses

```javascript
// 1. Data privacy / encapsulation
function createUser(name) {
  let loginCount = 0; // Private

  return {
    getName: () => name,
    login: () => {
      loginCount++;
      return `${name} logged in (${loginCount} times)`;
    },
  };
}

// 2. Function factories
function multiply(factor) {
  return (number) => number * factor;
}
const double = multiply(2);
const triple = multiply(3);
double(5); // 10
triple(5); // 15

// 3. Memoization
function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

const expensiveCalc = memoize((n) => {
  console.log('Computing...');
  return n * n;
});
expensiveCalc(5); // "Computing..." → 25
expensiveCalc(5); // 25 (cached, no log)
```

### The Classic Loop Problem

```javascript
// ❌ Bug: All callbacks log 3
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100); // 3, 3, 3
}

// ✅ Fix 1: Use let (block-scoped)
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100); // 0, 1, 2
}

// ✅ Fix 2: Closure (pre-ES6)
for (var i = 0; i < 3; i++) {
  ((j) => {
    setTimeout(() => console.log(j), 100); // 0, 1, 2
  })(i);
}
```

---

## Interview Questions

1. **What is a closure?** — A function that remembers and has access to variables from its outer (enclosing) scope, even after the outer function has finished executing. The function "closes over" its environment.

2. **Explain hoisting.** — JavaScript moves declarations to the top of their scope during compilation. `var` is hoisted and initialized as `undefined`. `let`/`const` are hoisted but not initialized (TDZ). Function declarations are fully hoisted; function expressions are not.

3. **What is the Temporal Dead Zone?** — The period between entering a scope and the point where a `let`/`const` variable is declared. Accessing the variable during this period throws a `ReferenceError`.

4. **Give a practical example of closures.** — Module pattern (data privacy), function factories, memoization, event handlers that remember state, React hooks internally use closures.

## Checklist

- [ ] Understand lexical scope and scope chain
- [ ] Can explain hoisting behavior for var, let, const, and functions
- [ ] Understand closures and can identify them in code
- [ ] Can solve the classic loop-closure problem
- [ ] Know when closures cause memory retention (potential leaks)

## References

- [MDN — Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)
- [JavaScript.info — Variable Scope, Closure](https://javascript.info/closure)
