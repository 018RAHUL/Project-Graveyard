# Database schema

MongoDB Atlas is the application database. Supabase is used for authentication and optional file storage only.

| Collection | Main fields | Ownership |
|---|---|---|
| users | supabaseId, email, fullName, githubUsername, githubConnected | Supabase identity |
| projects | userId, name, description, repositoryUrl, source, status, abandonmentReason | userId |
| projectdnas | userId, projectId, purpose, problem, languages, frameworks, technologies, architecture, features, dependencies, integrations, evidence, confirmed, version | userId + projectId |
| embeddings | userId, projectId, model, dimensions, vector, contentHash | userId + projectId |
| revivals | userId, projectId, score, factors, reasons, recommendation, path, roadmap | userId + projectId |
| timelines | userId, projectId, type, title, description, occurredAt | userId + projectId |
| activities | userId, projectId, type, message, metadata | userId |

Project DNA is unique per project and uses the same shape for manual and imported projects. Embeddings are generated only after DNA is saved as confirmed. Vector search index definition is in `database/indexes/vector-search.index.json`; verify model dimensions in your deployed environment before creating the index.

Every API query must constrain records by the verified Supabase user ID. Never use a request-supplied owner ID. Add Atlas backups and least-privilege database credentials for production.
