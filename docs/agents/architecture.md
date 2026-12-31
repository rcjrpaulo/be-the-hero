# Arquitetura

Três programas que só se falam por HTTP. Nenhum importa código do outro.

```
frontend (ONG)  ──┐
                  ├── HTTP/JSON ──> backend ──> SQLite
mobile (herói)  ──┘
```

## Backend (Express)

`server.js` → `app.js` → `routes.js` → `controllers/` → `database/connection.js`

- **`app.js`** monta o Express (CORS, JSON, rotas, erros do celebrate) sem abrir porta. Quem abre é `server.js`; por
  isso os testes importam `app`.
- **`routes.js`** é o único lugar com endereço e validação. A validação acontece antes do controller, que já recebe
  dado no formato certo.
- **`controllers/`** exportam um objeto com `index`, `create`, `delete` e falam direto com o Knex. A regra é curta e
  mora ali: "só a dona apaga" está em `IncidentController.delete`. Não há camada de serviço ou repositório, e o tamanho
  do projeto não pede. Se a mesma regra passar a ser usada por dois controllers, extraia uma função para `utils/`.
- **`utils/`** tem função sem banco e sem HTTP (`generateUniqueId.js`).

Rota nova: valide em `routes.js`, crie o método no controller do recurso e o teste em `tests/integration/`.

## Frontend (React + Vite)

`index.jsx` → `App.jsx` → `routes.jsx` → `pages/<Tela>/` → `services/api.js`

- Cada tela é uma pasta com `index.jsx` e `styles.css`. A tela guarda o próprio estado com `useState`; não há estado
  global. O que atravessa telas é a sessão, no `localStorage` (`ongId`, `ongName`).
- `services/api.js` é a única instância do Axios. O endereço vem de `VITE_API_URL`.
- Campo só com placeholder e botão só com ícone levam `aria-label`. O efeito que busca dados ignora a resposta que
  chega depois de sair da tela (`pages/Profile`).
- Falha da API vira `alert` na própria tela, com a pessoa onde estava. **Exceção conhecida:** a busca inicial de
  `pages/Profile` não trata erro; a lista só fica vazia.

Ainda não existe `components/`: crie quando uma peça visual for usada por mais de uma tela.

## Mobile (Expo)

`src/app/` (rotas) → `src/pages/<Tela>/` → `src/hooks/` e `src/utils/` → `src/services/api.js`

- **`src/app/`** é do Expo Router: cada arquivo vira uma rota. Só reexporta a tela (`detail.js` → `pages/Detail`).
  Não ponha componente ou função auxiliar ali, porque viraria endereço.
- **`src/pages/`** tem a tela e os estilos (`StyleSheet`), sem busca de dados.
- **`src/hooks/useIncidents.js`** guarda a paginação. O que a tela mostra (casos e total) é estado; o controle (página,
  trava de busca dupla, fim da lista) é `ref`, porque precisa valer na hora e não redesenha nada.
- **`src/utils/formatCurrency.js`** é o único lugar que formata reais no app.
- O caso vai da lista para o detalhe pelos parâmetros da rota, sem nova chamada à API.

## Por que não há código compartilhado

O site e o app formatam reais e chamam a API cada um do seu jeito. São poucas linhas e os empacotadores são diferentes
(Vite e Metro); uni-los pediria workspaces, que o projeto não usa de propósito.

## Referências

- Express: [segurança](https://expressjs.com/en/security) e
  [desempenho e confiabilidade](https://expressjs.com/en/advanced/best-practice-performance.html). No Express 5 o erro de
  um controller `async` já chega ao tratador de erros, por isso não há `try/catch` neles
- Knex: [migrations](https://knexjs.org/guide/migrations.html)
- React: [sincronizar com efeitos](https://react.dev/learn/synchronizing-with-effects) e
  [eslint-plugin-react-hooks](https://react.dev/reference/eslint-plugin-react-hooks)
- Expo Router: [conceitos](https://docs.expo.dev/router/basics/core-concepts/): só rota dentro de `src/app`
- React Native: [acessibilidade](https://reactnative.dev/docs/accessibility)
- Testing Library: [prioridade das buscas](https://testing-library.com/docs/queries/about)
