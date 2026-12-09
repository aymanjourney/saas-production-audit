# Ranking files for the SRP pass

There is no script to run. You collect these numbers yourself with the tools you already have (read, grep, line count), because the point is what you notice while counting. Write the result as a table into `evidence/`, and use it as a reading list, never as a verdict.

## What to collect, per source file

| Column | How |
|---|---|
| `lines` | line count of the file |
| `exports` | `export (const|function|class|default)` occurrences at top level |
| `fns` | top-level `function` / arrow components / `describe`-less declarations |
| `imports` | number of distinct modules imported |
| `hooks` | `useState` / `useEffect` / `useMemo` / `useCallback` / `useRef` / `useReducer` |
| `concerns` | which of the concerns below the file touches |
| `importers` | how many files outside tests import this module |

Scope: non-test `.ts`/`.tsx` (or `.js`/`.py`/`.go`, according to the project's source roots), excluding `node_modules`, `dist`, `build`, `*.d.ts`, `*.test.*`, `*.spec.*`.

## Concerns and how to detect them

A file may touch several. Detect by what it imports and what it calls, not by its name.

| Concern | Signal in the source |
|---|---|
| **render** | JSX (`<Tag`), or React hooks |
| **data** | the Supabase client, `rpc(`, `functions.invoke`, raw `SELECT`, an ORM client |
| **http** | `fetch(`, `axios`, incoming route handlers |
| **rules** | domain-rule words: `sanitise`, `validate`, `quota`, `price`, `charge`, `credit`, `permission`, `plan`, `limit`, or an import of a domain core |
| **copy** | non-ASCII string literals, or user-facing text in a non-English UI |
| **format** | `Intl`, `toLocale`, number or date formatting |
| **storage** | `localStorage`, `sessionStorage`, cookies |
| **css** | a CSS module or style-system import |

Tune the rule words to the product's vocabulary once, in the audit's `PLAYBOOK.md`, and keep them there.

## Ranking rule

Rank a file first when it touches **many concerns AND is large AND has many exports**. All three. A 2,000-line single-purpose vocabulary file touches one concern and is not a candidate. A 90-line file that formats money, reads the session and renders a form is a better candidate than either.

Write the evidence file as:

```
| file | lines | concerns | exports | fns | hooks | importers |
|---|---|---|---|---|---|---|
| src/features/report/ReportPanel.tsx | 412 | render, data, format, copy | 6 | 3 | 5 | 4 |
```

## Then read, in this order

1. The top ~25 by the rule above.
2. Every exported symbol of each mixed module, with its importer count outside tests. Zero importers means dead.
3. Every database function defined in more than one migration: read the latest body against the first, because a rewritten function silently drops earlier lines.

A rank is a reading list. The finding is only what you can name, with evidence of collision and a concrete split (`references/srp.md`).
