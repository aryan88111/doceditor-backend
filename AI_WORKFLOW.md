# AI-Native Workflow Note

## 1. AI Tools Used
- **Antigravity (AI Coding Agent)** for architecture planning, monorepo scaffolding, NestJS/Prisma/TipTap implementation, OpenAPI Hey API integration, and test authoring.

## 2. Where AI Materially Sped Up Work
- **End-to-End Boilerplate & Wiring**: Scaffolding separate `backend/` (NestJS + Prisma + Swagger) and `frontend/` (Vite + React + Tailwind v4 + TipTap + Hey API) workspaces with consistent DTOs and TypeScript configs.
- **HTML-to-TipTap JSON Converter**: Writing the structured `FileParserService` to map `.txt`, `.md` (`marked`), and `.docx` (`mammoth`) into TipTap ProseMirror JSON nodes (`heading`, `paragraph`, `bulletList`, `orderedList`, `bold`, `italic`, `underline`).
- **Unit Test Scaffolding**: Generating focused Jest test suites for file parsing and RBAC sharing edge cases.

## 3. What AI-Generated Output Was Changed or Rejected
- **Workspace Layout**: Initial scaffolding used `apps/api` and `apps/web`; restructured to explicit `backend/` and `frontend/` directories to keep deployment and reviewer navigation straightforward.
- **OpenAPI DTO Typing**: Initial OpenAPI export emitted `sourceFileName` as a generic object because `@ApiPropertyOptional({ nullable: true })` lacked `type: String`. Caught via `tsc -b` after Hey API codegen, fixed in the NestJS DTO, and regenerated.
- **OpenAPI Export Script**: Guarded `bootstrap()` in `backend/src/main.ts` with `require.main === module` so `export-openapi.ts` exports `openapi.json` and exits cleanly without binding port `3001`.

## 4. Verification & Quality Checks
- **Type-Checking & Build**: Verified both `backend` (`nest build`) and `frontend` (`tsc -b && vite build`) pass with zero errors after regenerating the Hey API SDK (`npm run codegen`).
- **Automated Tests**: Ran `npm test` (Jest) covering `.txt`/`.md` parsing, invalid/empty file rejection, and RBAC permission boundaries (`OWNER`, `EDITOR`, `VIEWER`, unauthorized access, self-share, unknown email).
