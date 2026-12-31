# Be The Hero — guia para agentes

Projeto de estudo (Semana Omnistack 11, 2020) atualizado para versões atuais. Liga ONGs a quem quer ajudar: a ONG
cadastra casos no site e qualquer pessoa vê a lista e entra em contato pelo app. São **três pacotes npm independentes**
no mesmo repositório; a raiz só guarda ferramentas (lint, formatação, hooks) e scripts que chamam os três.

| Arquivo | Quando ler |
| --- | --- |
| `README.md` | Regras de negócio com o arquivo de cada uma, e como rodar |
| `mobile/README.md` | Regras do app, numeradas |
| `docs/agents/architecture.md` | Antes de criar ou mover código |
| `docs/agents/testing.md` | Antes de escrever ou mudar teste |
| `docs/agents/database.md` | Antes de mexer em tabela, migration ou consulta |
| `docs/agents/skills/` | Guias de planejar, implementar, revisar, testar e simplificar |

## Restrições absolutas

- **Contratos da API não mudam sozinhos.** `frontend/` e `mobile/` chamam as mesmas rotas de `backend/src/routes.js`;
  mudar corpo, status ou cabeçalho pede mudança nos dois lados. O app depende do cabeçalho `X-Total-Count`, liberado
  no CORS em `backend/src/app.js`.
- **`ongId` e `ongName` são as chaves do `localStorage`** do site. Trocar o nome desloga quem já entrou.
- **Toda rota que recebe dado valida com celebrate/Joi** em `backend/src/routes.js`. Dado inválido é 400, nunca queda.
- **Só a ONG dona apaga o caso** (`IncidentController.delete`). Não remova a comparação de `ong_id`.
- **Migration publicada não se edita:** crie outra.
- **Cada pacote tem o seu `package.json` e o seu lock.** Nada de workspaces nem de dependência de produção na raiz.
- **Não baixe versões presas em `overrides`** de `backend/` e `mobile/`: são correções de segurança (veja o README).

## Stack

| Pacote | Tecnologia | Testes |
| --- | --- | --- |
| `backend/` | Node 24, Express 5, Knex 3, SQLite, celebrate/Joi (CommonJS) | Jest + Supertest |
| `frontend/` | React 19, Vite 8, React Router 8, Axios (ESM) | Vitest + Testing Library |
| `mobile/` | Expo SDK 58, React Native 0.88, Expo Router (ESM) | Jest (`jest-expo`) + Testing Library |

JavaScript puro, sem TypeScript.

## Estrutura de pastas

```
backend/src/    app.js, server.js, routes.js, controllers/, database/, utils/
backend/tests/  integration/ (HTTP), unit/, helpers/
frontend/src/   routes.jsx, pages/<Tela>/{index.jsx,styles.css}, services/api.js, assets/
frontend/tests/
mobile/src/     app/ (rotas do Expo Router), pages/<Tela>/{index.js,styles.js}, hooks/, utils/, services/api.js
mobile/__tests__/
```

## Comandos (na raiz)

| Comando | O que faz |
| --- | --- |
| `npm install && npm run install:all` | Instala as ferramentas e os três pacotes |
| `npm run lint` / `npm run lint:fix` | ESLint nos três |
| `npm run format:check` / `npm run format` | Prettier nos três |
| `npm test` (igual a `npm run coverage`) | Testes dos três, com cobertura mínima de 99% |
| `npm run test:backend`, `test:frontend`, `test:mobile` | Um pacote só |
| `npm run build` | Build do site em `frontend/dist/` |

Rodar cada parte: `npm run dev` em `backend/` (3333) e `frontend/` (3000), `npm start` em `mobile/`.
O app em aparelho precisa de `EXPO_PUBLIC_API_URL` com o IP do computador.

## Lint, formatação e hooks

- Um `eslint.config.mjs` e um `.prettierrc` na raiz valem para os três. Limites: 400 linhas por arquivo, 80 por função,
  complexidade 15. Não desligue regra para passar: divida o código.
- `frontend/` e `mobile/` usam as regras recomendadas do `eslint-plugin-react-hooks`.
- Em `src/`, `console.log` é erro; `console.warn` e `console.error` são aceitos para registrar falha da API.
- Husky: `commit-msg` exige Conventional Commits, `pre-commit` roda lint-staged, `pre-push` roda lint e cobertura.

## Git e publicação

- Branch principal: `master`. Trabalhe em branch e abra PR; o CI repete lint, formatação, testes, build e o
  empacotamento do app.
- Commits em português, no formato `tipo(escopo): descrição`; os escopos usados são `backend`, `frontend` e `mobile`.
- Não há publicação automática. O `backend/Procfile` é do Heroku e ficou do curso.

## Segurança

- **Não há senha:** o ID da ONG é a credencial, e `GET /ongs` e `GET /incidents` devolvem esse ID a qualquer pessoa.
  É o desenho do curso. Não use com dados reais nem publique a API sem trocar a autenticação.
- Antes de publicar também faltariam limite de requisições, cabeçalhos de segurança e origem restrita no CORS.
- `.env` não é versionado; só os `.env.example`. Tudo que começa com `VITE_` ou `EXPO_PUBLIC_` vai para o pacote
  público: nunca ponha segredo ali.
- Testes e prints usam ONGs e contatos fictícios.

## Definition of Done

- [ ] `npm run lint`, `npm run format:check`, `npm test` e `npm run build` passam na raiz
- [ ] Mudou rota da API? Os dois clientes foram conferidos e o teste de integração cobre sucesso e erro
- [ ] Mudou tela? Foi aberta com o backend rodando (o app, ao menos com `npm run web`)
- [ ] Mudou o app? `npx expo export` em `mobile/` termina sem erro
- [ ] Mudou regra de negócio? `README.md` ou `mobile/README.md` acompanha
