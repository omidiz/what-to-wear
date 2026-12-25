# Wear

A web app that draws today's outfit from your own wardrobe and the live weather in your place.

Live at https://mywear.pages.dev/

- No account needed: pick the women's, men's or children's wardrobe and it dresses you. A free account keeps the wardrobe on every device.
- Seventeen 3D characters: pick one and it stands under the sky in the outfit for the day, for the cold, a cool, mild or hot day, or rain. Drag to turn it. Beside it are its clothes with their hours, and what else to take. "My clothes" shows your own wardrobe on the rail.
- Type a city, province or country, or tap the location icon. A switch shows the whole day, the morning, the afternoon and the evening.
- Each of 15 kinds of garment has 5 designs per wardrobe. Tap one on the rail to swap it, or add a photo of your own: the browser cuts out a plain background and hangs it up (needs an account, 20 photos each).
- Dressing for work, sport or going out keeps its own choices.
- "I get cold easily" or "I'm always warm" shifts every outfit. Modest clothes cover arms and legs, with tunics and headscarves for women.
- Week and trips: the outfits of the next 7 days, and a packing list for a place and dates up to 16 days ahead.
- A morning message with today's outfit. On an iPhone or iPad it works once the site is on the Home Screen.
- Share saves or sends the outfit as a picture, without the place.
- The background is the sky outside, by day or by night: sun, moon, stars, drifting clouds, fog, rain, snow or lightning. Add `?sky=95` to the address to see the one for a [weather code](https://open-meteo.com/en/docs#weather_variable_documentation) (0, 2, 3, 45, 51, 63, 65, 75, 95).
- English and Persian (فارسی), right to left. It follows the language of the browser, can be switched on the first screen and in the profile, and https://mywear.pages.dev/fa opens it in Persian.

## How it is made

| Part | Where |
|---|---|
| Hosting, HTTPS | Cloudflare Workers, at a `pages.dev` address |
| Frontend | `public/`, plain HTML, CSS and JavaScript with no build step: `app.js`, `outfit.js` (what to wear in which weather, also used by `sw.js` for the morning message), `clothes.js` (the designs), `clothes/` (their pictures), `people.js` (what each character wears and which outfit suits the plan of the day), `people/` (their pictures), `sky.js` (background), `fa.js` (Persian texts) |
| Backend | `src/worker.js`, under `/api/` |
| Database | Cloudflare D1, tables in `migrations/` |
| Address | `address`, a Cloudflare Pages project. It serves the files of `public/` itself, which is free and has no daily limit, and hands only `/api/*` and the short links `/fa` and `/en` to the Worker. `npm run files` publishes the files, `npm run deploy` everything |
| Old addresses | The Worker's own address, wear.hosseinomidi-cv.workers.dev, and `old-address`, what-to-wear.hosseinomidi-cv.workers.dev, send visitors to the new one, and `index.html` and `sw.js` in the root those of the GitHub Pages address |

The browser turns the password into a key (PBKDF2, 600,000 rounds) and sends only the key. The server keeps a salted hash of it, made with the secret `PEPPER`. Sessions are HttpOnly cookies, kept as hashes. Repeated tries are limited. The database has the name, the email, those hashes, the settings, the chosen designs and the photos of clothes (350 MB for everyone together, so that it stays within the free 500 MB). The place and the forecast stay in the browser.

Questions and suggestions from the profile go into the table `messages`, with the name and email address of those who have an account. Read them in the Cloudflare dashboard under D1, or with `npx wrangler d1 execute what-to-wear --remote --command "SELECT * FROM messages ORDER BY id DESC LIMIT 50"`.

Every five minutes the Worker sends the morning messages that are due, 40 at a time. They are empty: `sw.js` gets the weather and puts the outfit together on the device.

A forgotten password needs the recovery code shown at sign-up. The Worker can also email a code, but that is off until a domain is set up: take one into [Cloudflare Email Service](https://developers.cloudflare.com/email-service/) (sending to anyone needs the Workers Paid plan), then add the `send_email` binding `EMAIL` and the variable `MAIL_FROM` in `wrangler.jsonc`. Addresses are not verified.

## Work on it

```bash
npm install
npm run dev
npm test
```

`npm test` checks how the forecasts are read, the outfits of the characters, and the API of the running copy on port 8787. To publish, with a Cloudflare login: `npm run deploy`. A new Cloudflare account also needs its own address in `HOME` (`src/worker.js`), its own D1 database (put its id in `wrangler.jsonc`), `npx wrangler d1 migrations apply what-to-wear --remote`, `npx wrangler secret put PEPPER` (any long random text) and `npx wrangler secret put VAPID` (a P-256 private key as JWK, for the morning messages).

The pictures of the clothes are made by the programs in `drawings/` (Python with NumPy, SciPy and Pillow): each garment is a set of shapes with a fabric, folds and seams, lit by one lamp. To draw some again:

```bash
cd drawings
OUT=/tmp/clothes python render.py coat jeans   # designs of render.py, kids.py and more.py
python export.py /tmp/clothes ../public/clothes
python clouds.py ../public                      # the clouds of the background, sky-*.webp
```

## Characters

There are seventeen, rendered beforehand from 3D models made with Blender. Each has an outfit of its own for five kinds of weather:

- `public/people/<name>-<weather>.webp` is the front, `-turn.webp` the 11 other sides in one row, `-depth.webp` how far every point stands out, and `small/` is for choosing. `PEOPLE` in `public/people.js` names what they wear, `PLACES` says where the figure stands in each picture.
- **Turning.** `spinner` in `public/doll.js` turns the two nearest pictures in space with the help of their depth and blends them, with WebGL. Without WebGL it shows the nearest picture.
- **Dressing.** `public/people/layers/<name>/<shape>.webp` has every shape of clothing on every character, in grey and from 12 sides, with its depth and with masks for stripes, checks, dots and so on. Its own clothes are there as they are, as `<weather><part>.webp`. `stack` and `paint` in `public/doll.js` color them and lay them over each other. `SHAPES` there gives the shape and the color of each design of the wardrobe, `CUT` in `public/people.js` those of the characters' own clothes. `public/boxes.js` says where each layer stands.
- **Outfits put together by the visitor** are kept as the choice `look.<name>.<weather>`, as `kind:design|kind:design`. Empty means the original one.
- **The characters' clothes** hang in the wardrobe too, as `public/clothes/<name><weather><kind>.webp`. Their pictures without the hook are in `public/people/clothes/`.

`test/people.mjs` checks that every thing of every plan is either worn or listed, that every picture is there, and that nobody ends up without a top or trousers whatever is changed.

`characters/to-use` is the place for the pictures the characters are made from, `characters/saved` keeps earlier sets that may be used later.

## Services, all without a key

- Weather: [Open-Meteo](https://open-meteo.com/), with [MET Norway](https://www.met.no/en) as the second source, both CC BY 4.0. Open-Meteo's free service is for non-commercial use.
- Places: `places.json` has the countries, provinces and larger cities, and `places-alphabets.json` their names in other alphabets, both made from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Open-Meteo adds the smaller towns. [BigDataCloud](https://www.bigdatacloud.com/) names the current location.
- Visits: [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/), without cookies. The token in `index.html`, `privacy.html` and `404.html` belongs to mywear.pages.dev: in a copy of your own, put yours there or take the line out.

The typeface is [Playpen Sans](https://github.com/TypeTogether/Playpen-Sans), with its Arabic letters for Persian, under the SIL Open Font License. The files here are smaller cuts of it: weights 500 to 700, without the alternating letter shapes, with the plain round «ه», and with a ring for the Persian zero, which is a dot in the original.
