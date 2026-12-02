# Nexora.ai

Run `npm run dev` with Node 22. Chat history is stored in this browser. Set `NEXORA_API_KEY`, `NEXORA_MODEL`, and optionally `NEXORA_BASE_URL` (default `https://api.openai.com/v1`) to enable an OpenAI-compatible provider. A configured provider also requires `NEXORA_WORKSPACE_PASSWORD` (at least 16 characters). Sign in as `workspace` through HTTPS (or loopback in development). The server limits provider requests to 12 per minute per process. This is a single-workspace gate, not multi-tenant identity or a distributed quota; do not use it for a shared public deployment.

`GET /api/config` reports configuration, not health. `POST /api/chat` accepts `{messages:[{role,content}]}` and returns `{content}` or `{error}`. No tools are executed. Run `npm test` for local validation.

## Roadmap
1. Local chat workspace and server-side provider adapter (this slice).
2. Identity, tenant-scoped persistence, quotas, and live provider contract checks before shared deployment.
3. Streaming, provider capability metadata, model comparison, and evaluation.
4. Read-only research and knowledge sources with citations, then declarative skills with reviewed permissions.
5. Durable jobs, approval gates, artifact and media adapters. Keep third-party executable code disabled pending isolation and audit controls.
