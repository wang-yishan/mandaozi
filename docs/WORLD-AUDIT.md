# World Audit

**Tanggal audit:** 2026-11-29  
**Ruang lingkup:** Seluruh fitur **World** yang ada di repo (`src/app/(app)/world/**`, `src/modules/world/**`, schema/repo/seed/migration terkait World), serta integrasinya dengan **Roadmap/Dao, Progression, Mastery/Learning, Practice, Competency/Assessment**.

> Dokumen ini adalah audit read-only. Tidak ada perubahan kode yang dilakukan saat audit.

## 1. Ringkasan Eksekutif

World saat ini adalah **fitur navigasi/kategori pembelajaran** dengan 3 tabel content (`world_categories`, `world_category_lessons`, `world_tone_options`) dan UI berbasis RSC + client component + Zustand.

**Status nyata:**
- **World catalog** (kategori/daftar lesson/tone options) sudah server-read dari DB.
- **World lesson player** (`/world/[categoryId]/lesson`) masih **hardcoded 5-step prototype**; belum data-driven dari content/learning item.
- **Progress/XP World** masih **client-authoritative** (dihitung di Zustand, disimpan via snapshot `saveLearnerStateAction`).
- **Integrasi progression yang paling matang** ada di **Dao/Path Selected/Mastery** (`buildRoadmapNodeVMsWithProgression`, `completeMasteryCardAction`), bukan di World lesson flow.
- **Tidak ada API route World**; tidak ada backend service/domain layer World; `src/modules/world/services|hooks|types|utils|sections` kosong.

**Implikasi:** World lama belum siap menjadi fondasi “World baru” tanpa refactor model data, authority progres/XP, dan integrasi dengan learning/practice/progression.

## 2. Metodologi Audit

- Inspeksi read-only file route, komponen, store, actions, repo, schema, migration, seed, docs.
- Pencarian referensi `world`, `progression`, `practice`, `learning`, `mastery`, `assessment`, `competency`.
- Verifikasi struktur: `apps/web` dan `apps/mobile` adalah stub kosong; `packages/*` sebagian besar stub.
- CodeGraph ada di repo tetapi project tidak terindeks untuk MCP CodeGraph; audit memakai tool baca/grep/glob biasa.

## 3. Audit Halaman World

| Route | File | Data server (RSC) | Komponen utama | Temuan |
|---|---|---|---|---|
| `/world` | `src/app/(app)/world/page.tsx` | `listWorldCategories()` | `WorldExplorerPage` → `WorldPage` | `instant=false`. UI hardcoded: World 1/2/3, HSK 4/6 66%, status CURRENT/NEXT/LOCKED by index. |
| `/world/categories` | `src/app/(app)/world/categories/page.tsx` | `listWorldCategories()`, `listRoadmaps()` | `WorldCategoriesPage` → `CategoryPage` tanpa `categoryId` | Bukan daftar kategori; fallback ke selected/default category. |
| `/world/progress` | `src/app/(app)/world/progress/page.tsx` | `listWorldCategories()` | `WorldProgressPage` | Progress dihitung dari `completedLessons` title match di Zustand. “World 1 · Beginner” hardcoded. |
| `/world/dao` | `src/app/(app)/world/dao/page.tsx` | `listRoadmaps()` (sync, tidak di-await) | `DaoPage` | Integrasi progression paling kuat: server action progression context, guided recommendation, `completeMasteryCardAction`. |
| `/world/[categoryId]` | `src/app/(app)/world/[categoryId]/page.tsx` | `listWorldCategories()`, `listRoadmaps()` | `CategoryPage` | `categoryId` tidak divalidasi; fallback `categories[0]`; lesson current/locked hardcoded `idx===2/3`; CTA hardcoded. |
| `/world/[categoryId]/lesson` | `src/app/(app)/world/[categoryId]/lesson/page.tsx` | `listWorldToneOptions()` | `LessonPage` | **Prototype hardcoded**: “Greetings · Lesson 3 · How are you?”, 5 step fixed, hanya tone options dari DB. |
| `/world/[categoryId]/lesson/complete` | `src/app/(app)/world/[categoryId]/lesson/complete/page.tsx` | `listRoadmaps()` (sync) | `CompletePage` | `earned=lessonXp+40`, accuracy/New words hardcoded/derived client; coba `completeRoadmapNode` client-side berdasarkan `lessonInfo.href`. |

