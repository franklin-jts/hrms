# JTS_HRMS

Single-page step-by-step improvement plan for the HRMS frontend.

## Environment Mode Commands

This project now supports mode-based command execution with a flag.

### URL mapping by mode
- Development mode uses: `https://internaltestinghrms.sktexus.com/api/`
- Test mode uses: `https://internaltestinghrms.sktexus.com/api/`
- Production mode uses: `https://seeknow.in/hrmsapi/api/`

### How `.env` is read
- Runner checks these files in order and loads what exists:
1. `.env.<mode>.local`
2. `.env.<mode>`
3. `.env.local`
4. `.env`
- Mode comes from `--mode=development|test|production`.
- Short aliases also work: `dev`, `test`, `prod`.
- `REACT_APP_MODE` is set automatically for app-side checks.

### Commands with mode flag
- Start app in production config:
```bash
npm run start:mode -- --mode=production
```

- Start app in test config:
```bash
npm run start:mode -- --mode=test
```

- Build using production config:
```bash
npm run build:mode -- --mode=production
```

- Run tests using test config:
```bash
npm run test:mode -- --mode=test
```

### Simple commands you can run directly
- Run app with development URL:
```bash
npm run start:dev
```

- Run app with test URL:
```bash
npm run start:test
```

- Run app with production URL:
```bash
npm run start:prod
```

- Build with development URL:
```bash
npm run build:dev
```

- Build with test URL:
```bash
npm run build:test
```

- Build with production URL:
```bash
npm run build:prod
```

- Run tests with development URL:
```bash
npm run test:dev
```

- Run tests with test URL:
```bash
npm run test:test
```

- Run tests with production URL:
```bash
npm run test:prod
```

### Recommended `.env` structure
- `.env.development`
- `.env.test`
- `.env.production`
- `.env.local` (developer machine only)

Keep only `REACT_APP_*` keys for frontend access.

## Improvement Plan (Step-by-Step TODO)

Use this checklist as the execution tracker.

### Phase 1 - Critical Security Fixes (Day 1)
- [ ] Rotate exposed API keys and tokens immediately.
- [ ] Remove all hardcoded Bearer tokens from frontend source.
- [ ] Move sensitive values to environment variables managed outside git.
- [ ] Re-enable `.env*` ignore rules in `.gitignore`.
- [ ] Add a pre-commit secret scan (for example, gitleaks or similar).

### Phase 2 - Config and Environment Stability (Day 1-2)
- [ ] Remove hardcoded absolute API URLs from service config.
- [ ] Standardize all endpoints to use one base URI mechanism.
- [ ] Create clear environment files for development, staging, production.
- [ ] Add runtime validation for missing required env vars.

### Phase 3 - Routing and App Shell Reliability (Day 2)
- [ ] Fix route config key mismatches (`component` vs `Component`).
- [ ] Fix typo or invalid route paths (for example, `raining-list`).
- [ ] Remove duplicate global provider wrappers to avoid double side effects.
- [ ] Add fallback route assertions to prevent silent route failures.

### Phase 4 - Code Hygiene and Maintainability (Day 3-5)
- [ ] Remove or gate `console.log` calls with environment checks.
- [ ] Replace debug-only temporary code with production-safe logging.
- [ ] Split very large files into feature modules (target files over 800 lines first).
- [ ] Consolidate duplicate utility logic across slices and services.
- [ ] Add lint rules for forbidden patterns (hardcoded token/url, debug logs).

### Phase 5 - API Layer Hardening (Week 2)
- [ ] Create one API client abstraction for auth headers and retries.
- [ ] Remove direct localStorage access in scattered feature modules.
- [ ] Normalize auth token refresh and logout behavior.
- [ ] Prevent full `localStorage.clear()` when only auth cleanup is needed.

### Phase 6 - Dependency and Build Health (Week 2)
- [ ] Align package versions that should be in the same major family.
- [ ] Remove suspicious or unused dependencies.
- [ ] Replace CDN runtime imports with package-managed imports.
- [ ] Add `npm audit` policy and dependency update cadence.

### Phase 7 - Test Coverage Baseline (Week 2-3)
- [ ] Replace placeholder default test with meaningful app smoke tests.
- [ ] Add route rendering tests for public/private/super-admin paths.
- [ ] Add unit tests for critical reducers, auth, and API utils.
- [ ] Add one high-value end-to-end flow (login to dashboard).

### Phase 8 - Performance and UX (Week 3)
- [ ] Add route-level code split review and preload only critical modules.
- [ ] Measure bundle size and set budget thresholds.
- [ ] Optimize oversized CSS and remove dead styles.
- [ ] Add loading/error boundaries for heavy pages.

### Phase 9 - Definition of Done (Release Gate)
- [ ] No exposed secrets in repo or history.
- [ ] No hardcoded tokens or environment-specific URLs in source.
- [ ] Lint and tests pass in CI.
- [ ] Critical flows validated manually (auth, payroll, attendance, notifications).
- [ ] Release notes and rollback plan prepared.

## Suggested Execution Order
1. Security cleanup
2. Config stabilization
3. Routing reliability
4. Code hygiene and refactor
5. API hardening
6. Tests and CI quality gate
7. Performance tuning

## Progress Tracker
- Overall progress: 0%
- Current phase: Phase 1 - Critical Security Fixes
- Owner: Frontend team
- Last updated: 2026-03-23
