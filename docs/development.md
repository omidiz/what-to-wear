# Development

[Back to the README](../README.md)

## Run and test

```bash
npm install
npm run dev
```

`npm run dev` makes a local database and starts everything on http://localhost:8787. Then, in a second terminal:

```bash
npm test
```

| Test | What it checks |
|---|---|
| `test/weather.mjs` | How the forecasts are read |
| `test/people.mjs` | The outfits of the characters |
| `test/places.mjs` | Which place is behind the character in which weather |
| `test/cities.mjs` | The list of cities, and which ones are suggested near a place |
| `test/api.mjs` | The API of the running copy: accounts and clothes |
| `test/social.mjs` | The API for Explore: posts, likes, following, blocking, reports and the owner |
| `test/pack.mjs` | The files of the characters |
| `test/themes.mjs` | The themes of the day |

The local copy has no check against robots, and the account `owner@example.com` is its owner.

The API limits repeated tries, so a second run of the API test within an hour can fail. For a fresh local database, stop the app, delete the folder `.wrangler` and start again.

## Publish

With a Cloudflare login:

| Command | What it publishes |
|---|---|
| `npm run deploy` | Everything: the database, the Worker and the files |
| `npm run files` | Only the files of `public/` |

## A copy of your own

A new Cloudflare account needs:

1. Its own address in `HOME` (`src/worker.js`).
2. Its own D1 database, with its id in `wrangler.jsonc`.
3. The tables: `npx wrangler d1 migrations apply what-to-wear --remote`
4. A secret for the password hashes, any long random text: `npx wrangler secret put PEPPER`
5. A key for the morning messages, a P-256 private key as JWK: `npx wrangler secret put VAPID`
6. For Explore, a [Turnstile](https://developers.cloudflare.com/turnstile/) widget for the address: its secret with `npx wrangler secret put TURNSTILE`, and its public key as the variable `TURNSTILE_KEY`.
7. The owner, who sees the reports: the id of an account (`SELECT id FROM users WHERE email = '...'`), with `npx wrangler secret put OWNER`.
8. Its own Cloudflare Web Analytics token in `index.html`, `privacy.html` and `404.html` in `public/`, or none.

## Codes by email

To send codes for a new password by email:

1. Take a domain into [Cloudflare Email Service](https://developers.cloudflare.com/email-service/). Sending to anyone needs the Workers Paid plan.
2. Add the `send_email` binding `EMAIL` and the variable `MAIL_FROM` in `wrangler.jsonc`.

## Logs

The Worker logs its errors, not the single requests, so that no address with a city in it is kept (`observability` in `wrangler.jsonc`). To see them: Cloudflare dashboard, Workers, `wear`, Observability.

## Read the messages of visitors

In the Cloudflare dashboard under D1, or:

```bash
npx wrangler d1 execute what-to-wear --remote --command "SELECT * FROM messages ORDER BY id DESC LIMIT 50"
```

## The list of cities

"My city" in Explore uses the cities of [GeoNames](https://www.geonames.org/) with 30,000 people or more. To make the list again, download [cities15000.zip](https://download.geonames.org/export/dump/cities15000.zip) and [alternateNamesV2.zip](https://download.geonames.org/export/dump/alternateNamesV2.zip), unpack both into one folder, and run:

```bash
node tools/cities.mjs path/to/folder
node test/cities.mjs
```

`tools/cities-names.json` holds what was corrected by hand, above all Persian names. The numbers of the cities come from GeoNames and stay the same.

## Draw clothes

The programs in `drawings/` need Python with NumPy, SciPy and Pillow.

```bash
cd drawings
OUT=/tmp/clothes python render.py coat jeans   # designs of tops.py, legs.py, small.py, kids.py and more.py
python export.py /tmp/clothes ../public/clothes
python clouds.py ../public                      # the clouds of the background, sky-*.webp
```

## Typeface

The app uses smaller cuts of [Playpen Sans](https://github.com/TypeTogether/Playpen-Sans): weights 500 to 700, without the alternating letter shapes, with the plain round «ه», and with a ring for the Persian zero, which is a dot in the original.