**Catatan route:**
- Tidak ada `loading.tsx`, `error.tsx`, `not-found.tsx` khusus World.
- Semua page `export const instant = false`.
- `categoryId` tidak divalidasi zod; unknown id tidak menghasilkan 404 eksplisit.

## 4. Audit Struktur Komponen Frontend

### 4.1 Struktur modul `src/modules/world`

```text
src/modules/world/
├── components/
│   ├── dao-page.tsx
│   ├── path-selected-sidebar.tsx
│   ├── world-categories-page.tsx
│   ├── world-explorer-page.tsx
│   ├── world-page.tsx              # monolith: WorldPage, CategoryPage, LessonPage, CompletePage
│   └── world-progress-page.tsx
├── constants/
│   └── world.ts
├── hooks/        # kosong
├── sections/     # kosong
├── services/     # kosong
├── types/        # kosong
├── utils/        # kosong
└── index.ts
```

### 4.2 Temuan frontend

- **RSC tipis, client tebal:** page RSC hanya fetch dan pass props; semua komponen World `"use client"`.
- **Monolith:** `world-page.tsx` berisi 4 komponen besar + helper `speak()`.
- **State:** Zustand `useLearnerStore` (`mandaozi-learner-v1`, persist localStorage). Menyimpan selected category, lesson step/pick/result/xp, completedLessons, roadmap progress/choices, dll.
- **Data fetching:** tidak ada TanStack Query di World. Dao memakai `useEffect` + server actions imperatif.
- **UI:** pakai `Card`, `PageSubnav`, lucide, class global `.btn-*`, `.chip`, `.hanzi/.pinyin`. Banyak button/progress bar raw, bukan komponen UI reusable.
- **Bahasa:** campur EN/ID.
- **Hardcoded content:** world names, HSK progress, lesson status, lesson content, XP reward, stage threshold, CTA.

### 4.3 Komponen World

| Komponen | Peran | Ketergantungan utama | Catatan |
|---|---|---|---|
| `WorldPage` | World explorer/journey | `useLearnerStore`, `PageSubnav`, `Card` | Hardcoded World 1-3, HSK 4/6, status by index. |
| `CategoryPage` | Detail kategori + sidebar path | `list` data, `PathSelectedSidebar`, store | `current=idx2`, `locked=idx3`, XP 120/180 hardcoded, CTA Lesson 3 hardcoded. |
| `LessonPage` | Lesson player prototype | local store lesson state, `speechSynthesis` | 5 step fixed, content fixed, hanya `toneOptions` prop DB. |
| `CompletePage` | Ringkasan lesson | store xp/lesson, `completeRoadmapNode` | Tidak server-authoritative; matching node by `lessonInfo.href`. |
| `WorldProgressPage` | Progress kategori/lesson | `completedLessons` store | Title-string match; bukan canonical mastery/progression. |
| `DaoPage` | Path/progression view | roadmap progression adapter, guided-learning, mastery/roadmap actions | Paling dekat ke arsitektur baru, tapi masih ada fallback/local merge. |
| `PathSelectedSidebar` | Ringkasan path aktif | progression adapter, roadmap progress, `RoadmapPathSelectButton` | Tidak fetch server progression context; hanya branchChoices lokal. |

## 5. Audit API dan Backend World

### 5.1 API Routes

- **Tidak ada API route World.**
- Satu-satunya route handler: `src/app/api/auth/[...all]/route.ts` (Better Auth GET/POST).
- Tidak ada `fetch('/api/world...')` dari World.

