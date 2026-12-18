# Backend integration audit

Date: 9 December 2026.

## Evidence and scope

The frontend was compared with the adjacent backend checkout at `../hhiker/server`, particularly its README, `implementation-notes.md`, routing/account/catalogue schemas, trip history helpers, and authentication, user, admin, walking, catalogue, contribution and moderation routers. This is a source-based integration review, not a claim that the running deployment has been verified.

Both `http://localhost:8000/openapi.json` and `http://127.0.0.1:8000/openapi.json` refused connections from this execution environment, including attempts outside its sandbox. Consequently `/docs`, live authentication, actual response bodies, database state, CORS and migration status could not be verified. The adjacent source may differ from the process running in the user's separate terminal. The supplied administrator credentials were not stored, logged, embedded in tests or used against another host.

Existing frontend changes were present before this task, including styles, theme/appearance, avatars, map markers and several pages. Those changes were preserved. This audit describes the backend integration changes made during this task; it does not attribute the entire working-tree diff to this work. The initial integration left the backend checkout untouched. The subsequent administrator stop-search work below includes approved backend source changes; application data remains untouched.

## Changes, reasoning and fixes

| Area | Finding | Change and reasoning |
| --- | --- | --- |
| User trip history | `/user/trips/summary` now returns summaries without `itinerary`. Labels and journey opening previously read it directly. | Split `TripSummary` from `StoredTrip`; labels fall back to catalogue matches or coordinates. Opening a trip fetches `/user/trips/{id}` before showing instructions and geometry. |
| Admin trip history | `/admin/trips` also omits itinerary arrays. | Add `/admin/trips/{id}` loading on expansion, with one shared request for desktop/mobile views and read-only details. |
| Detail requests | Navigation can leave an earlier request in flight; a missing itinerary must not look like an empty valid trip. | `useSavedTrip` cancels requests, keys results by ID and access scope, and supplies loading/error/retry state. Services reject detail responses without itinerary arrays. No background per-row detail requests are issued. |
| Reviewed walks | Legs now include `walking_segment_id` and `leg_type`; walk identity is separate from ride identity. | Extend types and share leg classification/rendering between user/admin instructions and map styling. Distinguish transfer, access and egress walks; retain legacy mode-name fallback when leg type is absent. Paid rides keep route-report links; walking transfers do not masquerade as reportable rides. |
| Walking administration | New administrator-only list/create/update/activity endpoints had no frontend. | Add `/admin/catalogue/walking-segments`, linked from Catalogue under the existing admin guard. Separate API services, input types, geometry parsing, form, list and page orchestration. Include pagination, refresh, error handling and explicit activity confirmation. New forms default to inactive. |
| Coordinate order | Walking administration accepts `[longitude, latitude]`; itinerary geometry remains `[latitude, longitude]`. | Use a separate named `WalkingPoint` tuple and explicit field/help text. Preserve submitted point order; validate JSON shape, finite numbers, coordinate ranges and the 2–10,000-point limit. Do not synthesize connectors or reverse paths. |
| Walking publication | Endpoint activity/geography/alignment and real path verification cannot be established by a text form. | Explain directed publication and onward fares. Delegate authoritative stop/geography/20 m validation to the backend and show its rejection messages. Administrators remain responsible for reviewing the actual path. |
| Place ownership | Public place responses no longer expose `created_by`, so filtering public places by that field hides all choices. | Remove the obsolete public field and ownership filter. Offer published-place prefilling and saved-reference editing; explain that the server checks ownership on submission. No creator-ID lookup or client-side authorization substitute was added. |
| Revoked sessions | Password resets and access changes revoke tokens; active user screens previously remained signed in after API rejection. | Install a shared authentication response interceptor. End the session only for a matching current bearer token rejected with 401 or the backend's inactive-account 403. Preserve contributor permission denials and ignore late errors for older tokens. Guard late sign-in/session-restoration results and admin response handling. |
| Component size | Planner suggestions, journey legs, admin details and contribution controls mixed presentation into page logic. | Extract `EndpointField`, `JourneyLeg`, `AdminTripDetails`, `RecordReference`, contributor-access presentation, feedback and location/place fields. Keep state near its owner, use typed props and existing request feedback, and add no dependencies or general-purpose form framework. |
| Baseline lint | The existing session helpers used two `any` annotations. | Give storage helpers their actual string/null types so the full lint check passes. |

Authentication, registration, profile naming, password recovery, catalogue CRUD and moderation request shapes were checked against local source. Existing matching endpoints were retained. The frontend still submits only public registration fields and lets backend review/ownership/role checks decide whether mutations are allowed. Pending or rejected creations cannot be made publishable through a frontend bypass; backend conflicts remain visible.

## Validation

- TypeScript: `node_modules/.bin/tsc -b` passed.
- ESLint: `npm run lint` passed.
- Regression suite: `npm test` passed **10 tests**, using mocked Axios responses and server-rendered journey markup. Coverage includes summary-only labels and lists; user/admin detail paths, authorization and abort-signal forwarding; malformed details; older completed-trip pagination; physical-stop versus coordinate planning; walking geometry validation/order; walking CRUD/activity request contracts; new and legacy walking legs; ride-report versus walk rendering; and current/stale-token rejection rules.
- Production bundling: Vite production build passed with environment-file loading disabled. The ordinary build command first completed TypeScript checking but could not load the permission-denied local `.env`. Validation therefore used `node --input-type=module -e 'import {build} from "vite"; await build({envDir:false});'`. No protected environment file was read or changed. This checks bundling with default/public process configuration, not deployment-specific configuration.
- The production build reports a main-chunk size warning around 500 kB. Bundling succeeds; optimizing its split is a follow-up.
- `git diff --check` passed.

