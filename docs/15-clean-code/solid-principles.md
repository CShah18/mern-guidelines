# SOLID Principles

> Five design principles intended to make software designs more understandable, flexible, and maintainable.

Though originally conceived for Object-Oriented Programming (Java, C#), these principles apply heavily to modern TypeScript and React architectures.

## 1. Single Responsibility Principle (SRP)

> "A class (or component, or function) should have one, and only one, reason to change."

**The Anti-Pattern (Fat Component):**
A React component that fetches data, formats dates, handles form state, and renders 500 lines of complex UI.

**The Solution:**
Break it down.
- A custom hook (`useUserData`) handles the fetching.
- A utility function (`formatDate`) handles the date math.
- Smaller sub-components (`<UserProfileHeader />`) handle the UI.

## 2. Open-Closed Principle (OCP)

> "Software entities should be open for extension, but closed for modification."

You should be able to add new functionality without rewriting existing code.

**The Anti-Pattern:**
```typescript
function calculateShipping(type: string) {
  if (type === 'standard') return 5;
  if (type === 'express') return 15;
  if (type === 'overnight') return 30; // Every time marketing adds a tier, you modify this function!
}
```

**The Solution:**
Use polymorphism or configuration objects.
```typescript
const SHIPPING_STRATEGIES = {
  standard: () => 5,
  express: () => 15,
  overnight: () => 30,
};

function calculateShipping(type: keyof typeof SHIPPING_STRATEGIES) {
  return SHIPPING_STRATEGIES[type]();
}
```

## 3. Liskov Substitution Principle (LSP)

> "Objects in a program should be replaceable with instances of their subtypes without altering the correctness of that program."

If you pass a `PremiumUser` object into a function that expects a `User` object, it shouldn't crash.

**The Anti-Pattern in React:**
Creating a `<CustomButton>` that doesn't accept standard `<button>` props (like `onClick` or `disabled`), forcing developers to learn a custom API instead of using standard HTML attributes.

## 4. Interface Segregation Principle (ISP)

> "Many client-specific interfaces are better than one general-purpose interface."

Don't force a component or function to depend on data it doesn't use.

**The Anti-Pattern:**
Passing a massive `User` object (with 50 fields, including billing history and passwords) into an `<Avatar />` component that only needs the `profileImageUrl`.

**The Solution:**
```typescript
// ✅ Good: The component only asks for exactly what it needs.
interface AvatarProps {
  imageUrl: string;
  altText: string;
}
```

## 5. Dependency Inversion Principle (DIP)

> "Depend upon abstractions, not concretions."

High-level modules should not depend on low-level modules.

**The Anti-Pattern:**
An Express Controller directly instantiating a `PostgresDatabase` class. If you ever switch to MongoDB, you have to rewrite the controller.

**The Solution:**
The controller should accept a generic `DatabaseService` interface. Dependency Injection (passing the DB instance into the controller constructor) makes testing trivial because you can pass in a `MockDatabase` instead of the real one.

## Interview Questions

1. **Which SOLID principle is violated when you pass an entire Redux state object into a deeply nested component that only needs a single string?** — The Interface Segregation Principle (ISP). The component is being forced to depend on data it doesn't use, making it harder to test and re-use.

2. **How does Dependency Injection relate to the Dependency Inversion Principle?** — Dependency Injection (DI) is a technique used to achieve Dependency Inversion. Instead of a class importing and instantiating its own dependencies (tight coupling), the dependencies are passed (injected) into it from the outside, usually via the constructor, allowing for easy mocking and swapping of implementations.

## References
- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
