# Database (SQLite + Drizzle)

## Overview

Mandaozi uses a local SQLite database as the canonical store for reference content and user progress.

- **Engine:** SQLite via `better-sqlite3`
- **ORM:** Drizzle ORM (`drizzle-orm/better-sqlite3`)
- **DB file:** `data/m.db` (override with `SQLITE_PATH`)
- **Schema:** `src/db/schema.ts` (re-exports `src/db/schema/content.ts`, `phonics.ts`, `users.ts`)
- **Migrations:** `src/db/migrations/`
- **Seed:** `src/db/seed/`

## Commands

```bash
bun run db:generate   # generate SQL migration from Drizzle schema
bun run db:migrate    # apply migrations
bun run db:push       # push schema directly (dev only)
bun run db:seed       # idempotent seed from source constants (includes global world CMS content)
bun run db:backfill   # run backfills (world CMS delegates to the same idempotent world seed)
bun run db:studio     # drizzle-kit studio
bun run db:reset      # delete local DB, migrate, seed
```

## Reference/Seed Tables

| Table | Source | Notes |
|---|---|---|
| `vocabulary_words` | `src/lib/vocab.ts` | HSK vocab; explicit `meaning_en`/`meaning_id` columns, mapped to legacy `VocabWord` shape in repo |
| `world_categories` | `src/modules/world/constants/world.ts` | World categories |
| `world_category_lessons` | `src/modules/world/constants/world.ts` | Lessons per category |
| `world_tone_options` | `src/modules/world/constants/world.ts` | Tone options |
| `roadmaps` | `src/modules/roadmaps/constants/roadmap-data.ts` | Roadmap definitions |
| `roadmap_nodes` | roadmap data | Node graph, positions, lesson info |
| `roadmap_node_prerequisites` | roadmap data | Normalized prerequisite edges |
| `roadmap_edges` | roadmap data | Visual/flow edges |
| `phonics_symbols` | `src/modules/practice-pinyin-zhuyin/constants/{pinyin,zhuyin}.ts` | Pinyin/Zhuyin symbols |
| `phonics_rules` | phonics constants | Rules/tips |
| `phonics_lessons` | phonics constants | Lesson metadata |
| `phonics_exercises` | phonics constants | Exercises; variant payloads stored as JSON columns |

## User/Progress Tables

| Table | Purpose |
|---|---|
| `users` | Local user identity (`local-user` until auth integration) |
| `user_profiles` | Settings/profile (goal, level, language, theme, onboarding, etc.) |
| `user_progress` | XP, streak, accuracy, counts |
| `user_favorites` | Favorite vocabulary hanzi |
| `user_task_completions` | Completed task IDs |
| `user_lesson_completions` | Completed lesson keys |
| `user_roadmap_node_progress` | Per-user roadmap node status (`completed`/`in-progress`) |
| `user_phonics_settings` | Phonics display/accent/playback/total XP |
| `phonics_lesson_progress` | Per-user phonics lesson progress |
| `phonics_symbol_progress` | Per-user symbol mastery |
| `phonics_incorrect_answers` | Incorrect answer review queue |

## Runtime Access Pattern

- **Server-only DB access:** import `db`/repos only from server components, server actions, or route handlers.
- **Repositories:** `src/db/repositories/*.repo.ts` return domain-shaped data.
- **Mappers:** `src/db/mappers/*.ts` isolate DB column naming from UI/domain types.
- **Client sync:** `src/components/shared/user-state-sync.tsx` hydrates Zustand stores from DB on mount, performs idempotent localStorage-to-DB migration when DB is empty, and debounces saves back to DB. DB is canonical; Zustand/localStorage act as client cache.

## World CMS (Global Content)

See also: `docs/WORLD-ECOSYSTEM.md` (consumption logic, SOLID ports/adapters).

World CMS content is **global/shared for all users**. It is stored in `cms_world_*` content tables (no `userId`): `cms_worlds`, `cms_world_regions`, `cms_world_locations`, `cms_world_scenarios`, `cms_world_npcs`, `cms_world_dialogues`, `cms_world_quests`, `cms_world_objectives`, `cms_world_activities`.

