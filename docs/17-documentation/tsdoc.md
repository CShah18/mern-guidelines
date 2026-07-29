# TSDoc & In-Code Comments

> Standardizing comments for better IntelliSense and maintainability.

## The Golden Rule of Commenting

**Good code is self-documenting.** 

If you have to write a comment to explain *what* a block of code is doing, your variable names are probably too vague or your function is too long.

- **Bad**: `// increment i by 1`
- **Good**: `// We increment here to skip the header row in the CSV file`

Comments should explain the **WHY**, not the **WHAT**.

## What is TSDoc?

TSDoc is a standard for writing documentation comments in TypeScript. It is an evolution of JSDoc. When you use TSDoc, your code editor (like VS Code) automatically parses the comments and displays them in tooltips when another developer hovers over your functions.

## 1. Documenting Functions

Use the `/** ... */` syntax (note the double asterisk at the start).

```typescript
/**
 * Calculates the final price after applying a discount and regional taxes.
 * 
 * @remarks
 * This function does not validate the tax rate against the live database. 
 * Ensure the tax rate is current before passing it.
 *
 * @param basePrice - The initial price of the item before any modifications.
 * @param discount - The discount percentage as a whole number (e.g., 20 for 20%).
 * @param taxRate - The regional tax multiplier (e.g., 1.05 for 5%).
 * @returns The final calculated price, rounded to 2 decimal places.
 * 
 * @throws {AppError} If the basePrice is negative.
 * 
 * @example
 * ```typescript
 * const total = calculateFinalPrice(100, 20, 1.05); // Returns 84.00
 * ```
 */
export function calculateFinalPrice(
  basePrice: number, 
  discount: number, 
  taxRate: number
): number {
  if (basePrice < 0) throw new AppError('Price cannot be negative');
  return (basePrice - (basePrice * (discount / 100))) * taxRate;
}
```

## 2. Documenting React Components

You can document props interfaces. When a developer uses the component, hovering over the prop name in JSX will show the documentation.

```typescript
interface ButtonProps {
  /** 
   * The text displayed inside the button. 
   */
  label: string;
  
  /** 
   * Disables interactions and shows a spinner if true. 
   * @default false 
   */
  isLoading?: boolean;
  
  /** 
   * The visual style variant. 
   * Use 'danger' for destructive actions like deleting data.
   */
  variant?: 'primary' | 'secondary' | 'danger';
}

export function Button({ label, isLoading = false, variant = 'primary' }: ButtonProps) {
  // ...
}
```

## 3. Deprecating Code

When you want to phase out a function but can't delete it yet because it's still used in legacy parts of the app, use the `@deprecated` tag.

VS Code will render the function with a strikethrough (e.g., ~~`oldFunction()`~~) whenever someone types it, alerting them not to use it.

```typescript
/**
 * Fetches user data using the v1 API format.
 * 
 * @deprecated Use `fetchUserV2()` instead. The v1 API will be removed in Q4.
 */
export function fetchUserLegacy(id: string) {
  // ...
}
```

## Interview Questions

1. **What is the difference between `//` and `/** */` in TypeScript?** — `//` is a standard single-line comment ignored by the compiler and the editor's IntelliSense. `/** */` is a TSDoc comment. The TypeScript compiler and IDEs parse TSDoc comments to generate rich tooltips, type hints, and auto-generated API documentation.

2. **Why is it bad practice to write comments explaining *what* a line of code does?** — Because code is the ultimate source of truth for *what* is happening. Comments explaining *what* quickly become outdated as the code changes, leading to misleading comments. The code itself should be readable enough to explain *what* it does. Comments should be reserved for the *why* (business logic, weird workarounds, external constraints).

## Checklist

- [ ] Complex utility functions and services are documented using TSDoc
- [ ] React Component `Props` interfaces are documented
- [ ] Obsolete functions are marked with `@deprecated` instead of just leaving a `// DO NOT USE` comment
- [ ] In-line comments explain the *why*, not the *what*

## References
- [TSDoc Specification](https://tsdoc.org/)


## Commands & Suggestions

### Practical Suggestions
- **Focus on the "Why", Not the "What":** Don't write comments that simply repeat the code.
  - ❌ `// Gets the user by ID`
  - ✅ `/** Retrieves user and populates their active subscriptions for the billing dashboard. */`
- **Hover Support:** TSDoc comments (starting with `/**`) will automatically appear in a tooltip when another developer hovers over the function usage in VS Code. Use the `@param` and `@returns` tags to explain complex data structures.

