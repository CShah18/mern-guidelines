# Prototypes & Classes

> Understanding JavaScript's prototypal inheritance and ES6 class syntax.

## Purpose

JavaScript uses prototypal inheritance, not classical inheritance. ES6 classes are syntactic sugar over prototypes. Understanding both is crucial for working with libraries, frameworks, and interview preparation.

---

## Prototypal Inheritance

```javascript
// Every object has a prototype chain
const obj = { name: 'John' };
// obj → Object.prototype → null

const arr = [1, 2, 3];
// arr → Array.prototype → Object.prototype → null

// Prototype chain lookup
obj.toString(); // Found on Object.prototype
arr.map(x => x * 2); // Found on Array.prototype
```

### Creating Objects with Prototypes

```javascript
// Object.create — explicit prototype
const animal = {
  speak() {
    return `${this.name} makes a sound`;
  },
};

const dog = Object.create(animal);
dog.name = 'Rex';
dog.speak(); // 'Rex makes a sound'

// Checking prototype chain
Object.getPrototypeOf(dog) === animal; // true
animal.isPrototypeOf(dog); // true
```

---

## ES6 Classes

```javascript
class User {
  // Private field
  #password;

  // Static property
  static MAX_LOGIN_ATTEMPTS = 5;

  constructor(name, email, password) {
    this.name = name;
    this.email = email;
    this.#password = password;
  }

  // Instance method
  getProfile() {
    return { name: this.name, email: this.email };
  }

  // Getter
  get displayName() {
    return `${this.name} <${this.email}>`;
  }

  // Setter
  set password(newPassword) {
    if (newPassword.length < 8) throw new Error('Password too short');
    this.#password = newPassword;
  }

  // Static method
  static fromJSON(json) {
    const data = JSON.parse(json);
    return new User(data.name, data.email, data.password);
  }

  // Private method
  #hashPassword(password) {
    return `hashed_${password}`;
  }
}
```

### Inheritance

```javascript
class Admin extends User {
  #permissions;

  constructor(name, email, password, permissions) {
    super(name, email, password); // Must call super first
    this.#permissions = permissions;
  }

  hasPermission(permission) {
    return this.#permissions.includes(permission);
  }

  // Override parent method
  getProfile() {
    return {
      ...super.getProfile(), // Call parent method
      role: 'admin',
    };
  }
}

const admin = new Admin('John', 'john@example.com', 'pass1234', ['users.write']);
admin.getProfile(); // { name: 'John', email: 'john@example.com', role: 'admin' }
admin instanceof Admin; // true
admin instanceof User;  // true
```

---

## Classes Are Syntactic Sugar

```javascript
// ES6 class
class Dog {
  constructor(name) { this.name = name; }
  bark() { return `${this.name} barks!`; }
}

// Equivalent ES5 (what actually happens)
function Dog(name) { this.name = name; }
Dog.prototype.bark = function() { return `${this.name} barks!`; };
```

---

## Composition vs Inheritance

```javascript
// ❌ Fragile inheritance hierarchy
class Animal { }
class Dog extends Animal { }
class SwimmingDog extends Dog { }
class FlyingDog extends Dog { } // What about a swimming flying dog?

// ✅ Composition — mix and match behaviors
const canSwim = (state) => ({
  swim: () => `${state.name} swims`,
});

const canFly = (state) => ({
  fly: () => `${state.name} flies`,
});

const canBark = (state) => ({
  bark: () => `${state.name} barks`,
});

function createDog(name) {
  const state = { name };
  return { ...state, ...canBark(state), ...canSwim(state) };
}
```

**Rule: Favor composition over inheritance.** Inheritance creates rigid hierarchies. Composition is flexible.

---

## Interview Questions

1. **What is prototypal inheritance?** — Objects inherit directly from other objects. Each object has an internal prototype link. When a property is accessed, JavaScript walks up the prototype chain until it's found or reaches null.

2. **What is the difference between `__proto__` and `prototype`?** — `prototype` is a property on constructor functions, defining the prototype for instances created with `new`. `__proto__` is the actual prototype link on every object. Use `Object.getPrototypeOf()` instead of `__proto__`.

3. **Why favor composition over inheritance?** — Inheritance creates tight coupling and rigid hierarchies. Composition allows mixing behaviors flexibly, avoiding the "diamond problem" and making code more testable.

4. **What are private class fields?** — Fields prefixed with `#` are truly private — they can only be accessed within the class body. Unlike conventions like `_private`, they're enforced by the language.

## Checklist

- [ ] Understand prototype chain and inheritance
- [ ] Can use ES6 classes with constructor, methods, getters/setters
- [ ] Understand `extends` and `super`
- [ ] Use private fields (`#`) for encapsulation
- [ ] Prefer composition over deep inheritance

## References

- [MDN — Inheritance and the Prototype Chain](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain)
- [MDN — Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
