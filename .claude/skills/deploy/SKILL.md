---
name: deploy
description: Deploy the expense tracker to staging. Runs all tests, builds the production bundle, and pushes the built dist/ to the `staging` git branch. Use when the user asks to deploy or ship to staging.
disable-model-invocation: true
---

# Deploy to staging

Run these steps in order from the project root. **Stop at the first failure**: report the failing step and its output, and do not continue to later steps.

All npm commands need Node 20.19+ (Vite 7). Prefix them with:

```bash
PATH="$HOME/.nvm/versions/node/v24.22.0/bin:$PATH"
```

## 0. Preflight

- Confirm this is a git repo with an `origin` remote: `git remote get-url origin`. If not, stop and tell the user staging needs a git remote.
- If `origin` is `mosh-hamedani/expense-tracker-starter`, stop. That is the course author's upstream repo, not the user's. Ask the user to point `origin` at their own fork or repo first.
- Check `git status --porcelain`. If there are uncommitted changes, stop and ask the user whether to commit first, so the deployed build matches a known commit.
- Note the current commit: `git rev-parse --short HEAD`. You will put it in the deploy commit message.

## 1. Run all tests

- If `package.json` has a `test` script, run `npm test`. On a test runner that watches by default, such as Vitest, use `npm test -- --run`.
- Also run `npm run lint`.
- If there is **no** `test` script, do not quietly skip this step. Tell the user the project has no tests yet, and ask whether to continue with only the lint check.
- Any test or lint failure stops the deploy.

## 2. Build the production bundle

```bash
npm run build
```

Check that `dist/index.html` exists afterwards. A chunk-size warning is fine; an error stops the deploy.

## 3. Push the build to the `staging` branch

Publish the contents of `dist/` as the whole tree of the `staging` branch. Use a temporary worktree so the user's checkout is never touched:

```bash
SRC_SHA=$(git rev-parse --short HEAD)
TMP=$(mktemp -d)
git fetch origin staging 2>/dev/null

if git rev-parse --verify -q origin/staging >/dev/null; then
  git worktree add -B staging "$TMP" origin/staging
else
  # First deploy: create an empty orphan staging branch
  git worktree add --detach "$TMP"
  git -C "$TMP" checkout --orphan staging
  git -C "$TMP" rm -rfq .
fi

# Replace the branch contents with the fresh build, keeping .git
find "$TMP" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R dist/. "$TMP"/

git -C "$TMP" add -A
if git -C "$TMP" diff --cached --quiet; then
  echo "No changes since the last staging deploy"
else
  git -C "$TMP" commit -m "Deploy staging from $SRC_SHA"
  git -C "$TMP" push origin staging
fi

git worktree remove --force "$TMP"
```

- Never force-push `staging`, and never push to `main` or any other branch.
- If the push is rejected, stop and report it. Don't retry with `--force`.
- Always clean up the worktree, even if a step fails: `git worktree remove --force "$TMP"`.

## 4. Report

Tell the user:
- The test and lint results, or that tests were skipped with their OK.
- The source commit that was deployed and the new `staging` commit SHA.
- Anything that was skipped or failed.
