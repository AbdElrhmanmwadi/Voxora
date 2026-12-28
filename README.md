# Voxora

Web client (Arabic and English) for the [RAG Knowledge Engine](https://github.com/AbdElrhmanmwadi/rag-knowledge-engine):
upload documents, chat with them, ask by voice, search, and translate files.
The mobile app, [knowledge-engine-mobile](https://github.com/AbdElrhmanmwadi/knowledge-engine-mobile),
uses the same accounts, projects and design.

React 18, TypeScript, Vite, Tailwind CSS, Zustand and Axios.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173. The backend must be running; API calls go to
`http://localhost:8000` unless `API_PROXY_TARGET` says otherwise.

## Settings

Set these when building, for example in Vercel's project settings.

| Variable | Meaning |
| --- | --- |
| `VITE_API_BASE_URL` | Address of the backend, without a final slash. **Required in production**: the site and the API are on different addresses there. Leave it out in development. |
| `VITE_GOOGLE_CLIENT_ID` | Shows "Sign in with Google". See `oauth-production.md`. |
| `VITE_VOICE_ENABLED` | `false` hides everything that uses the microphone. |

The backend must also allow the site's address (CORS).

## Check

```bash
npm run typecheck
npm test
npm run build
```

## Code

- `src/core`: API client and session, layout, shared components, texts and theme.
- `src/features/<name>`: one folder for each feature, with its API calls, state and pages.
- `src/i18n`: every text, in English and Arabic. A test checks that both files match the code.
