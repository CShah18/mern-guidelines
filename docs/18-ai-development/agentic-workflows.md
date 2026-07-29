# Agentic Workflows

> Moving beyond chat interfaces to autonomous coding agents.

While basic prompting involves you asking a chatbot a question and copying the answer into your editor, **Agentic Workflows** involve giving an AI the ability to read your entire codebase, execute terminal commands, run tests, and write files directly.

## What is an AI Agent?

An agent is an LLM connected to a suite of **Tools**. 

Instead of just returning text, the LLM can output a command: `CALL_TOOL: search_files(query: "auth")`. The environment executes the tool, returns the result to the LLM, and the LLM decides what to do next.

## Common Agentic Tools in Development

When using tools like Antigravity, Cursor, or AutoGPT, the agent has access to:
- **`view_file`**: Read the contents of a specific file.
- **`grep_search`**: Search the codebase for specific function names or text.
- **`write_to_file` / `replace_file_content`**: Modify the codebase.
- **`run_command`**: Execute bash commands (e.g., `npm run test`, `tsc --noEmit`).

## Best Practices for Working with Agents

Agents are incredibly powerful, but they can easily get confused or stuck in loops if not managed correctly.

### 1. Give them a "Task" artifact
Before asking an agent to build a complex feature, ask it to create a `task.md` file (a TODO list). Tell it to update the file as it works. This gives the agent long-term memory and prevents it from forgetting the overall goal while deep in the weeds of a specific file.

### 2. Force Verification
Never let an agent write 5 files and say "I'm done" without testing.
> "Build the login component. After writing the code, you MUST run `npm run lint` and `npm run test` to verify your work. Fix any errors that arise before reporting back to me."

### 3. Review the Diff
Because agents modify files directly, always use `git diff` to review exactly what the agent changed before committing. Agents can sometimes accidentally delete necessary code while trying to implement a fix.

## The Future: Multi-Agent Systems

Advanced setups use multiple agents specialized for different tasks:
1. **The Planner Agent**: Analyzes the request and breaks it into 5 sub-tasks.
2. **The Coder Agent**: Writes the code for one sub-task.
3. **The Reviewer Agent**: Looks at the Coder's work, compares it to the company style guide, and either approves it or sends it back with corrections.

## Interview Questions

1. **What is the difference between a standard LLM chatbot and an AI Agent?** — A standard chatbot is purely conversational; it takes text in and outputs text. An AI Agent has access to "Tools" (like file system access, terminal execution, or web browsing) which it can invoke autonomously to interact with the external world and achieve a complex goal.

2. **Why is it important to ask an agent to run automated tests after writing code?** — LLMs are prone to "hallucinations" (writing code that looks correct but references non-existent variables or libraries). By forcing the agent to run the compiler (`tsc`) or the test suite (`npm test`), the agent receives immediate, factual feedback from the environment. It can then read the error logs and fix its own mistakes before presenting the final code to the human developer.

## Checklist

- [ ] Complex requests are preceded by an implementation plan or `task.md` list
- [ ] Agents are instructed to run linters and tests to self-verify their code
- [ ] All agent-generated code is reviewed via `git diff` before being committed

## References
- [Andrew Ng on Agentic Workflows](https://www.deeplearning.ai/the-batch/how-agents-can-improve-llm-performance/)
