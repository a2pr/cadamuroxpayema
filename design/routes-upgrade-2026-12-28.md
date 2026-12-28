# Routes upgrade + tech review — plan

On approval, this file is saved as `design/routes-upgrade-2026-12-28.md` (English, per repo CLAUDE.md). The implementation results get appended to it.

## Context
The PM's rank-5 task: move the 2026-09-04 invitation off `/` to `/wedding-dinner`, put a pt-BR "em construção" page on `/`, and add real routes so ranks 9–10 only need to add a route and a guard. It also includes a tech review (deps, lint, one test, Lighthouse, findings). Scope is this repo only; wedance is not part of it.

## Validation of the PM's plan (subagent, 2026-12-28)
| Claim | Result |
|---|---|
| App.vue is the invitation, no RouterView | TRUE. Imports use `@/`, styles are scoped, so a straight move is safe |
| `routes: []`, web history, registered in main.ts | TRUE |
| firebase.json `dist` + `**`→`/index.html` rewrite | TRUE. No hosting change needed |
| bootstrap.bundle JS unused | TRUE. No `data-bs-*` or JS components anywhere; the toggle is a Vue ref. Drop it and keep the CSS |
| Audit numbers | TRUE: prod 4 (1 crit), full 12 (3 crit). vite 8.4.6 / vue 3.5.48 / vue-router 5.7.7 are within the caret ranges. sharp/svgo are dev-only (image optimizer) |
| Lint/tests: only prettier | TRUE |
| `.env` empty and **tracked** | FALSE. It is gitignored and untracked |
| `skills-lock.json` untracked | TRUE, because `.gitignore:42` has the typo `.skills-lock.json` |
| `refences/` typo dir | TRUE (tracked, 4.4 MB PDF) |
| Default Vite README | TRUE |
| robots.txt | Does not exist |
| Asset paths under `/wedding-dinner` | Safe. `couplePhoto` is root-relative `/images/...`, `base` = `/` |
| playwright-cli / lighthouse | playwright-cli is installed. lighthouse is in the npx cache |

## Decisions (2026-12-28)
- Lint: **oxlint only** (one dev dep, no config). eslint is out.
- ~~No robots.txt~~ **Revised during implementation:** the repo's CLAUDE.md was updated to say "should not be crawled by models and other entities". `noindex` alone doesn't stop crawling, so there are three layers now: `public/robots.txt` (`Disallow: /`), the `noindex, nofollow, noarchive` meta, and an `X-Robots-Tag` header in `firebase.json` that also covers images and other non-HTML files. Accepted trade-off: crawlers that follow robots.txt never fetch the page, so they don't see the meta tag either.
- Generic `<head>`: `/wedding-dinner` loses the dinner-specific WhatsApp preview. That's acceptable because the event is past.
- Unknown paths redirect on the client to `/`. Firebase still returns 200, which is fine for a private site.

## Phase 1 — routes and move (AI)
1. `git mv`-equivalent move: `src/App.vue` content → `src/views/WeddingDinnerView.vue`, unchanged.
2. `src/App.vue` → `<template><RouterView /></template>` plus a script setup import of `RouterView` from `vue-router`.
3. `src/views/HomeView.vue`: a centered "Em construção" card in the existing palette (`main.css` vars, Bootstrap classes), pt-BR text, and a link to `/wedding-dinner`.
4. `src/router/index.ts`: export `routes`:
   - `/` → `() => import('@/views/HomeView.vue')`, `meta.title: 'Cadamuro & Payema'`
   - `/wedding-dinner` → `() => import('@/views/WeddingDinnerView.vue')`, `meta.title: 'Save the Date'`
   - `/:pathMatch(.*)*` → `redirect: '/'`
   - `router.afterEach(to => { document.title = (to.meta.title as string) ?? 'Cadamuro & Payema' })`
5. `index.html`: make title/description/og/twitter tags generic (site name, not the dinner). canonical/og:url stay at the root. Keep the og:image (couple photo). Keep `noindex, nofollow`.

