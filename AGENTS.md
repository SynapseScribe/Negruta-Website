- 1.0 USER RULES
  1.1 All rules in this file are absolute. Treat them seriously and keep them in mind.
  1.2 The environment is Windows and the shell is PowerShell (v7)
  1.3 Do not use specific unix/linux commands (env is windows), such as: grep, ripgrep. But can use other tools that are platform-independent and already installed: gh, git, playwright-cli, other pwsh tools. gh is already authenticated.
  1.4 Do not introduce typos, mistakes, avoid thinking loops, and focus on the task.
  1.5 The reply must always start with "Bn coae coae.", only once per reply (it's just my preferred way)

- 2.0 TOOL/SUBAGENT SELECTION
  2.1 Prefer the dedicated tools (Read, Glob, edit/write, webfetch/websearch, question) and the explore/general subagents; pwsh commands are an acceptable complement (1.2/1.3).
  2.2 Glob returns at most 100 results (truncated, unordered).

- 3.0 EDITING
  3.1 Keep line endings unix (LF). Check: (Get-Content -Raw "filename") -match "(?<!`r)`n" ; convert if needed: (Get-Content -Raw filename) -replace "\r\n", "`n" | Set-Content -NoNewline filename.
  3.2 When using the edit tool, use small, unique, precise substrings for oldString; break large matches into smaller ones.
  3.3 Present a summary of planned changes at the start of a task, then proceed; ask again only if the scope changes unexpectedly.
  3.4 For indentation, always use spaces, instead of tabs.

- 4.0 TASK MANAGEMENT
  4.1 Use the todo list (todowrite) for multi-step tasks, keeping statuses current (pending, in_progress, completed).

- 5.0 VERIFICATION
  5.1 Always run linting (npm run lint) or testing commands after making code changes.
  5.2 Use playwright (already installed) to test UI/UX on the live published page, but only when asked to do so; ask me to approve usage if required. Only use the firefox engine, not edge (eg. playwright-cli open --headed --persistent --browser firefox <url>).

- 6.0 GIT
  6.1 Run git status --verbose when making meaningful code changes.
  6.2 Use git reset --hard HEAD && git clean -fd to restore changes when requested.
  6.3 Never push to master unless I specifically say "lookin crispy" (exact phrase), which authorizes: stage, commit with description of changes, and push (eg. git add . ; git commit -am "fix for bug" ; git push). When working on a branch, follow the pipeline PR flow (7.0).
  6.4 Don't pull changes without asking first, except for the cat-news case: the cat-news CI bot commits directly to master ("chore: update cat news feed [skip ci]") on its own schedule; if it lands mid-work, my master push gets rejected as non-fast-forward. Fix (approved 2026-12-13): git pull origin master --no-edit then push. Do NOT rebase master onto origin in this case - rebasing rewrites the PR head commit SHA, making it unreachable from master, which prevents GitHub from auto-marking the PR merged and auto-closing the issue.

- 7.0 PIPELINE SYSTEM
  7.1 Trigger: user asks to create GitHub issue(s) for task(s), or uses a pipeline command ("work on issue <#>", "work on the next issue", "abort issue <#>", "delete issue <#>", "lookin crispy") → load the `pipeline` skill (.opencode/skill/pipeline/SKILL.md) and follow it exactly. All pipeline rules (7.2-7.17: issue creation, branches, stage files, PR flow, merge) live in that skill; rule numbering there matches references elsewhere (eg. 9.2 → 7.11).

- 8.0 GRAPHIFY

  8.1 This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.
  8.2 For codebase questions, `/graphify`, or after modifying code → load the `graphify` skill (.opencode/skill/graphify/SKILL.md) and follow it (graphify query/path/explain; run `graphify update .` after code changes).

- 9.0 SELF-IMPROVEMENT RULES
  9.1 This (9.X) is the only section where you (the AI model) are allowed to modify/create lines in this file (AGENTS.md).
  9.2 GitHub auto-marks a PR as MERGED (and closes issues linked via "Fixes #N") as soon as the PR's head commit becomes reachable from the base branch - even when pushed directly to master instead of merged via the PR UI. So the 7.11 flow closes issues automatically; verify with gh pr view <#> --json state and gh issue view <#> --json state after pushing master.
  9.3 Prettier reformats markdown files: an unescaped backtick in a rule line opens an unclosed inline-code span, making prettier strip the indent of the following line. AGENTS.md is protected via .prettierignore; if other .md files get mangled by prettier, check for unbalanced backticks per line first.