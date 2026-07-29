# Git Cheatsheet

> Quick reference for everyday Git operations.

## Basic Workflow
```bash
# Check status of modified files
git status

# Stage specific files
git add path/to/file.ts

# Stage all modified/deleted files (ignores untracked files)
git add -u

# Stage absolutely everything
git add .

# Commit with a message
git commit -m "feat: add user login"

# Push to remote
git push origin feature/login
```

## Branching
```bash
# List all local branches
git branch

# Create a new branch and switch to it immediately
git checkout -b feature/new-button
# (Or in newer Git versions)
git switch -c feature/new-button

# Switch back to main
git checkout main
# (Or)
git switch main

# Delete a local branch
git branch -d feature/new-button

# Delete a remote branch
git push origin --delete feature/new-button
```

## Undoing Mistakes (The "Oh No" Commands)

### I haven't committed yet
```bash
# Discard changes in a specific file (DANGER: cannot be undone)
git checkout -- path/to/file.ts
# (Or newer syntax)
git restore path/to/file.ts

# Unstage a file (keep the changes, just remove from the commit block)
git reset HEAD path/to/file.ts
# (Or newer syntax)
git restore --staged path/to/file.ts
```

### I committed, but haven't pushed
```bash
# I forgot to add a file, or made a typo in the commit message
git add forgotten-file.ts
git commit --amend -m "new message"

# Undo the commit, but keep the files modified in my working directory
git reset --soft HEAD~1

# Undo the commit AND destroy all the work (DANGER)
git reset --hard HEAD~1
```

### I committed AND pushed (and someone else might have pulled it)
```bash
# Create a new commit that does the exact opposite of the bad commit
git revert <commit-hash>
git push
```

## Updating your branch from Main

When `main` has moved ahead and you need those changes in your feature branch.

### Option 1: Merge (Safest, keeps history)
```bash
git checkout feature-branch
git merge main
# (Resolve conflicts if any)
git push
```

### Option 2: Rebase (Cleaner history, but rewrites time)
*Warning: Never rebase a public branch that other people are working on.*
```bash
git checkout feature-branch
git rebase main
# (Resolve conflicts)
git push --force-with-lease
```
