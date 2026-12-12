# Changelog

All notable changes to this project. The format follows [Keep a Changelog](https://keepachangelog.com), and the project uses [semantic versioning](https://semver.org).

## [Unreleased]

### Added
- Playwright 1.64. `locator.within()`, `page.getByRef()`, request-context cookies, and shadow DOM in `page.content()` are covered in `tests/ui/library-1-64.spec.ts`. An experimental WebMCP example launches Chromium with `--enable-features=WebMCP` (`tests/ui/webmcp.spec.ts`) and does not change the rest of the suite.
- Device projects set `screen: undefined`. Playwright 1.64 forwards `screen` from device descriptors, which would change `window.screen` and the visual baselines.

### Changed
- The Playwright feature demos (`library-1-64.spec.ts`, `webmcp.spec.ts`) moved from `tests/ui/` to `examples/`. They run with `npm run test:examples` and nightly, not on pull requests.
- The browser contract check listens on the `context` fixture instead of an auto fixture on `page`, so API tests no longer open a browser. It now covers every page in the context, popups included.
- Playwright Test 1.65.0. The Docker image tag matches (`mcr.microsoft.com/playwright:v1.65.0-noble`, which ships Node.js 26). CI and nightly stay on Node.js 22. Bun can run the test runner, but `--only-changed` does not follow imports there, and burn-in depends on that.
- CI and nightly terminal output uses the `failures` reporter. Allure, the blob reports and the merged HTML and JSON reports still include every test, so the PR summary and the missing-shard check stay accurate.
- Page objects assign locators in the constructor. Playwright 1.65 follows `useDefineForClassFields`, so a field initializer that reads `this.page` throws.
- README: the repo list includes all six frameworks. Nightly is described as its own workflow, and that workflow runs Chromium, Firefox, and WebKit only.
- README: the CI section no longer says the suite runs on Pixel 7 and iPhone 15. The pull-request phone check is a phone-width layout test.
- README: the "Which repo should I use?" table links the new Java and Selenium version, [selenium-java-cucumber-framework](https://github.com/luismtueme/selenium-java-cucumber-framework).

### Fixed
- A quarantine run combined with `BLOB_REPORT=true` now fails immediately. Playwright 1.65's blob reporter deletes `blob-report/` before writing, which would drop the shard report.

## [1.3.0] - 2026-09-26

### Added
- Playwright AI test agents for Claude Code (planner, generator, healer) with the test MCP server, adapted to this framework: a logged-in seed test using the fixtures, the framework's conventions in each agent, and a healer that quarantines with a ticket instead of using `test.fixme()`.
- `AGENTS.md`: conventions for AI coding assistants (`CLAUDE.md` imports it).
- `npm run new:page` and `npm run new:spec`: scaffold page objects (with fixture and accessibility check), UI specs and API specs that pass lint and typecheck as generated.
- `npm run codegen`: Playwright's code generator with a logged-in session for any role, starting the demo app if needed.
- `TEST_DEVICE` runs the suite on a Playwright device profile. The nightly run adds Pixel 7 (Chromium) and iPhone 15 (WebKit).
- Visual tests run at desktop size and on Pixel 7 and iPhone 15, with baselines per viewport.
- A phone-layout test on every PR: each page lays out at the phone's width with no horizontal scrolling.

### Fixed
- `docker compose run` is documented with `--build`; without it, Compose reuses an image built from older code.
- Demo app pages had no `<meta name="viewport">`, so phones rendered them 980px wide and shrunk them. Found by the new phone baselines.

## [1.2.0] - 2026-09-26

### Added
- Burn-in CI job (PRs): tests affected by the PR (`--only-changed`, which follows imports) run once for fast feedback, then 10 times with no retries; a single failure blocks the merge.
- Sharded test suite (two shards, each with its own MySQL) with blob reports merged into one HTML and JSON report. The `Tests` required check is now the merge job and fails if any shard failed.
- Results summary (`utils/prSummary.ts`): totals, failures with error and location, and flaky tests, written to the Actions job summary and posted as a PR comment that updates on each push.
- Missing-tests guard: the merge job fails if the merged report has fewer tests than `playwright test --list` counts, so a lost or overwritten shard report can't pass silently. (Found on this PR's own first run: the quarantine step overwrote shard 1's blob report, and the merged report had 28 of 51 tests while every check was green.)
- Performance budgets (`tests/perf/budgets.spec.ts`, `config/performanceBudgets.json`): navigation timing, LCP and CLS per page, with the measured numbers attached to every test. New `@perf` tag.
- `BLOB_REPORT` setting for sharded runs.

### Fixed
- The test lint and the summary treated Windows file-suite titles (backslashes) as describe blocks.

## [1.1.0] - 2026-09-26

### Added
- API contract: `contracts/openapi.yaml` (OpenAPI 3.1) for the demo app, with strict response schemas.
- Generated API types (`npm run generate:api`, `contracts/openapi.d.ts`), used by the tests and the demo app; `npm run check:api` in CI fails when they're stale.
- Runtime contract checks on every API response, from the API clients and from the browser page (`utils/contract.ts`). `test.use({ contract: false })` opts out for faked responses; `OPENAPI_SPEC` points the checks at your own app's contract.
- Network fault tests (`tests/ui/network-faults.spec.ts`): server error with retry, dropped connection, slow response, failed save.
- Property-based tests with fast-check (`tests/api/items.properties.spec.ts`) and a `checkProperty` fixture seeded from the test.
- Seeded, realistic test data (`utils/testData.ts`, `random` fixture); one `TEST_SEED` per run, recorded on every test.
- Unit tests for the contract validator and the seeded generator.

### Fixed (demo app, found by the new tests)
- Names longer than 255 characters were accepted (and made MySQL return a 500); they now get a 400. Found by the property-based test.
- An invalid JSON body returned `SERVER_ERROR`; it now returns `INVALID_JSON`. Found while writing the contract.
- The items page broke on network or server errors; it now shows a loading state, an error with retry, and a plain save-failed message.

## [1.0.0] - 2026-09-26

Spec-only version of [playwright-cucumber-typescript-framework v1.1.0](https://github.com/luismtueme/playwright-cucumber-typescript-framework/releases/tag/v1.1.0): the same design, demo app and CI gates, with Playwright specs as the only way to write tests. The history of the shared features is in that repository's changelog.

### Added
- Role-based users: `test.use({ role: 'admin' | 'viewer' | 'anonymous' })`. Each role logs in once per run (one setup test per role) and has its own saved session; `apiAs(role)` gives an API client for any role. Credentials per role from `APP_*` and `VIEWER_*`.
- Demo app roles: the viewer can read but gets 403 on changes, and the items page shows a read-only notice instead of the add form. New `GET /api/me`.
- Permissions matrix (`tests/api/permissions.spec.ts`): every role against every API action, one test per cell. `tests/ui/roles.spec.ts` checks the page matches.
- Test policy lint (`npm run lint:tests`, part of `npm run check`), replacing the Gherkin linter: allowed tags, no tags in titles, and `@quarantine` requires an issue annotation. It reads Playwright's own `--list` JSON, so it sees tests exactly as Playwright does.
- Database checks as specs (`tests/db/`) with a worker-scoped `db` fixture; they skip with a reason when no database is configured.
- Lint: conditional `test.skip()` with a reason is allowed, bare skips are errors.

### Removed
- Cucumber: feature files, step definitions, hooks, the World, `cucumber.mts`, the step validator, the Gherkin linter and the pinned `@cucumber/*` packages. Every scenario already had a matching spec except the two database scenarios, which are now specs.

[Unreleased]: https://github.com/luismtueme/playwright-typescript-framework/compare/v1.3.0...HEAD
[1.3.0]: https://github.com/luismtueme/playwright-typescript-framework/releases/tag/v1.3.0
[1.2.0]: https://github.com/luismtueme/playwright-typescript-framework/releases/tag/v1.2.0
[1.1.0]: https://github.com/luismtueme/playwright-typescript-framework/releases/tag/v1.1.0
[1.0.0]: https://github.com/luismtueme/playwright-typescript-framework/releases/tag/v1.0.0
