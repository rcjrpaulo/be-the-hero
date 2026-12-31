# Testes

| Pacote | Onde | Como |
| --- | --- | --- |
| `backend/` | `tests/integration/*.spec.js` | Requisição HTTP real contra `app` (Supertest) e SQLite em memória |
| `backend/` | `tests/unit/*.spec.js` | Função ou módulo isolado |
| `frontend/` | `tests/*.test.jsx` | Tela montada em jsdom, com `services/api` simulado |
| `mobile/` | `__tests__/*.test.js` | App inteiro pelo Expo Router, com API, WhatsApp e e-mail simulados |

Na raiz: `npm test`, ou `npm run test:backend`, `test:frontend`, `test:mobile`. Um arquivo só:
`npm run test:backend -- tests/integration/ong.spec.js`.

## Cobertura

Mínimo de 99% em linhas, funções, desvios e instruções, medido em toda execução. Os limites estão em
`backend/jest.config.js`, `frontend/vite.config.js` e no campo `jest` de `mobile/package.json`. Ficam de fora só as
migrations e o `server.js` do backend, com o motivo na configuração. Não aumente essa lista.

## Convenções

- **Backend:** o ambiente tem que ser `test` (o script já define), senão o Knex usa o banco de desenvolvimento.
  `resetDatabase` desfaz e refaz as migrations a cada teste; `closeDatabase` vai no `afterAll`. Crie dados com
  `createOng` e `createIncident` (`tests/helpers/database.js`). Confira também o que ficou gravado, não só a resposta.
- **Frontend:** `renderPage(<Tela />, '/rota')`, `fill(placeholder, valor)` e `expectNavigatedTo('/rota')` estão em
  `tests/helpers.jsx`. Procure pelo texto ou papel que a pessoa vê.
- **Mobile:** `makeIncident`, `makePage(casos, total)` e `brl('R$ 1,00')` estão em `__tests__/helpers.js`. O `Intl` usa
  espaço sem quebra depois de "R$"; o `brl` cuida disso. O total chega como texto, igual ao cabeçalho real.
- Os títulos dos testes estão em inglês no backend e no frontend, e em português no mobile. Siga o pacote.

Os testes do app não abrem o app num aparelho. Para isso, use o Expo Go ou um emulador.
