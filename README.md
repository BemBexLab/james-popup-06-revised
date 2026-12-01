# Dance Team Battle: team selector

This folder contains the first Dance Team Battle page. It is one standalone page, not a collection of routed subpages.

## Files

- `index.html` contains the page layout, the matchup, gallery controls, document link, detail dialog, responsive styles, and Alpine.js bindings.
- `index.js` defines the `danceBattle` component, loads the battle data, manages team selection and subscriptions, and controls the dialog.
- `dummy.json` contains the battle overview, teams, copy, counts, subscription labels, and PDF information.
- `assets/` contains the hero dancer cutout, battle statistic icons, subscription icon, and downloadable battle-detail PDF. The hero stripe and outlined title are drawn in HTML/SVG. The `vendor/` directory provides the local Lato fonts used by the hero.

## Page sections

The hero introduces the battle. The overview row displays the reward, final-round amount, and battle period. The matchup displays five team cards in two centered rows, with a VS separator between adjacent cards. Below it, the team carousel chooses the team in the second card. The battle-resources section links to the PDF, and the page actions open the battle-details dialog.

The initial matchup uses the first five teams in `dummy.json`. Use the carousel arrows, thumbnail buttons, or left and right arrow keys to replace the second team. If the chosen team already occupies another card, the previous second team moves into that card so teams remain distinct.

## Subscribe and details

Each Subscribe button toggles a per-team state stored in `subscriptions`. Subscribing produces a short button animation, subject to the reduced-motion preference. This is local page state; it is not persisted or sent to a service.

Battle Details opens a native dialog. Escape, the close button, or clicking the dialog backdrop closes it and returns focus to the button that opened it. The dialog also links to the battle-detail PDF defined by `document` in `dummy.json`.

## Data and preview

On startup, `index.js` fetches `dummy.json` and reads `stats`, `teams`, and `document`. Keep those properties and the team IDs consistent when editing the data. The browser loads Unsplash team photos from the URLs in the JSON; loading and decoding are handled by the `x-image` Alpine directive, which leaves a skeleton visible until an image is ready.

Serve this folder over HTTP so the browser can fetch its JSON and local assets. Tailwind CSS and Alpine.js are loaded from jsDelivr; Manrope is loaded from Google Fonts. No battle, subscription, or team-selection data is saved to a backend.

## API integration points

No API routes are defined yet. Replace the local data and state at these points when the backend contract is available:

| Feature | Current location | Integration point |
| --- | --- | --- |
| Load battle data | `index.js` → `danceBattle.init()` (`fetch("dummy.json")`) | Replace the JSON fetch with the battle-details endpoint. Keep its response compatible with `stats`, `teams`, and `document`. |
| Load or save matchup | `index.js` → `selectedTeamIds`, `selectTeam(id)`, and `changeTeam(direction)` | Read available teams from the API. If matchups are saved, send the selected team IDs when either slot changes. |
| Subscribe | `index.js` → `toggleSubscription(id)` | Send the team ID and desired subscription state, then use the server response to update the UI. `subscriptions` currently exists in page memory only. |
| Battle document | `dummy.json` → `document.url`; `index.html` → PDF links | Return an authorized document URL from the battle or document service; the current URL points to a local PDF. |

Add request loading and error handling for API-backed actions. Team carousel and dialog state can remain local.
