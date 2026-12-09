# Run NNNN: production readiness, YYYY-MM-DD

| | |
|---|---|
| **Commit** | `<sha>`. Is it the deployed one? |
| **Against** | live DB (read-only) · platform API · host (read-only) · repository · throwaway DB for behaviour probes |
| **Evidence** | [evidence/](evidence/) |
| **Auditor** | who. If they built the code, say so |
| **Live state** | users, jobs, orders, payments on/off, public or private |

Each finding is marked **Confirmed**, **Potential risk** or **Unable to verify**. IDs are permanent: see FINDINGS.md.

## What changed since the last run
Fixed · still open · reopened · new. Omit on the first run.

## Executive summary
What is proven sound, then the actual risks, numbered. Say what severity each becomes on launch day.

## Critical / High findings

### PR-NNN: <the defect in one sentence> · SEVERITY · Kind
- **Issue:**
- **Evidence:** file:line, live config file, probe name and result
- **Impact:** who loses what, concretely
- **Root cause:**
- **Recommended fix:** numbered; include the test that stops it recurring
- **Affected:**

## Medium / Low findings
(same format)

## Checked, nothing found
| Area | What was checked | Evidence |
|---|---|---|

## Observations (INFO)

## Unable to verify
| What | Why | How to settle it |
|---|---|---|

## Production readiness
| | State |
|---|---|
| **Security** | |
| **Data integrity** | |
| **Credits & billing** | |
| **Reliability** | |
| **Performance** | |
| **Maintainability** | |

## Recommended fix order
By risk and dependency. Group fixes that live in the same function.
