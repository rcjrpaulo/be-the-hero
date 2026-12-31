# Banco de dados

SQLite pelo Knex. A configuração está em `backend/knexfile.js`: `development` grava em `src/database/db.sqlite` (não
versionado) e `test` usa `:memory:`. `backend/src/database/connection.js` escolhe pelo `NODE_ENV`; tudo que não é
`test` cai em `development`.

| Tabela | Colunas | Observação |
| --- | --- | --- |
| `ongs` | `id` (texto, chave), `name`, `email`, `whatsapp`, `city`, `uf` | O `id` tem 8 caracteres hexadecimais, gerados em `utils/generateUniqueId.js` |
| `incidents` | `id` (automático), `title`, `description`, `value`, `ong_id` | `value` é **texto**: a API recebe número e devolve texto; site e app convertem ao formatar |

- `ong_id` referencia `ongs.id`, mas o SQLite só cobra chave estrangeira com `PRAGMA foreign_keys`, que o projeto não
  liga. Quem garante que a ONG existe é o `IncidentController.create`.
- `npm run migrate` em `backend/` cria ou atualiza o banco. Migration nova vai em `src/database/migrations/` com `up` e
  `down`: os testes rodam os dois.
- A lista pública pagina com `limit(5)` e `offset`, e o total vai no cabeçalho `X-Total-Count`.
