# What to wear

A web page that draws today's outfit from the live weather in your place: the clothes on a rail, the hours to wear each one, and an outfit for the morning, afternoon and evening.

- Type a city, province or country and pick it from the list, or tap the location icon.
- No account, no server, no build step. Host the folder on any static host with HTTPS.
- It installs from the browser on iPhone, iPad, Android, Mac, Windows and Linux, and opens offline with the last forecast.
- The chosen place and the last forecast stay in the visitor's browser. What they type in the search goes to the place services, and the place, rounded to about 1 km, to the weather services.

Services, all without a key:

- Weather: [Open-Meteo](https://open-meteo.com/), with [MET Norway](https://www.met.no/en) as the second source, both CC BY 4.0. Open-Meteo's free service is for non-commercial use.
- Places: `places.json` in this repository has the countries, provinces and larger cities, and `places-alphabets.json` their names in other alphabets, both made from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Open-Meteo adds the smaller towns. [BigDataCloud](https://www.bigdatacloud.com/) names the current location.

Live at https://omidiz.github.io/what-to-wear/
