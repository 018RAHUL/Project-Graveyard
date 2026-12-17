# AI workflows

## 1. GitHub Project DNA
Only GitHub-imported repositories use Gemini to draft DNA. The service reads repository metadata, README and root file names through the authorized GitHub API token, then asks the DNA model for structured fields and evidence confidence. This is a bounded repository snapshot, not a full codebase audit. The user must review and confirm the draft through `PUT /dna/:projectId`.

## 2. Confirmed DNA embeddings
Manual DNA is user-entered. Both workflows share the ProjectDNA model. Saving confirmed DNA stores it before attempting embedding generation. The vector stores model name and dimensions. Configure Atlas Vector Search dimensions to match the actual embedding output. Re-save DNA after changing the embedding model to rebuild vectors.

## 3. Similarity
Atlas Vector Search retrieves candidates only within the authenticated user's projects. Gemini compares the source and candidates and returns overlaps, differences, reusable component suggestions and evidence. Similarity is not proof of code compatibility or license compatibility.

## 4. Revival
Gemini receives project metadata and saved DNA, then returns a 0–100 estimate, named factors, reasons, a recommendation/path and a practical roadmap. It is an AI-assisted estimate, not objective project quality. Roadmap tasks are persisted and individually editable.

## Configuration and failure handling
Configure `GEMINI_DNA_API_KEY/MODEL`, `GEMINI_SIMILARITY_API_KEY/MODEL`, `GEMINI_REVIVAL_API_KEY/MODEL`, and `GEMINI_EMBEDDING_MODEL`. Keys remain server-side. Missing keys return service-unavailable errors. Provider rate limits/timeouts should be retried by the user after backoff; avoid blind automatic retries that duplicate paid calls. Separate task keys do not imply separate billing quotas.