### 5.2 Server Actions terkait

| Action | File | Dipakai World | Temuan |
|---|---|---:|---|
| `loadUserStateAction`, `saveLearnerStateAction`, `migrateLocalStorageStateAction` | `src/app/actions/user-state.ts` | Tidak langsung oleh komponen World, tapi oleh sync flow | Auth + zod shape; **menyimpan XP/progress client-supplied**. |
| `getRoadmapProgressionContextAction`, `listUserRoadmapRecordsAction`, `setSelectedRoadmapAction`, `setRoadmapBranchChoiceAction` | `src/app/actions/roadmap.ts` | Dao pakai 2 action pertama | `setSelectedRoadmapAction`/`setRoadmapBranchChoiceAction` tidak terlihat dipakai UI World. |
| `completeMasteryCardAction` | `src/app/actions/mastery.ts` | Dao | Server-check lock, ownership, required assessment; jalur completion paling aman saat ini. |

### 5.3 Repo/service/backend

- `src/db/repositories/world.repo.ts`: hanya `listWorldCategories()`, `listWorldToneOptions()`.
  - N+1 query (1 query kategori + N query lessons).
  - `any` casts, tidak expose `kind`, tidak ada zod.
  - Tidak ada auth check internal (bergantung pada caller/layout).
- `src/modules/world/services/*` kosong. Tidak ada domain service World.
- `packages/api`, `packages/business`, `packages/validation`, `packages/shared` belum menjadi boundary implementasi nyata.

### 5.4 Penilaian server-authoritative

| Area | Status | Risiko |
|---|---|---|
| World catalog read | **OK/cukup** | Data DB dibaca server-side di RSC. |
| Auth | **OK dasar** | `proxy.ts`, `(app)/layout` `requireServerSession`, action `requireUserId`. |
| Lesson correctness/scoring | **Tidak OK** | Jawaban benar dikirim client (`answerWorldLesson(pick, correct)`), pasangan match hardcoded. |
| XP/lesson completion | **Tidak OK** | XP +40/+20/+10/+40 dihitung client; `saveLearnerStateAction` persist snapshot. |
| Roadmap node completion | **Campuran** | `completeMasteryCardAction` aman; `CompletePage` bisa `completeRoadmapNode` client-only; `saveLearnerPersistedState` merge completed IDs tanpa revalidasi unlock/assessment. |

## 6. Audit Database dan Relasi Tabel

### 6.1 Tabel World

Tidak ada tabel bernama `world`. World memakai 3 tabel content:

#### `world_categories` (`src/db/schema/content.ts`)
- `id` PK text
- `name` text
- `hanzi` text
- `subtitle_pinyin` text *(naming mismatch: seed menyimpan subtitle EN, repo map ke `pinyin`)*
- `description` text
- `xp` int *(display-only, tidak dikreditkan ke `user_progress`)*
- `sort_order` int

#### `world_category_lessons`
- `id` PK text (`${categoryId}-lesson-${n}`)
- `category_id` FK → `world_categories.id` ON DELETE CASCADE
- `title` text
- `kind` text default `lesson` (`lesson|assessment`)
- `sort_order` int
- Index `category_id`
- **`id` tidak direferensikan FK lain**; progress user memakai title string.

#### `world_tone_options`
- `id` PK text
- `label` text
- `sort_order` int

### 6.2 Relasi ke tabel/domain lain

