-- Recommended Supabase RLS/storage policies for class delivery.
-- Apply in Supabase SQL editor/dashboard. Adjust to your auth.uid()/role mapping.
-- NOTE: App currently enforces these rules server-side; apply these before exposing
-- tables/storage directly to client-side Supabase access.

-- Storage bucket (create via dashboard or API): class-materials (private recommended)

-- Example storage policies (storage.objects). Requires mapping app users to auth.uid().
-- insert: admin/owner or assigned instructor for path classes/{classId}/...
-- select: admin/owner/instructor for class, or active enrolled student for published materials
-- update/delete: admin/owner or assigned instructor for class

-- Table RLS (enable on each table)
-- alter table class_enrollments enable row level security;
-- alter table class_materials enable row level security;
-- alter table class_assignments enable row level security;
-- alter table assignment_submissions enable row level security;
-- alter table class_sessions enable row level security;
-- alter table class_attendance enable row level security;
-- alter table class_progress enable row level security;
-- alter table certificates enable row level security;

-- Policy templates (pseudo-SQL; adapt to your schema/auth):
-- Admin/owner full access:
-- create policy admin_all on class_materials for all
--   using (exists (select 1 from users u where u.id = auth.uid()::text and u.role in ('admin','owner')))
--   with check (exists (select 1 from users u where u.id = auth.uid()::text and u.role in ('admin','owner')));

-- Student read published materials only when active enrollment with access granted:
-- create policy student_read_published_materials on class_materials for select
--   using (
--     status = 'published' and exists (
--       select 1 from class_enrollments e
--       where e.class_id = class_materials.class_id
--         and e.user_id = auth.uid()::text
--         and e.status = 'active'
--         and e.access_granted_at is not null
--     )
--   );

-- Student insert/update own submission only when active enrollment with access:
-- create policy student_submit_own_assignment on assignment_submissions for insert
--   with check (
--     exists (
--       select 1 from class_enrollments e
--       join class_assignments a on a.class_id = e.class_id
--       where a.id = assignment_submissions.assignment_id
--         and e.id = assignment_submissions.enrollment_id
--         and e.user_id = auth.uid()::text
--         and e.status = 'active'
--         and e.access_granted_at is not null
--         and a.status = 'published'
--     )
--   );