Tests use the existing Vite TypeScript/JSX loader with environment-file loading, listeners, watching and dependency discovery disabled. Node's test runner runs without process isolation so Vite's loader and the runner report individual cases correctly. No extra test dependency, live API call, real account mutation, SMTP delivery or database migration is required.

## Uncertainties and remaining verification

1. **Live contract:** retrieve `/openapi.json` from a reachable backend and compare it with the adjacent source. Confirm that the walking migration has run and the running process includes the new trip-detail routes.
2. **Browser interaction:** request-contract tests and server-rendered markup do not exercise browser clicks, focus, responsive layouts, Leaflet rendering or end-to-end navigation. Verify user/admin trip opening, loading/retry states, completion, place prefilling, and walking create/edit/activate/withdraw in a browser against disposable data.
3. **Actual authorization and concurrency:** the frontend tests verify request construction and session-rejection decisions. They do not independently prove backend ownership enforcement, token revocation transactions, row locking, role changes or graph revision behavior.
4. **Path verification:** client validation cannot prove that a path was surveyed, is walkable, crosses safely, or is accessible. Both valid-looking swapped Abuja coordinate pairs may lie within global bounds; review the coordinate order and physical endpoints. The backend remains responsible for proximity/geography checks.
5. **Deployment configuration:** CORS, token lifetime, SMTP, proxy behavior and the user's configured backend URL remain unverified. No new hard-coded origin or administrator details were added.

## Future improvements

- Add browser integration tests against a disposable API for trip selection/cancellation, revocation during active requests, contributor ownership errors and walking publication. Include mobile keyboard/focus checks.
- Add an admin walking-path map preview and a surveyed-data import workflow. Keep its coordinate conversion explicit and require deliberate publication; do not automatically invent crossings or reverse service.
- Add a private contributor-owned catalogue/history endpoint so users can reliably find their own published and pending submissions without exposing creator IDs publicly. Until then, retain submission references.
- Add server-side trip-status filters or cursors. The current mixed-status batch scan remains compatible but may hit the backend's five-requests-per-minute limit on long histories; retries reuse batches already loaded.
- Consider bounded trip-detail caching if measured use warrants it, with clear invalidation for completion, session/account changes and refresh. Current detail loading favors freshness over additional cache complexity.
- Consider cookie-based sessions and a suitable CSRF design in a coordinated backend/frontend change. Access tokens remain in local storage under the existing architecture; this task does not change that exposure to script execution.
- Measure and split the main production chunk. A general component rewrite, dependency migration and backend routing-engine replacement are outside this integration.

## Administrator stop-name entry follow-up

The user requested database-backed name searches in place of stop UUID entry. A reusable `StopSearchField` now serves route endpoints, walking-transfer endpoints and inactive-stop restoration. It debounces typing for 500 ms, cancels obsolete requests, offers loading/error/retry feedback and keyboard selection, and displays names with physical coordinates. Search results are capped at ten visible choices; a further matching result prompts the user to refine the name. Typing over a selection clears its internal ID, and form validation requires a selected record rather than arbitrary text. Existing route/walking endpoints resolve their names automatically, including inactive saved endpoints. IDs remain internal request values.

The existing public lookup did not implement name filtering, so simply passing a `name` parameter would have returned unrelated stops. An approved backend change adds `GET /api/v1/admin/stops/search`, protected by the existing administrator dependency. It supports literal case-insensitive partial names, activity filtering and resolving a saved stop ID. Names must have at least two non-whitespace characters and fit the 128-character query bound. The database query escapes wildcard characters, orders by name and ID, supports offset pagination and limits responses to 20 records. A 120-request/minute search limit supports autocomplete without changing public lookup quotas. The endpoint returns `StopsOut`, excluding internal creator fields. No schema migration is needed.

During validation, existing walking tests exposed a separate `NameError`: `publish_segment` used `AdminAction` without importing it. An approved one-line backend import fix restores walking create/update/activity saves and their audit records. The existing walking tests cover this save path; no alternate publication logic was introduced.

Backend changes are limited to `server/app/api/router/admin.py`, `server/app/services/walking.py`, `server/tests/test_admin.py` and `server/README.md`. Existing backend modifications were preserved. No application database or live account was changed.

The frontend regression suite now includes database-search request construction, activity filters, minimum query length, saved-name resolution, missing selections and walking-form search markup. Backend tests additionally verify partial/case-insensitive matching, inactive choices, saved endpoint lookup, literal `%`/`_` handling, deterministic pagination, query bounds and denial of anonymous/non-admin callers. Browser interactions and the running backend remain to be checked; the local service still refused connections during this follow-up.

Follow-up validation passed: **13 frontend tests**, TypeScript checking, ESLint and production bundling with environment-file loading disabled; **69 backend tests** across administrator catalogue, walking transfers and security boundaries. Backend tests used synthetic settings and in-memory databases with bytecode/cache writes disabled. The backend run reports one pytest warning because disabling its cache plugin leaves the existing `cache_dir` configuration unrecognized. Frontend `git diff --check` passes. A backend-wide diff check reports existing trailing whitespace in previously modified files/lines; those unrelated edits were preserved. Restart the backend if automatic reload is disabled so the new search endpoint and walking save fix take effect.
