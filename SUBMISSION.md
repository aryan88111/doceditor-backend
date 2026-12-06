# Submission Checklist

## Included in Repository
- `backend/` — NestJS REST API, Prisma schema & SQL migration (`0001_init`), seed script, Swagger/OpenAPI spec (`openapi.json`), and Jest unit tests.
- `frontend/` — React 19 + Vite + Tailwind CSS + TipTap rich-text editor + auto-generated Hey API SDK (`src/api/generated`).
- `docker-compose.yml` — Local PostgreSQL 16 setup.
- `README.md` — Local setup, run instructions, demo credentials, and supported file formats (`.txt`, `.md`, `.docx`).
- `ARCHITECTURE.md` — System design, prioritization tradeoffs, and next steps.
- `AI_WORKFLOW.md` — Summary of AI tools used, corrections made, and verification steps.

## Working Status
- **Working**: Document CRUD, inline rename, TipTap rich-text formatting (Bold, Italic, Underline, H1–H3, Bulleted/Numbered lists), debounced autosave + `Ctrl/Cmd+S`, `.txt`/`.md`/`.docx` file import, JWT auth + one-click demo accounts, role-based sharing (`OWNER`, `EDITOR`, `VIEWER`), Prisma migrations, OpenAPI Hey API codegen, and backend unit tests.
- **Incomplete / Deprioritized**: Real-time WebSocket multi-cursor editing, PDF/Markdown export, and document version history (documented in `ARCHITECTURE.md`).
