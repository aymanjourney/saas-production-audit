![A ship launched down a slipway while onlookers raise their caps](assets/banner.jpg)

# saas-production-audit

An audit skill for SaaS products that are about to meet real customers. It looks for what could **break, leak, cost money, corrupt data, or fail in production**, and it demands evidence for every claim. It also runs a Single Responsibility pass, so the same audit can say which files are carrying two jobs.

No scores. No generic checklist. Every finding is marked **Confirmed**, **Potential risk**, or **Unable to verify**.

[![License: MIT](https://img.shields.io/badge/License-MIT-2E5E8C?style=flat)](LICENSE)
![Skills](https://img.shields.io/badge/format-agent%20skill-2E5E8C?style=flat)

## What makes it different

Most audits read the code and describe it back. This one executes the failure paths:

- a retried delivery that charged the customer twice, because the "already done" check lived only in a status flag the failure handler could reset
- a batch that delivered everything and charged nothing, because a small concurrent spend made an all-or-nothing charge fail as a whole
- a suspension rule added to one of two implementations of "what may this account do", so suspended accounts kept spending through the gate that read the other

## Stack fit

The method is stack-agnostic: it asks for live configuration, live function bodies and executed failure paths, whatever the product is built on. It is sharpest where the audit questions have somewhere concrete to land, which is this stack:

![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat&logo=vitest&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=flat&logo=nodedotjs&logoColor=white)

| Fits best | Also works |
|---|---|
| **Data**: Supabase (Postgres, RLS, RPC, Edge Functions) or plain Postgres behind PostgREST | any relational database with row-level or query-level access rules (Neon, RDS, PlanetScale), read from live schema rather than migrations |
| **App**: TypeScript with React / Next.js, Vite, or a Node service layer | Django, Laravel, Rails, Go, or a mobile client: the same 13 areas, with the ownership checks read from the server code instead of RLS |
| **Money**: credits or a balance held in a ledger, plus Stripe / Paddle / Lemon Squeezy webhooks | usage billing, seat billing, or prepaid packs, as long as a charge has a retry path to audit |
| **Jobs**: a queue or worker that calls model and search providers | cron workers, serverless functions, background jobs on any runner |
| **Probes**: Vitest + PGlite or a database branch for throwaway reproduction | any test runner that can create a disposable schema |

What it does not assume: a specific cloud, a specific ORM, a specific SaaS shape, or a paid plan tier. The reference SQL targets Supabase because that is where the sharpest questions live (RLS grants, definer functions, `search_path`); on another stack those become "which line checks ownership" and are read by hand.

## Contents

```
SKILL.md                        the method: rules, procedure, report shape
references/areas.md             the 13 audit areas, with the question that finds things in each
references/srp.md               the Single Responsibility pass and how to rank it
references/srp-signals.md       how to rank source files by concerns, size and exports
references/access-queries.md    the read-only access-control questions and their queries
references/build-prompts.md     ten small SaaS builds, with audit-ready prompts and first questions
templates/BRIEF.md              scope and severity scale
templates/FINDINGS.md           permanent findings ledger
templates/REPORT.md             the run report
templates/behaviour.probe.test.ts  money and permission failure paths as tests of safe behaviour
assets/banner.jpg               this page's artwork
```

No scripts to install or trust: the reference queries are meant to be read and run one at a time, and the signals are counted by the agent with its ordinary file tools.

## Install

No dependency, no build step, no install script. The folder is the skill, so installing it means putting it where your agent reads skills from.

```bash
# Claude Code, and anything else that reads ~/.claude/skills
git clone https://github.com/aymanjourney/saas-production-audit.git ~/.claude/skills/saas-production-audit

# Gemini CLI
git clone https://github.com/aymanjourney/saas-production-audit.git ~/.gemini/config/skills/saas-production-audit
```

To update later: `git -C ~/.claude/skills/saas-production-audit pull`.

| Where | Path |
|---|---|
| Claude Code | `~/.claude/skills/saas-production-audit` |
| Gemini CLI | `~/.gemini/config/skills/saas-production-audit` |
| Another agent with a skill folder | that folder, as long as `SKILL.md` sits at its top |
| No skill loader | paste `SKILL.md` into the conversation and follow the procedure |

## Use it

For one audit run:

1. Copy `templates/` into `audits/saas/` in the product repo: brief, playbook, findings ledger, probes folder.
2. Collect evidence read-only: live function bodies, live auth config, platform API, host.
3. Write behaviour probes for each suspected money or permission failure, and run them on a throwaway database. Never production data.
4. Write the report and update the ledger. IDs stay forever; a returning finding reopens its row.

Starting from zero: `references/build-prompts.md` has ten small SaaS briefs with build prompts that already specify the money and permission paths this audit checks, plus the questions to ask first for each shape.

## Non-negotiables

- Audit what runs, not what the repo says was written. Migrations redefine functions; read `pg_get_functiondef`.
- A comment is a claim to test.
- Never store secrets or production data in evidence.
- Do not modify production to prove a finding. Reproduce in a throwaway database.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The package is meant to change after each run: a new failure shape becomes a new question in `references/areas.md`, with the one-line story of what it cost.

## License

[MIT](LICENSE).

## Support

[ko-fi.com/555](https://ko-fi.com/555).
