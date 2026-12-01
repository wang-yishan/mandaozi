# Class Delivery — Env & Storage Policies

## Required env vars (Supabase storage/material uploads)

Add these to `.env` / deployment env when enabling file uploads:

```env
SUPABASE_URL=
# or NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=class-materials
```

## Runtime behavior

- `src/lib/supabase-storage.ts` throws `SUPABASE_STORAGE_NOT_CONFIGURED` if URL/service key are missing.
- URL-based materials can still be created without Supabase storage config.
- Uploads use service role key server-side only; never expose service role key to client.

## Server-side enforcement (implemented)

- Admin-gated mutations use `getCurrentAdmin()` / admin checks.
- Class material management: `canManageClassMaterials()` allows admin/owner or assigned class instructor.
- Student published material access: `listPublishedMaterialsForStudentAction()` requires authenticated user + active enrollment with `accessGrantedAt`.
- Student class delivery: `getMyClassDeliveryAction()` requires active enrollment access.
- Assignment submission: `submitAssignment()` requires published assignment and active enrollment with `accessGrantedAt`.

## Recommended Supabase Storage/RLS policies (apply in Supabase dashboard/SQL)

> App currently enforces access server-side. If you expose storage directly to clients, also add Supabase policies.

### Bucket
- Create private bucket `class-materials` (or configured bucket name).

### Storage object policies (example, adjust to auth model)
- **Admin/instructor upload**: allow insert into bucket for authenticated users whose app role is admin/owner or assigned instructor for class path prefix `classes/{classId}/...`
- **Admin/instructor read/manage**: allow select/update/delete for same authorized users.
- **Student read**: allow select only for published materials and only when user has active enrollment with access granted for the class. Prefer serving via signed URLs/server endpoint instead of direct client storage policies.

### DB/RLS (if using Supabase Postgres/RLS)
- Enable RLS on delivery tables (`class_enrollments`, `class_materials`, `class_assignments`, `assignment_submissions`, `class_sessions`, `class_attendance`, `class_progress`, `certificates`).
- Policies should mirror server rules: admin/owner full manage; instructor manage assigned classes; student read own active-enrollment class resources; student insert/update only own submissions.

## Backfill

- Admin action/UI: `Backfill from class students` in class detail, or `backfillEnrollmentsAction()`.
- Repo function: `backfillClassStudentsToEnrollments()` in `src/db/repositories/enrollments.repo.ts`.
- Idempotent: inserts missing `class_enrollments` from `class_students`.
