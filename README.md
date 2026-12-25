# Your Turn!

A mobile-first, English-language quick start for 100 tabletop games. Each link under `/games/<slug>/` opens a three-sentence overview, setup, example turn, tricky rules, scoring and source links.

## Local development

Use Node.js 24 and npm. Install with `npm ci` and start Astro with `npm run dev`.

| Command | Purpose |
| --- | --- |
| `npm test` | Check guide data, category coverage, search ranking and aliases |
| `npm run check` | Type-check the Astro templates and TypeScript |
| `npm run build` | Run validation and generate the static site in `dist/` |
| `npm run preview` | Serve the production build on localhost |
| `npm run test:browser` | Exercise the production preview in Chromium |

For browser tests, run `npx playwright install chromium` once, then start the preview and run the tests in a second terminal. Set `CHROMIUM_PATH` to use a system Chromium and `BASE_URL` to change the default `http://localhost:4321`.

The service worker runs on production builds over HTTPS or localhost. Open a guide online before trying it offline. The browser may evict stored data or block it in private mode. A guide opened from a direct link can be reloaded offline even if the homepage hasn't been visited. The four most recent slugs live in local storage. Sharing uses the device share sheet where supported, with a copy-link fallback.

## Add a game

1. Copy `src/games/uno.json` to a new lowercase, hyphen-separated filename. The filename becomes the URL slug. Avoid renaming a published file because shared links use that slug.
2. Fill out every field. Use one of `family`, `card`, `party`, `strategy` or `two-player`. Record regional names in `aliases`, player counts and minutes as strings without units, and minimum age as a number. Set `adult` for mature content.
3. Write three original sentences of at most 60 words in total. Cover the main action and win condition. Include a specific opening move, setup quantities, common mistakes and scoring. Identify the edition and distinguish house rules.
4. Check the guide against the matching rules. Include a descriptive title and HTTPS link for each reference. Prefer the publisher's rulebook. The catalogue also uses third-party rulebook mirrors and traditional-game references such as Pagat. The `verified` field records an editorial rules check, not a publisher endorsement. Set it to false while review is outstanding. Automated tests validate structure and URLs, not the meaning of a rule or continuing availability of a source.
5. Run the tests and build, then visit the new URL and test aliases. Astro picks up the JSON automatically. The optional featured list and illustrations are managed in `src/lib/catalog.ts` and `public/art/`.

For a live usability check, ask someone unfamiliar with the title to read only the overview for 30 seconds, then explain what they would do on a turn and how to win. Revise the summary if either answer is unclear.

## Deploy to Cloudflare Pages

Connect the GitHub repository to a Pages project. Select `main` as the production branch, use the repository root, build with `npm run build` and publish `dist`. Use Node.js 24 (set `NODE_VERSION` to `24` if necessary). No adapter, Functions, environment secrets, database or external runtime API is needed. Changes to guides require a new build. Use the supplied HTTPS Pages domain or configure a custom domain separately.

The search index contains display metadata and aliases only. Fuse.js runs locally. DM Sans and Caprasimo are bundled through Fontsource. The illustrations are original SVGs. External rules and web searches open only when a visitor follows a link. No analytics or accounts.
