# Spikerz QA Automation

A production-quality end-to-end test suite for the Spikerz social media protection platform, built with Cypress and TypeScript. The suite covers the YouTube social connect onboarding flow and key platform pages, and ships with a Dockerised HTTP API so the automation can be triggered on demand without needing a local Cypress install.

---

## Tech stack

| Tool | Purpose |
|---|---|
| Cypress 13 | E2E test runner |
| TypeScript 5 (strict) | Type safety across tests and server |
| Express 4 | HTTP API for on-demand test execution |
| Docker (`cypress/included`) | Portable, containerised execution |

---

## Project structure

```
├── cypress/
│   ├── e2e/
│   │   ├── social-connect.cy.ts    # Auth guard, platform grid, YouTube page UI (4 tests)
│   │   └── youtube-connect.cy.ts   # YouTube onboarding flow to Confirm details (1 test)
│   ├── fixtures/
│   │   └── youtube-channels.json   # Mock YouTube channel list (single source of truth)
│   ├── pages/                      # Page Object Model
│   │   ├── BasePage.ts             # Shared auth accessor with credential guard
│   │   ├── LoginPage.ts
│   │   ├── SocialConnectPage.ts
│   │   ├── YoutubeConnectPage.ts
│   │   ├── GoogleAuthPage.ts       # Google OAuth boundary mock
│   │   ├── AccountsModal.ts
│   │   └── YoutubeConfirmPage.ts   # Confirm details page assertions
│   └── support/
│       ├── selectors.ts            # Centralised DOM selector map
│       └── endpoints.ts            # Centralised external API endpoint constants
├── src/
│   └── server.ts                   # Express API — POST /run-automation
├── cypress.config.ts
├── tsconfig.json                   # Cypress TypeScript (strict)
├── tsconfig.server.json            # Server TypeScript (strict)
├── Dockerfile
└── .dockerignore
```

---

## Architecture

### Page Object Model

Every screen is a typed class. The test spec reads as a plain-English business flow — no raw Cypress commands, no selectors, no credentials visible at the test level. Adding a new test means writing a new `it()` block and calling existing page methods.

`BasePage` is an abstract class that exposes a single `auth` getter. Every page that needs HTTP Basic Auth inherits from it. If credentials are missing the getter throws immediately — the test fails fast with a clear message instead of a cryptic `401` ten seconds later.

### Google OAuth — mocked at the boundary

Spikerz's YouTube Connect flow redirects the browser to Google's OAuth page. Automating a third-party auth UI is fragile, unreliable, and unnecessary. The correct approach is to test the code Spikerz owns and mock the boundary it doesn't.

`GoogleAuthPage.mockOAuth()` sets up three `cy.intercept()` stubs before the connect button is clicked:

1. **Outbound navigation to `accounts.google.com`** — intercepted before the browser leaves Spikerz. The `state` and `redirect_uri` that Spikerz generated are extracted from the OAuth URL, then the browser is immediately redirected to Spikerz's own callback URL with a mock auth code. Google is never contacted.
2. **`oauth2.googleapis.com/token`** — returns a mock access token in case Spikerz exchanges the code client-side.
3. **`www.googleapis.com/youtube/**`** — returns the channel list from `cypress/fixtures/youtube-channels.json` in case Spikerz fetches channels client-side.

This works because `chromeWebSecurity: false` allows Cypress to proxy and intercept cross-origin requests including page navigations. The approach is portable — it needs no credentials, no browser profile, and runs identically locally and in Docker.

All external API URL constants live in `cypress/support/endpoints.ts`. `GoogleAuthPage` contains only logic.

### YouTube channel fixture

`cypress/fixtures/youtube-channels.json` is the single source of truth for the mock channel list. Both the network intercept in `GoogleAuthPage` and the channel selection in the test spec read from this file. If the channel list changes, one file update propagates everywhere — nothing gets out of sync.

Account selection uses `selectByTitle()` (by channel name) rather than `selectNth()` (by position). If channels are reordered or one is removed, the test selects the right channel or fails with a clear message rather than silently selecting the wrong one.

### HTTP Basic Auth — no plugin needed

Spikerz uses a browser-native HTTP Basic Auth dialog on `demo.spikerz.com`. Cypress handles this natively via `cy.visit(url, { auth: { username, password } })`. No third-party auth plugin is needed.

