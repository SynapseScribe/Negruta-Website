---
name: pipeline
description: Use when the user asks to create GitHub issue(s) for task(s), or says "work on issue <#>", "work on the next issue", "abort issue <#>", "delete issue <#>", or "lookin crispy". Drives the issue -> branch -> stage -> PR -> merge pipeline for this repo.
---

# Pipeline system

This is the pipeline workflow referenced from AGENTS.md (sections 6.3 and 7.0). The rules below are absolute; follow them in order. Stage files live in `.pipeline/active/<#>/` and move to `.pipeline/done/<#>/` on approval.

- 7.1 Trigger: user asks to create GitHub issue(s) for task(s) → start pipeline workflow.
- 7.2 Create the issue(s) first via gh issue create --title "[Pipeline][FEATURE]/[BUG] + short description" --label pipeline --body "Reported by user (or by AI, depending on the case)". Body is a placeholder, later replaced with the 00-spec.md contents (7.4). Creating first gets the number <#> right away.
- 7.3 Create and switch to branch pipeline/<#>-<issue_short_title> before modifying any files, and push it to origin immediately - the pipeline branch must always exist on GitHub.
- 7.4 Capture details: ask user for specifics (scope, behavior, edge cases, design preferences) via the question tool; write .pipeline/active/<#>/00-spec.md, then add it to the issue body. If multiple issues: analyze one by one, to keep context focused.
- 7.5 Go through the stages in order: investigate → plan → build → verify, then close. Write each stage to .pipeline/active/<#>/: 01-investigate.md, 02-plan.md, 03-build.md, 04-verify.md, 05-pr.md, 06-summary.md.
- 7.6 Investigate: check affected HTML/CSS/JS files, browser compatibility, responsive impact.
- 7.7 Plan: list exact files, changes, visual impact, mobile/desktop considerations. Split into GitHub sub-issues only when the work breaks into genuinely independent, individually-verifiable subtasks (2-4 max); otherwise keep one issue. Sub-issues are mainly a context-management tool, and each carries pipeline ceremony.
- 7.8 Build: implement, commit with clear messages.
- 7.9 Verify: run lint (npm run lint), beautify (npm run format), check JS/CSS/HTML validity, test responsive breakpoints, verify no broken links/images. On failure, fix and update the .md files.
- 7.10 After successful verification: write 05-pr.md, commit and push the branch, open a PR with that body referencing the issue (eg. Fixes #123 - the Fixes keyword auto-closes the issue on merge, so don't close it manually). Do not merge the PR until I approve.
- 7.11 Only after I approve the PR and say "lookin crispy": move .pipeline/active/<#>/ → .pipeline/done/<#>/, comment each stage on the issue (eg. gh issue comment 15 --body-file ".pipeline/done/15/01-investigate.md"), commit and push the files, then merge into master (git checkout master && git merge <branch>). Don't delete the branch.
- 7.12 If the PR does not fix the issue, I will provide details: redo investigate→plan→build→verify, update the .md files, and add the new commits to the same PR (one PR per issue). Don't close the issue until I say "lookin crispy".
- 7.13 "delete issue <#>" → delete the issue on GitHub and from .pipeline/active.
- 7.14 "abort issue <#>. reason: <xyz>" → move folder to .pipeline/done/<#>/, close the issue (and any related PR, do not merge) as not planned/duplicate, comment the reason, push to master.
- 7.15 "work on issue <#>": read the files inside .pipeline/active/<#>/ instead of the GitHub issue (same info, easier to query locally). For "work on the next issue", pick the lowest number with a 00-spec.md. I never touch project files in parallel while you work, to avoid conflicts.
- 7.16 Never delete pipeline branches (kept for history).
- 7.17 Track issues in .pipeline/issues.txt (one per line: <#> - Title - Status, eg. from gh issue list --state all --json number,title,state --jq '.[] | "\(.number) - \(.title) - \(.state)"') and .pipeline/issues-dependencies.txt; update both on issue open/closure.