## Phase 2 — tech review (AI)
1. `npm update` (within the ranges). Then `npm audit --omit=dev` must be 0 and `npm run build` must pass. Record the full-tree residue (sharp/svgo dev chain) as a finding and don't force it.
2. `main.ts`: remove the `bootstrap.bundle.min.js` import.
3. Lint: `npm i -D oxlint`, script `"lint": "oxlint"`. Fix whatever it flags.
4. Test: `npm i -D vitest`, script `"test:unit": "vitest run"`. One file `src/router/__tests__/router.spec.ts`: build `createRouter({ history: createMemoryHistory(), routes })` from the exported `routes`, push `/wedding-dinner` → `matched[0].path === '/wedding-dinner'` and the component resolves; push `/nope` → path is `/`. Nothing gets mounted, so no jsdom or test-utils. playwright covers rendering. vitest reuses `vite.config.ts` (vue plugin, `@` alias). `tsconfig.app.json` already excludes `__tests__`, so check that `tsconfig.vitest`/type-check doesn't choke. If it does, add the spec to `tsconfig.node.json` includes or a small `tsconfig.vitest.json`.
5. Lighthouse mobile, before (now, on the current build) and after: `npm run build && npx vite preview --port 4173` then `CHROME_PATH=<playwright chromium> npx lighthouse http://localhost:4173/wedding-dinner --form-factor=mobile --only-categories=performance,accessibility,best-practices --quiet --chrome-flags=--headless`. Record the scores.
6. Findings table in the design doc. Fix in minutes:
   - `.gitignore` typo `.skills-lock.json` → `skills-lock.json`
   - delete the orphan `public/images/couple-placeholder.svg` if nothing references it
   - delete the unused font vars in `main.css`
   - replace the README with 5 lines (dev/build/lint/test/deploy-by-human)

   List only, no fix: the `refences/` typo (renaming a tracked dir is the human's choice), untracked `.firebaserc`, `build:prod` mode without `.env.prod`, TS 7 waiting, no CI.

## Phase 3 — ship (Human)
Review the diff, commit and push, then `npm run build:prod` + `firebase deploy`. Check `/`, `/wedding-dinner` and a bad path on a phone, plus the WhatsApp preview. Fill in Notion "Results".

## Verification (AI, before handing over)
- `npm run type-check`, `npm run lint`, `npm run test:unit` and `npm run build` all pass. `npm audit --omit=dev` = 0.
- `vite preview` + playwright-cli at iPhone width: `/` shows "Em construção". `/wedding-dinner` looks the same as the pre-change screenshot (take it first). `/xyz` lands on `/`. Titles are correct and the console is clean (the old empty-routes warning is gone).

Out of scope: finance route/guard (rank 10), CI/alerting, prerender/per-route OG.

---

## Implementation result (2026-12-28)

All AI phases (1–2) are done. Phase 3 (commit, push, `firebase deploy`, phone + WhatsApp check, Notion) is left for the human.

### What changed
| File | Change |
|---|---|
| `src/views/WeddingDinnerView.vue` | Former `src/App.vue`, moved unchanged |
| `src/App.vue` | Only `<RouterView />` |
| `src/views/HomeView.vue` | New: "Cadamuro & Payema / Site em construção. Volte em breve!" plus a link to the invitation |
| `src/router/routes.ts` | New: route table (`/`, `/wedding-dinner`, catch-all → `/`), lazy views, `meta.title`. Split out of `index.ts` so the test can import it without `createWebHistory`, which needs `window` |
| `src/router/index.ts` | Web history + `afterEach` that sets `document.title` |
| `src/router/__tests__/router.spec.ts` | 2 tests: `/wedding-dinner` resolves to a component; an unknown path redirects to `/` |
| `index.html` | Generic title/description/og/twitter text ("Cadamuro & Payema"). robots meta now also has `noarchive` |
| `public/robots.txt` | `User-agent: *` / `Disallow: /` |
| `firebase.json` | `X-Robots-Tag: noindex, nofollow, noarchive` header on `**` |
| `src/main.ts` | Removed the `bootstrap.bundle.min.js` import (unused) |
| `src/assets/main.css` | Removed unused option A/B font and colour variables |
| `package.json` | `npm update` within the ranges; added `oxlint` and `vitest`; scripts `lint` and `test:unit` |
| `public/images/couple-placeholder.svg` | Deleted (unreferenced) |
| `.gitignore` | Fixed typo `.skills-lock.json` → `skills-lock.json` (the file is now ignored) |
| `.nvmrc` | New: pins Node `v22.22.2` (the version all checks ran on; within `engines`) |
| `README.md` | Replaced the Vite template with a short project README |

### Verification
- `npm run type-check`, `npm run lint` (oxlint: 0 warnings, 0 errors, 15 files), `npm run test:unit` (2/2) and `npm run build`: all pass.
- `npm audit --omit=dev`: **0** (it was 4: 1 critical, 3 high). Versions now: vite 8.4.6, vue 3.5.48, vue-router 5.7.7.
- playwright-cli, Chrome at 390×844 on `vite preview`:
  - `/`: home page, title "Cadamuro & Payema".
  - `/wedding-dinner`: the screenshot matches the pre-change `/` pixel for pixel, title "Save the Date". The plate-price toggle still opens and closes without the Bootstrap JS.
  - `/xyz/abc`: redirects to `/`.
  - Console: 0 errors and 0 warnings. The old empty-routes warning is gone.
  - `/robots.txt` serves the new file. Before, the SPA fallback returned `index.html` for that path.

### Bundle
| | Before | After |
|---|---|---|
| Main JS | 173.0 kB (59.8 kB gz) | 96.7 kB (37.2 kB gz) + lazy chunks of 4.1 kB (dinner) and 0.6 kB (home) |
| Main CSS | 232.5 kB | 231.1 kB |

### Lighthouse (mobile, local `vite preview`, Chrome headless)
| Page | Perf | A11y | Best pr. | SEO | FCP / LCP / TBT / CLS |
|---|---|---|---|---|---|
| Before `/` (invitation) | 95 | 89 | 100 | 61 | 1.5 s / 2.5 s / 160 ms / 0.011 |
| After `/wedding-dinner` | 98 | 89 | 100 | 69 | 1.5 s / 2.0 s / 100 ms / 0.01 |
| After `/` (home) | 98 | 90 | 100 | 66 | 1.5 s / 1.5 s / 150 ms / 0.02 |

SEO stays low on purpose: `is-crawlable` fails because of `noindex`.

### Tech review findings
| Area | Finding | Status |
|---|---|---|
| Security | 4 prod vulns (vite critical, vue / @vue/server-renderer / source-map-js high) | Fixed with `npm update`, 0 now |
| Security (dev only) | 5 remain (2 high, 3 moderate): `svgo` → `css-select` / `css-what` / `domutils`, pulled in by `vite-plugin-image-optimizer`. They only run at build time on our own SVGs. The npm "fix" is a semver-major **downgrade** | Accepted. Re-check when svgo releases a fix |
| Perf | `bootstrap.bundle` JS imported but unused | Removed (−76 kB raw JS) |
| Perf | Views are lazy-loaded | Done |
| A11y | `color-contrast`: date/time text (`--color-c-text-muted` #9c8087) and gold outline buttons (#c9a66b) on the cream background | Open. It's a palette change, so it needs a human design decision |
| A11y | `landmark-one-main`: the invitation has no `<main>` | Open. One-line fix (wrap it in `<main>`), not done because the invitation should stay "exactly as before" |
| Privacy | The site must not be crawled (CLAUDE.md) | robots.txt + meta + X-Robots-Tag header |
| Lint/tests | Only prettier before | oxlint + vitest + router test added |
| Deps | TypeScript is pinned `~6.0` (7.x available) | Wait: major bump |
| Repo | `refences/` typo dir (tracked, 4.4 MB PDF) | Open. Renaming a tracked dir is the human's call |
| Repo | `.env` is empty and gitignored (the PM thought it was tracked) | No action |
| Repo | `.firebaserc` (project `cadamuroxpayema`) is gitignored, so a fresh clone doesn't know the deploy target | Open. Commit it if wanted |
| Repo | `build:prod` uses `--mode prod` but there's no `.env.prod` | Harmless today |
| CI | No `.github/`, deploy is manual | Out of scope (later: GH Actions + alerting) |
| Hosting | Unknown paths redirect on the client, but Firebase still answers 200 (SPA rewrite) | Accepted for a private site |

### Notes for Phase 3 (human)
- `firebase.json` changed (new header). It goes out with the normal `firebase deploy`.
- WhatsApp preview: the generic title/description is expected. The og:image is still the couple photo.
- `.claude/CLAUDE.md` shows as modified in git. That was the human's edit, not part of this work.

## Production verification (2026-12-28, after the human deploy, commits `13bf42e`, `ed2de9a`)
Checked against https://cadamuroxpayema.com.br. AI checks were read-only: curl + playwright-cli (Chrome, 390×844), no firebase commands.

| Check | Result |
|---|---|
| Deployed bundle matches the local build | Yes, both are `assets/index-URWOtkLp.js` |
| `/` | 200; home page; title "Cadamuro & Payema". Screenshot is byte-identical to the local one |
| `/wedding-dinner` | 200; invitation; title "Save the Date". Screenshot is byte-identical to the pre-change `/`. Price toggle opens and closes; all images load |
| `/xyz/abc` | HTTP 200 (SPA rewrite), redirected to `/` on the client |
| `/robots.txt` | 200 `text/plain`, `User-agent: * / Disallow: /` |
| `X-Robots-Tag: noindex, nofollow, noarchive` | Present on HTML, robots.txt and images |
| `<head>` | Generic title/og, robots `noindex, nofollow, noarchive` |
| Deleted `couple-placeholder.svg` | No longer served (falls back to index.html) |
| Browser console | 0 errors, 0 warnings |

Still for the human: open it on a real phone, check the WhatsApp preview, fill in Notion "Results".
