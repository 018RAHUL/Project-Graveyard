# API documentation

Base URL: `/api`. Protected routes require `Authorization: Bearer <Supabase access token>`. Responses use `{success,data,message?}`. IDs are MongoDB ObjectIds.

## Health
- `GET /health` — public health check.

## Projects (authenticated)
- `GET /projects?page=1&limit=20&status=unfinished` — paginated, owner-scoped projects.
- `POST /projects` — create `{name,description?,repositoryUrl?,source:"manual"|"github",status?,abandonmentReason?}`.
- `GET /projects/:id` — details.
- `PUT /projects/:id` — partial update.
- `DELETE /projects/:id` — archive (soft-delete).

## Project DNA
- `POST /dna/draft` — GitHub-only draft. Body `{owner,repo,githubToken}`. Token must be an authorized GitHub provider token. Draft is not persisted.
- `GET /dna/:projectId` — retrieve saved DNA.
- `PUT /dna/:projectId` — confirm/update DNA. Accepts purpose, problem, languages, frameworks, technologies, architecture, features, dependencies, integrations, database, developmentStatus, challenges, improvements, reusableComponents, evidence. Save triggers embedding generation.

## GitHub
- `GET /github/profile`, `GET /github/repositories` — authenticated API routes; send GitHub OAuth provider token in `X-GitHub-Token`.

## Similarity
- `GET /similarity/:projectId` — Atlas Vector Search candidates plus Gemini explanations. Requires the configured Atlas index.

## Revival
- `POST /revivals/:projectId/assess` — generate a score, factor explanations, recommendation and three-step roadmap.
- `GET /revivals/:projectId` — history.
- `PATCH /revivals/:revivalId/tasks/:taskId` — update roadmap task fields `{title?,description?,completed?}`.

## Timeline and dashboard
- `GET /timeline/:projectId`, `POST /timeline/:projectId` (body `{title,description?,type?,occurredAt?}`).
- `GET /dashboard` — project counts, recent activity and latest revivals.

All project-scoped reads and writes filter by authenticated user ID. Never trust a user ID supplied in the request body.
