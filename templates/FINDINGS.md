# Findings ledger

One row per finding, **forever**. A run never deletes a row. It updates **Status**, **Last seen** and **Fixed by**.

IDs are never reused. A new finding takes the next free number. When something already on this list comes back, reopen its row instead of adding a new one, because a finding that keeps returning is a pattern, and the row's history shows it.

**Status values**

| Status | Meaning |
|---|---|
| `open` | seen in the last run, not fixed |
| `fixed` | a PR landed and the next run's probe or check passed |
| `accepted` | the owner decided to live with it; the reason and date go in Notes |
| `gone` | the code it was in no longer exists |

**Probe** names the `it(...)` in `probes/behaviour.probe.test.ts`, or the evidence file, that shows this finding. A ✗ in a run means the finding is still open.

| ID | Sev | Finding | Kind | Status | First seen | Last seen | Probe / evidence | Fixed by | Notes |
|---|---|---|---|---|---|---|---|---|---|
| PR-001 | HIGH | <one line> | Confirmed | open | 0001 | 0001 | `PR-001` | | |
