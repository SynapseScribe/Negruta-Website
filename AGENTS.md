
- 1.0 EDITING
  1.1 Keep line endings unix (LF). Check: (Get-Content -Raw "filename") -match "(?<!`r)`n" ; convert if needed: (Get-Content -Raw filename) -replace "\r\n", "`n" | Set-Content -NoNewline filename.
  1.3 Present a summary of planned changes at the start of a task, then proceed; ask again only if the scope changes unexpectedly.
  1.4 For indentation, always use spaces, instead of tabs.



- 2.0 VERIFICATION
  2.1 Always run linting (npm run lint) after finishing making code changes.
  2.2 Prettier reformats markdown files: an unescaped backtick in a rule line opens an unclosed inline-code span, making prettier strip the indent of the following line. AGENTS.md is protected via .prettierignore; if other .md files get mangled by prettier, check for unbalanced backticks per line first.
  2.3 Use playwright (already installed) to test UI/UX on the live published page, but only when asked to do so; ask me to approve usage if required. Only use the firefox engine, not edge (eg. playwright-cli open --headed --persistent --browser firefox <url>).

- 3.0 GIT
  3.1 Run git status --verbose when making meaningful code changes.
  3.2 Use git reset --hard HEAD && git clean -fd to restore changes when requested.
  3.3 Never push to master unless I specifically say "lookin crispy" (exact phrase), which authorizes: stage, commit with description of changes, and push (eg. git add . ; git commit -am "fix for bug" ; git push). When working on a branch, follow the pipeline PR flow (7.0).
  3.4 Don't pull changes without asking first, except for the cat-news case: the cat-news CI bot commits directly to master ("chore: update cat news feed [skip ci]") on its own schedule; if it lands mid-work, my master push gets rejected as non-fast-forward. Fix (approved 2026-12-13): git pull origin master --no-edit then push. Do NOT rebase master onto origin in this case - rebasing rewrites the PR head commit SHA, making it unreachable from master, which prevents GitHub from auto-marking the PR merged and auto-closing the issue.

- 4.0 PIPELINE SYSTEM
	Trigger: user asks to create GitHub issue(s) for task(s), or uses a pipeline command ("work on issue <#>", "work on the next issue", "abort issue <#>", "delete issue <#>", "lookin crispy") → load the `pipeline` skill (.opencode/skills/pipeline/SKILL.md) and follow it exactly. All pipeline rules (7.2-7.17: issue creation, branches, stage files, PR flow, merge) live in that skill; rule numbering there matches references elsewhere (eg. 8.2 → 7.11).

- 5.0 SELF-IMPROVEMENT RULES
	This (5.X) is the only section where you (the AI model) are allowed to modify/create lines in this file (AGENTS.md) with useful facts you have learned, that could help in the future.
	5.1 The file-inventory lists in assets/lists (meow-sounds.json, playlist.json, negruta-images.json) are generated data: regenerate with `npm run generate-lists` (scripts/generate-lists.mjs scans the asset dirs, sorted, deterministic). A pre-commit hook (.githooks/pre-commit, wired via the npm `prepare` script setting core.hooksPath) auto-regenerates and stages them on every commit, so the lists can never drift from the directories. cat-jokes.json is hand-written content and is deliberately not generated.
