CREATE TABLE IF NOT EXISTS `assessment_results` (
	`id` text PRIMARY KEY NOT NULL,
	`assessment_id` text NOT NULL,
	`enrollment_id` text NOT NULL,
	`score` integer NOT NULL,
	`passed` integer DEFAULT false NOT NULL,
	`taken_at` integer NOT NULL,
	`notes` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`assessment_id`) REFERENCES `class_assessments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`enrollment_id`) REFERENCES `class_enrollments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `assessment_results_assessment_enrollment_unique` ON `assessment_results` (`assessment_id`,`enrollment_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `assessment_results_enrollment_idx` ON `assessment_results` (`enrollment_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `assignment_submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`assignment_id` text NOT NULL,
	`enrollment_id` text NOT NULL,
	`content` text,
	`file_url` text,
	`storage_key` text,
	`submitted_at` integer NOT NULL,
	`status` text DEFAULT 'submitted' NOT NULL,
	`score` integer,
	`feedback` text,
	`reviewed_by` text,
	`reviewed_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`assignment_id`) REFERENCES `class_assignments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`enrollment_id`) REFERENCES `class_enrollments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`reviewed_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `assignment_submissions_assignment_enrollment_unique` ON `assignment_submissions` (`assignment_id`,`enrollment_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `assignment_submissions_assignment_idx` ON `assignment_submissions` (`assignment_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `assignment_submissions_enrollment_idx` ON `assignment_submissions` (`enrollment_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `batches` (
	`id` text PRIMARY KEY NOT NULL,
	`program_id` text NOT NULL,
	`name` text NOT NULL,
	`code` text NOT NULL,
	`batch_number` integer,
	`start_date` integer,
	`end_date` integer,
	`capacity` integer,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_by` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`program_id`) REFERENCES `intensive_programs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `batches_code_unique` ON `batches` (`code`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `batches_program_idx` ON `batches` (`program_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `batches_status_idx` ON `batches` (`status`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `batches_start_date_idx` ON `batches` (`start_date`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `certificates` (
	`id` text PRIMARY KEY NOT NULL,
	`enrollment_id` text NOT NULL,
	`class_id` text NOT NULL,
	`certificate_number` text NOT NULL,
	`issued_at` integer NOT NULL,
	`issued_by` text,
	`file_url` text,
	`storage_key` text,
	`status` text DEFAULT 'issued' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`enrollment_id`) REFERENCES `class_enrollments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`issued_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `certificates_certificate_number_unique` ON `certificates` (`certificate_number`);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `certificates_enrollment_unique` ON `certificates` (`enrollment_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `certificates_class_idx` ON `certificates` (`class_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `class_assessments` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`title` text NOT NULL,
	`type` text DEFAULT 'quiz' NOT NULL,
	`max_score` integer DEFAULT 100 NOT NULL,
	`weight` integer DEFAULT 1 NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_assessments_class_idx` ON `class_assessments` (`class_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `class_assignments` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`lesson_id` text,
	`session_id` text,
	`title` text NOT NULL,
	`instructions` text DEFAULT '' NOT NULL,
	`due_at` integer,
	`max_score` integer,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_by` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`session_id`) REFERENCES `class_sessions`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_assignments_class_idx` ON `class_assignments` (`class_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_assignments_due_at_idx` ON `class_assignments` (`due_at`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `class_attendance` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`enrollment_id` text NOT NULL,
	`status` text DEFAULT 'absent' NOT NULL,
	`checked_in_at` integer,
	`marked_by` text,
	`notes` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `class_sessions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`enrollment_id`) REFERENCES `class_enrollments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`marked_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `class_attendance_session_enrollment_unique` ON `class_attendance` (`session_id`,`enrollment_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_attendance_session_idx` ON `class_attendance` (`session_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_attendance_enrollment_idx` ON `class_attendance` (`enrollment_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `class_completions` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`enrollment_id` text NOT NULL,
	`completed_at` integer NOT NULL,
	`completed_by` text,
	`status` text DEFAULT 'completed' NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`enrollment_id`) REFERENCES `class_enrollments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`completed_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `class_completions_enrollment_unique` ON `class_completions` (`enrollment_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_completions_class_idx` ON `class_completions` (`class_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `class_enrollments` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`student_type` text NOT NULL,
	`user_id` text,
	`intensive_registration_id` text,
	`student_name` text NOT NULL,
	`student_phone` text,
	`student_email` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`enrolled_at` integer NOT NULL,
	`activated_at` integer,
	`access_granted_at` integer,
	`completed_at` integer,
	`assigned_by` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`intensive_registration_id`) REFERENCES `intensive_registrations`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`assigned_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_enrollments_class_idx` ON `class_enrollments` (`class_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_enrollments_user_idx` ON `class_enrollments` (`user_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_enrollments_intensive_idx` ON `class_enrollments` (`intensive_registration_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_enrollments_status_idx` ON `class_enrollments` (`status`);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `class_enrollments_class_user_unique` ON `class_enrollments` (`class_id`,`user_id`);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `class_enrollments_class_intensive_unique` ON `class_enrollments` (`class_id`,`intensive_registration_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `class_materials` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`lesson_id` text,
	`uploaded_by` text,
	`title` text NOT NULL,
	`file_url` text NOT NULL,
	`storage_key` text,
	`material_type` text DEFAULT 'file' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`published_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`uploaded_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_materials_class_idx` ON `class_materials` (`class_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_materials_lesson_idx` ON `class_materials` (`lesson_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_materials_status_idx` ON `class_materials` (`status`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `class_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`enrollment_id` text NOT NULL,
	`attendance_rate` integer DEFAULT 0 NOT NULL,
	`assignment_completion_rate` integer DEFAULT 0 NOT NULL,
	`assessment_score` integer DEFAULT 0 NOT NULL,
	`overall_progress` integer DEFAULT 0 NOT NULL,
	`graduation_eligible` integer DEFAULT false NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`enrollment_id`) REFERENCES `class_enrollments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `class_progress_enrollment_unique` ON `class_progress` (`enrollment_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_progress_graduation_eligible_idx` ON `class_progress` (`graduation_eligible`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `class_schedules` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`title` text NOT NULL,
	`day_of_week` integer,
	`start_time` text,
	`end_time` text,
	`timezone` text DEFAULT 'Asia/Jakarta' NOT NULL,
	`meeting_url` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_schedules_class_idx` ON `class_schedules` (`class_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `class_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`schedule_id` text,
	`title` text NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer NOT NULL,
	`meeting_url` text,
	`status` text DEFAULT 'scheduled' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`schedule_id`) REFERENCES `class_schedules`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_sessions_class_idx` ON `class_sessions` (`class_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_sessions_starts_at_idx` ON `class_sessions` (`starts_at`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `class_sessions_status_idx` ON `class_sessions` (`status`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `cms_world_player_events` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`world_id` text NOT NULL,
	`location_id` text,
	`quest_id` text,
	`activity_id` text,
	`event_type` text NOT NULL,
	`score` integer,
	`exp` integer DEFAULT 0 NOT NULL,
	`payload_json` text DEFAULT '{}' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `cms_world_player_events_world_idx` ON `cms_world_player_events` (`world_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `cms_world_player_events_user_idx` ON `cms_world_player_events` (`user_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `cms_world_player_events_quest_idx` ON `cms_world_player_events` (`quest_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `cms_world_player_events_type_idx` ON `cms_world_player_events` (`event_type`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `curricula` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_by` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `curricula_status_idx` ON `curricula` (`status`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `curricula_created_at_idx` ON `curricula` (`created_at`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `graduation_requirements` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`min_attendance_rate` integer DEFAULT 80 NOT NULL,
	`min_assignment_completion` integer DEFAULT 80 NOT NULL,
	`min_assessment_score` integer DEFAULT 70 NOT NULL,
	`require_instructor_approval` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `graduation_requirements_class_unique` ON `graduation_requirements` (`class_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `intensive_programs` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`code` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_by` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `intensive_programs_code_unique` ON `intensive_programs` (`code`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `intensive_programs_status_idx` ON `intensive_programs` (`status`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `intensive_programs_created_at_idx` ON `intensive_programs` (`created_at`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `jwks` (
	`id` text PRIMARY KEY NOT NULL,
	`public_key` text NOT NULL,
	`private_key` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer,
	`alg` text,
	`crv` text
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `learning_modules` (
	`id` text PRIMARY KEY NOT NULL,
	`curriculum_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`sequence` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`curriculum_id`) REFERENCES `curricula`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `learning_modules_curriculum_idx` ON `learning_modules` (`curriculum_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `learning_modules_sequence_idx` ON `learning_modules` (`curriculum_id`,`sequence`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `lessons` (
	`id` text PRIMARY KEY NOT NULL,
	`module_id` text NOT NULL,
	`title` text NOT NULL,
	`content` text DEFAULT '' NOT NULL,
	`sequence` integer DEFAULT 0 NOT NULL,
	`estimated_minutes` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`module_id`) REFERENCES `learning_modules`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `lessons_module_idx` ON `lessons` (`module_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `lessons_sequence_idx` ON `lessons` (`module_id`,`sequence`);

-- COUNT:69
