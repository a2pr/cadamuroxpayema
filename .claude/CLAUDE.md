## Project
This is a wedding party invitation, the idea is to generate a single page application that can be deliver to less than 15 people. This is personal project only access will be those people, it should not crawl by models and other entities, keep it as close to the internet as possible. 

## Target viewports
Main concern is to deliver this project to mobile devices, thats the main concern we can use bootstrap 5 as a template for components. Desktop is secondary but if we can leverage boostrap components perfect

## Git
Only humans can make commits/merge/push to repository, fetch and read are permitted. 

## Deployment 
Only humans can make deployment using firebase. By no means firebase commands should be use, only read

## Plans
ALl plans and designs  should be save at /design folder with name as *-{date}.md in markdown format
If implement then implementation result should be added into the file

## Browser interaction
For any browser interaction use playwright-cli instead of claude-chrome plugin

## Language for text
design and plans should be in English 
Text for user should be in Brazilian portuguese

## Commands
`nvm use` - Node pinned in .nvmrc
`npm run build` / `type-check` / `lint` (oxlint) / `test:unit` (vitest) - all must pass before handing over
`npm audit --omit=dev` - target 0; the svgo dev chain (image optimizer) is a known, accepted leftover

## Structure
Routes: `src/router/routes.ts` (table, lazy views, `meta.title`), `src/router/index.ts` (history + title hook). Tests import `routes.ts`, because `createWebHistory` needs `window`
`/` = HomeView ("em construção"), `/wedding-dinner` = invitation, unknown paths → `/`. Content lives in `src/config/invitation.ts`
Only the Bootstrap CSS is used, no Bootstrap JS. Palette and font variables are in `src/assets/main.css` (`--color-c-*`, `--font-*-c`)

## No-crawl setup (keep all three)
`public/robots.txt` Disallow, `<meta name="robots" noindex,nofollow,noarchive>` in index.html, and the `X-Robots-Tag` header in firebase.json

## Verification
`npx vite preview --port 4173` + `playwright-cli open --browser=chrome` then `resize 390 844` (the bundled Chromium isn't installed)
Lighthouse: `CHROME_PATH=/usr/bin/google-chrome npx lighthouse <url> --form-factor=mobile --chrome-flags="--headless=new --no-sandbox"`. SEO scores low on purpose (noindex)
