# Architecture

[Back to the README](../README.md)

## Parts

| Part | Where |
|---|---|
| Frontend | `public/`, plain HTML, CSS and JavaScript with no build step |
| Backend | The Cloudflare Worker `wear`, under `/api/`: `src/worker.js` for accounts and clothes, `src/social.js` for Explore, `src/base.js` for what both use |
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
| `app/welcome.js` | The start: a poster with a short story, and the page where a character is picked |
| `app/map.js` | The map on the page "Where are you?", for those who have no place yet. Drawn on the device from `map.json` and `places.json`, without a map service |
| `app/worn.js` | One's own clothes on a character: fetched, wrapped and kept |
| `app/explore.js` | The tabs, Explore, one look from all sides, a person's page |
| `app/city.js` | "My city" in Explore: picking one, and showing one's own looks there |
| `app/post.js` | Posting today's look, and the public name |
| `app/owner.js` | The page of the owner: reports and new clothes from photos. Nobody else loads it |
| `themes.js` | The theme of the day |
| `near.js` | The larger cities near a place, and the names of countries |
| `similar.js` | The design of the wardrobe that comes closest to one's own piece |
| `app/morning.js` | The morning message |
| `app/start.js` | Changing the language, and the start |
| `outfit.js` | What to wear in which weather. Also used by `sw.js` for the morning message |
| `people.js` | What each character wears, and which outfit suits the plan of the day |
| `doll.js`, `boxes.js` | Turning and dressing the characters |
| `wrap.js`, `wrap-work.js` | Cuts a garment out of a photo and lays it around a character. It works on plain pixels, in a Web Worker |
| `tips.js` | Styling tips: whole looks for the weather, what goes well with what, and why |
| `clothes.js` | The designs of the wardrobe |
| `sky.js` | The sky in the background, and `placeFor`, which says where the character stands in which weather |
| `scenes/scenes.js` | The places: their pictures, their colors, and how each is put under the feet of the character |
| `fa.js` | The Persian texts |
| `sw.js` | The service worker: opening without a connection, and the morning message |
| `places*.json` | Countries, provinces and larger cities, also in other alphabets |
| `cities*.json` | The cities for "My city", loaded when someone picks one |

The scripts share their names and are loaded in the order of `index.html`. The code is formatted with [Prettier](https://prettier.io/).

Add `?sky=95` to the address to see the sky for a [weather code](https://open-meteo.com/en/docs#weather_variable_documentation) (0, 2, 3, 45, 51, 63, 65, 75, 95).

## Places

The character stands in a street, a park, on a beach or in a room. `skyOver` in `app/screen.js` asks `placeFor` which one fits, `showSky` fetches the picture first and leaves the plain sky until it is there, and `placeScene` keeps the floor under the feet when something moves. Rain and snow fall in front of it.

- Park and beach are pictures of the day. At night the sky takes their place, until `scenes.js` has a `park-night` or `beach-night`.
- The sky stays for the clothes rail, in Explore, when someone saves data, and when it is chosen in the profile.
- A post names its place in `sky`, such as `"beach"`. Cards show `scenes/small/`, made by `node tools/scenes.mjs`. An opened look and the saved picture use the large one.
- Words in front of a place have dark glass or a glow behind them, so that they can be read on snow and sand.

## Weather and places

- [Open-Meteo](https://open-meteo.com/) is the first source and [MET Norway](https://www.met.no/en) the second. Neither needs a key. Open-Meteo's free service is for non-commercial use.
- `map.json` is the land of [Natural Earth](https://www.naturalearthdata.com/) (public domain), made by `tools/map.mjs`. It has no borders. The map opens near the largest city of the device's time zone, which is not sent anywhere.
- `places.json` and `places-alphabets.json` are made from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Open-Meteo adds the smaller towns, and [BigDataCloud](https://www.bigdatacloud.com/) names the current location.

- `cities.json`, `cities-fa.json` and `src/cities.js` are made from [GeoNames](https://www.geonames.org/) (CC BY 4.0), see [Development](development.md#the-list-of-cities).

The browser asks these services itself. The place and the forecast are not sent to the Worker.

## Accounts

- The browser turns the password into a key (PBKDF2, 600,000 rounds) and sends only the key. The server keeps a salted hash of it, made with the secret `PEPPER`.
- Sessions are HttpOnly cookies, kept as hashes. Repeated tries are limited.
- The database has the name, the email address, those hashes, the settings, the chosen designs and the photos of clothes. Photos may take 350 MB for everyone together, so that the database stays within the free 500 MB.
- A forgotten password needs the recovery code shown at sign-up. The Worker can also email a code, but that is off until a domain is set up (see [Development](development.md#codes-by-email)).
- Email addresses are not verified.

## Explore

- **A look is a recipe,** not a picture: the character, the designs, the kind of weather, the occasion, the pose and the background. Every device draws it itself. For a grid there are small pictures of all layers in three poses (`public/people/fronts/`).
- **One's own clothes from a photo** are sent as the finished layer, so that other devices only have to lay it on. They are deleted after 24 hours.
- **Only known things get in.** `src/known.js` lists the characters, designs and backgrounds. `node tools/known.mjs` makes it from the files of the app, and `test/people.mjs` notices when it is old. The only text that people write is their public name, which `src/names.js` checks.
- **Never public:** the email address, the name of the account, the exact place, the exact temperature and the names people give their clothes.
- **My city.** The device finds the larger cities near the place, and the person picks one. The server only gets the number of that city. Looks are in a city only when their owner wants it: `posts.city` and `posts.land` are filled while the look is public and emptied after that. A city shows when 5 people have a look there, else its whole country, else nothing. No answer of the API says which city someone else's look is from.
- **Reports.** One report hides the clothes from a photo, three hide the look, until the owner has decided. Clothes that were removed twice can't be shown by that person any more.
- **The theme of the day** follows from the date (`public/themes.js`). The server works out by itself whether a look fits, from its colors, patterns and pieces. `test/themes.mjs` checks that every wardrobe can do every theme in every weather.
- **A kept look** only points to the original, so deleting the original deletes it everywhere. After 24 hours the server leaves out the name.
- **A link** is `/?look=<id>` and works while the look is public.
- **Public names** need Cloudflare Turnstile, against robots. Without its secret nobody can choose one, and Explore can only be looked at.

## Morning message

Every five minutes the Worker sends the messages that are due, 40 at a time. They are empty: `sw.js` gets the weather and puts the outfit together on the device. On an iPhone or iPad this works once the site is on the Home Screen.

## Questions and suggestions

What visitors write on the profile page goes into the table `messages`, with the name and email address of those who have an account.

## Visits

[Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/) counts visits, without cookies.
