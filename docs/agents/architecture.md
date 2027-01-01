# Architecture

Three programs that only talk over HTTP. None imports code from another.

```
frontend (NGO)   ──┐
                   ├── HTTP/JSON ──> backend ──> SQLite
mobile (helper)  ──┘
```

## Backend (Express)

`server.js` → `app.js` → `routes.js` → `controllers/` → `database/connection.js`

- **`app.js`** builds Express (CORS, JSON, routes, celebrate errors) without opening a port. `server.js` opens it; that
  is why the tests import `app`.
- **`routes.js`** is the only place with addresses and validation. Validation happens before the controller, which
  already receives data in the right format.
- **`controllers/`** export an object with `index`, `create`, `delete` and talk directly to Knex. The rules are short
  and live there: "only the owner deletes" is in `IncidentController.delete`. There is no service or repository layer,
  and the size of the project does not call for one. If the same rule comes to be used by two controllers, extract a
  function into `utils/`.
- **`utils/`** holds functions with no database and no HTTP (`generateUniqueId.js`).

New route: validate it in `routes.js`, create the method in the resource's controller and the test in
`tests/integration/`.

## Frontend (React + Vite)

`index.jsx` → `App.jsx` → `routes.jsx` → `pages/<Screen>/` → `services/api.js`

- Each screen is a folder with `index.jsx` and `styles.css`. The screen keeps its own state with `useState`; there is no
  global state. What crosses screens is the session, in `localStorage` (`ngoId`, `ngoName`).
- `services/api.js` is the only Axios instance. The address comes from `VITE_API_URL`.
- A field with only a placeholder and a button with only an icon get an `aria-label`. The effect that fetches data
  ignores a response that arrives after leaving the screen (`pages/Profile`).
- An API failure becomes an `alert` on the screen itself, with the person where they were. **Known exception:** the
  initial fetch of `pages/Profile` does not handle errors; the list just stays empty.

There is no `components/` yet: create it when a visual piece is used by more than one screen.

## Mobile (Expo)

`src/app/` (routes) → `src/pages/<Screen>/` → `src/hooks/` and `src/utils/` → `src/services/api.js`

- **`src/app/`** belongs to Expo Router: each file becomes a route. It only re-exports the screen (`detail.js` →
  `pages/Detail`). Do not put a component or helper function there, because it would become an address.
- **`src/pages/`** has the screen and the styles (`StyleSheet`), with no data fetching.
- **`src/hooks/useIncidents.js`** holds the pagination. What the screen shows (incidents and total) is state; the
  control (page, double-fetch lock, end of the list) is a `ref`, because it has to take effect at once and redraws
  nothing.
- **`src/utils/formatCurrency.js`** is the only place that formats reais in the app.
- The incident goes from the list to the detail through the route parameters, with no new API call.

## Why there is no shared code

The site and the app each format reais and call the API in their own way. It is a few lines and the bundlers are
different (Vite and Metro); uniting them would require workspaces, which the project avoids on purpose.

## References

- Express: [security](https://expressjs.com/en/security) and
  [performance and reliability](https://expressjs.com/en/advanced/best-practice-performance.html). In Express 5 the error
  of an `async` controller already reaches the error handler, so they have no `try/catch`
- Knex: [migrations](https://knexjs.org/guide/migrations.html)
- React: [synchronizing with effects](https://react.dev/learn/synchronizing-with-effects) and
  [eslint-plugin-react-hooks](https://react.dev/reference/eslint-plugin-react-hooks)
- Expo Router: [concepts](https://docs.expo.dev/router/basics/core-concepts/): only routes inside `src/app`
- React Native: [accessibility](https://reactnative.dev/docs/accessibility)
- Testing Library: [query priority](https://testing-library.com/docs/queries/about)
