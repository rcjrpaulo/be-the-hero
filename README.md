# Be The Hero

[![CI](https://github.com/rcjrpaulo/be-the-hero/actions/workflows/ci.yml/badge.svg)](https://github.com/rcjrpaulo/be-the-hero/actions/workflows/ci.yml)

Project from Rocketseat's **Semana Omnistack 11** (a one-week course), built in 2020 as a study exercise. It connects
NGOs with people who want to help: the NGO registers its incidents (for example, an animal that needs surgery) and
anyone can see the incidents and get in touch.

In December 2026 the project was upgraded to the current versions of everything, without changing the screens or the
features.

The code, comments and docs are in English. The text the user sees on the screens is in Portuguese.

## Screens

Screenshots of the project running locally, with fictional data. The app ones were taken from the Expo web version, at phone size.

<img src="docs/screenshots/incidents.png" alt="Site: incidents registered by the NGO" width="800">

| Site: login | Site: new incident | App: incidents | App: detail |
| --- | --- | --- | --- |
| <img src="docs/screenshots/login.png" alt="Site: login screen of the NGO" height="300"> | <img src="docs/screenshots/new-incident.png" alt="Site: registering a new incident" height="300"> | <img src="docs/screenshots/app-incidents.png" alt="App: list of incidents" height="300"> | <img src="docs/screenshots/app-detail.png" alt="App: incident detail with the contact buttons" height="300"> |

## The three parts

| Folder | What it is | Stack |
| --- | --- | --- |
| `backend/` | REST API | Node 24, Express 5, Knex 3, SQLite (`sqlite3`), celebrate/Joi, Jest + Supertest |
| `frontend/` | Site used by the NGO | React 19, Vite 8, React Router 8, Axios, Vitest + Testing Library |
| `mobile/` | App used by people who want to help | React Native (Expo) |

## Technical highlights

- **Tests that go through the real application:** the API is called over HTTP with in-memory SQLite, and the whole app
  opens through Expo Router. A minimum coverage of 99% is required in the three packages.
- **Input validated before the controller** (celebrate/Joi): invalid data becomes a 400 naming the wrong field.
- **App pagination isolated in a hook** (`mobile/src/hooks/useIncidents.js`), with no double fetching and with a new
  attempt after a failure.
- **Accessibility:** icon-only fields and buttons have names for screen readers.
- **A single standard** of lint, formatting and commit hooks for the three packages, repeated in CI.

## Architecture decisions

- They are three independent packages, each with its own lock file: the site and the app only depend on the HTTP contract.
- Controllers talk directly to Knex. The project is small and one more layer would only pass calls along.
- Logging in with just the NGO ID comes from the course and **is not fit for production** (see [AGENTS.md](AGENTS.md#security)).

More details in [docs/agents/architecture.md](docs/agents/architecture.md).

## How to run

You need Node 24 (`nvm use 24`). Each folder has its own dependencies (npm).

### Backend

```bash
cd backend
npm install
npm run migrate   # creates the database at src/database/db.sqlite
npm run dev       # starts the API at http://localhost:3333 and restarts when the code changes
```

`npm start` starts it without automatic restarts. To use another port: `PORT=4000 npm start`.

**Old local database:** the tables and columns were renamed to English in the original migrations (`ongs` is now `ngos`,
`ong_id` is `ngo_id` and `uf` is `state`). A `db.sqlite` created before that has to be recreated: delete
`backend/src/database/db.sqlite` and run `npm run migrate` again.

### Frontend

```bash
cd frontend
npm install
npm start         # opens at http://localhost:3000
```

The site calls the API at `http://localhost:3333`. To change it, copy `.env.example` to `.env` and replace
`VITE_API_URL`. Other commands: `npm run build` (generates `dist/`), `npm run preview` (serves the build) and
`npm run lint` (needs the tools from the root; see [Development](#development)).

### Mobile

It is an Expo app in the `mobile/` folder. Run it with:

```bash
cd mobile
npx expo start
```

## Tests

```bash
cd backend && npm test    # Jest + Supertest, in-memory SQLite database, new for each test
cd frontend && npm test   # Vitest + Testing Library, with a mocked API
cd mobile && npm test     # Jest + Testing Library, with the whole app and a mocked API
```

The three commands already measure coverage and **fail if it drops below 99%** (lines, functions, branches and
statements). The thresholds live in `backend/jest.config.js`, `frontend/vite.config.js` and the `jest` field of
`mobile/package.json`. To run all three at once: `npm test` at the root.

Left out of the coverage, in the backend only, because they are not business rules:

- `src/database/migrations/` — only describes the tables (runs in every integration test);
- `src/server.js` — only calls `app.listen()`;
- `knexfile.js` — configuration only (it is outside `src/`).

Nothing was excluded in the frontend and mobile packages.

## Development

The root only has the tools (ESLint, Prettier and the Git hooks); the three packages remain independent.

```bash
npm install && npm run install:all   # tools + dependencies of the three packages
npm run lint                         # ESLint on all three (lint:fix fixes what it can)
npm run format:check                 # Prettier (format applies it)
npm test                             # tests and coverage of all three
npm run build                        # builds the site
```

Commits follow Conventional Commits, for example `fix(mobile): ...`. The code structure, the repository rules and the
guides for AI agents are in [AGENTS.md](AGENTS.md).

## Dependencies with a forced version

The `overrides` field in the `package.json` of `backend/` and `mobile/` replaces indirect packages that have a known
security flaw with fixed versions, because the package that uses them still asks for the old version. Check with
`npm audit`. Once `sqlite3`, `jest` and `expo` ask for the new versions themselves, the field can be removed.

## Business rules

The file where each rule lives in the code is in parentheses.

### NGO

- To register, the NGO provides name, e-mail, WhatsApp, city and state (the "UF" field on the screen, the two-letter
  code of the Brazilian state). All are required; the e-mail has to be valid, the WhatsApp has 8 to 15 characters and
  the state has exactly 2. Extra fields are refused (`backend/src/routes.js`, `POST /ngos`).
- The NGO does not choose the ID: the system generates a random ID of 8 (hexadecimal) characters and returns only that
  (`backend/src/utils/generateUniqueId.js`, `backend/src/controllers/NgoController.js`).
- The site shows this ID in an alert after the registration and goes back to the login screen
  (`frontend/src/pages/Register`).
- `GET /ngos` lists all the NGOs (`NgoController.js`).

### Login

- There is no password. The NGO logs in with just its ID; if the ID exists, the API returns the name of the NGO,
  otherwise it answers 400 (`backend/src/controllers/SessionController.js`, `POST /sessions`).
- The site stores the ID and the name in the browser (`localStorage`) and goes to the incidents screen; if the login
  fails, it shows an alert (`frontend/src/pages/Logon`).
- In the following calls, the NGO ID goes in the `Authorization` header
  (`frontend/src/pages/Profile`, `frontend/src/pages/NewIncident`).
- Logging out clears the data stored in the browser and goes back to the login (`frontend/src/pages/Profile`).

### Incidents

- Every incident belongs to an NGO: it is created with the NGO ID that came in `Authorization`
  (`backend/src/controllers/IncidentController.js`, column `ngo_id` in `backend/src/database/migrations`).
- Creating an incident requires a title, a description and a value (a number), and the NGO in `Authorization` has to
  exist; if it does not, the API answers 401 (`backend/src/routes.js`, `IncidentController.js`, `POST /incidents`).
- The public list (`GET /incidents`, used by the mobile app) shows the incidents of every NGO, together with the NGO's
  contact data (name, e-mail, WhatsApp, city and state). It comes 5 at a time: `page` is an integer starting at 1
  (default 1), and the total number of incidents goes in the `X-Total-Count` header (`IncidentController.js`,
  `routes.js`).
- The NGO's screen (`GET /profile`) shows only its own incidents, all at once, with the value in reais
  (`backend/src/controllers/ProfileController.js`, `frontend/src/pages/Profile`).
- Only the owner NGO can delete an incident. Another NGO (or nobody logged in) gets a 401; an incident that does not
  exist gives a 404; when it is deleted, the API answers 204 and the incident disappears from the list
  (`IncidentController.js`, `DELETE /incidents/:id`, `frontend/src/pages/Profile`).

### Errors

- Invalid data does not bring the API down: the answer is a 400 in JSON saying which field is wrong
  (`backend/src/app.js`, `backend/src/routes.js`).
- On the site, any API failure becomes an alert on the screen and the person stays where they were
  (`frontend/src/pages`).

## License

[MIT](LICENSE). The images and the layout come from the Rocketseat course and are not covered by it.
