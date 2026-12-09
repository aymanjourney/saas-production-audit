# The SRP pass: Single Responsibility, audited for consequence

Asked for alongside production readiness. It uses the same finding format and severities, but it has its own ledger, because its fixes are refactors rather than patches.

## The test

For each unit (a file, a component, a function, a database function), ask: **how many independent reasons, owned by different features or people, would make this change?**

It is a finding only when all three are true:

1. There are **two or more** independent reasons.
2. There is **evidence they collide**:
   - churn from unrelated features in the same unit,
   - a defect that came from the mix,
   - or the same responsibility implemented twice.
3. A **concrete split** exists, and the report names it.

Size alone is never a finding. A 2,000-line vocabulary file is one responsibility, and a 50-export typed API client is one responsibility.

## Where it paid

| Shape | What it caused |
|---|---|
| **One responsibility, two implementations.** A boolean "may this account do X", and a separately computed "list of everything it may do". | A new rule (suspension) was added to one only. The edge gate read the other, so suspended accounts kept spending. **Look for this first.** It is the SRP break that becomes a security finding. |
| **A pipeline in one function.** Numbered stage comments inside a 400+ line function. | No stage can be tested, timed or given a budget alone. |
| **The delivery protocol written inline in two run paths.** | A lost-reply double charge went unconsidered because nobody saw the protocol as a thing. |
| **A database function extended by rewriting it whole.** | The same trigger was redefined four times. Dropping one earlier line silently removes a behaviour, and the repository stops being a reliable witness of what runs. |
| **A form component that grew one feature per round.** | Regressions cluster there. |
| **Dead exports kept alive by their own tests.** | They look like coverage, and hide what the product still offers. |

## Procedure

1. Rank the files with `references/srp-signals.md`: collect lines, exports, top-level functions, hooks and the concerns each file touches (render / data / http / rules / copy / format / storage), then read the top ~25. A rank is a reading list, and the counting is done by the agent with its own file tools, not by a shipped script.
2. Read the top ~25. Also list every database function defined in more than one migration and read its latest body against the first.
3. For each exported symbol of a mixed module, count its importers outside tests. Zero means dead.
4. Record large-but-single-purpose units under "Checked, not a finding".
5. The fix order joins the production findings: an SRP split that sits under an open HIGH ships with that fix.

## Updating

Add a row to "Where it paid" when a run finds a new shape that caused a real defect. Tune the concern signals in `references/srp-signals.md` when a false positive recurs, as `<T>` generics did before JSX detection was limited to `.tsx`.
