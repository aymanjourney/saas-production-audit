# saas-production-audit

An audit skill for SaaS products that are about to meet real customers. It looks for what could **break, leak, cost money, corrupt data, or fail in production**, and it asks for evidence on every claim. It also covers a Single Responsibility pass, so the same run can say which files are carrying two jobs.

No scores. No generic checklist. Every finding is marked **Confirmed**, **Potential risk**, or **Unable to verify**.

## What makes it different

Most audits read the code and describe it back. This one executes the failure paths:

- a retried delivery that charged the customer twice, because the "already done" check lived only in a status flag the failure handler could reset
- a batch that delivered everything and charged nothing, because a small concurrent spend made an all-or-nothing charge fail as a whole
- a suspension rule added to one of two implementations of "what may this account do", so suspended accounts kept spending through the gate that read the other

## Contents

```
SKILL.md                        the method: rules, procedure, report shape
references/areas.md             the 13 audit areas, with the question that finds things in each
references/srp.md               the Single Responsibility pass and how to rank it
scripts/supabase-access.sql     read-only access-control queries for any Supabase project
scripts/srp-signals.mjs         ranks source files by concerns touched, size, exports
templates/BRIEF.md              scope and severity scale
templates/FINDINGS.md           permanent findings ledger
templates/REPORT.md             the run report
templates/behaviour.probe.test.ts  money and permission failure paths as tests of safe behaviour
```

## Using it

It is written as a skill, so it works as one: put the folder where your agent loads skills from (for example `~/.claude/skills/`), or paste `SKILL.md` into the conversation and follow the procedure.

For one audit run:

1. Copy `templates/` into `audits/saas/` in the product repo: brief, playbook, findings ledger, probes folder.
2. Collect evidence read-only (live function bodies, live auth config, platform API, host).
3. Write behaviour probes for each suspected money or permission failure, and run them on a throwaway database. Never production data.
4. Write the report and update the ledger. IDs stay forever; a returning finding reopens its row.

## Non-negotiables

- Audit what runs, not what the repo says was written. Migrations redefine functions; read `pg_get_functiondef`.
- A comment is a claim to test.
- Never store secrets or production data in evidence.
- Do not modify production to prove a finding. Reproduce in a throwaway database.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The package is meant to change after each run: a new failure shape becomes a new question in `references/areas.md`, with the one-line story of what it cost.
