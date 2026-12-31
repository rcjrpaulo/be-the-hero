# Be The Hero — app mobile

App do herói: mostra os casos cadastrados pelas ONGs e deixa a pessoa entrar em contato com a ONG por WhatsApp ou e-mail.
Feito com Expo SDK 58 (React Native 0.88, React 19) e Expo Router.

## Como rodar

Precisa de Node 22.13+ ou 24.3+ e do backend (`../backend`) rodando na porta 3333.

```bash
npm install
cp .env.example .env   # ajuste EXPO_PUBLIC_API_URL para o endereço do backend
npm start              # depois: "a" (Android), "i" (iOS) ou "w" (web)
```

`EXPO_PUBLIC_API_URL` é o endereço do backend. Em celular físico use o IP do computador na rede local (ex.: `http://192.168.0.10:3333`); no emulador Android use `http://10.0.2.2:3333`. Sem a variável, o app usa `http://localhost:3333`.

## Estrutura

| Caminho | O que é |
| --- | --- |
| `src/app/_layout.js` | Navegação em pilha (Expo Router), sem cabeçalho nativo |
| `src/app/index.js` | Rota `/` → tela de lista de casos |
| `src/app/detail.js` | Rota `/detail` → tela de detalhe do caso |
| `src/pages/Incidents` | Tela de lista de casos e seus estilos |
| `src/pages/Detail` | Tela de detalhe do caso e seus estilos |
| `src/hooks/useIncidents.js` | Busca paginada dos casos |
| `src/utils/formatCurrency.js` | Formato em reais |
| `src/services/api.js` | Cliente HTTP (axios) do backend |
| `__tests__` | Testes (Jest + Testing Library) |

## Regras de negócio

Lista de casos (`src/pages/Incidents/index.js`; a busca fica em `src/hooks/useIncidents.js`):

1. Ao abrir o app, ele busca a primeira página de casos no backend: `GET /incidents?page=1` (`useEffect` → `loadIncidents`). O backend devolve 5 casos por página.
2. O total de casos vem do cabeçalho `X-Total-Count` da resposta e aparece no topo: "Total de N casos" (`setTotal`). Antes da primeira resposta o total é 0.
3. Cada caso mostra o nome da ONG, o título e o valor em reais, no formato brasileiro, por exemplo `R$ 1.234,50` (`src/utils/formatCurrency.js`).
4. Quando a pessoa chega perto do fim da lista (faltando 20% — `onEndReachedThreshold={0.2}`), o app busca a página seguinte e junta os casos novos aos que já estavam na tela (`onEndReached` → `loadIncidents`).
5. O app não faz duas buscas ao mesmo tempo: enquanto uma busca não termina, novos pedidos são ignorados (`if (loading) return`).
6. Quando a quantidade de casos na tela é igual ao total, o app para de buscar (`incidents.length === Number(total)`).
7. Se a busca falhar (backend fora do ar, sem rede), a lista fica como estava, um aviso vai para o console e a mesma página é tentada de novo na próxima vez que a lista pedir mais casos (`catch`/`finally` em `loadIncidents`).
8. "Ver mais detalhes" abre a tela de detalhe levando os dados do caso e da ONG (`navigateToDetail` → `router.push('/detail')`).

Detalhe do caso (`src/pages/Detail/index.js`):

9. Mostra a ONG com cidade e UF ("Nome de Cidade/UF"), o título do caso e o valor em reais.
10. A mensagem de contato é sempre a mesma, só mudam os dados (`message`):
    `Olá {ONG}, estou entrando em contato pois gostaria de ajudar no caso "{título}" com o valor de {valor em reais}`.
11. Botão WhatsApp: abre o WhatsApp no número da ONG com a mensagem já escrita (`sendWhatsapp` → `whatsapp://send?phone={whatsapp}&text={mensagem}`). A mensagem vai codificada para chegar inteira mesmo com `&`, `#`, `?` ou `%` no texto.
12. Botão Email: abre o app de e-mail com destinatário = e-mail da ONG, assunto `Herói do caso: {título}` e a mesma mensagem no corpo (`sendMail` → `MailComposer.composeAsync`).
13. A seta no topo volta para a lista (`navigateBack` → `router.back()`).

Geral:

14. O app só lê dados: não tem login nem cadastro. Quem cadastra ONGs e casos é o site (`../frontend`).
15. As telas não têm cabeçalho nativo; o topo de cada tela é desenhado pelo próprio app (`src/app/_layout.js`, `headerShown: false`).

## Testes

```bash
npm test
```

Roda o Jest (preset `jest-expo`) com cobertura. Os testes abrem o app de verdade pelo Expo Router (`renderRouter`), com o backend, o WhatsApp (`Linking.openURL`) e o e-mail (`expo-mail-composer`) simulados.

O comando falha se a cobertura de `src/**/*.js` ficar abaixo de 99% em statements, branches, functions ou lines (`coverageThreshold` em `package.json`). Nenhum arquivo de `src` fica de fora da conta.