| Domain | Tabel/field | Relasi ke World | Catatan |
|---|---|---|---|
| User profile/path | `user_profiles.selected_path_roadmap_id` | Tidak langsung ke world tables | No FK. |
| Lesson completion | `user_lesson_completions.lesson_key` | Logical match ke `world_category_lessons.title` | **Fragile**: bukan ID/FK. |
| Global progress | `user_progress` | XP/streak/lessonsCompleted global | Tidak world-specific; XP bisa ditulis dari client snapshot. |
| Roadmap/Path | `roadmaps.world_category_id` | Logical ke `world_categories.id` | **No FK, no index**. |
| Roadmap node lesson | `roadmap_nodes.lesson_href` | String `/world/...` | Soft link, bukan FK. |
| Roadmap progress | `user_roadmap_node_progress` | World complete page/Dao memicu completion | Bisa lewat mastery action atau client bypass. |
| Learning items | `learning_items.source_type/source_ref` | Bisa `world_lesson` / internal route | Belum jadi canonical World content model. |
| Competency/mastery | `user_competency_mastery`, `competencies`, `roadmap_node_competencies` | Tidak langsung ke world tables | Indirect via roadmap/learning item/assessment. |
| Assessments | `user_assessment_attempts`, `assessments`, `roadmap_node_assessments` | Tidak langsung ke world tables | Flow World lesson belum pakai assessment attempt. |

### 6.3 Temuan DB

- Drizzle `relations()` **tidak ada**; relasi hanya FK `.references()`.
- Tidak ada enum/CHECK; status/kind berbasis text convention.
- `world_categories.subtitle_pinyin`/type mapping membingungkan (`pinyin` di constant vs subtitle).
- Seed upsert-only; stale rows tidak dibersihkan.
- Migration anomaly: `0005_mastery_primary_learning_item.sql` dan `0006_tearful_landau.sql` duplikat; fresh migrate/db:reset berisiko gagal.

## 7. Audit Progression yang Sudah Berjalan

### 7.1 Yang sudah berjalan

- **Engine pure & tested:** `src/modules/progression/engine.ts` (`evaluateRule`, `evaluateNodeUnlock`, `legacyPrerequisiteRule`) + Zod schema. Test engine lulus (7/7 saat audit).
- **Rule kinds didukung engine:** `all`, `any`, `not`, `nodeCompleted`, `nodesCompleted`, `competencyMastered`, `competencyScoreAtLeast`, `assessmentPassed`, `assessmentScoreAtLeast`, `branchChoice`, `manualOverride`.
- **Adapter aktif:** `buildRoadmapNodeVMsWithProgression` dipakai Dao, sidebar, mastery, action, hooks.
- **Server action completion:** `completeMasteryCardAction` cek auth, ownership node/resource, lock, required assessments; tulis `user_learning_item_progress` dan `user_roadmap_node_progress`.
- **Guided recommendation:** `getGuidedRecommendation` dipakai Dao untuk next node.

### 7.2 Gap/risiko progression

- **Data nyata terbatas:** seed/backfill/live mayoritas rule unlock legacy `nodeCompleted/all`.
- **`review_required` inert:** ada di type/context, engine tidak emit; banyak branch dead.
- **Rule types/fields belum terpakai penuh:** `recommend/review`, `priority`, `active=0` semantics, `unlock_rule_json`, `passScoreOverride`, assessment passScore enforcement, `assessmentCompetencies.minScore`, competency weights.
- **Dual progression logic:** `roadmap-progress.ts` hardcoded masih hidup berdampingan dengan adapter.
- **Bypass authority:** `saveLearnerStateAction` dapat menulis `completedNodeIds` client; `CompletePage` memanggil `completeRoadmapNode` langsung.
- **Roadmap completion record** tidak otomatis derived runtime; `markRoadmapCompleted` no caller.
- **DB setup:** `db:backfill` terpisah dari seed/reset; duplicate migration 0005/0006.

## 8. Audit Integrasi Practice dan Learning

### 8.1 Keadaan saat ini

