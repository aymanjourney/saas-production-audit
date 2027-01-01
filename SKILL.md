---
name: saas-production-audit
description: Run a focused, evidence-based production-readiness audit of a SaaS (auth, RLS, credits/billing, payments, providers, reliability, deploy), plus a Single Responsibility (SRP) pass, repeatable run after run with persistent findings ledgers and no scores. TRIGGER when asked for a production-readiness audit, an SRP / Single Responsibility audit, god files or mixed responsibilities, a "before real customers" review, "what could break / leak / cost money", a security + billing + reliability inspection of a whole product, a re-audit after fixes, or when setting up a repeatable audit folder for a project.
metadata:
  version: 1.3.0
  updated: 2027-01-01
---

# A production-readiness audit that finds real things

Most audits fail in one of two ways. The first reads as alarming, scores 62/100, and changes nothing, because no finding can be acted on. The second says "RLS enabled, looks good", because it checked that the policies exist, not what they allow.

This package is the method that avoids both. It came from a run on a live Supabase SaaS where, of 20 findings, the most important four were only visible by **executing the failure paths**, not by reading them:

- **A lost reply charged twice.** A delivery that committed but whose reply was lost ran again and charged again (10 rows → 20 credits). The failure handler had no "already done" guard.
- **A 2-credit spend made a batch free.** Spending 2 credits elsewhere during a running batch made the whole 50-row batch free. Charging was all-or-nothing, and "nothing" still delivered.
- **Suspension did not stop spending.** The edge gate read a permission list that ignored suspension, and its own comment claimed the opposite.
- **Development settings in production.** There were no backups, and the auth site URL was still `http://localhost:3000`, both readable in two API calls nobody had made.

## The rules

1. **Audit what runs, not what was written.** Read the **live** function bodies (`pg_get_functiondef`), the live auth config and the deployed functions' flags. Migrations that `create or replace` the same function several times make the repository an unreliable witness.
2. **Every finding carries evidence and a kind:**
   - **Confirmed**: reproduced, or read from live configuration.
   - **Potential risk**: the mechanism exists, but has not been triggered.
   - **Unable to verify**: say why, and name the check that would settle it.

   A claim that something is *absent* needs the search that found nothing.
3. **Execute the money and permission failure paths.** Write each as a test of the **safe** behaviour, run it against a throwaway database (PGlite, a branch, a local stack), and keep it. A failing probe is an open finding, and the same file becomes the regression check for the next run. Never probe production data.
4. **A comment is a claim to test.** "Suspension arrives here for free" and "idempotent" are hypotheses until a probe says so.
5. **A deliberate behaviour can still be a finding.** Ask of every intended edge case: *can the user cause it on purpose, cheaply?*
6. **The service-role client skips every permission.** Every server endpoint that switches to it is exactly as safe as the one check before the switch. Read that check.
7. **Severity is consequence, not effort.** Say what the severity is *today*, and what it becomes on launch day ("HIGH now, CRITICAL with the first paying customer").
8. **No scores, and no generic best practices without evidence.** Record "checked, nothing found" with what was checked, so an unopened area is distinguishable from a clean one.

## The areas and the questions that find things

The 13 areas and their sharp questions are in `references/areas.md`. The four that have paid the most:

| Area | The question |
|---|---|
| Credits | Walk *deliver → reply lost → failure handler → retry*. Is the charge idempotent **by construction** (charge only what is not yet charged), or only by a status flag the failure path can reset? |
| Credits | Can a concurrent small spend flip an all-or-nothing charge to "nothing"? |
| Authorization | For every function a signed-in user can call: which line checks ownership? A function with no `auth.uid()`, ownership helper or permission call gets read by hand. |
| Platform | Backups listed? PITR? Auth site URL, SMTP, password policy, leaked-password check, server-side captcha? These are API calls, not opinions. |

## Procedure

1. **Set up the folder once** (`templates/`): `BRIEF.md` (scope), `PLAYBOOK.md` (where each area lives in *this* codebase), `FINDINGS.md` (ledger), `CHANGELOG.md`, `probes/`, `runs/NNNN-date/`.
2. **Collect evidence with read-only probes.** `references/access-queries.md` holds the access-control questions for any Supabase project. Add platform, host and repository probes, and one runner that writes everything into `runs/NNNN-date/evidence/`.
3. **Read the code** along the critical chain: users → searches/jobs → results → credits → payments. Probes find the known failure shapes; reading finds new ones.
4. **Write behaviour probes** for each money or permission failure path you suspect (`templates/behaviour.probe.test.ts`), and run them.
5. **Write the report** (`templates/REPORT.md`):
   - executive summary
   - critical/high
   - medium/low
   - checked-nothing-found
   - unable to verify
   - readiness per dimension
   - fix order by risk **and dependency** (group fixes that live in the same function)
6. **Update the ledger.** IDs are permanent: fixed rows stay, and a returning finding reopens its row.
7. **Next run:** start from the ledger's open rows, re-run the probes, and add "what changed since the last run".

## The SRP pass

When a Single Responsibility audit is asked for, follow `references/srp.md`. It uses the same finding format, has its own `SRP-NNN` ledger, and is ranked by the procedure in `references/srp-signals.md`. Look first for **one responsibility implemented twice**: that is the SRP break that becomes a security or billing finding.

## Starting from an idea

`references/build-prompts.md` holds ten small SaaS builds. Each build prompt already specifies the money and permission paths this audit looks for (ownership checks under RLS, idempotent charges, raw-body webhook verification, rate-limited public endpoints), and each idea lists the first questions to audit for that shape. A prompt reduces the findings; it is not evidence, so audit what it builds.

## What not to do

- Do not modify production to prove a point. Reproduce in a throwaway database.
- Do not print or store secrets in evidence. Filter API responses to the keys that decide safety; report secret *patterns* by file name only.
- Do not commit probe files into the product repository. Copy them in, run them, and remove them. The product's own fix PR adds the real test.
- Do not pad the report with advisor noise. "77 definer functions callable by authenticated" is expected in a functions-only design; the finding is whichever of those lacks an ownership check.

## Updating this package

This package is meant to change. After each audit that used it:

- A failure shape that the areas list did not prompt → add its question to `references/areas.md` with the one-line story of what it cost.
- A probe that proved generally useful → add it to `references/` or `templates/`, stripped of project names.
- A rule here that misled → fix it now, and say why in the commit.
- Bump `metadata.version` (minor for a new question or probe, major for a changed rule) and `updated`, then commit.

Project-specific places to look belong in that project's own `PLAYBOOK.md`, never here.
