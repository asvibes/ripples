# Ripples

Ripples is a small observatory for revisiting 2026. Its calendar is the main way to move between real, sourced sky events, public GitHub activity, and a journal that stays in the browser.

## Run locally

```sh
npm install
npm run dev
```

Build and run the focused tests with:

```sh
npm run build
npm test
```

The app is a client-only React/Vite site. It has no application server, API key, analytics, or paid service.

## GitHub data and its limits

Setup asks only for a public GitHub username and the New Delhi demo sky. The browser requests the public profile, up to 100 public repositories, and up to 300 recent public events from GitHub's REST API. No password or token is requested.

GitHub's public events feed is a short, rolling window (roughly 90 days), not a year-long contribution archive. Ripples counts only `PushEvent` commit totals returned in that feed, assigns them to months in India Standard Time, and labels partial or out-of-window months instead of turning missing data into zero. These are observed public event counts, not a complete GitHub contribution total. Repositories and their primary languages come from the public repository response.

Peek mode has no seeded personal activity. It shows no sample commits or repository metrics.

## Sky sources

Each month has one dated event with a source link. Dates and summaries are based on:

- [NASA's 2026 eclipse catalog](https://eclipse.gsfc.nasa.gov/OH/OH2026.html)
- [U.S. Naval Observatory 2026 seasons and orbit dates](https://aa.usno.navy.mil/calculated/seasons?year=2026&tz=0&tz_label=true&tz_sign=1&dst=false)
- [American Meteor Society 2026 meteor shower list](https://www.amsmeteors.org/meteor-showers/2020-meteor-shower-list/)
- [India Ministry of Earth Sciences eclipse visibility notice](https://pib.gov.in/PressReleasePage.aspx?PRID=2233077&reg=3&lang=1)

Local visibility is checked only for New Delhi. The sky's narration is creative writing, kept visually separate from the sourced facts. No external space images are used.

## Privacy and scope

Monthly notes, goals, promise status, visited months, and the reply are saved in `localStorage` on this device. The GitHub username and public responses are also cached there for returning visits. Clearing browser data removes the saved copy; the closing letter can be downloaded as a text file.

This first version does not include photo uploads, background music, a city list beyond New Delhi, or a complete year-long GitHub history. No music is bundled or started automatically.