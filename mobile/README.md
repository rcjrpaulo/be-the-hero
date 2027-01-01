# Be The Hero — mobile app

The helper's app: it shows the incidents registered by the NGOs and lets the person contact the NGO by WhatsApp or e-mail.
Built with Expo SDK 58 (React Native 0.88, React 19) and Expo Router.

## How to run

It needs Node 22.13+ or 24.3+ and the backend (`../backend`) running on port 3333.

```bash
npm install
cp .env.example .env   # set EXPO_PUBLIC_API_URL to the address of the backend
npm start              # then: "a" (Android), "i" (iOS) or "w" (web)
```

`EXPO_PUBLIC_API_URL` is the address of the backend. On a physical phone use the computer's IP on the local network (e.g. `http://192.168.0.10:3333`); on the Android emulator use `http://10.0.2.2:3333`. Without the variable, the app uses `http://localhost:3333`.

## Structure

| Path | What it is |
| --- | --- |
| `src/app/_layout.js` | Stack navigation (Expo Router), with no native header |
| `src/app/index.js` | Route `/` → incident list screen |
| `src/app/detail.js` | Route `/detail` → incident detail screen |
| `src/pages/Incidents` | Incident list screen and its styles |
| `src/pages/Detail` | Incident detail screen and its styles |
| `src/hooks/useIncidents.js` | Paginated fetch of the incidents |
| `src/utils/formatCurrency.js` | Formatting in reais |
| `src/services/api.js` | HTTP client (axios) of the backend |
| `__tests__` | Tests (Jest + Testing Library) |

## Business rules

Incident list (`src/pages/Incidents/index.js`; the fetching is in `src/hooks/useIncidents.js`):

1. When the app opens, it fetches the first page of incidents from the backend: `GET /incidents?page=1` (`useEffect` → `loadIncidents`). The backend returns 5 incidents per page.
2. The total number of incidents comes from the `X-Total-Count` header of the response and is shown at the top: "Total de N casos" (`setTotal`). Before the first response the total is 0.
3. Each incident shows the name of the NGO, the title and the value in reais, in the Brazilian format, for example `R$ 1.234,50` (`src/utils/formatCurrency.js`).
4. When the person gets near the end of the list (20% left — `onEndReachedThreshold={0.2}`), the app fetches the next page and appends the new incidents to the ones already on the screen (`onEndReached` → `loadIncidents`).
5. The app does not run two fetches at the same time: while one has not finished, new requests are ignored (`paging.current.loading`).
6. When the number of incidents on the screen equals the total, the app stops fetching (`paging.current.finished`).
7. If the fetch fails (backend down, no network), the list stays as it was, a warning goes to the console and the same page is tried again the next time the list asks for more incidents (`catch`/`finally` in `loadIncidents`).
8. "Ver mais detalhes" opens the detail screen, taking the data of the incident and the NGO along (`navigateToDetail` → `router.push('/detail')`).

Incident detail (`src/pages/Detail/index.js`):

9. Shows the NGO with city and state ("Nome de Cidade/UF"), the title of the incident and the value in reais.
10. The contact message is always the same, only the data changes (`message`):
    `Olá {NGO}, estou entrando em contato pois gostaria de ajudar no caso "{title}" com o valor de {value in reais}`.
11. WhatsApp button: opens WhatsApp at the NGO's number with the message already written (`sendWhatsapp` → `whatsapp://send?phone={whatsapp}&text={message}`). The message is encoded so it arrives whole even with `&`, `#`, `?` or `%` in the text.
12. Email button: opens the e-mail app with the NGO's e-mail as the recipient, the subject `Herói do caso: {title}` and the same message in the body (`sendMail` → `MailComposer.composeAsync`).
13. The arrow at the top goes back to the list (`navigateBack` → `router.back()`).

General:

14. The app only reads data: it has no login or registration. NGOs and incidents are registered on the site (`../frontend`).
15. The screens have no native header; the top of each screen is drawn by the app itself (`src/app/_layout.js`, `headerShown: false`).

## Tests

```bash
npm test
```

Runs Jest (`jest-expo` preset) with coverage. The tests open the real app through Expo Router (`renderRouter`), with the backend, WhatsApp (`Linking.openURL`) and e-mail (`expo-mail-composer`) mocked.

The command fails if the coverage of `src/**/*.js` drops below 99% in statements, branches, functions or lines (`coverageThreshold` in `package.json`). No file in `src` is left out.
