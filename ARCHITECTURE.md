# Architecture & Product Prioritization Note

## 1. What We Prioritized & Why

Within a 4–6 hour timebox, we prioritized **depth, reliability, and end-to-end type safety** over breadth:

1. **Coherent Rich-Text Persistence (TipTap JSONB)**:
   - Instead of storing raw HTML (which risks XSS and lossy formatting round-trips), documents are stored as TipTap ProseMirror JSON in PostgreSQL `JSONB` columns alongside a `plainTextPreview` string for fast dashboard rendering.
2. **Real Access Control (`OWNER` / `EDITOR` / `VIEWER`)**:
   - Sharing is enforced on the backend in `DocumentsService` (not just hidden in the UI). Viewers receive `403 Forbidden` on `PATCH`, non-owners receive `403` on `DELETE` or share management, self-sharing is blocked, and re-sharing updates roles idempotently via a unique `(documentId, userId)` constraint.
3. **End-to-End Type Safety via OpenAPI + Hey API**:
   - NestJS DTOs (`class-validator` + `@nestjs/swagger`) emit `backend/openapi.json`. `@hey-api/openapi-ts` generates the typed client in `frontend/src/api/generated`, catching schema drift at compile time.
4. **Structured File Import (`.txt`, `.md`, `.docx`)**:
   - Uploaded files are validated by extension and size (5 MB max) via Multer, parsed on the backend (`marked` for Markdown, `mammoth` for `.docx`), and converted into TipTap JSON nodes so imported headings, lists, and marks are immediately editable.

## 2. System Architecture

```text
React + Tailwind + TipTap
        │
        ▼ (@hey-api/openapi-ts SDK + Bearer JWT)
NestJS REST API (/api/*)
  ├── JwtAuthGuard + ValidationPipe + HttpExceptionFilter
  ├── DocumentsService (CRUD, RBAC, Sharing)
  └── FileParserService (.txt, .md, .docx -> TipTap JSON)
        │
        ▼ (Prisma ORM)
PostgreSQL (User, Document, DocumentShare)
```

## 3. Intentionally Deprioritized & Next 2–4 Hours

- **Deprioritized**: Real-time multi-cursor CRDTs (Yjs/WebSockets), inline comments, and version history — these add significant operational complexity without improving the core single-editor + sharing workflow.
- **With another 2–4 hours**:
  1. Add **Export to Markdown / PDF** from TipTap JSON.
  2. Add **Document Version History** snapshots on save.
  3. Add **WebSocket presence indicators** ("Bob is currently viewing") using NestJS Gateways.
  4. Add Playwright E2E tests against a test PostgreSQL database.
