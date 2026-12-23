# Wear

A web app that draws today's outfit from your own wardrobe and the live weather in your place.

Live at https://mywear.pages.dev/

- Create an account with your name, choose the women's or the men's wardrobe, then one of 5 designs for each of 15 kinds of garment. The app dresses you in those. Both wardrobes keep their choices.
- Type a city, province or country, or tap the location icon. A switch shows the whole day, the morning, the afternoon and the evening.
- The background is the weather: sun, moon, clouds, fog, rain, snow or lightning. Add `?sky=95` to the address to see the one for a [weather code](https://open-meteo.com/en/docs#weather_variable_documentation) (0, 2, 3, 45, 51, 63, 65, 75, 95).
- °C °F at the top changes the temperature unit. The profile icon opens your wardrobe, your clothes, your name, log out, account deletion and the credits of the weather and place services.

- English and Persian (فارسی), right to left. It follows the language of the browser, can be switched at login and in the profile, and https://mywear.pages.dev/fa opens it in Persian.

## How it is made

| Part | Where |
|---|---|
| Hosting, HTTPS | Cloudflare Workers, at a `pages.dev` address |
| Frontend | `public/`, plain HTML, CSS and JavaScript with no build step: `app.js`, `clothes.js` (the designs), `clothes/` (their pictures), `sky.js` (background), `fa.js` (Persian texts) |
| Backend | `src/worker.js`, under `/api/` |
| Database | Cloudflare D1, tables in `migrations/` |
| Address | `address`, a Cloudflare Pages project that hands every request to the Worker. It changes only if the address does: `cd address && npx wrangler pages deploy` |
| Old addresses | The Worker's own address, wear.hosseinomidi-cv.workers.dev, and `old-address`, what-to-wear.hosseinomidi-cv.workers.dev, send visitors to the new one, and `index.html` and `sw.js` in the root those of the GitHub Pages address |

The browser turns the password into a key (PBKDF2, 600,000 rounds) and sends only the key. The server keeps a salted hash of it, made with the secret `PEPPER`. Sessions are HttpOnly cookies, kept as hashes. Repeated tries are limited. The database has the name, the email, those hashes, the wardrobe in use and the chosen designs. The place and the forecast stay in the browser.

There is no email service, so addresses are not verified, and a forgotten password needs the recovery code shown at sign-up.

## Work on it

```bash
npm install
npm run dev
npm test
```

`npm test` checks the API of the running copy on port 8787. To publish, with a Cloudflare login: `npm run deploy`. A new Cloudflare account also needs its own address in `HOME` (`src/worker.js`), its own D1 database (put its id in `wrangler.jsonc`) and `npx wrangler secret put PEPPER`.

The pictures of the clothes are made by the programs in `drawings/` (Python with NumPy, SciPy and Pillow): each garment is a set of shapes with a fabric, folds and seams, lit by one lamp. To draw some again:

```bash
cd drawings
OUT=/tmp/clothes python render.py coat jeans
python export.py /tmp/clothes ../public/clothes
```

## Services, all without a key

- Weather: [Open-Meteo](https://open-meteo.com/), with [MET Norway](https://www.met.no/en) as the second source, both CC BY 4.0. Open-Meteo's free service is for non-commercial use.
- Places: `places.json` has the countries, provinces and larger cities, and `places-alphabets.json` their names in other alphabets, both made from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Open-Meteo adds the smaller towns. [BigDataCloud](https://www.bigdatacloud.com/) names the current location.

The typefaces are [Albert Sans](https://github.com/usted/Albert-Sans) and, for Persian, [Vazirmatn](https://github.com/rastikerdar/vazirmatn), both under the SIL Open Font License.