| Integrasi | Status | Temuan |
|---|---|---|
| World → World lesson player | **Internal prototype** | LessonPage hardcoded, bukan modul Practice/Learning reusable. |
| World → Roadmap/Dao | **Ada, parsial** | Dao/sidebar pakai roadmap + progression + mastery. |
| World/Dao → Mastery/Learning | **Ada** | Node bisa dibuka ke `/mastery/[learningItemId]`; completion via `completeMasteryCardAction`. |
| World → Practice module | **Tidak terintegrasi** | `src/modules/practice` tidak di-import World; practice page mandiri. |
| World → Assessment attempt | **Tidak terintegrasi** | Lesson World tidak membuat `user_assessment_attempts`; assessment engine ada tapi wiring UI minim. |
| World → Competency evidence | **Indirect/minim** | Competency/mastery ada di schema/engine; produksi evidence end-to-end belum terlihat dari World flow. |
| Practice → Progression | **Tidak langsung** | Practice memberi XP/toast client; tidak menulis node mastery/progression secara authoritative. |

### 8.2 Gap konseptual

- **World lesson** belum menjadi instance dari **Learning Item / Practice / Assessment**.
- **Progress World** (`completedLessons` title) dan **Progression Roadmap** (`user_roadmap_node_progress/mastery`) bukan satu sumber kebenaran.
- **XP/reward** tidak punya ledger server-authoritative; `world_categories.xp` display-only.

## 9. Komponen yang Dapat Digunakan Kembali

| Komponen/Asset | Lokasi | Klasifikasi | Catatan pakai ulang |
|---|---|---|---|
| `PageSubnav` | `src/components/layout/page-subnav.tsx` | Reusable | Sudah aware route World. |
| `Card` | `src/components/ui/card.tsx` | Reusable | Surface primitive. |
| `RoadmapPathSelectButton` | `src/modules/roadmaps/components/roadmap-path-select-button.tsx` | Reusable/Refactor | Perlu sinkronisasi canonical selected path bila diperlukan. |
| `RoadmapRecommendedNext` | `src/modules/roadmaps/components/roadmap-recommended-next.tsx` | Reusable | Cocok untuk next step/Dao. |
| Progression engine | `src/modules/progression/*` | Reusable (core) | Pure/tested; perlu data rules nyata. |
| Progression adapter | `src/modules/roadmaps/utils/roadmap-progression-adapter.ts` | Reusable (core) | Sumber VM status node; jadikan single UI adapter. |
| Roadmap choice utils | `src/modules/roadmaps/utils/roadmap-choices.ts` | Reusable | Perlu cek interaksi dengan explicit unlock rules. |
| Guided recommendation | `src/modules/guided-learning/engine.ts` | Reusable | Heuristik sederhana; bisa dipakai next action. |
| Mastery flow | `src/app/actions/mastery.ts`, `src/modules/mastery/*`, `src/db/repositories/mastery.repo.ts` | Reusable (core) | Jalur server-authoritative terbaik saat ini. |
| Roadmap records repo | `src/db/repositories/user-roadmap-records.repo.ts` | Reusable | Selected/completed records. |
| Auth/session guards | `src/proxy.ts`, `src/lib/auth-session.ts`, action `requireUserId` | Reusable | Fondasi security. |
| Global theme/tokens | `src/app/globals.css` | Reusable | Token/class existing; perlu konsistensi komponen. |
| Practice UI shell | `src/modules/practice/components/*` | Reusable pattern | Reuse shell/UX, bukan logic XP client-only. |

## 10. Fitur Lama yang Bertentangan dengan Konsep Baru

1. **Hardcoded World lesson player** — konten/step/jawaban/XP fixed di client.
2. **Client-authoritative XP/progress** — Zustand menghitung, server snapshot menyimpan.
3. **Lesson identity by title string** — `completedLessons` dan `user_lesson_completions.lesson_key`.
4. **Dual progression systems** — `roadmap-progress.ts` vs progression adapter/rules.
5. **Direct completion bypass** — `completeRoadmapNode` client path dan snapshot merge.
6. **World category XP ambigu** — display XP tidak sama dengan reward ledger.
7. **World/Roadmap/Learning model belum unified** — category lesson, roadmap node, learning item, mastery card terpisah.
8. **Tidak ada domain service/API boundary** — sulit reuse ke mobile/future client.
9. **Package boundary target belum terisi** — `packages/validation/api/business/shared` masih stub.
10. **Migration chain issue** — duplicate 0005/0006 menghambat fresh setup.

