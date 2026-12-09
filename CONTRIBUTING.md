# Contributing

This project follows the **Atomic PR Protocol** — a mandatory ecosystem-wide standard.
Read the canonical document before contributing:

```
~/.claude/standards/atomic-pr-protocol.md
```

The quick version is below. The full standard is the authority.

---

## The one rule

**One PR = one logical change = one reason to merge.**

---

## Workflow in 5 steps

```
1. Branch    git switch -c feat/scope-description
2. Code      make the single, atomic change
3. Commit    git commit  (follows .gitmessage template)
4. PR        title = Conventional Commit message (72 chars max)
5. Merge     squash-merge only; branch auto-deleted
```

## Branch naming

```
<type>/<scope>-<short-description>
feat/auth-oauth2 | fix/db-null-guard | chore/deps-pandas | docs/readme-usage
```

## PR title format (Conventional Commits)

```
feat(scope): description      → MINOR version bump
fix(scope): description       → PATCH bump
feat!: breaking description   → MAJOR bump
chore/docs/ci/refactor/test   → no bump
```

## Commit message template

This repo ships a `.gitmessage` template. Configure it once:

```bash
git config commit.template .gitmessage
```

## Atomicity checklist

Before opening a PR:
- [ ] One logical change — describable in one sentence.
- [ ] No unrelated changes bundled in.
- [ ] `main` is releasable before and after.
- [ ] Reverting the squash commit fully undoes the change.

## CI & review

- CI must be green before merge.
- At least 1 approval required (see CODEOWNERS for reviewers).
- `chore`, `docs`, `ci` PRs may be self-merged if CI passes.

## Releases

Automated via `release-please`. Every merged PR that carries a `feat`, `fix`, or `perf`
title feeds the next release. Merge the release PR to publish.

---

## Protocol exceptions

<!-- Document any approved deviations from the Atomic PR Protocol here.
     Each exception requires: reason, scope, and expiry or review date. -->

None.
