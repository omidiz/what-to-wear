# What to wear

A web page that draws today's outfit from the live weather in your place: one line of advice, the clothes on a rail, and a switch for the whole day, the morning, the afternoon and the evening.

- Type a city, province or country and pick it from the list, or tap the location icon.
- Tap a garment to change its design, or open the wardrobe: 15 kinds of garment with 4 designs each.
- No account, no server, no build step. Host the folder on any static host with HTTPS.
- It installs from the browser on iPhone, iPad, Android, Mac, Windows and Linux, and opens offline with the last forecast.
- The chosen place, the chosen designs and the last forecast stay in the visitor's browser. What they type in the search goes to the place services, and the place, rounded to about 1 km, to the weather services.

`index.html` is the page and `clothes.js` has the drawings. The first design of each kind in `WARDROBE` is the one that hangs until the visitor chooses another.

Services, all without a key:

- Weather: [Open-Meteo](https://open-meteo.com/), with [MET Norway](https://www.met.no/en) as the second source, both CC BY 4.0. Open-Meteo's free service is for non-commercial use.
- Places: `places.json` in this repository has the countries, provinces and larger cities, and `places-alphabets.json` their names in other alphabets, both made from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Open-Meteo adds the smaller towns. [BigDataCloud](https://www.bigdatacloud.com/) names the current location.

The typeface is [Nunito](https://github.com/googlefonts/nunito), under the SIL Open Font License (`nunito-license.txt`).

Live at https://omidiz.github.io/what-to-wear/
