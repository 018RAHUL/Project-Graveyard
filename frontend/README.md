# Project Graveyard — Frontend

React 19 + Vite frontend for Project Graveyard. The interface follows the original dark, graveyard-inspired visual direction with a responsive archive workspace.

## Requirements
- Node.js 20.19+ (or 22.12+)
- The Project Graveyard Express API running locally
- Supabase project configured for Email and GitHub OAuth

## Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Set the values in `.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

The Supabase GitHub provider must be enabled in the Supabase dashboard. Configure the local and deployed redirect URLs in Supabase Auth. The GitHub OAuth app needs the callback URL shown by Supabase.

## Run

```bash
npm run dev
```

## Quality checks

```bash
npm run build
npm run lint
```

## Routes

| Route | Screen |
| --- | --- |
| `/auth` | Sign in / sign up / GitHub OAuth |
| `/` | Dashboard and recent activity |
| `/projects` | Searchable project archive |
| `/projects/new` | Manual project and Project DNA creation |
| `/projects/:id` | Project overview, DNA, connections, revival, timeline |
| `/projects/:id/edit` | Edit project and Project DNA |
| `/github/import` | GitHub repositories and reviewed AI DNA import |
| `/connections` | Cross-project similarity discovery |
| `/revival` | AI revival assessment and roadmap |
| `/activity` | Workspace activity |
| `/settings` | Profile, GitHub status, sign out |

## Integration notes
- Manual project creation does not call Gemini to draft DNA. The user fills the shared Project DNA fields and saves them.
- GitHub import requests a draft from the backend and shows the returned draft for review before saving.
- Project DNA is saved through the backend after the project record is created or edited. Embedding generation is handled by the backend after DNA confirmation.
- Similarity and revival screens require their corresponding Gemini and MongoDB Atlas Vector Search backend configuration.
- The browser only receives the Supabase public/anon key. Never put Supabase service-role, Gemini, MongoDB, or GitHub client secrets in `VITE_` variables.
