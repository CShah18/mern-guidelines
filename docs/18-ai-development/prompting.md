# Prompting Techniques for Developers

> How to communicate effectively with LLMs to generate production-ready code.

When using tools like GitHub Copilot, ChatGPT, or Claude, the quality of the generated code is directly proportional to the quality of your prompt.

## 1. Context is King

LLMs do not know about the rest of your codebase unless you explicitly provide it.

**Bad Prompt:**
> "Write a function to update the user profile."
*(Result: The LLM guesses your ORM, guesses your validation library, and likely uses vanilla JavaScript.)*

**Good Prompt:**
> "Write an Express controller function to update a user profile. 
> - Use Prisma ORM. 
> - Validate the `req.body` using this Zod schema: [paste schema]. 
> - If validation fails, throw a custom `AppError(400)`. 
> - Only allow updating the `name` and `bio` fields."

## 2. Zero-Shot vs Few-Shot Prompting

- **Zero-Shot**: Asking the model to do something without providing examples. (Good for simple tasks).
- **Few-Shot**: Providing 1 or 2 examples of exactly what you want the output to look like. (Crucial for enforcing coding standards).

**Few-Shot Example:**
> "Convert the following raw SQL queries into Prisma ORM syntax.
> 
> Example 1:
> Input: `SELECT * FROM users WHERE email = 'test@test.com'`
> Output: `prisma.user.findUnique({ where: { email: 'test@test.com' } })`
> 
> Example 2:
> Input: `SELECT name, age FROM users WHERE age > 18 ORDER BY age DESC LIMIT 10`
> Output: `[LLM will generate perfectly formatted Prisma code here]`"

## 3. Specify the Output Format

If you just want the code, tell the LLM not to explain it. 

> "Generate the React component. Output ONLY valid TypeScript code. Do not include markdown formatting or explanations."

## 4. Ask for Step-by-Step Reasoning (Chain of Thought)

For complex algorithmic problems or debugging, force the LLM to explain its reasoning *before* it outputs the code. This drastically reduces hallucinations and logic errors.

> "I am getting a CORS error when my Next.js frontend calls my Express backend. 
> 1. List the 3 most likely causes.
> 2. Explain how to verify which cause it is.
> 3. Provide the Express configuration code to fix it.
> Let's think step by step."

## 5. System Prompts (Custom Instructions)

If you use ChatGPT or an AI IDE (like Cursor/Antigravity), set up a global System Prompt so you don't have to repeat your stack preferences every time.

**Example System Prompt:**
> "You are an expert MERN stack developer. 
> - Always write TypeScript. 
> - Use ES6 modules. 
> - Favor functional programming over classes (except for Express Controllers/Services). 
> - Use Zod for validation. 
> - Never use `any`; use `unknown` if a type is truly dynamic."

## Interview Questions

1. **What is 'Chain of Thought' prompting and why is it useful in software development?** — Chain of Thought involves instructing the LLM to break down a problem step-by-step before generating the final answer (e.g., "Think step by step"). In software development, this forces the model to analyze logic, edge cases, and architecture before writing code, resulting in significantly fewer bugs and hallucinations compared to asking it to just output the code immediately.

2. **Why is 'Few-Shot' prompting necessary when enforcing internal company coding standards?** — LLMs are trained on billions of lines of code from the open internet, meaning they default to the "average" way of solving a problem. If your company has a highly specific, custom way of formatting API responses or handling errors, the LLM will not guess it. By providing 1 or 2 exact examples (Few-Shot), you override its default training and force it to mimic your internal style.

## Checklist

- [ ] Prompts provide explicit context (Tech stack, relevant schemas, database schemas)
- [ ] Examples are provided for complex formatting tasks (Few-Shot)
- [ ] Global system prompts are configured in your AI tooling to enforce baseline standards

## References
- [OpenAI Prompt Engineering Guide](https://platform.openai.com/docs/guides/prompt-engineering)
