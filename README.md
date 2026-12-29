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

## Working on the portfolio

- The home page uses `2d/main.js` for startup, `2d/scripts` for section interactions and `2d/giveaway` for Portfolio Quest.
- In `src/components/3d`, edit the streets and scenery under `world`, people and dialogue under `characters`, and room views under `interiors`. The camera follows the driver in `App.tsx`. Resolution and depth effects live under `rendering`.
- On foot, tap a nearby resident or press T. Wave back or visit their stop. Escape ends the conversation. C cycles through follow, close and overhead views.
- Smaller screens, touch devices and devices with four or fewer logical cores use smaller shadow maps and omit depth blur. On larger devices close views and conversations use background blur while the frame budget allows.

## Spotify playlists on the 2D home page

Set `NEXT_PUBLIC_SPOTIFY_CLIENT_ID` to the app's public ID before building. Leave client secrets out of browser variables. This widget uses authorization code with PKCE and stores tokens in the current browser tab.

In the [Spotify Dashboard](https://developer.spotify.com/dashboard), register the callback for each origin you use.

- Production uses `https://kehad.netlify.app/spotify/callback`.
- For local development, register `http://127.0.0.1:3000/spotify/callback` and open `http://127.0.0.1:3000/`. Use a loopback IP instead of localhost.
- Other deployments use their own HTTPS origin and `/spotify/callback`. For an existing app registered with a home page callback, set `NEXT_PUBLIC_SPOTIFY_REDIRECT_URI` to that exact same-origin URL. Rebuild after changing public variables.

Spotify controls who can use an app through its [access tier](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers). Check User Management if a signed-in account receives a 403.
Run `node scripts/check-spotify.mjs` for offline tests. For a live check, open Spotify Playlists, connect an eligible account, choose a playlist, and disconnect.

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
- Nigerian mobile numbers can use the local format. International numbers need a country code. There is no SMS verification. Verify the winning number and reference before awarding a prize.
- A finish saves both the winner and the notification in one SQLite transaction. The winner sees their rank and reference. They never have to open WhatsApp.
- Use one Node deployment with a persistent, private, writable disk. Set `GIVEAWAY_DB` to a persistent file outside the public directory. The default is `.data/giveaway.sqlite`. Ephemeral storage or replicas with separate files cannot maintain a single winners list.
- On the server, run `node --env-file-if-exists=.env.local scripts/giveaway-winners.mjs` in a private terminal to check ranks, phone numbers, reference codes and UTC finish times. Keep these records private and delete them when prize fulfillment is complete. For a new giveaway, configure a new database path and restart the site.
- After `npm run build`, run `node scripts/check-giveaway.mjs` for a concurrency test with a temporary database and synthetic entries.

## Automatic WhatsApp alerts

Use a WhatsApp Business Cloud API sender separate from the receiving account (+2347089336246).
Create an approved template with three positional body parameters in this order, for example
"Portfolio Quest winner {{1}} registered {{2}}. Reference {{3}}." The values are rank, international phone number and reference.

Configure the following **server-only** values in your deployment or local `.env.local`, then restart Next.js.

- `WHATSAPP_PHONE_NUMBER_ID` is the business sender's numeric ID.
- `WHATSAPP_ACCESS_TOKEN` is the sender's token with messaging permission.
- `WHATSAPP_WINNER_TEMPLATE` is the approved template name.
- Match `WHATSAPP_TEMPLATE_LANGUAGE` to the approved locale and `WHATSAPP_GRAPH_VERSION` to your Graph API version. Defaults are in `.env.example`.

The worker runs after the response, retries with backoff on an always-on server and resumes on the first giveaway request after a restart. Without credentials the records stay pending. Check the private winners command for status. Accepted means the API returned a message ID, not a delivery receipt. An ambiguous timeout can cause a repeated alert. Match by reference. Old wins from before this feature are not queued retroactively.

Run `node --experimental-strip-types scripts/check-notifications.mjs` for an offline simulation of transient failure and retry. It never contacts WhatsApp.
