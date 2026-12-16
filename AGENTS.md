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
  7.1 Trigger: user asks to create GitHub issue(s) for task(s) → start pipeline workflow.
  7.2 Create the issue(s) first via gh issue create --title "[Pipeline][FEATURE]/[BUG] + short description" --label pipeline --body "Reported by user (or by AI, depending on the case)". Body is a placeholder, later replaced with the 00-spec.md contents (7.4). Creating first gets the number <#> right away.
  7.3 Create and switch to branch pipeline/<#>-<issue_short_title> before modifying any files, and push it to origin immediately - the pipeline branch must always exist on GitHub.
  7.4 Capture details: ask user for specifics (scope, behavior, edge cases, design preferences) via the question tool; write .pipeline/active/<#>/00-spec.md, then add it to the issue body. If multiple issues: analyze one by one, to keep context focused.
  7.5 Go through the stages in order: investigate → plan → build → verify, then close. Write each stage to .pipeline/active/<#>/: 01-investigate.md, 02-plan.md, 03-build.md, 04-verify.md, 05-pr.md, 06-summary.md.
  7.6 Investigate: check affected HTML/CSS/JS files, browser compatibility, responsive impact.
  7.7 Plan: list exact files, changes, visual impact, mobile/desktop considerations. Split into GitHub sub-issues only when the work breaks into genuinely independent, individually-verifiable subtasks (2-4 max); otherwise keep one issue. Sub-issues are mainly a context-management tool, and each carries pipeline ceremony.
  7.8 Build: implement, commit with clear messages.
  7.9 Verify: run lint (npm run lint), beautify (npm run format), check JS/CSS/HTML validity, test responsive breakpoints, verify no broken links/images. On failure, fix and update the .md files.
  7.10 After successful verification: write 05-pr.md, commit and push the branch, open a PR with that body referencing the issue (eg. Fixes #123 - the Fixes keyword auto-closes the issue on merge, so don't close it manually). Do not merge the PR until I approve.
  7.11 Only after I approve the PR and say "lookin crispy": move .pipeline/active/<#>/ → .pipeline/done/<#>/, comment each stage on the issue (eg. gh issue comment 15 --body-file ".pipeline/done/15/01-investigate.md"), commit and push the files, then merge into master (git checkout master && git merge <branch>). Don't delete the branch.
  7.12 If the PR does not fix the issue, I will provide details: redo investigate→plan→build→verify, update the .md files, and add the new commits to the same PR (one PR per issue). Don't close the issue until I say "lookin crispy".
  7.13 "delete issue <#>" → delete the issue on GitHub and from .pipeline/active.
  7.14 "abort issue <#>. reason: <xyz>" → move folder to .pipeline/done/<#>/, close the issue (and any related PR, do not merge) as not planned/duplicate, comment the reason, push to master.
  7.15 "work on issue <#>": read the files inside .pipeline/active/<#>/ instead of the GitHub issue (same info, easier to query locally). For "work on the next issue", pick the lowest number with a 00-spec.md. I never touch project files in parallel while you work, to avoid conflicts.
  7.16 Never delete pipeline branches (kept for history).
  7.17 Track issues in .pipeline/issues.txt (one per line: <#> - Title - Status, eg. from gh issue list --state all --json number,title,state --jq '.[] | "\(.number) - \(.title) - \(.state)"') and .pipeline/issues-dependencies.txt; update both on issue open/closure.

- 8.0 graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:

- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

- 9.0 SELF-IMPROVEMENT RULES
  9.1 This (9.X) is the only section where you (the AI model) are allowed to modify/create lines in this file (AGENTS.md).
  9.2 GitHub auto-marks a PR as MERGED (and closes issues linked via "Fixes #N") as soon as the PR's head commit becomes reachable from the base branch - even when pushed directly to master instead of merged via the PR UI. So the 7.11 flow closes issues automatically; verify with gh pr view <#> --json state and gh issue view <#> --json state after pushing master.
  9.3 Prettier reformats markdown files: an unescaped backtick in a rule line opens an unclosed inline-code span, making prettier strip the indent of the following line. AGENTS.md is protected via .prettierignore; if other .md files get mangled by prettier, check for unbalanced backticks per line first.