## 11. Klasifikasi Hasil Audit

| Area | Klasifikasi | Alasan | Tindakan yang disarankan |
|---|---|---|---|
| Route World existing | **Refactor** | Struktur route berguna, perilaku belum matang. | Pertahankan peta route, sederhanakan page jadi shell data-driven. |
| `WorldExplorerPage` | **Refactor** | Wrapper sederhana, konten masih hardcoded. | Sambungkan ke data World/path nyata. |
| `WorldCategoriesPage` | **Refactor** | Nama/page tidak sesuai perilaku (bukan list). | Ubah jadi daftar kategori/jalur atau rename UX. |
| `WorldProgressPage` | **Refactor** | Berguna, tapi sumber progress tidak canonical. | Hitung dari mastery/roadmap/attempt records. |
| `DaoPage` | **Refactor** | Paling dekat konsep baru. | Pertahankan sebagai progression/path view; rapikan data fetching & authority. |
| `PathSelectedSidebar` | **Refactor** | Berguna, context progression tidak lengkap. | Gunakan progression context/VM yang sama. |
| `CategoryPage` | **Refactor** | Struktur ada, status/CTA/XP hardcoded. | Jadikan view kategori berbasis node/learning item. |
| `LessonPage` hardcoded 5-step | **Replace** | Prototype, bukan sistem pembelajaran baru. | Ganti dengan player data-driven (lesson/practice/assessment). |
| `CompletePage` | **Replace** | Client XP/completion bypass. | Ganti dengan result dari server submission/attempt. |
| `world-page.tsx` monolith | **Refactor** | Sulit maintain/reuse/test. | Pecah komponen per responsibility. |
| `src/modules/world/constants/world.ts` | **Refactor** | Seed bootstrap berguna, runtime source-of-truth ganda. | Jadikan seed/content source saja; runtime via DB/domain. |
| `world.repo.ts` | **Refactor** | Minimal, tapi N+1 dan typing lemah. | Tambah query terstruktur, typing, zod/output mapping rapi. |
| `world_categories/world_category_lessons/world_tone_options` | **Refactor** | Content bridge ada, relasi domain lemah. | Evolusi ke model content/learning item dengan stable IDs. |
| `roadmaps.world_category_id` soft link | **Refactor** | Berguna tapi tidak enforce integrity. | Tambah FK/junction/index sesuai model baru. |
| `user_lesson_completions.lesson_key` title-based | **Replace** | Identity rapuh. | Gunakan stable content/learning item/attempt ID. |
| Zustand World XP/progress authority | **Replace** | Tidak server-authoritative. | Client cache saja; server jadi authority. |
| `saveLearnerStateAction` snapshot authority | **Replace/Refactor keras** | Menerima progress/XP client. | Pisah preference sync vs authoritative progression events. |
| `completeMasteryCardAction` | **Reusable** | Server-authoritative terbaik saat ini. | Jadikan gerbang completion utama. |
| `modules/progression` | **Reusable** | Pure/tested/extensible. | Isi rule data nyata, matikan dead path bertahap. |
| `roadmap-progression-adapter` | **Reusable** | VM adapter penting. | Jadikan single source node status UI. |
| `roadmap-progress.ts` hardcoded parallel | **Replace/Remove bertahap** | Duplikasi logic. | Migrasi semua consumer ke adapter lalu hapus. |
| `guided-learning` | **Reusable** | Next-step heuristic sederhana. | Pakai untuk recommendation; refine bila perlu. |
| Competency/assessment schema & engines | **Refactor** | Fondasi ada, wiring belum lengkap. | Aktifkan subset yang dipakai World baru dengan flow attempt nyata. |
| Assessment submission UI/API flow | **Missing** | Belum jadi jalur World. | Bangun attempt submission + evidence + result. |
| Practice modules | **Refactor** | UI ada, authority/integrasi belum. | Jadikan activity terhubung learning item/progression. |
| Mastery pages | **Reusable** | Sudah ada detail + completion action. | Pakai sebagai learning item/player shell. |
| `packages/validation/api/business/shared` | **Missing** | Target arsitektur belum diisi. | Ekstrak kontrak/domain saat refactor World. |
| `apps/web`/`apps/mobile` | **Remove dari scope aktif** | Stub kosong, bukan duplicate. | Jangan implement sekarang. |
| Duplicate migration 0005/0006 | **Refactor (infra)** | Risiko fresh setup/migrate. | Rapikan migration chain sebelum perubahan DB besar. |

