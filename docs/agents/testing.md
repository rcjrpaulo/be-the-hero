# Tests

| Package | Where | How |
| --- | --- | --- |
| `backend/` | `tests/integration/*.spec.js` | Real HTTP request against `app` (Supertest) and in-memory SQLite |
| `backend/` | `tests/unit/*.spec.js` | Isolated function or module |
| `frontend/` | `tests/*.test.jsx` | Screen rendered in jsdom, with `services/api` mocked |
| `mobile/` | `__tests__/*.test.js` | The whole app through Expo Router, with the API, WhatsApp and e-mail mocked |

At the root: `npm test`, or `npm run test:backend`, `test:frontend`, `test:mobile`. A single file:
`npm run test:backend -- tests/integration/ngo.spec.js`.

## Coverage

A minimum of 99% in lines, functions, branches and statements, measured on every run. The thresholds are in
`backend/jest.config.js`, `frontend/vite.config.js` and the `jest` field of `mobile/package.json`. Only the migrations
and the backend's `server.js` are left out, with the reason in the configuration. Do not grow that list.

## Conventions

- **Backend:** the environment has to be `test` (the script already sets it), otherwise Knex uses the development
  database. `resetDatabase` rolls the migrations back and runs them again for each test; `closeDatabase` goes in
  `afterAll`. Create data with `createNgo` and `createIncident` (`tests/helpers/database.js`). Check what was stored
  too, not just the response.
- **Frontend:** `renderPage(<Screen />, '/route')`, `fill(placeholder, value)` and `expectNavigatedTo('/route')` are in
  `tests/helpers.jsx`. Query by the text or role the person sees.
- **Mobile:** `makeIncident`, `makePage(incidents, total)` and `brl('R$ 1,00')` are in `__tests__/helpers.js`. `Intl`
  uses a non-breaking space after "R$"; `brl` takes care of that. The total arrives as text, like the real header.
- Test titles are in English. The screen text they check is in Portuguese, exactly as the user sees it.

The app's tests do not open the app on a device. For that, use Expo Go or an emulator.