### Angular async loading — readiness assertion in `visit()`

`cy.visit()` resolves when the browser fires the `load` event, but the Spikerz app is an Angular SPA that fetches data and bootstraps its component tree asynchronously after that point. `SocialConnectPage.visit()` includes a `cy.contains(...).should('be.visible')` assertion as the final line, gating the method on actual content being ready so every test starts from a confirmed usable state.

### Selector strategy

All DOM selectors live in `cypress/support/selectors.ts`. All external API URLs live in `cypress/support/endpoints.ts`. A copy change in the app is a single-line fix in `selectors.ts`. An API endpoint change is a single-line fix in `endpoints.ts`.

> **Recommendation for the Spikerz dev team:** add `data-cy` attributes to interactive elements (connect button, modal titles, status indicators). This would eliminate all remaining text-based selectors.

### Two timeouts, defined once

- `defaultCommandTimeout: 30000` — all standard UI interactions, defined in `cypress.config.ts`
- `LONG_TIMEOUT: 150000` — server-side operations only (account loading, media scan), defined as a config env var

No timeout values appear anywhere in test or page-object code.

### No hard waits

Every wait is condition-based (`.should('be.visible')`, `.should('not.be.disabled')`). There are zero `cy.wait(n)` calls across the entire suite.

---

## Error handling

Every failure path in the API returns a consistent JSON shape so callers never receive an unexpected HTML page.

| Scenario | HTTP | Reason for decision |
|---|---|---|
| Unknown route | 404 | Express's default 404 returns HTML; a JSON-only API must override this explicitly |
| Request body > 10 KB | 413 | Caps memory exposure from oversized payloads |
| Invalid `spec` parameter | 400 | A regex (`^[a-z0-9-]+$`) rejects path traversal attempts before they reach the filesystem |
| `cypress.run()` stalls | 500 | `Promise.race` against a configurable timeout prevents the HTTP request hanging indefinitely |
| Cypress infrastructure failure | 500 | `CypressFailedRunResult` is narrowed from `CypressRunResult` via TypeScript's discriminant union |
| Missing credentials at startup | thrown | `validateEnv()` throws before the server binds to a port — misconfiguration is caught immediately |

---

## Getting started

### Prerequisites

- Node.js 20+
- Google Chrome (local runs only)
- Docker (optional)

### Setup

```bash
git clone <repo-url>
cd SpikerzAssestment
npm install
cp .env.example .env
```

Open `.env` and fill in the Spikerz demo credentials:

```
SPIKERZ_USERNAME=<username>
SPIKERZ_PASSWORD=<password>
PORT=3000
```

---

## Running tests

### Local

```bash
# Headless Chrome — records video to cypress/videos/
npm run cypress:run

# Interactive Cypress runner
npm run cypress:open

# Headed Chrome (debugging / visual verification)
npm run cypress:run:headed

# TypeScript check
npm run typecheck
```

### Specific spec

```bash
npm run cypress:run -- --spec "cypress/e2e/social-connect.cy.ts"
npm run cypress:run -- --spec "cypress/e2e/youtube-connect.cy.ts"
```

---

## Docker

The container starts an Express server. Tests run on demand via HTTP — nothing executes at container startup.

### Build

```bash
docker build -t spikerz-automation .
```

### Run

```bash
docker run -d -p 3000:3000 \
  -e SPIKERZ_USERNAME=username \
  -e SPIKERZ_PASSWORD=password \
  -e PORT=3000 \
  spikerz-automation
```

The server validates `SPIKERZ_USERNAME` and `SPIKERZ_PASSWORD` on startup and exits with an error if either is missing.

### API

#### `GET /health`
```bash
curl http://localhost:3000/health
# {"status":"ok","timestamp":"2026-05-14T10:00:00.000Z"}
```

#### `POST /run-automation`

| Field | Type | Default | Description |
|---|---|---|---|
| `spec` | `string` (optional) | all specs | Spec filename without path or `.cy.ts` extension |

```bash
# Run all specs
curl -X POST http://localhost:3000/run-automation

# Run social-connect spec
curl -X POST http://localhost:3000/run-automation \
  -H "Content-Type: application/json" \
  -d '{"spec": "social-connect"}'

# Run youtube-connect spec
curl -X POST http://localhost:3000/run-automation \
  -H "Content-Type: application/json" \
  -d '{"spec": "youtube-connect"}'
```

