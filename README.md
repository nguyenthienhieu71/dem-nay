# Tonight

What you can see in the sky tonight from where you are, what time to go outside, and which way to look.

**[Open in your browser](https://nguyenthienhieu71.github.io/dem-nay/)** · Installs on your phone and works offline · English and Vietnamese

![A star map and tonight's list for Hanoi](docs/1.jpg)

## What is in it

- **When it is truly dark**, counting both twilight and moonlight.
- **A list of what to look at** with the naked eye, binoculars or a telescope, with the best time, direction and height.
- **A star map** that turns with the way you face. On a phone it can follow the compass.
- **Coming up**: meteor showers, solar and lunar eclipses, planets close together. Tap one to save it to your calendar.
- **A red light** so your eyes stay used to the dark.

## Privacy

Everything is calculated on your device. Only when you press **Check clouds** does the page send your coordinates, rounded to 0.1 degree (about 11 km), to [Open-Meteo](https://open-meteo.com/) to ask for the cloud forecast.

## How it is calculated, and how accurate it is

| File | What it does |
|---|---|
| `src/astro.ts` | Positions of the Sun and Moon (Meeus) and planets (Standish, JPL), Moon phases, eclipses |
| `src/night.ts` | Puts one night together: when it is dark, what to look at, and when |
| `src/dome.ts` | Draws the star map |
| `src/astro.test.ts` | Compares the results with [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) |

It is accurate enough for finding things by eye or with binoculars. Do not use it to point a telescope automatically or to navigate. Rising and setting times assume a flat horizon, so hills and tall buildings will shift them. Meteor counts per hour are estimates for a really dark sky.

## Run it locally

```bash
npm install
npm run dev      # opens at http://localhost:5173
npm test
npm run build    # writes static files to dist
```

You need Node 22.18 or newer. Every push to `main` runs the tests on GitHub Actions, builds, and deploys to GitHub Pages.

## Data

- Stars from the [HYG Database](https://github.com/astronexus/HYG-Database) v4.1, CC BY-SA 4.0. `src/sky.json` is made from it, so it is under the same licence.
- Constellation lines and names from [d3-celestial](https://github.com/ofrohn/d3-celestial), BSD 3-Clause.
- Cloud forecasts from [Open-Meteo](https://open-meteo.com/), CC BY 4.0.

Fonts: Anybody and Be Vietnam Pro, under the SIL Open Font License. Code: [MIT](LICENSE).