## 12. Rekomendasi Prioritas (Plan Selanjutnya)

### P0 — Tentukan authority & domain model
1. Definisikan model canonical: **World → Category/Path → Node/Learning Item → Practice/Assessment Attempt → Mastery/Progression**.
2. Tetapkan stable ID untuk semua entity yang diprogresskan (bukan title string).
3. Pisahkan **UI/preferences state** dari **authoritative learning state**.

### P1 — Jadikan server authoritative
1. Semua completion/reward/progression lewat server action/service tervalidasi.
2. Hentikan bypass `completeRoadmapNode` client-only untuk flow belajar.
3. Ubah `saveLearnerStateAction` agar tidak menjadi authority XP/node completion.

### P2 — Ganti World lesson prototype
1. Rancang lesson/player data-driven berbasis learning item.
2. Hubungkan practice/assessment ke attempt + evidence + progression.
3. Gunakan Mastery/Dao/progression adapter sebagai tulang punggung status.

### P3 — Konsolidasi progres & DB
1. Migrasi `completedLessons` title-based ke stable IDs.
2. Satukan status UI ke progression adapter/VM.
3. Rapikan schema/FK/soft links/migration chain; isi package boundaries saat kontrak stabil.

## 13. Evidence Kunci (file penting)

- Routes: `src/app/(app)/world/page.tsx`, `src/app/(app)/world/categories/page.tsx`, `src/app/(app)/world/progress/page.tsx`, `src/app/(app)/world/dao/page.tsx`, `src/app/(app)/world/[categoryId]/page.tsx`, `src/app/(app)/world/[categoryId]/lesson/page.tsx`, `src/app/(app)/world/[categoryId]/lesson/complete/page.tsx`
- World module: `src/modules/world/components/*`, `src/modules/world/constants/world.ts`, `src/modules/world/index.ts`
- Data/repo: `src/db/repositories/world.repo.ts`, `src/db/repositories/roadmap-progression.repo.ts`, `src/db/repositories/mastery.repo.ts`, `src/db/repositories/user-state.repo.ts`
- Schema/migrations: `src/db/schema/content.ts`, `src/db/schema/users.ts`, `src/db/schema/roadmap-competency.ts`, `src/db/migrations/0000_clever_mongoose.sql`, `src/db/migrations/0003_gifted_nicolaos.sql`, `src/db/migrations/0005_mastery_primary_learning_item.sql`, `src/db/migrations/0006_tearful_landau.sql`
- Seed: `src/db/seed/world.seed.ts`, `src/db/seed/index.ts`
- State/actions: `src/store/learner-store.ts`, `src/app/actions/user-state.ts`, `src/app/actions/roadmap.ts`, `src/app/actions/mastery.ts`
- Progression/learning: `src/modules/progression/*`, `src/modules/roadmaps/utils/roadmap-progression-adapter.ts`, `src/modules/roadmaps/utils/roadmap-progress.ts`, `src/modules/guided-learning/engine.ts`, `src/modules/mastery/*`
- Practice: `src/modules/practice/components/*`, `src/modules/practice-pinyin-zhuyin/*`
