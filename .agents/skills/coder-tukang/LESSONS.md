# Lessons from mandor audits

Use these as preventative checks, then verify each against the active handoff. They capture recurring failure modes and evidence; the current audit always decides what is in scope.

## Data safety and isolation

- Route API tests and browser servers to `DATABASE_URL_TEST`, fail clearly when it is absent, and never stop or mutate the shared development service to simulate failure. Use a test-only service, controlled fault, or scratch database. Evidence: [Wave 2 audit](../../../docs/agents/wave-2-audit.md).
- Validate the full destination of local provisioning actions, including host and database, not just a recognizable database name. Exercise rejection of remote targets. Recovery procedures must preserve portfolio data, invalidate old sessions as specified, and keep passwords out of command arguments, shell history, logs, and source. Evidence: [Wave 3 audit](../../../docs/agents/wave-3-audit.md).
- When restoring shared test data transactionally, acquire one `PoolClient`; run `BEGIN`, every mutation, `COMMIT` or `ROLLBACK` on that client, and release it in `finally`. Assert the baseline before and after. `Pool.query()` calls do not guarantee one connection, and a green suite alone did not prove connection affinity. Evidence: [Wave 8 audit](../../../docs/agents/wave-8-audit.md) and [tukang revision handoff](../../../docs/agents/wave-8-tukang-handoff.md).
- Prove migrations against an empty scratch database and on a second run; report both outcomes without connection strings or credentials. A README command is not execution evidence. Evidence: [Wave 1 audit](../../../docs/agents/wave-1-audit.md), [Wave 2 audit](../../../docs/agents/wave-2-audit.md).

## State, authorization, and validation

- Test authorization at both the rendered UI and direct server endpoint. Test anonymous and non-owner identities with test accounts; UI hiding does not prove server enforcement. Evidence: [Wave 3 audit](../../../docs/agents/wave-3-audit.md).
- For async saves, either disable every editing surface while the request is pending or preserve edits made after submission and keep them marked unsaved. Publish must not publish a database snapshot older than what the screen presents. Use an intentionally delayed response in a browser test. Evidence: [Wave 4 audit](../../../docs/agents/wave-4-audit.md).
- For failure-injection tests, correlate the user action to its exact request and completed response. Keep subsequent requests in an explicit failure phase, assert request count and response status, and compare persistent state before/after; a mock that fails only the first request can let a duplicate silently succeed. Evidence: [Wave 8 audit](../../../docs/agents/wave-8-audit.md) and [tukang revision handoff](../../../docs/agents/wave-8-tukang-handoff.md).
- Validate complete external/nested payloads with concrete schemas or type guards; a top-level shape check does not validate every array element. Keep generated files generator-owned and identify generated exceptions separately from authored code. Evidence: [Wave 2 audit](../../../docs/agents/wave-2-audit.md), [brief gap recheck](../../../docs/agents/brief-gap-recheck-audit.md).
- Make validation errors actionable at the actual input, including rich-text editors: associate `aria-invalid` and `aria-describedby`, preserve focus behavior, and test server-returned errors as well as client validation. Evidence: [brief gap recheck](../../../docs/agents/brief-gap-recheck-audit.md).
- Distinguish a missing public record (404) from a database/service failure (safe 503). Do not return a success status with an empty fallback when the page could not be loaded; never expose internal error details. Evidence: [Wave 4 audit](../../../docs/agents/wave-4-audit.md).

## Evidence and scope

- Test the invariant named by the audit, not only the happy path. A green suite can miss connection affinity, preservation of concurrent edits, locale semantics, or a failure status if no assertion covers it. For browser requirements, inspect the actual page and provide requested desktop/mobile screenshots; for database requirements, inspect actual database state.
- Report commands that were run with real exit outcomes. Checkers, typecheck, lint, build, migration verification, API/E2E tests, and `git diff --check` are separate evidence when the handoff requests them. Inspect untracked files too; Git whitespace checks may omit them until staged.
- Re-read the latest audit section and status before acting. Audit documents can retain earlier prompts and superseded findings. Work only on currently active findings, preserve the audit trail, and stop when the requested wave is ready for review.
- Keep content factual and database-backed where the brief requires it. Do not fill missing project, outcome, education-period, or contact details with invented values; render partial facts safely or use the brief's validation rules. Evidence: [brief gap audit](../../../docs/agents/brief-gap-audit-2026-12-02.md).

## Build preview

- A production preview that exercises owner-only routes must use an isolated test or scratch database, its separate upload root, the synthetic owner's `OWNER_USER_ID`, local `BETTER_AUTH_URL`/`SITE_ORIGIN`, and indexing disabled. Verify that owner UI opens and that anonymous UI and direct API access are denied. Evidence: [Wave 9 tukang handoff](../../../docs/agents/wave-9-tukang-handoff.md).
- When audit requires detail evidence on a built preview, publish a bilingual synthetic fixture in an isolated scratch database and upload root. Verify initial server HTML, both language switches, links, cover alt, keyboard focus, console/network, and 1440/390/320 px; inspect its private editor with the same fixture; then remove the scratch database and upload root. A missing-slug 404 plus dev-server E2E does not prove rendered detail behavior. Evidence: [Wave 9 tukang handoff](../../../docs/agents/wave-9-tukang-handoff.md).
- Separate browser console output from server logs during smoke checks. A localhost Better Auth rate-limit IP fallback warning is not a client-side page error; record it and verify trusted client IP configuration when a reverse proxy is introduced. Evidence: [Wave 9 tukang handoff](../../../docs/agents/wave-9-tukang-handoff.md).