Per-user world progress is separate and is **not** seeded: `cms_world_player_events` records per-user events (`userId`, event type, score/exp). World/location/quest status is derived per user from progress/events, not stored as global content.

- **Source of truth:** `src/modules/world/mock/*` (aggregated by `src/modules/world/mock/worlds.ts`, `quests.ts`, `npcs.ts`, `activities.ts`).
- **Seed:** `src/db/seed/worlds.seed.ts` (`seedWorlds(db)`) — deterministic-ID upsert. Re-running seed updates seeded content rows and preserves original `createdAt`; it **overwrites seeded content rows** (D2 source of truth).
- **Commands:** `bun run db:seed` seeds world content (idempotent). `bun run db:backfill` delegates to the same `seedWorlds()` logic. `bun run db:reset` deletes the local DB, migrates, then seeds.
- **Never seeded:** users, `cms_world_player_events`, or any per-user progress rows.
- **Current seeded inventory (Worlds 1–5):** 5 worlds, 10 regions, 20 locations, 20 scenarios, 20 NPCs, 20 dialogues, 41 quests, 125 objectives, 125 activities (World 1 keeps existing IDs and includes extra preserved/fill-in content).

## CC-CEDICT Dictionary Artifact (Standalone)

Kamus kata utama CC-CEDICT (+ terjemahan Indonesia dari CC-CIDICT) disimpan sebagai **artifact data mandiri** (bukan tabel `data/m.db`).

- **Source EN:** MDBG CC-CEDICT (`cedict_1_0_ts_utf-8_mdbg.txt.gz` -> `cedict_ts.u8`)
- **Source ID:** CC-CIDICT / cidict.org (`cc_cidict.u8`, terjemahan Indonesia, dicocokkan berdasarkan karakter+pinyin)
- **Catatan:** 682 entri yang tidak punya padanan CC-CIDICT telah diisi terjemahan Indonesianya (auto-translate proyek) agar data utama lengkap; jejak auditnya ada di `inkubasi/cedict/auto-translated-id.json` dan `inkubasi/cedict/untranslated-id.*` (daftar "sebelumnya tidak lengkap").
- **Staging (untracked):** `inkubasi/cedict/cedict_ts.u8`, `inkubasi/cedict/cc_cidict.u8`, `inkubasi/cedict/ATTRIBUTION.md`
- **Generated output:** `public/data/cedict/manifest.json`, `public/data/cedict/index.json`, `public/data/cedict/words/*.json`
- **Format:** JSON ter-chunk (`chunkSize=5000`) + index hanzi (simplified/traditional) -> `[chunkIndex, position]`
- **Fields per entry:** `s` (simplified), `t` (traditional), `p` (pinyin bernada angka, sumber), `pm` (pinyin tone-mark siap tampil), `m` (arti Inggris), `mi` (arti Indonesia), `pn` (pinyin ternormalisasi untuk pencarian), `id`
- **Build:** `bun run cedict:build` (butuh `inkubasi/cedict/cedict_ts.u8` dan `inkubasi/cedict/cc_cidict.u8`)
- **License:** CC BY-SA 4.0 (atribusi wajib; lihat manifest/ATTRIBUTION)

## Legacy

- `madara_records` may exist in older local DBs from the removed `/actions` generic KV route. It is not used by the app runtime. Keep/migrate only if it contains real data you need.

## Roadmap & Silabus (update)

- `roadmaps`
  - `silabus_json` (text, nullable): JSON `RoadmapSilabusDef` (silabus **per roadmap**).
  - `world_category_id` (text, nullable): kaitan opsional ke World category.
- `user_profiles`
  - `selected_path_roadmap_id` (text, nullable): satu roadmap aktif yang dijalani user (Path Selected).
- `user_roadmap_node_progress`: sumber kebenaran progress node per user (`completed` / `in-progress`). Roadmap-level completed di-derive dari node progress, bukan kolom terpisah.
