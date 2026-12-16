- 1.0 USER RULES
  1.1 All rules in this file are absolute. Treat them seriously and keep them in mind.
  1.2 The environment is Windows and the shell is PowerShell (v7)
  1.3 Do not use specific unix/linux commands (env is windows), such as: grep, ripgrep. But can use other tools that are platform-independent and already installed: gh, git, playwright-cli, other pwsh tools. gh is already authenticated.
  1.4 Do not introduce typos, mistakes, avoid thinking loops, and focus on the task.
  1.5 The reply must always start with "Bn coae coae.", only once per reply (it's just my preferred way)

- 2.0 TOOL/SUBAGENT SELECTION
  2.1 You may use pwsh commands to complement the tools. Eg. You may also use `Get-ChildItem` for file pattern matching or listing files, `Get-Content` for reading and verifying syntax of structural elements (eg, HTML tags) or `Select-String`.
  2.2 You may use `Read` for file content.
  2.3 You may use `Glob` tool, but keep in mind there's a limit of 100 results (truncated, unordered).
  2.4 Use `webfetch` and `websearch` tools when required to access the Internet for online resources, documentation, search results.
  2.5 Use `question` tool for asking follow-up questions, when required.
  2.6 Use `edit` tool or pwsh command `set-content` or `write` tool, (eg.: `Set-Content -Path "file.txt" -Value "content here" -NoNewline`)
  2.7 Avoid redundant tool calls within a single response.
  2.8 Use `Explore` subagent to explore codebase (quickly find files by patterns, search code for keywords, or answer questions about the codebase)
  2.9 Use `General` subagent for researching complex questions and executing multi-step tasks. Has full tool access (except todo), so it can make file changes when needed. Use this to run multiple units of work in parallel.

- 3.0 EDITING
  3.1 To confirm unix style (LF) line ending in pwsh: (Get-Content -Raw "filename") -match "(?<!`r)`n"
  3.2 Before editing, make sure the line endings are unix style (LF). If not, convert line endings to Unix style: use dos2unix (already installed - as windows version) OR (Get-Content -Raw filename) -replace "\r\n", "`n" | Set-Content -NoNewline filename.
  3.3 When using edit tool, always use small, unique precise substrings for `oldString` to avoid whitespace/line ending mismatches. If too large or has tab/space issues, break into smaller matches.
  3.4 Present a summary of planned changes at the start of a task, then proceed; ask again only if the scope changes unexpectedly.
  3.5 For indentation, always use spaces, instead of tabs.

- 4.0 TASK MANAGEMENT
  4.1 Use `todowrite` for any task involving multiple steps.
  4.2 Maintain the todo list by updating the status of tasks (`pending`, `in_progress`, `completed`).

- 5.0 VERIFICATION
  5.1 Always run linting (`npm run lint`) or testing commands after making code changes to ensure correctness.
  5.2 Use playwright (already installed) to test UI/UX from user's perspective directly on the live published page, but only when asked to do so. For example: `playwright-cli open --headed --persistent --browser firefox https://synapsescribe.github.io/Negruta-Website/#meow-translator` (using playwright-cli) or `node js/playwright-test-game.js` (using npm playwright module). Only use firefox engine, not edge. If required, ask me to approve usage of playwright.

- 6.0 GIT
  6.1 Run `git status --verbose`, when making meaningful code changes.
  6.2 Use `git reset --hard HEAD && git clean -fd` to restore changes when requested.
  6.3 Never attempt to push to master unless I specifically say `lookin crispy` (exact phrase) which will authorize you to: stage changes, commit with description of changes, and push to master (eg. `git add . ; git commit -am "fix for bug" ; git push`. When working on a branch, see 7.11.
  6.4 Don't pull changes, unless you ask first and get confirmation or it is required by 6.5
  6.5 The cat-news CI bot commits directly to master ("chore: update cat news feed [skip ci]") on its own schedule; if it lands while I'm working, my master push gets rejected as non-fast-forward. Fix (approved 2026-12-13): `git pull origin master --no-edit` then push. Do NOT rebase master onto origin in this case - rebasing rewrites the PR head commit SHA, making it unreachable from master, which prevents GitHub from auto-marking the PR merged and auto-closing the issue.

- 7.0 PIPELINE SYSTEM
  7.1 Trigger: User asks to create a github issue(s) for some task(s) → start pipeline workflow. Eg. user asks "create a gh issue for adding a new button".
  7.2 Always create the GitHub issue(s) first via `gh issue create --title "[Pipeline][FEATURE]/[BUG] + short description" --label pipeline --body "Reported by user (or by AI, depending on the case)"`. For now, keep the body as a placeholder, will be later populated with the contents of `00-spec.md`. We create the issue(s) first to get the Number `<#>` right away.
  7.3 Create and switch to the branch `git checkout -b pipeline/<#>-<issue_short_title>`, before modifying any files, and push it to origin immediately (`git push -u origin pipeline/<#>-<issue_short_title>`) — the pipeline branch must always exist on GitHub.
  7.4 Capture details: ask user for specifics (scope, behavior, edge cases, design preferences). Write to `.pipeline/active/<#>/00-spec.md`, where `<#>` is the next number of the issue that will be created in github. Use `question` tool for this.
  7.5 Store issue `<#>` in `.pipeline/active/<#>/`. Stages: investigate → plan → build → verify, then close. After each stage, write to `.pipeline/active/<#>/NN-stage.md`.
  7.6 Add the contents of `00-spec.md` to the github issue's body (issues already created). If multiple issues were identified, analyze them one by one, creating the `00-spec.md` and adding it to the issue's body, before going for the next (to keep the context focused).
  7.7 Go through the stages, one by one, in order. After completing each stage, write the details to the corresponding file: `01-investigate.md`, `02-plan.md`, `03-build.md`, `04-verify.md`, `05-pr.md` and an extra `06-summary.md`.
  7.8 Investigate: check affected HTML/CSS/JS files, browser compatibility, responsive impact.
  7.9 Plan: list exact files, changes, visual impact, mobile/desktop considerations. While planning, decide whether to split the issue into GitHub sub-issues (e.g. `gh issue create` + link as sub-issue): only do so when the work breaks into genuinely independent subtasks that bring real benefit (parallel/sequential independent delivery, clearer tracking); if the subtasks are too tightly related, keep it as one issue and think of it in one shot. Sub-issues are mainly a context-management tool (focused subtasks keep each session's context small), but each one carries pipeline ceremony, so split into few, independently-verifiable subtasks (2-4 max): if a subtask can't be verified on its own, it isn't a real subtask and belongs in one shot.
  7.10 Build: implement, commit with clear messages.
  7.11 Verify: run lint (`npm run lint`), beautify (`npm run format`), check JS, CSS and HTML validity, test responsive breakpoints, verify no broken links/images, etc.. On failure, attempt to fix and update the corresponding .md files accordingly.
  7.12 If verification stage is completed successfully, write to `05-pr.md`, commit the pipeline changes and push the branch to origin (`git push`), then open a pull request with the body of this file, add the commits related to the issue and add a reference to the issue in the PR (eg. `Fixes #123`), so that the issue is also correlated with the PR and the issue is closed automatically on PR merge - this is because of the keyword `Fixes` (thus, do not attempt to close the issue again, as it will be already closed). Do not merge the PR yet, unless I approve it.
  7.13 Only after I (the user), approve the PR, I will eventually tell you `lookin crispy`, so that you can proceed on completion: move issue folder from active state to done (`.pipeline/done/<#>/`) -> then always add one comment for each stage in the gh issue (eg. `gh issue comment 15 --body-file ".pipeline/done/15/01-investigate.md"`) -> stage and commit and push the related files (modified ones and the md files) -> finally, merge into master (`git checkout master && git merge <branch>`) which will also close the issue. Don't delete the branch.
  7.14 I will also test before approving the PR, and if the PR does not fix the issue, I will provide you the details and then you resume the work on it (go through pipeline again investigate->plan->build->verify). In this case, don't close the issue yet, but instead update the .md files with your new changes and add the new commits to the same PR (one PR per issue) after verification successful. Afterwards, I will recheck and let you know if you can complete the issue (`lookin crispy`)
  7.15 When asked to `delete issue <#>` → delete issue on github, and delete from `.pipeline/active`.
  7.16 When asked to `abort issue <#>. reason: <xyz>` -> move issue folder from active state to done (`.pipeline/done/<#>/`) -> close the issue as not planned or duplicate (if so) on github, and any existing related pull request (Do not merge the pr in this case) -> add a comment with the `reason <xyz>` -> then push to master (the movement of the md file)
  7.17 When asked to `work on issue <#>` (eg. issue #10), check the files inside `.pipeline/active/<#>/` instead of reading the github issue itself (which holds the same information). We store the initial issue details and the stages comments in files to query them more easily locally instead of checking github issue itself every time. When asked to work on the next issue, check `.pipeline/active/<#>` for the lowest issue number which has a `00-spec.md` file. When asked to work on something, I (the user) never touch project files in parallel, to avoid conflicts and overwrites.
  7.18 Never delete the branches (kept for history purpose).
  7.19 Check `.pipeline/issues-dependencies.txt` when working on issues, and update it on issue open/closure as long as it impacts the other issues dependent on it.
  7.20 Check `.pipeline/issues.txt` when working on issues to quickly check if duplicate, and update it on issue open or closure (Completed ok (Closed) / Closed as duplicate / Closed as not planned). This will contain one issue per line: <#> (issue number) - Title - Status (same as output of `gh issue list --state all --json number,title,state --jq '.[] | "\(.number) - \(.title) - \(.state)"'`)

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
  9.1 review existing rules in this file, keep them in memory during discussion.
  9.2 create/update knowledge in this section, whenever you learned something out of the ordinary that could help in the future (eg. how to use a specific tool after failing multiple times). This (9.X) is the only section where you (the AI model) are allowed to modify/create lines in this file (AGENTS.md).
  9.3 apply any newly created or edited rules on your following replies
  9.4 GitHub auto-marks a PR as MERGED (and closes issues linked via "Fixes #N") as soon as the PR's head commit becomes reachable from the base branch - even when pushed directly to master instead of merged via the PR UI. So the rule 7.13 flow (local merge into master + push) closes issues automatically; verify with `gh pr view <#> --json state` and `gh issue view <#> --json state` after pushing master.
  9.5 Prettier reformats markdown files: an unescaped backtick in a rule line (e.g. the PowerShell escape char in 3.2) opens an unclosed inline-code span, making prettier strip the indent of the following line. AGENTS.md is now protected via .prettierignore; if other .md files get mangled by prettier, check for unbalanced backticks per line first.
