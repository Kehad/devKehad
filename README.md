# Kehad portfolio

Use Node 22.13+ for the SQLite-backed giveaway. Run `npm ci` and `npm run dev` from this directory. Use the local URL printed by Next.js.
For a production check, run `npm run build`, `npm run check:routes`, then `npm start`.

| Path | Entry point | Styles |
| --- | --- | --- |
| `/` | `src/app/(2d)/page.tsx` | `src/components/2d/scss/main.scss` |
| `/3d` | `src/app/3d/page.tsx` | `src/components/3d/index.css` |

Each route has its own root layout. Keep the plain anchors between the two experiences so
switching unloads the current document, including GSAP and Lenis listeners or WebGL resources.
The 2D markup renders on the server. Its interactions start after hydration.
The 3D route loads React Three Fiber in the browser using `next/dynamic`.
Tailwind scans only the 3D tree. The 2D design tokens stay in Sass.
Both views reference the same images under `public/projects`.

Edit the combined app under `src`. The original Vite folders are independent snapshots
and are unnecessary for building or deploying this app.

## Optional Spotify setup

Copy `.env.example` to `.env.local` if needed. Supply the public client ID and register the
exact home URL (including the trailing slash) as a redirect URI for the Spotify app.
The browser uses PKCE. Keep client secrets out of public environment variables.

## Mobile 3D benchmark

Run a production build, start it with `npm start -- -p 3197`, then run
`node scripts/mobile-benchmark.mjs 3197 local` in a second terminal. Use Node 22+
and set `CHROME_PATH` if Chrome is outside its default Windows installation path.
The script uses a fresh Chrome profile, a 390 × 844 viewport at 2× device scale,
4× CPU slowdown, 150 ms latency and 1.6 Mbps down / 750 kbps up. It saves metrics to
`.bench/local.json`. Scene readiness measures the first frame signal. The movement
rate samples browser animation callbacks for eight seconds after choosing the explorer.
Repeat on an idle machine and check on real phones for GPU and thermal behavior.

## Skills and giveaway

- The keyboard at `/#skills` uses the device's English speech synthesis. The speaker key mutes speech and clicks. Enter opens Projects.
- At `/#giveaway` the server checks all three games when someone presses Finish quest. Each attempt lasts 30 minutes. The first five correct finishes win in database submission order. Each normalized number and winning browser session gets at most one place.
- Nigerian mobile numbers can use the local format. International numbers need a country code. There is no SMS verification. Check the WhatsApp sender against the winning number and code before awarding a prize.
- The winner opens a prefilled message and presses Send in WhatsApp. The server records the win even if they leave before sending. That browser can reopen its link for seven days if cookies are retained.
- Use one Node deployment with a persistent, private, writable disk. Set `GIVEAWAY_DB` to a persistent file outside the public directory. The default is `.data/giveaway.sqlite`. Ephemeral storage or replicas with separate files cannot maintain a single winners list.
- On the server, run `node --env-file-if-exists=.env.local scripts/giveaway-winners.mjs` in a private terminal to check ranks, phone numbers, reference codes and UTC finish times. Keep these records private and delete them when prize fulfillment is complete. For a new giveaway, configure a new database path and restart the site.
- After `npm run build`, run `node scripts/check-giveaway.mjs` for a concurrency test with a temporary database and synthetic entries.
