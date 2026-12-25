<div align="center">

<h1>Your Turn!</h1>

<strong>Less reading. More playing.</strong>

<p>Find one of 100 tabletop games, read three sentences and see how to take your first turn.</p>

<a href="https://yourturn.danbanfield.co.uk/"><img alt="Open the live site" src="https://img.shields.io/badge/Play-Your%20Turn!-ffda48?style=for-the-badge&amp;labelColor=192437"></a>
<a href="https://astro.build/"><img alt="Astro" src="https://img.shields.io/badge/Astro-192437?style=for-the-badge&amp;logo=astro"></a>
<a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3666dc?style=for-the-badge"></a>
<a href="https://pages.cloudflare.com/"><img alt="Cloudflare Pages" src="https://img.shields.io/badge/Cloudflare%20Pages-f54c37?style=for-the-badge"></a>

<a href="https://yourturn.danbanfield.co.uk/"><img src="docs/media/home.png" width="100%" alt="Your Turn homepage with a search box, five game categories and illustrated popular games"></a>

</div>

## Why we built Your Turn!

Everyone has picked a piece and the board is on the table. One person is still reading the rules aloud. Halfway through the scoring section, someone asks, "What do I actually do on my turn?"

Your Turn! gives the person holding the phone a short explanation to read aloud. The group can start setting up while a new player looks through an example move. If a rule comes into question later, the guide names the edition and links to its sources.

## From a game box to a first move

### 1. Find the name you know

Press `/` or tap the search box. Try **Clue** and the site finds **Cluedo**, its UK title. Partial names and misspellings work too. Use the arrow keys and Enter to open a result. If the game is missing, the site suggests alternatives and offers a web search for the official rules.

![Searching for Clue returns Cluedo in the Family category](docs/media/search.png)

### 2. Try a turn together

Open [Cluedo](https://yourturn.danbanfield.co.uk/games/cluedo/) and read the objective. Expand **Your first turn** to see what to say when you enter the Kitchen. Leave scoring and tricky rules folded away until you need them.

![Cluedo guide with a sample suggestion in the Kitchen under Your first turn](docs/media/guide.png)

Use **Share** to send the guide to everyone at the table. The site opens your device’s share sheet or offers the link to copy. Open a guide online before taking it somewhere with patchy reception.

## Under the hood

![Game records pass through Astro validation and static generation to Cloudflare Pages. The browser searches locally and caches visited guides.](docs/media/architecture.png)

1. **One file per game.** [The data loader](src/lib/data.ts) reads the JSON catalogue at build time. [Astro’s game route](src/pages/games/%5Bslug%5D.astro) uses each filename for a permanent URL. The build produces 100 guide pages and one homepage.
2. **Search stays on the device.** The [homepage](src/pages/index.astro) gets names, aliases and display metadata. The full instructions live on individual pages. [Search](src/lib/search.ts) ranks exact matches ahead of prefixes, substrings and fuzzy matches from Fuse.js.
3. **A shared link can be the first visit.** The [layout](src/components/Layout.astro) waits for page resources and fonts to load, then tells the [service worker](public/sw.js) which assets to cache. This covers a visitor who lands directly on a guide. The browser can evict cached pages. Local storage keeps the four most recent game slugs.
4. **Checks cover content and navigation.** Three [Node tests](tests/catalog.test.ts) cover catalogue integrity, guide structure and search. The [Chromium suite](tests/browser.mjs) checks every guide URL and heading, responsive layouts, keyboard navigation, sharing and offline reloads.

## Quick start

Use Node.js 24 and npm. Repository access is required to clone the project.

```sh
git clone https://github.com/Dan-Banfield/Your-Turn.git
cd Your-Turn
npm ci
npm run dev
```

Open the local URL printed by Astro.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Check guide data and search |
| `npm run check` | Type-check Astro and TypeScript |
| `npm run build` | Run validation and generate `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run test:browser` | Test the running preview with Playwright |

For browser tests, run `npx playwright install chromium` once, then start the preview and run the tests in a second terminal. Set `CHROMIUM_PATH` to use a system Chromium and `BASE_URL` to change the default `http://localhost:4321`.


## Add a game

1. Copy `src/games/uno.json` to a new lowercase, hyphen-separated filename. The filename becomes the URL slug. Avoid renaming a published file because shared links use that slug.
2. Fill out every field. Use one of `family`, `card`, `party`, `strategy` or `two-player`. Record regional names in `aliases`, player counts and minutes as strings without units, and minimum age as a number. Set `adult` for mature content.
3. Write three original sentences of at most 60 words in total. Cover the main action and win condition. Include a specific opening move, setup quantities, common mistakes and scoring. Identify the edition and distinguish house rules.
4. Check the guide against the matching rules. Include a descriptive title and HTTPS link for each reference. Prefer the publisher's rulebook. The catalogue also uses third-party rulebook mirrors and traditional-game references such as Pagat. The `verified` field records an editorial rules check. Set it to false while review is outstanding. Automated tests check structure and URL format. Reviewers still need to check the rules and open each source.
5. Run the tests and build, then visit the new URL and test aliases. Astro picks up the JSON automatically. The optional featured list and illustrations are managed in `src/lib/catalog.ts` and `public/art/`.

For a live usability check, ask someone unfamiliar with the title to read only the overview for 30 seconds, then explain what they would do on a turn and how to win. Revise the summary if either answer is unclear.

## Hosting

Cloudflare Pages builds `main` with `npm run build` and publishes `dist/` at [yourturn.danbanfield.co.uk](https://yourturn.danbanfield.co.uk/). The production build uses `NODE_VERSION=24`. Publishing a guide takes a new build. The site needs no runtime secrets, database or server functions.

## Repository layout

```text
docs/media/      Screenshots and architecture diagram
public/          Original SVG artwork and service worker
src/components/  Shared layout and icons
src/games/       Game records and rule sources
src/lib/         Catalogue types, data loading and search
src/pages/       Homepage and game routes
src/styles/      Shared colours, typography and layout
tests/           Catalogue and browser checks
```

## Credits

[Dan Banfield](https://github.com/Dan-Banfield) built Your Turn! with assistance from OpenAI Codex. The site bundles Caprasimo and DM Sans through [Fontsource](https://fontsource.org/). Each guide credits its rules sources under **Full rules**.
