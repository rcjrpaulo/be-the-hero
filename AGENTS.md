# Be The Hero — guide for agents

Study project (Semana Omnistack 11, a 2020 course) upgraded to current versions. It connects NGOs with people who want to
help: the NGO registers incidents on the site, and anyone can see the list and get in touch through the app. It is
**three independent npm packages** in one repository; the root only holds tools (lint, formatting, hooks) and scripts
that call the three.

| File | When to read it |
| --- | --- |
| `README.md` | Business rules with the file of each one, and how to run |
| `mobile/README.md` | App rules, numbered |
| `docs/agents/architecture.md` | Before creating or moving code |
| `docs/agents/testing.md` | Before writing or changing a test |
| `docs/agents/database.md` | Before touching a table, migration or query |
| `docs/agents/skills/` | Guides to plan, implement, review, test and simplify |

## Language

- **Everything in the repository is in English:** code, comments, file names, tables and columns, API routes and
  fields, tests, docs, commits and PRs.
- **What the user reads is in Portuguese:** screen text, labels, placeholders, `aria-label`, alerts, and the WhatsApp
  and e-mail messages. Tests that check visible text expect it in Portuguese.

## Absolute constraints

- **API contracts do not change on their own.** `frontend/` and `mobile/` call the same routes from
  `backend/src/routes.js`; changing a body, status or header requires a change on both sides. The app depends on the
  `X-Total-Count` header, exposed through CORS in `backend/src/app.js`.
- **`ngoId` and `ngoName` are the site's `localStorage` keys.** Renaming them logs out everyone who is logged in.
- **Every route that receives data validates it with celebrate/Joi** in `backend/src/routes.js`. Invalid data is a 400,
  never a crash.
- **Only the owner NGO deletes an incident** (`IncidentController.delete`). Do not remove the `ngo_id` comparison.
- **Do not edit a published migration:** create another one.
- **Each package has its own `package.json` and its own lock file.** No workspaces and no production dependency at the
  root.
- **Do not lower the versions pinned in `overrides`** in `backend/` and `mobile/`: they are security fixes (see the
  README).

## Stack

| Package | Technology | Tests |
| --- | --- | --- |
| `backend/` | Node 24, Express 5, Knex 3, SQLite, celebrate/Joi (CommonJS) | Jest + Supertest |
| `frontend/` | React 19, Vite 8, React Router 8, Axios (ESM) | Vitest + Testing Library |
| `mobile/` | Expo SDK 58, React Native 0.88, Expo Router (ESM) | Jest (`jest-expo`) + Testing Library |

Plain JavaScript, no TypeScript.

## Folder structure

```
backend/src/    app.js, server.js, routes.js, controllers/, database/, utils/
backend/tests/  integration/ (HTTP), unit/, helpers/
frontend/src/   routes.jsx, pages/<Screen>/{index.jsx,styles.css}, services/api.js, assets/
frontend/tests/
mobile/src/     app/ (Expo Router routes), pages/<Screen>/{index.js,styles.js}, hooks/, utils/, services/api.js
mobile/__tests__/
```

## Commands (at the root)

| Command | What it does |
| --- | --- |
| `npm install && npm run install:all` | Installs the tools and the three packages |
| `npm run lint` / `npm run lint:fix` | ESLint on all three |
| `npm run format:check` / `npm run format` | Prettier on all three |
| `npm test` (same as `npm run coverage`) | Tests of all three, with a minimum coverage of 99% |
| `npm run test:backend`, `test:frontend`, `test:mobile` | One package only |
| `npm run build` | Builds the site into `frontend/dist/` |

To run each part: `npm run dev` in `backend/` (3333) and `frontend/` (3000), `npm start` in `mobile/`.
On a device, the app needs `EXPO_PUBLIC_API_URL` with the computer's IP.

## Lint, formatting and hooks

- One `eslint.config.mjs` and one `.prettierrc` at the root apply to all three. Limits: 400 lines per file, 80 per
  function, complexity 15. Do not turn a rule off to get through: split the code.
- `frontend/` and `mobile/` use the recommended rules of `eslint-plugin-react-hooks`.
- In `src/`, `console.log` is an error; `console.warn` and `console.error` are accepted to log API failures.
- Husky: `commit-msg` requires Conventional Commits, `pre-commit` runs lint-staged, `pre-push` runs lint and coverage.

## Git and publishing

- Main branch: `master`. Work on a branch and open a PR; CI repeats lint, formatting, tests, build and the bundling of
  the app.
- Commits in English, in the format `type(scope): description`; the scopes in use are `backend`, `frontend` and
  `mobile`.
- There is no automatic publishing. `backend/Procfile` is for Heroku and was left over from the course.

## Security

- **There is no password:** the NGO ID is the credential. That is why the public lists (`GET /ngos` and
  `GET /incidents`) do not return it; there is a test for it. This is the course's design: do not use it with real data
  without replacing the authentication.
- Before publishing, rate limiting, security headers and a restricted CORS origin would also be missing.
- `.env` is not versioned; only the `.env.example` files are. Everything that starts with `VITE_` or `EXPO_PUBLIC_`
  goes into the public bundle: never put a secret there.
- Tests and screenshots use fictional NGOs and contacts.

## Definition of Done

- [ ] `npm run lint`, `npm run format:check`, `npm test` and `npm run build` pass at the root
- [ ] Changed an API route? Both clients were checked and the integration test covers success and error
- [ ] Changed a screen? It was opened with the backend running (the app, at least with `npm run web`)
- [ ] Changed the app? `npx expo export` in `mobile/` finishes without errors
- [ ] Changed a business rule? `README.md` or `mobile/README.md` follows