**HTTP 200 — all tests passed:**
```json
{ "success": true, "totalPassed": 5, "totalFailed": 0, "totalDuration": 127434 }
```

**HTTP 500 — one or more tests failed:**
```json
{ "success": false, "totalPassed": 4, "totalFailed": 1, "totalDuration": 53549 }
```

**HTTP 400 — invalid spec name:**
```json
{ "success": false, "error": "Invalid spec name. Use alphanumeric characters and hyphens only." }
```

**HTTP 404 — unknown route:**
```json
{ "success": false, "error": "Route not found" }
```

> The container uses Electron (bundled with Cypress) since Chrome is not present in the `cypress/included` base image. To use Chrome, switch the base image to `cypress/browsers` and pass `-e CYPRESS_BROWSER=chrome` at runtime.

---

## Test coverage

| Spec | Test | What is verified |
|---|---|---|
| `social-connect` | Unauthenticated access returns 401 | Auth guard is enforced |
| `social-connect` | All 6 platform cards render | Platform grid is complete |
| `social-connect` | Youtube card navigates to connect page | Routing works correctly |
| `social-connect` | Connect button and pre-accepted terms present | Step 2 UI is intact |
| `youtube-connect` | YouTube onboarding reaches Confirm details | OAuth mock → accounts modal → step 3 page asserted |

---

## Troubleshooting

### YouTube connect test fails with "no redirect_uri in Google OAuth URL"

`mockOAuth()` intercepts the outbound navigation to `accounts.google.com` and reads `redirect_uri` from the OAuth query string. If it is absent, the test throws immediately with the full URL in the error message.

**Symptom:** `Error: mockOAuth: no redirect_uri in Google OAuth URL — https://accounts.google.com/...`

**Cause:** Spikerz changed how it constructs the OAuth redirect — `redirect_uri` is now encoded inside the `state` parameter or sent differently.

**Resolution:** Inspect the URL printed in the error. Update `mockOAuth()` in `GoogleAuthPage.ts` to parse the redirect URI from wherever Spikerz now places it.

---

### YouTube connect test fails with "Choose accounts to connect" not found

The accounts modal did not appear after the OAuth mock redirect. Spikerz's backend likely rejected the mock auth code during the server-side token exchange.

**Symptom:** `AssertionError: Timed out retrying: expected to find content 'Choose accounts to connect'`

**Cause:** The demo environment may have tightened OAuth validation, or the YouTube account is no longer connected to the workspace.

**Resolution:** Verify the demo workspace still has YouTube channels connected. If strict code validation was introduced, a real auth code will be needed — contact the Spikerz team about a test-mode endpoint.

---

### Channel not found in accounts modal

`selectByTitle()` could not find the channel name from `youtube-channels.json` in the modal.

**Symptom:** `AssertionError: Timed out retrying: expected to find content 'Ellesse Studio'`

**Cause:** The YouTube channels connected to the demo workspace have changed.

**Resolution:** Update `cypress/fixtures/youtube-channels.json` to reflect the current channels on the demo account. Both the network mock and the modal selection read from this file.

---

### Tests timeout on slow or unstable networks

The demo site bootstraps an Angular application asynchronously after the initial page load. On a slow connection the platform cards may not appear within `defaultCommandTimeout` (30 seconds).

**Symptom:** `AssertionError: Expected to find content '/youtube/i' but never did.`

**Resolution:** Ensure a stable broadband connection. `SocialConnectPage.visit()` includes a built-in readiness check that waits for content before returning, which prevents most timing issues.

---

### Docker uses Electron instead of Chrome

The `cypress/included` base image does not include a standalone Chrome binary, so the server defaults to Electron (bundled with Cypress).

**Symptom:** Tests run in Electron inside Docker, Chrome locally — minor rendering differences are possible.

**Resolution:** This is expected and intentional. Both browsers are Chromium-based and produce consistent results for this suite.

---

## Security

- `.env` is gitignored — credentials are never committed
- All secrets are injected via environment variables at runtime
- `POST /run-automation` validates the `spec` parameter against `^[a-z0-9-]+$` to prevent path traversal
- `express.json()` body is capped at 10 KB
- The server refuses to start if required environment variables are absent
