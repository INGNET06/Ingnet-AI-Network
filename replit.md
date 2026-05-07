# INGNET VPN

A full-stack VPN key management platform for admins and VIP users. Admins distribute encrypted VPN keys (VLESS, VMESS, TROJAN, SS, WireGuard, Amnezia, OVPN) to verified VIP clients. Features 5 themes, GitHub auto-import by day of week, Russian/English interface, and an Engineer Menu with NEXUS — an internal AI assistant that can control the entire platform via chat.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/ingnet-vpn run dev` — run the frontend (port 20330)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + pino logging
- DB: PostgreSQL + Drizzle ORM
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + wouter routing
- Charts: recharts
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all contracts)
- `lib/db/src/schema/` — Drizzle ORM table definitions
  - `vpn-keys.ts` — VPN keys table
  - `vip-codes.ts` — VIP codes table
  - `admin-settings.ts` — Admin settings + all AI feature flags + AI provider config
  - `github-configs.ts` — GitHub import configs per day
  - `key-comments.ts` — AI comments on keys
- `lib/api-client-react/src/generated/` — Generated React Query hooks
- `lib/api-zod/src/generated/` — Generated Zod validation schemas
- `artifacts/api-server/src/routes/` — Backend route handlers
  - `ai.ts` — NEXUS AI chat endpoint with full platform tool use
- `artifacts/ingnet-vpn/src/` — React frontend
  - `lib/lang-context.tsx` — RU/EN i18n context
  - `components/ai-chat.tsx` — NEXUS AI chat panel
  - `pages/admin/ai.tsx` — AI assistant admin page

## Architecture decisions

- Single `admin_settings` row stores all settings + AI feature flags + AI provider config (key, base URL, model, provider type)
- VIP code verification binds to device ID (localStorage UUID fingerprint) on first use — 30-min timer logic is client-side
- Copy protection: keys marked `copyProtected=true` are hidden from non-VIP users
- 5 themes (default, steampunk, cyberneon, void, sakura) via CSS custom properties + ThemeContext
- AI modules all gated by boolean flags in `admin_settings` — Engineer Menu is the sole control
- GitHub import fetches JSON from configured URLs and ingests keys by day of week
- Language toggle (RU/EN) in the header — persisted to localStorage
- NEXUS AI chat: all calls proxied through `/api/ai/chat` backend — API key never exposed to client

## NEXUS AI Assistant

The internal AI command interface ("NEXUS") can control the entire platform:
- **Any API supported**: OpenAI, OpenRouter, Groq, Together AI, Anthropic, any custom OpenAI-compatible endpoint
- **Configure**: Engineer Menu → AI Configuration (set provider, API key, base URL, model)
- **Enable floating chat**: Engineer Menu → toggle "ИИ-чат включён"
- **Available tools**: create/update/delete VPN keys, manage VIP codes, update settings, toggle modules, change theme, get analytics
- **Accessible**: floating button on all pages (when enabled) + dedicated `/admin/ai` page

## Product

- **Хаб (`/`)**: Активные VPN-узлы сегодня, VIP-доступ, переключение тем
- **Браузер (`/keys`)**: Все ключи с фильтрами по дню и протоколу
- **Аналитика (`/analytics`)**: Телеметрия — распределение протоколов, расписание, последние ключи
- **Команды (`/admin`)**: Защищённая паролем панель — CRUD ключей, VIP-коды, GitHub синхронизация, Инженерное меню, ИИ-ассистент

## User preferences

- Admin password default: `ingnet2026`
- Default theme: `default` (dark navy/cyan cyberpunk)
- Default language: Russian (ru)

## Gotchas

- After OpenAPI spec changes, always run codegen: `pnpm --filter @workspace/api-spec run codegen`
- After codegen, manually set `lib/api-zod/src/index.ts` to only `export * from "./generated/api";` (orval regenerates with stale exports otherwise)
- `pnpm --filter @workspace/db run push` to apply schema changes to dev DB
- AI API key is stored in DB and never sent to the client — all AI calls go through the backend `/api/ai/chat`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
