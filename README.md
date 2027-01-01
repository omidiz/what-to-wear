# Wear

**What should you wear today?** Wear reads the live weather where you are and dresses a 3D character for it, hour by hour.

**[Open the app: mywear.pages.dev](https://mywear.pages.dev/)** · [نسخهٔ فارسی](https://mywear.pages.dev/fa) · free, no account needed

![Wear on a computer and a phone: one character in a red coat and scarf in a snowy park, another in a tank top and shorts on the beach](docs/images/hero.webp)

A full-stack web app: an installable frontend in plain JavaScript with its own WebGL viewer, and a serverless API with accounts on Cloudflare Workers and D1. No framework, no build step, no runtime dependencies.

## What it does

<table>
<tr>
<td width="50%"><img src="docs/images/turn.webp" alt="A character turning all the way round"></td>
<td width="50%" valign="top">
<h3>A character for the weather</h3>
<p>Twenty-two characters to choose from, each with an outfit for cold, cool, mild, hot and rainy days. Drag one to see it from every side.</p>
<p>Next to it are its clothes, with the hours you need them, and what else to take along.</p>
<p>It stands in a place that fits the weather: a rainy street, a snowy park, a beach or a cosy room. Or under the sky outside: sun, moon, clouds, fog, rain, snow or lightning.</p>
</td>
</tr>
</table>

| Start with a character | Tap your city |
|---|---|
| ![The start: a character under an umbrella on a bright yellow page](docs/images/start.webp) | ![A map with cities, and a character next to it](docs/images/map.webp) |
| Pick who you are today, and see everyone in rain, snow, sun and wind. | The map opens near you, without asking for your location. |

| Change any item | Or use your own wardrobe |
|---|---|
| ![The dressing room: raincoats to drag onto a character](docs/images/change-clothes.webp) | ![Clothes on a rail under a blue sky](docs/images/wardrobe.webp) |
| Drag any garment onto any character, from over 500 designs, or put on a whole look at once. | Women's, men's and children's clothes, for every day, work, sport or going out. Photos of your own clothes can hang there too, and your tops and coats can be worn. |

| Plan ahead | English and Persian, on any screen |
|---|---|
| ![The outfits of the next seven days](docs/images/week.webp) | ![Three phones, the middle one in Persian](docs/images/phones.webp) |
| Outfits for the next 7 days, and a packing list for a trip up to 16 days ahead. | The Persian version runs right to left, with its own digits and typeface. |

It also has:

- Explore, where people post their looks for a day, for everyone or for their city
- a morning message with the outfit of the day
- settings for people who are always cold or always warm, and for modest clothes
- a picture of the outfit to share, without your location
- an installable app that opens without a connection

## How it works

```mermaid
flowchart LR
  B["Browser<br>app, WebGL viewer, service worker"]
  P["Cloudflare Pages<br>static files"]
  W["Cloudflare Worker<br>API, scheduled messages"]
  D[("D1 database")]
  O["Open-Meteo, MET Norway<br>forecasts"]
  B -->|"pages and pictures"| P
  B -->|"/api/*"| P
  P -->|"service binding"| W
  W --> D
  B -->|"weather"| O
  W -.->|"empty push message"| B
```

Some parts worth a look:

- **3D without 3D models in the browser.** Each character is 12 pictures with depth. A small WebGL shader moves the two nearest ones in space and blends them, so turning is smooth on a phone. See [`public/doll.js`](public/doll.js).
- **Dressing up.** Garments are grey layers with depth, colored and stacked on a canvas. One set of layers per character is enough for every design.
- **Choosing the outfit.** One set of rules turns the forecast into garments with hours, for the page and for the morning message. See [`public/outfit.js`](public/outfit.js).
- **Accounts.** The password never leaves the browser, only a key made from it (PBKDF2, 600,000 rounds). The server keeps a keyed hash. Sessions are HttpOnly cookies and repeated tries are limited. See [`src/worker.js`](src/worker.js).
- **Privacy.** The server never gets the place you chose or its forecast. For looks from your city it only gets the city you pick. The morning message is sent empty, and the device fills it in.
- **Keeps working.** A second weather service steps in when the first does not answer.

More in [Architecture](docs/architecture.md) and [Characters and clothes](docs/characters.md).

| Part | Made with |
|---|---|
| Frontend | HTML, CSS, JavaScript, WebGL, Canvas, Service Worker, Web Push |
| Backend | Cloudflare Workers, D1 (SQLite), Cron Triggers, Cloudflare Pages |
| Pictures | Blender for the characters; Python with NumPy, SciPy and Pillow for the clothes |
| Tests | Node.js |

## Run it

You need [Node.js](https://nodejs.org/) 22.19 or later.

```bash
git clone --depth 1 https://github.com/omidiz/what-to-wear.git
cd what-to-wear
npm install
npm run dev
```

Then open http://localhost:8787. With it running, `npm test` in a second terminal checks:

- how forecasts are read
- the outfits of every character in 144,000 combinations of weather, and thousands of random changes of clothes
- the list of 13,500 cities, and which ones are suggested near a place
- the API, with about 300 checks: accounts, sessions, limits, uploads, posts, and who may see what

[Development](docs/development.md) has the rest: publishing, a copy of your own, and drawing new clothes.

## What is where

| Folder | What it holds |
|---|---|
| [`public/`](public) | The app: pages, scripts, styles and pictures |
| [`src/`](src) | The API, a Cloudflare Worker |
| [`migrations/`](migrations) | The tables of the database |
| [`test/`](test) | The tests |
| [`drawings/`](drawings) | The Python programs that draw the clothes and clouds |
| [`deploy/`](deploy) | The Pages project behind mywear.pages.dev, and the redirect from an earlier address |
| [`docs/`](docs) | How it is made, and the pictures of this page |
| [`characters/`](characters) | Reference pictures and earlier characters. The app does not use them |

`index.html`, `sw.js` and `.nojekyll` in the main folder send visitors of the old GitHub Pages address to the new one.

## Credits

- Weather by [Open-Meteo](https://open-meteo.com/) and [MET Norway](https://www.met.no/en), both CC BY 4.0
- Places from [Natural Earth](https://www.naturalearthdata.com/) and [Open-Meteo](https://open-meteo.com/en/docs/geocoding-api), current location named by [BigDataCloud](https://www.bigdatacloud.com/), cities in Explore from [GeoNames](https://www.geonames.org/), CC BY 4.0
- Typeface: [Playpen Sans](https://github.com/TypeTogether/Playpen-Sans), SIL Open Font License
- The characters were modeled in 3D after reference pictures. The rights to those designs stay with their owners.
