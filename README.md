# Smart Department Document Hub backend

Express and MongoDB API with cookie sessions, five roles, private file storage, a Redis/BullMQ OCR worker, Tesseract, optional Google Vision image OCR, staff review, versions, archive/restore, document links, CSV and retained audit records. React can be connected later.

## Run with Docker

1. Run `docker compose -f docker-compose.yml up --build -d` from this folder.
2. Create the first administrator with `docker compose -f docker-compose.yml exec -e ADMIN_EMAIL=you@example.com -e ADMIN_PASSWORD=your-long-password api npm run seed`. Choose a unique password of at least 12 characters.
3. The API is available at `http://localhost:3000/api`. Sign in through `POST /auth/login` with email and password. Retain its session cookie and send the returned `csrf` value as `x-csrf-token` on every mutation.

## Local development

Use Node 22 or newer, MongoDB and Redis. Install Poppler (`pdftoppm`) for PDF OCR. Copy `server/.env.example` to `server/.env`, run `npm ci`, then `npm start` and `npm run worker` in separate terminals. Download English Tesseract data into the configured assets directory first, as the Dockerfile does. Run `npm test` for policy and API integration tests. Integration tests download a temporary MongoDB binary on first use.

## Frontend API contract

All paths below are relative to `/api`. Requests use JSON except file uploads. Unauthorized resources return 404. Authentication failures return 401. Mutations require the CSRF header.

| Method and path | Behavior |
| --- | --- |
| POST /auth/login | Email/password login, returns user and CSRF token |
| GET /auth/me; POST /auth/logout | Session identity and logout |
| GET /categories | Categories allowed for the role |
| GET, POST /users; PATCH /users/:id | Admin user management |
| POST /uploads | Multipart `files`, maximum 10 files of 20 MB each |
| GET /jobs/:versionId | Poll queued, processing, needs_review or failed state |
| GET /documents | Scoped list, category and page filters |
| GET, PATCH /documents/:id | Read or edit title/category/studentIds/metadata; edits require revision |
| GET, POST /documents/:id/versions | Version history and multipart `file` upload |
| GET /documents/:id/file/:versionId | Authorized inline file response |
| POST /documents/:id/approve/:versionId | Verify ownership and publish a processed version |
| POST /documents/:id/archive; /restore | Archive or restore to restricted review state |
| DELETE /documents/:id | Admin permanent deletion and retained audit event |
| DELETE /documents/:id/versions/:versionId | Admin version deletion; active deletion unpublishes |
| POST /documents/:id/cloud-ocr/:versionId | Admin sets confirmNonSensitive=true for an inactive version |
| GET /search | q, category, from, to, format=csv; returns snippet and literal match |
| GET /audit | Admin only; documentId and format=csv supported |
| GET, POST /documents/:id/links | Permission-filtered relations; POST target and relation |

The frontend should render snippets as plain text and highlight literal `match` text safely. Render original scans with their API content type. Save `revision` from the latest document response for edits. Create student accounts first, then assign their IDs during review. Processing never grants student access automatically.

## Deployment and implementation limits

The Compose file provides persistent local MongoDB, Redis and shared upload volumes. For production, use authenticated private database/Redis connections, HTTPS with a same-origin reverse proxy, `NODE_ENV=production`, and the matching `APP_ORIGIN`. Back up both MongoDB and the uploads volume. Configure VISION_API_KEY only on the worker and set CLOUD_OCR_ENABLED=true on the API to expose the approved cloud flow. Do not commit credentials or real documents.

This implementation uses bounded, database-authorized text scanning (200 results), not Atlas Search indexes or semantic search. It is suitable for a small demo dataset; replace it with indexed search before large deployments. OCR renders PDF pages through Poppler and appends available digital text, so text can be duplicated. All OCR results require human review. Name extraction is label-based and handwriting accuracy varies. Cloud OCR currently handles images; PDF and TIFF frame handling use local OCR. Poll job status instead of SSE.

Audit entries are append-only at the API layer, with no audit update/delete routes. MongoDB administrative access can change them. Mutations and audit writes are not transactional. Concurrent worker/delete and multi-step storage failures require additional production hardening. Worker concurrency is one. Dependency and deployment verification results are recorded in VERIFICATION.md.

## Git handoff

Commit this folder including source, tests, Compose, Dockerfile, README and package lockfile. Ignore node_modules, .env, runtime data and OCR assets. Backend entry points are server/src/index.js and server/worker/index.js. Feature routes, models, middleware, services, pipeline stages, rules, configuration and utilities live in their agreed folders. See docs/backend-structure.md.
