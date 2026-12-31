# Be The Hero

[![CI](https://github.com/rcjrpaulo/be-the-hero/actions/workflows/ci.yml/badge.svg)](https://github.com/rcjrpaulo/be-the-hero/actions/workflows/ci.yml)

Projeto da **Semana Omnistack 11** da Rocketseat, feito em 2020 como estudo. Ele liga ONGs a pessoas
que querem ajudar: a ONG cadastra seus casos (por exemplo, um animal que precisa de cirurgia) e
qualquer pessoa pode ver os casos e entrar em contato.

Em dezembro de 2026 o projeto foi atualizado para as versões atuais de tudo, sem mudar as telas nem
as funções.

## Telas

Prints do projeto rodando localmente, com dados fictícios. As do app foram tiradas da versão web do Expo, em tamanho de celular.

<img src="docs/prints/casos.png" alt="Site: casos cadastrados pela ONG" width="800">

| Site: login | Site: novo caso | App: casos | App: detalhe |
| --- | --- | --- | --- |
| <img src="docs/prints/login.png" alt="Site: tela de login da ONG" height="300"> | <img src="docs/prints/novo-caso.png" alt="Site: cadastro de um novo caso" height="300"> | <img src="docs/prints/app-casos.png" alt="App: lista de casos" height="300"> | <img src="docs/prints/app-detalhe.png" alt="App: detalhe do caso com os botões de contato" height="300"> |

## As três partes

| Pasta | O que é | Stack |
| --- | --- | --- |
| `backend/` | API REST | Node 24, Express 5, Knex 3, SQLite (`sqlite3`), celebrate/Joi, Jest + Supertest |
| `frontend/` | Site usado pela ONG | React 19, Vite 8, React Router 8, Axios, Vitest + Testing Library |
| `mobile/` | App usado por quem quer ajudar | React Native (Expo) |

## Destaques técnicos

- **Testes que passam pela aplicação de verdade:** a API é chamada por HTTP com o SQLite em memória, e o app abre
  inteiro pelo Expo Router. Cobertura mínima de 99% exigida nos três pacotes.
- **Entrada validada antes do controller** (celebrate/Joi): dado inválido vira 400 dizendo o campo errado.
- **Paginação do app isolada num hook** (`mobile/src/hooks/useIncidents.js`), sem busca dobrada e com nova tentativa
  depois de falha.
- **Acessibilidade:** campos e botões só com ícone têm nome para leitores de tela.
- **Uma régua só** de lint, formatação e hooks de commit para os três pacotes, repetida no CI.

## Decisões de arquitetura

- São três pacotes independentes, cada um com o seu lock: o site e o app só dependem do contrato HTTP.
- Controllers falam direto com o Knex. O projeto é pequeno e uma camada a mais só repassaria chamadas.
- O login só com o ID da ONG é o do curso e **não serve para produção** (veja [AGENTS.md](AGENTS.md#segurança)).

Mais detalhes em [docs/agents/architecture.md](docs/agents/architecture.md).

## Como rodar

Você precisa do Node 24 (`nvm use 24`). Cada pasta tem as suas dependências (npm).

### Backend

```bash
cd backend
npm install
npm run migrate   # cria o banco em src/database/db.sqlite
npm run dev       # sobe a API em http://localhost:3333 e reinicia quando o código muda
```

`npm start` sobe sem reiniciar sozinho. Para usar outra porta: `PORT=4000 npm start`.

### Frontend

```bash
cd frontend
npm install
npm start         # abre em http://localhost:3000
```

O site chama a API em `http://localhost:3333`. Para mudar, copie `.env.example` para `.env` e troque
`VITE_API_URL`. Outros comandos: `npm run build` (gera `dist/`), `npm run preview` (serve o build) e
`npm run lint` (precisa das ferramentas da raiz; veja [Desenvolvimento](#desenvolvimento)).

### Mobile

É um app Expo na pasta `mobile/`. Rode com:

```bash
cd mobile
npx expo start
```

## Testes

```bash
cd backend && npm test    # Jest + Supertest, banco SQLite em memória, novo a cada teste
cd frontend && npm test   # Vitest + Testing Library, com a API simulada
cd mobile && npm test     # Jest + Testing Library, com o app inteiro e a API simulada
```

Os três comandos já medem a cobertura e **falham se ela ficar abaixo de 99%** (linhas, funções,
desvios e instruções). Os limites ficam em `backend/jest.config.js`, `frontend/vite.config.js` e no
campo `jest` de `mobile/package.json`. Para rodar os três de uma vez: `npm test` na raiz.

Ficam fora da conta de cobertura, só no backend, porque não são regra de negócio:

- `src/database/migrations/` — só descreve as tabelas (roda em todos os testes de integração);
- `src/server.js` — só chama `app.listen()`;
- `knexfile.js` — só configuração (fica fora de `src/`).

No frontend e no mobile nada foi excluído.

## Desenvolvimento

A raiz tem só as ferramentas (ESLint, Prettier e os hooks do Git); os três pacotes continuam independentes.

```bash
npm install && npm run install:all   # ferramentas + dependências dos três pacotes
npm run lint                         # ESLint nos três (lint:fix conserta o que der)
npm run format:check                 # Prettier (format aplica)
npm test                             # testes e cobertura dos três
npm run build                        # build do site
```

Os commits seguem Conventional Commits, por exemplo `fix(mobile): ...`. A estrutura do código, as
regras do repositório e os guias para agentes de IA estão no [AGENTS.md](AGENTS.md).

## Dependências com versão forçada

O campo `overrides` do `package.json` de `backend/` e `mobile/` troca pacotes indiretos com falha de
segurança conhecida por versões corrigidas, porque o pacote que os usa ainda pede a versão antiga.
Confira com `npm audit`. Quando o `sqlite3`, o `jest` e o `expo` pedirem as versões novas sozinhos, o
campo pode sair.

## Regras de negócio

Entre parênteses está o arquivo onde a regra está no código.

### ONG

- Para se cadastrar, a ONG informa nome, e-mail, WhatsApp, cidade e UF. Todos são obrigatórios; o
  e-mail tem que ser válido, o WhatsApp tem de 8 a 15 caracteres e a UF tem exatamente 2. Campo a
  mais é recusado (`backend/src/routes.js`, `POST /ongs`).
- A ONG não escolhe o ID: o sistema gera um ID aleatório de 8 caracteres (hexadecimal) e devolve só
  ele (`backend/src/utils/generateUniqueId.js`, `backend/src/controllers/OngController.js`).
- O site mostra esse ID num aviso depois do cadastro e volta para a tela de login
  (`frontend/src/pages/Register`).
- `GET /ongs` lista todas as ONGs (`OngController.js`).

### Login

- Não existe senha. A ONG entra só com o seu ID; se o ID existe, a API devolve o nome da ONG, senão
  responde 400 (`backend/src/controllers/SessionController.js`, `POST /sessions`).
- O site guarda o ID e o nome no navegador (`localStorage`) e vai para a tela de casos; se o login
  falha, mostra um aviso (`frontend/src/pages/Logon`).
- Nas chamadas seguintes, o ID da ONG vai no cabeçalho `Authorization`
  (`frontend/src/pages/Profile`, `frontend/src/pages/NewIncident`).
- Sair apaga os dados guardados no navegador e volta para o login (`frontend/src/pages/Profile`).

### Casos

- Todo caso pertence a uma ONG: é criado com o ID da ONG que veio no `Authorization`
  (`backend/src/controllers/IncidentController.js`, coluna `ong_id` em
  `backend/src/database/migrations`).
- Para criar um caso é preciso título, descrição e valor (um número), e a ONG do `Authorization` tem
  que existir; se não existir, a API responde 401 (`backend/src/routes.js`, `IncidentController.js`,
  `POST /incidents`).
- A lista pública (`GET /incidents`, usada pelo app mobile) mostra os casos de todas as ONGs, junto
  com os dados de contato da ONG (nome, e-mail, WhatsApp, cidade e UF). Vem de 5 em 5: `page` é um
  número inteiro a partir de 1 (padrão 1), e o total de casos vai no cabeçalho `X-Total-Count`
  (`IncidentController.js`, `routes.js`).
- A tela da ONG (`GET /profile`) mostra só os casos dela, todos de uma vez, com o valor em reais
  (`backend/src/controllers/ProfileController.js`, `frontend/src/pages/Profile`).
- Só a ONG dona pode apagar um caso. Outra ONG (ou ninguém logado) recebe 401; caso que não existe
  dá 404; quando apaga, a API responde 204 e o caso some da lista (`IncidentController.js`,
  `DELETE /incidents/:id`, `frontend/src/pages/Profile`).

### Erros

- Dado inválido não derruba a API: a resposta é 400 em JSON dizendo qual campo está errado
  (`backend/src/app.js`, `backend/src/routes.js`).
- No site, qualquer falha da API vira um aviso na tela e a pessoa continua onde estava
  (`frontend/src/pages`).
