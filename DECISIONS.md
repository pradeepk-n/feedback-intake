# Decisions

## Key choices and why
- **The model produces content only.** Category, sentiment, severity, summary
  and suggested action come from the model. The service generates id,
  submittedAt and status, because a model can be wrong or manipulated and
  identity and workflow must not depend on it.
- **Two schemas.** `FeedbackContentSchema` (what the model may return) and
  `FeedbackRecordSchema` (what the service returns). Unknown keys are stripped
  from model output.
- **Retry once, then fail closed.** One retry passes the validation errors back
  to the model. After that the API returns 502 and stores nothing. This bounds
  cost and latency and never persists unchecked data.
- **Extractor behind an interface.** The model is swappable and fakeable,
  which is how the acceptance tests control its behaviour without network
  calls.
- **In-memory store behind a class.** Expected by the brief. Swapping in
  DynamoDB only changes `FeedbackStore`.
- **Aggregates computed in the browser.** Simple for a small data set; at scale
  they would move server-side.
- **Type-only import from the API contract into the dashboard**, so types
  cannot drift and there is no runtime coupling.
- **Extension to the schema:** `text` stores the original input so a reader can
  check the summary against the source.
- **Specs first.** Scenarios S1-S5 were written in PLAN.md and committed as
  failing tests before the implementation. H1 was added in the harden phase.

## Known limitations
- Data is lost on restart; no status-update endpoint (status is always "new").
- No authentication, rate limiting or pagination.
- The mock extractor is crude keyword matching.
- The Lambda entry point and build step are stubs; the CDK stack only synths.
- The prompt has not been evaluated against a labelled data set.

## With more time
- `PATCH /feedback/:id` to move status new, triaged, resolved.
- A shared contract package instead of a cross-folder type import.
- An evaluation set to measure the invalid-output rate.
- DynamoDB store, CI gates, promotion with approvals and rollback,
  observability.

## Where AI wrote code vs where I made the calls
- **AI drafted:** (edit this) boilerplate, the MUI table, the CDK skeleton,
  the test scaffolding.
- **I decided:** (edit this) the ownership split between model and service,
  the retry and fail-closed rule, the scenarios and what "invalid" means,
  what was out of scope.
- **Time spent:** (add your real hours, as the brief asks you to note it).