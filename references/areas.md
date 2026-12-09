# The thirteen areas: questions that find things

Each area lists its questions. A question marked **(paid)** found a real defect on a live product; its story follows it.

## 1 · Architecture

- Where do the business rules live? If they live in the database or the server, can a UI change break one? If they live in the UI, which of them does the server fail to re-check?
- Is one rule answered by two functions? Example: "what may this account do" answered by both a boolean check and a list. **(paid)** Only one of the two learned about suspension.
- Are there god files that mix data, rules and I/O? A 2000-line *data* file is not a finding.

## 2 · Frontend / backend

- Does every server endpoint re-sanitise input the browser got from the server a moment ago?
- Does the client ever decide a price, a cost, a permission or a limit that the server does not re-decide?
- Do server errors return internal messages to the browser (constraint names, provider hosts)?
- Partial failure: when step 2 of 3 fails, what does the screen show, and what did the server keep?

## 3 · Data integrity

- Follow the chain users → jobs → results → credits → payments. For each write: is it in one transaction with its ledger entry?
- **Delete paths:** when a user deletes a result or job, what else forgets it? **(paid)** A "never deliver twice" exclude list read from the deletable table, so deleting re-opened rows for sale.
- Unique constraints behind every "only one" rule (one active job, one event id)? A count-then-insert is a race.
- Foreign keys `on delete`: cascade where the child is meaningless, set null where it is evidence.

## 4 · RLS and authorization

- For every table: RLS on, **and** what anon/authenticated were granted directly. Policies can be deliberately absent in a functions-only design; the grants are the gate.
- For every callable definer function: does the body check `auth.uid()`, an ownership helper or a permission? List the ones that do not, and read them.
- Can a non-admin reach an admin function? Can an admin grant themselves the top role, or edit the top role's holder?
- Private schemas: do the browser roles have USAGE?
- `search_path` pinned on every definer function.

## 5 · Authentication and API

- The server gate: which source does it read permissions from, and does that source honour suspension, bans and deletion? **(paid)**
- After the gate, does the endpoint switch to the service role? Then that gate is the only check.
- Platform auth: site URL, redirect allow-list, SMTP (built-in mailers are rate-limited to a few mails an hour), password length, leaked-password check, captcha verified **server-side**, session lifetime. **(paid)** The site URL was still localhost.
- Rate limits on every expensive or spammable action (model calls, jobs, orders, support messages). Does the limiter fail open, and is that written down?
- Roles granted at sign-up by email match: granted before the email is confirmed?

## 6 · Credits, billing, payments

- **Idempotency by construction:** does a retried delivery charge `total − already_charged`, or does it rely on a status flag? **(paid)** A failure handler with no "already done" guard reset the flag; the retry charged again.
- **Concurrent spend:** can a small spend elsewhere make a large charge fail as a whole, and what happens to the goods then? **(paid)** Everything was delivered and nothing charged.
- Order order: monthly allowance before purchased balance? A ledger row per movement, per pocket?
- Negative balances: a `check (>= 0)` under the arithmetic, not only an `if`.
- Orders: a brake on how many can be open; settle only from `pending`; the amount and currency from the provider compared with the order. **(paid)** A payment event could settle a cancelled order.

## 7 · Webhooks and providers

- Signature over the **raw** body, compared in constant time; event id claimed by a unique insert before any effect.
- When a provider is out of quota, rate-limited or down: does the adapter throw a named reason, or return an empty result that looks like "no matches"?
- Every outbound call has a timeout. Does the whole job also have a wall-clock budget?
- A provider's error text never reaches the browser.

## 8 · Secrets

- `.env` ignored, and never committed (`git log --all -- .env`).
- The built bundle: decode every JWT to its role; grep for the server address, service-role words and vendor key patterns.
- Keys stored in the database: which roles can read them?
- Evidence files: never write a config object whole (SMTP passwords live in auth config).

## 9 · Reliability

- The job runner's catch path: does it assume "threw" means "nothing committed"? **(paid)**
- Heartbeat vs stale reclaim: can a live job be reclaimed (double vendor spend)? Can a hung-but-beating job hold the queue forever?
- Restart policy: is a crash loop visible? Who is told when the worker stops or the queue backs up?

## 10 · Performance and scale

- Is the job runner serial? At what number of concurrent users does waiting look broken?
- Unbounded reads: exclude lists that grow with every delivery, whole-result reads without paging, and anonymous aggregate endpoints.
- Unused indexes at one user are not waste. Re-check at real volume.

## 11 · Testing

- For each finding: which test would have failed? None means that is the gap.
- Are the **failure** paths tested, or only the happy path? Are the server endpoints tested end to end?
- Does any test pass because its input set is empty?

## 12 · Deployment

- Backups listed by the platform API, and one restore **performed**.
- Does the deploy build from a clean, known commit? Can each part (site, functions, worker, schema) report its commit?
- Rollback: is the previous build kept?
- Is CI enforced remotely, or only by a local script?
- The CI workflow itself is supply chain. Actions pinned to a commit SHA, not a tag (a tag can move)? `npm ci --ignore-scripts`? Locked binaries (`node_modules/.bin/...`), never `npx`, which can fetch what is not in the lock? **(paid)** The first gate workflow written for the audit was itself rejected by the code scanner on all three.
- Does the product share a host with another production product (blast radius)?

## 13 · AI / vibe-coding risk

- The same function redefined across many migrations; audit the live body.
- Comments describing behaviour the code does not have.
- Deliberate behaviours that no longer hold once a later feature added a new way to trigger them.
- Only report when it causes a real engineering problem.
