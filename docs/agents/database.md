# Database

SQLite through Knex. The configuration is in `backend/knexfile.js`: `development` writes to `src/database/db.sqlite` (not
versioned) and `test` uses `:memory:`. `backend/src/database/connection.js` chooses by `NODE_ENV`; anything other than
`test` falls into `development`.

| Table | Columns | Note |
| --- | --- | --- |
| `ngos` | `id` (text, key), `name`, `email`, `whatsapp`, `city`, `state` | The `id` has 8 hexadecimal characters, generated in `utils/generateUniqueId.js` |
| `incidents` | `id` (automatic), `title`, `description`, `value`, `ngo_id` | `value` is **text**: the API receives a number and returns text; the site and the app convert it when formatting |

- `ngo_id` references `ngos.id`, but SQLite only enforces foreign keys with `PRAGMA foreign_keys`, which the project does
  not turn on. What guarantees that the NGO exists is `IncidentController.create`.
- `npm run migrate` in `backend/` creates or updates the database. A new migration goes in `src/database/migrations/`
  with `up` and `down`: the tests run both.
- The original migrations were edited once, to rename tables and columns to English. A `db.sqlite` from before that has
  the old names and must be deleted and created again.
- The public list paginates with `limit(5)` and `offset`, and the total goes in the `X-Total-Count` header.
