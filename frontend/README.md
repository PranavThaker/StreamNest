# StreamNest frontend

React 19 with Vite. It covers every feature of the backend in the folder above.

## Run it

1. In the project root, start the backend: `npm run dev`. It needs `PORT=8000` and `CORS_ORIGIN=http://localhost:5173` in `.env`.
2. In this folder: `npm install` the first time, then `npm run dev`.
3. Open http://localhost:5173. Use `localhost`, not `127.0.0.1`: the backend only accepts that address.

If the backend runs somewhere else, copy `.env.example` to `.env` and change the URL.

## Where things are

| Path | What it holds |
|---|---|
| `src/main.jsx` | The list of pages and their addresses |
| `src/api.js` | Every call to the backend, including the automatic token refresh |
| `src/auth.jsx` | Who is logged in, and which pages need a login |
| `src/hooks.js` | `useLoad`, which gives each page its data, loading and error states |
| `src/pages/` | One file per page |
| `src/components/` | Pieces shared between pages |
| `src/styles.css` | All styling. The colours are at the top |

## Good to know

- Search and "Most viewed" work on the list already loaded in the browser, because the backend has no search or sorting yet.
- `StrictMode` is off on purpose. In development it runs effects twice, and the backend would count two views per visit.
