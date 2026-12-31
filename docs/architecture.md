# Architecture

[Back to the README](../README.md)

## Parts

| Part | Where |
|---|---|
| Frontend | `public/`, plain HTML, CSS and JavaScript with no build step |
| Backend | `src/worker.js`, the Cloudflare Worker `wear`, under `/api/` |
| Database | Cloudflare D1, tables in `migrations/` |
| Address | `deploy/pages/`, the Cloudflare Pages project `mywear`. It serves the files of `public/` itself, which is free and has no daily limit, and hands only `/api/*` and the short links `/fa` and `/en` to the Worker |
| Old addresses | The Worker's own address and `deploy/old-address/` send visitors to the new one. `index.html` and `sw.js` in the main folder do the same for the GitHub Pages address |

## Frontend

| File in `public/` | What it does |
|---|---|
| `app/base.js` | The language, what is kept on the device, small helpers |
| `app/screen.js` | The first screen: the clothes rail, the sky and the weather |
| `app/figure.js` | The character on the screen, and turning it |
| `app/menu.js` | The line under the weather |
| `app/place.js` | The current location and the search for places |
| `app/account.js` | The server, login, new accounts, messages and the name |
| `app/wardrobe.js` | Choosing designs, the profile, how warm someone feels |
| `app/dress.js` | The dressing room: dragging clothes onto the character and off again |
| `app/week.js` | The week, and packing for a trip |
| `app/picture.js` | The outfit as a picture |
| `app/own.js` | Adding photos of one's own clothes: the preview, the points and the back |
| `app/worn.js` | One's own clothes on a character: fetched, wrapped and kept |
| `app/morning.js` | The morning message |
| `app/start.js` | Changing the language, and the start |
| `outfit.js` | What to wear in which weather. Also used by `sw.js` for the morning message |
| `people.js` | What each character wears, and which outfit suits the plan of the day |
| `doll.js`, `boxes.js` | Turning and dressing the characters |
| `wrap.js`, `wrap-work.js` | Cuts a garment out of a photo and lays it around a character. It works on plain pixels, in a Web Worker |
| `tips.js` | Styling tips: whole looks for the weather, what goes well with what, and why |
| `clothes.js` | The designs of the wardrobe |
| `sky.js` | The sky in the background |
| `fa.js` | The Persian texts |
| `sw.js` | The service worker: opening without a connection, and the morning message |
| `places*.json` | Countries, provinces and larger cities, also in other alphabets |

The scripts share their names and are loaded in the order of `index.html`. The code is formatted with [Prettier](https://prettier.io/).

Add `?sky=95` to the address to see the sky for a [weather code](https://open-meteo.com/en/docs#weather_variable_documentation) (0, 2, 3, 45, 51, 63, 65, 75, 95).

## Weather and places

- [Open-Meteo](https://open-meteo.com/) is the first source and [MET Norway](https://www.met.no/en) the second. Neither needs a key. Open-Meteo's free service is for non-commercial use.
- `places.json` and `places-alphabets.json` are made from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Open-Meteo adds the smaller towns, and [BigDataCloud](https://www.bigdatacloud.com/) names the current location.

The browser asks these services itself. The place and the forecast are not sent to the Worker.

## Accounts

- The browser turns the password into a key (PBKDF2, 600,000 rounds) and sends only the key. The server keeps a salted hash of it, made with the secret `PEPPER`.
- Sessions are HttpOnly cookies, kept as hashes. Repeated tries are limited.
- The database has the name, the email address, those hashes, the settings, the chosen designs and the photos of clothes. Photos may take 350 MB for everyone together, so that the database stays within the free 500 MB.
- A forgotten password needs the recovery code shown at sign-up. The Worker can also email a code, but that is off until a domain is set up (see [Development](development.md#codes-by-email)).
- Email addresses are not verified.

## Morning message

Every five minutes the Worker sends the messages that are due, 40 at a time. They are empty: `sw.js` gets the weather and puts the outfit together on the device. On an iPhone or iPad this works once the site is on the Home Screen.

## Questions and suggestions

What visitors write on the profile page goes into the table `messages`, with the name and email address of those who have an account.

## Visits

[Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/) counts visits, without cookies.
