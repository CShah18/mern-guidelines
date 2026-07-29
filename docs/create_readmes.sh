#!/bin/bash
BASE="/home/er-chirag-shah-18/webforest/INTERNAL/mern-guidelines/docs"

# Create directories that don't exist
dirs=("02-typescript" "03-react" "04-nextjs" "05-node" "06-express" "07-database" "08-api" "09-authentication" "10-security" "11-testing" "12-performance" "13-devops" "14-git" "15-clean-code" "16-error-handling" "17-documentation" "18-ai-development" "19-checklists" "20-cheatsheets" "21-comparisons")

for dir in "${dirs[@]}"; do
  mkdir -p "$BASE/$dir"
done
echo "All directories created"
