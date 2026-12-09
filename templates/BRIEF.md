# The brief

The owner's scope for this phase, set on 2026-09-17. Every run audits against this page. Change it only when the owner changes the scope, and note the change in [CHANGELOG.md](CHANGELOG.md).

> A focused production-readiness audit. More than a code review, less than an enterprise architecture audit. Inspect the **actual implementation and configuration**, not the intended design.
>
> **The question:** what could realistically break, leak, cost money, corrupt data, or become a serious problem when this SaaS is used by real customers?

## The thirteen areas

1. **Architecture.** Poor separation of concerns, circular dependencies, god files, business logic in the UI, duplicated business logic, excessive coupling, database logic scattered around, and patterns that will hurt as the product grows. Only where the production impact is real.
2. **Frontend and backend.** Business logic on the client, missing server-side validation, inconsistent API patterns, weak error handling, duplicate logic, unsafe trust in client input, and poor loading, failure and partial-failure states.
3. **Database and data integrity.** Foreign keys and constraints, important indexes, duplicate or inconsistent data, missing transactions, race conditions, partial writes, orphaned records, and critical operations that are not atomic. Follow **users → searches → results → credits → payments**.
4. **Supabase RLS and authorization.** RLS policies, user isolation, resource ownership, admin access, service-role use, cross-user access and privilege escalation. **Do not assume RLS is safe because policies exist.**
5. **Authentication and API security.** Auth flows, authorization, sessions, endpoint protection, input validation, rate limiting, sensitive data exposure, ID-based resource access, and client/server trust boundaries. Practical vulnerabilities, not theoretical ones.
6. **Credits, billing and payments.** Deduction, refunds, balance consistency, concurrent requests, double spending, negative balances, payment state, subscription state, and failed and partial operations. Critical operations must be **atomic and idempotent**.
7. **Webhooks and external providers.** Signature verification, idempotency, duplicate events, retries, timeouts, provider failures, partial failures, API errors and quota exhaustion. Especially where credits, payments or user data are affected.
8. **Secrets and configuration.** Exposed or hard-coded keys, service-role keys, client-exposed credentials, unsafe environment variables, and secrets in logs or source. Development, production and deployment configuration.
9. **Error handling and reliability.** Database, API, AI/provider failures, timeouts, retries, partial failures, unexpected input and background jobs. Can a failure **charge credits, duplicate data, lose data, or leave inconsistent state?**
10. **Performance and scalability.** N+1 queries, missing indexes, excessive API calls, repeated work, expensive synchronous work, unbounded queries, inefficient searches, memory and CPU, and third-party bottlenecks. Realistic bottlenecks only.
11. **Testing.** Are the critical flows actually tested: auth, authorization, search, credits, billing, payments, webhooks, mutations, important failure paths?
12. **Deployment and production safety.** Environment configuration, migrations, build and deploy, health checks, restart behaviour, logging, backups, rollback. Fragile manual steps.
13. **AI / vibe-coding risks.** Dead code, unused dependencies, duplicate implementations, copy-paste, oversized files, needless abstraction, inconsistent patterns, temporary code in production, and untested generated business logic. **Only when it causes a real engineering problem.**

## Severity

| | |
|---|---|
| **CRITICAL** | Immediate security, data-loss, financial or production-failure risk |
| **HIGH** | Important production risk, to address promptly |
| **MEDIUM** | Meaningful weakness, fix during normal work |
| **LOW** | Minor issue or maintainability improvement |
| **INFO** | Observation without significant current risk |

## Finding format, every significant finding

```
Severity · Issue · Evidence · Impact · Root Cause · Recommended Fix · Affected Files/Components
```

Each finding is marked **Confirmed**, **Potential risk** or **Unable to verify**. There are no generic best practices without evidence.

## The report ends with

1. **Executive summary**
2. **Critical / High findings**
3. **Medium / Low findings**
4. **Production readiness**: security, data integrity, credits & billing, reliability, performance, maintainability
5. **Recommended fix order**, by risk and dependency, not by ease

**No numerical scores. No generic checklists.**
