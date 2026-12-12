CREATE TABLE `accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` integer,
	`refresh_token_expires_at` integer,
	`scope` text,
	`password` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `accounts_user_id_idx` ON `accounts` (`user_id`);--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`password_hash` text NOT NULL,
	`display_name` text DEFAULT 'Admin' NOT NULL,
	`role` text DEFAULT 'owner' NOT NULL,
	`must_change_password` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_username_unique` ON `admin_users` (`username`);--> statement-breakpoint
CREATE TABLE `assessment_competencies` (
	`assessment_id` text NOT NULL,
	`competency_id` text NOT NULL,
	`weight` real DEFAULT 1 NOT NULL,
	`min_score` integer,
	PRIMARY KEY(`assessment_id`, `competency_id`),
	FOREIGN KEY (`assessment_id`) REFERENCES `assessments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`competency_id`) REFERENCES `competencies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `assessment_competencies_assessment_idx` ON `assessment_competencies` (`assessment_id`);--> statement-breakpoint
CREATE INDEX `assessment_competencies_comp_idx` ON `assessment_competencies` (`competency_id`);--> statement-breakpoint
CREATE TABLE `assessment_results` (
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
CREATE UNIQUE INDEX `assessment_results_assessment_enrollment_unique` ON `assessment_results` (`assessment_id`,`enrollment_id`);--> statement-breakpoint
CREATE INDEX `assessment_results_enrollment_idx` ON `assessment_results` (`enrollment_id`);--> statement-breakpoint
CREATE TABLE `assessments` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`kind` text NOT NULL,
	`mode` text DEFAULT 'auto' NOT NULL,
	`max_score` integer DEFAULT 100 NOT NULL,
	`pass_score` integer DEFAULT 70 NOT NULL,
	`config_json` text,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `assessments_kind_idx` ON `assessments` (`kind`);--> statement-breakpoint
CREATE INDEX `assessments_active_idx` ON `assessments` (`active`);--> statement-breakpoint
CREATE TABLE `assignment_submissions` (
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
CREATE UNIQUE INDEX `assignment_submissions_assignment_enrollment_unique` ON `assignment_submissions` (`assignment_id`,`enrollment_id`);--> statement-breakpoint
CREATE INDEX `assignment_submissions_assignment_idx` ON `assignment_submissions` (`assignment_id`);--> statement-breakpoint
CREATE INDEX `assignment_submissions_enrollment_idx` ON `assignment_submissions` (`enrollment_id`);--> statement-breakpoint
CREATE TABLE `batches` (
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
CREATE UNIQUE INDEX `batches_code_unique` ON `batches` (`code`);--> statement-breakpoint
CREATE INDEX `batches_program_idx` ON `batches` (`program_id`);--> statement-breakpoint
CREATE INDEX `batches_status_idx` ON `batches` (`status`);--> statement-breakpoint
CREATE INDEX `batches_start_date_idx` ON `batches` (`start_date`);--> statement-breakpoint
CREATE TABLE `certificates` (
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
CREATE UNIQUE INDEX `certificates_certificate_number_unique` ON `certificates` (`certificate_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `certificates_enrollment_unique` ON `certificates` (`enrollment_id`);--> statement-breakpoint
CREATE INDEX `certificates_class_idx` ON `certificates` (`class_id`);--> statement-breakpoint
CREATE TABLE `class_assessments` (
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
CREATE INDEX `class_assessments_class_idx` ON `class_assessments` (`class_id`);--> statement-breakpoint
CREATE TABLE `class_assignments` (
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
	FOREIGN KEY (`session_id`) REFERENCES `class_sessions`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `class_assignments_class_idx` ON `class_assignments` (`class_id`);--> statement-breakpoint
CREATE INDEX `class_assignments_due_at_idx` ON `class_assignments` (`due_at`);--> statement-breakpoint
CREATE TABLE `class_attendance` (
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
CREATE UNIQUE INDEX `class_attendance_session_enrollment_unique` ON `class_attendance` (`session_id`,`enrollment_id`);--> statement-breakpoint
CREATE INDEX `class_attendance_session_idx` ON `class_attendance` (`session_id`);--> statement-breakpoint
CREATE INDEX `class_attendance_enrollment_idx` ON `class_attendance` (`enrollment_id`);--> statement-breakpoint
CREATE TABLE `class_completions` (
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
CREATE UNIQUE INDEX `class_completions_enrollment_unique` ON `class_completions` (`enrollment_id`);--> statement-breakpoint
CREATE INDEX `class_completions_class_idx` ON `class_completions` (`class_id`);--> statement-breakpoint
CREATE TABLE `class_enrollments` (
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
CREATE INDEX `class_enrollments_class_idx` ON `class_enrollments` (`class_id`);--> statement-breakpoint
CREATE INDEX `class_enrollments_user_idx` ON `class_enrollments` (`user_id`);--> statement-breakpoint
CREATE INDEX `class_enrollments_intensive_idx` ON `class_enrollments` (`intensive_registration_id`);--> statement-breakpoint
CREATE INDEX `class_enrollments_status_idx` ON `class_enrollments` (`status`);--> statement-breakpoint
CREATE UNIQUE INDEX `class_enrollments_class_user_unique` ON `class_enrollments` (`class_id`,`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `class_enrollments_class_intensive_unique` ON `class_enrollments` (`class_id`,`intensive_registration_id`);--> statement-breakpoint
CREATE TABLE `class_instructors` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`admin_user_id` text NOT NULL,
	`assigned_by_admin_id` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`admin_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`assigned_by_admin_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `class_instructors_class_admin_unique` ON `class_instructors` (`class_id`,`admin_user_id`);--> statement-breakpoint
CREATE INDEX `class_instructors_class_idx` ON `class_instructors` (`class_id`);--> statement-breakpoint
CREATE INDEX `class_instructors_admin_idx` ON `class_instructors` (`admin_user_id`);--> statement-breakpoint
CREATE TABLE `class_materials` (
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
	FOREIGN KEY (`uploaded_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `class_materials_class_idx` ON `class_materials` (`class_id`);--> statement-breakpoint
CREATE INDEX `class_materials_lesson_idx` ON `class_materials` (`lesson_id`);--> statement-breakpoint
CREATE INDEX `class_materials_status_idx` ON `class_materials` (`status`);--> statement-breakpoint
CREATE TABLE `class_progress` (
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
CREATE UNIQUE INDEX `class_progress_enrollment_unique` ON `class_progress` (`enrollment_id`);--> statement-breakpoint
CREATE INDEX `class_progress_graduation_eligible_idx` ON `class_progress` (`graduation_eligible`);--> statement-breakpoint
CREATE TABLE `class_schedules` (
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
CREATE INDEX `class_schedules_class_idx` ON `class_schedules` (`class_id`);--> statement-breakpoint
CREATE TABLE `class_sessions` (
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
CREATE INDEX `class_sessions_class_idx` ON `class_sessions` (`class_id`);--> statement-breakpoint
CREATE INDEX `class_sessions_starts_at_idx` ON `class_sessions` (`starts_at`);--> statement-breakpoint
CREATE INDEX `class_sessions_status_idx` ON `class_sessions` (`status`);--> statement-breakpoint
CREATE TABLE `class_students` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`student_type` text NOT NULL,
	`user_id` text,
	`intensive_registration_id` text,
	`student_name` text NOT NULL,
	`student_phone` text,
	`student_email` text,
	`assigned_by_admin_id` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`intensive_registration_id`) REFERENCES `intensive_registrations`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`assigned_by_admin_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `class_students_class_idx` ON `class_students` (`class_id`);--> statement-breakpoint
CREATE INDEX `class_students_user_idx` ON `class_students` (`user_id`);--> statement-breakpoint
CREATE INDEX `class_students_intensive_idx` ON `class_students` (`intensive_registration_id`);--> statement-breakpoint
CREATE TABLE `classes` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`code` text NOT NULL,
	`program_id` text,
	`batch_id` text,
	`curriculum_id` text,
	`description` text DEFAULT '' NOT NULL,
	`learning_objectives` text DEFAULT '' NOT NULL,
	`program_duration_value` integer NOT NULL,
	`program_duration_unit` text DEFAULT 'months' NOT NULL,
	`start_date` integer NOT NULL,
	`end_date` integer NOT NULL,
	`max_student_capacity` integer NOT NULL,
	`level` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_by_admin_id` text,
	`updated_by_admin_id` text,
	`archived_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`program_id`) REFERENCES `intensive_programs`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`batch_id`) REFERENCES `batches`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`curriculum_id`) REFERENCES `curricula`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`created_by_admin_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`updated_by_admin_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `classes_code_unique` ON `classes` (`code`);--> statement-breakpoint
CREATE INDEX `classes_program_idx` ON `classes` (`program_id`);--> statement-breakpoint
CREATE INDEX `classes_batch_idx` ON `classes` (`batch_id`);--> statement-breakpoint
CREATE INDEX `classes_curriculum_idx` ON `classes` (`curriculum_id`);--> statement-breakpoint
CREATE INDEX `classes_status_idx` ON `classes` (`status`);--> statement-breakpoint
CREATE INDEX `classes_start_date_idx` ON `classes` (`start_date`);--> statement-breakpoint
CREATE INDEX `classes_created_at_idx` ON `classes` (`created_at`);--> statement-breakpoint
CREATE TABLE `cms_world_activities` (
	`id` text PRIMARY KEY NOT NULL,
	`world_id` text NOT NULL,
	`quest_id` text NOT NULL,
	`objective_id` text NOT NULL,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`prompt` text NOT NULL,
	`xp` integer DEFAULT 0 NOT NULL,
	`payload_json` text DEFAULT '{}' NOT NULL,
	`feedback_correct` text DEFAULT 'Correct!' NOT NULL,
	`feedback_wrong` text DEFAULT 'Try again.' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`world_id`) REFERENCES `cms_worlds`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`quest_id`) REFERENCES `cms_world_quests`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`objective_id`) REFERENCES `cms_world_objectives`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cms_world_activities_world_idx` ON `cms_world_activities` (`world_id`);--> statement-breakpoint
CREATE INDEX `cms_world_activities_quest_idx` ON `cms_world_activities` (`quest_id`);--> statement-breakpoint
CREATE INDEX `cms_world_activities_objective_idx` ON `cms_world_activities` (`objective_id`);--> statement-breakpoint
CREATE TABLE `cms_world_dialogues` (
	`id` text PRIMARY KEY NOT NULL,
	`world_id` text NOT NULL,
	`npc_id` text NOT NULL,
	`scenario_id` text,
	`lines_json` text DEFAULT '[]' NOT NULL,
	`responses_json` text DEFAULT '[]' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`world_id`) REFERENCES `cms_worlds`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`npc_id`) REFERENCES `cms_world_npcs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`scenario_id`) REFERENCES `cms_world_scenarios`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `cms_world_dialogues_world_idx` ON `cms_world_dialogues` (`world_id`);--> statement-breakpoint
CREATE INDEX `cms_world_dialogues_npc_idx` ON `cms_world_dialogues` (`npc_id`);--> statement-breakpoint
CREATE TABLE `cms_world_locations` (
	`id` text PRIMARY KEY NOT NULL,
	`world_id` text NOT NULL,
	`region_id` text NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`scene_emoji` text DEFAULT '📍' NOT NULL,
	`scene_gradient` text DEFAULT 'from-[#eef2ff] via-[#f5f7fb] to-[#fff7ed]' NOT NULL,
	`background_image_url` text,
	`map_x` real,
	`map_y` real,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`world_id`) REFERENCES `cms_worlds`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`region_id`) REFERENCES `cms_world_regions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cms_world_locations_world_idx` ON `cms_world_locations` (`world_id`);--> statement-breakpoint
CREATE INDEX `cms_world_locations_region_idx` ON `cms_world_locations` (`region_id`);--> statement-breakpoint
CREATE TABLE `cms_world_npcs` (
	`id` text PRIMARY KEY NOT NULL,
	`world_id` text NOT NULL,
	`name` text NOT NULL,
	`role` text DEFAULT '' NOT NULL,
	`avatar` text DEFAULT '🙂' NOT NULL,
	`personality` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`world_id`) REFERENCES `cms_worlds`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cms_world_npcs_world_idx` ON `cms_world_npcs` (`world_id`);--> statement-breakpoint
CREATE TABLE `cms_world_objectives` (
	`id` text PRIMARY KEY NOT NULL,
	`world_id` text NOT NULL,
	`quest_id` text NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`text` text NOT NULL,
	`required` integer DEFAULT true NOT NULL,
	`target_activity_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`world_id`) REFERENCES `cms_worlds`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`quest_id`) REFERENCES `cms_world_quests`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cms_world_objectives_world_idx` ON `cms_world_objectives` (`world_id`);--> statement-breakpoint
CREATE INDEX `cms_world_objectives_quest_idx` ON `cms_world_objectives` (`quest_id`);--> statement-breakpoint
CREATE TABLE `cms_world_player_events` (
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
CREATE INDEX `cms_world_player_events_world_idx` ON `cms_world_player_events` (`world_id`);--> statement-breakpoint
CREATE INDEX `cms_world_player_events_user_idx` ON `cms_world_player_events` (`user_id`);--> statement-breakpoint
CREATE INDEX `cms_world_player_events_quest_idx` ON `cms_world_player_events` (`quest_id`);--> statement-breakpoint
CREATE INDEX `cms_world_player_events_type_idx` ON `cms_world_player_events` (`event_type`);--> statement-breakpoint
CREATE TABLE `cms_world_quests` (
	`id` text PRIMARY KEY NOT NULL,
	`world_id` text NOT NULL,
	`location_id` text NOT NULL,
	`scenario_id` text NOT NULL,
	`type` text DEFAULT 'main' NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`story` text DEFAULT '' NOT NULL,
	`requirements_json` text DEFAULT '[]' NOT NULL,
	`reward_json` text DEFAULT '{"exp":0}' NOT NULL,
	`activity_ids_json` text DEFAULT '[]' NOT NULL,
	`challenge_config_json` text,
	`content_status` text DEFAULT 'draft' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`world_id`) REFERENCES `cms_worlds`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`location_id`) REFERENCES `cms_world_locations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`scenario_id`) REFERENCES `cms_world_scenarios`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cms_world_quests_world_idx` ON `cms_world_quests` (`world_id`);--> statement-breakpoint
CREATE INDEX `cms_world_quests_location_idx` ON `cms_world_quests` (`location_id`);--> statement-breakpoint
CREATE INDEX `cms_world_quests_scenario_idx` ON `cms_world_quests` (`scenario_id`);--> statement-breakpoint
CREATE TABLE `cms_world_regions` (
	`id` text PRIMARY KEY NOT NULL,
	`world_id` text NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`map_x` real,
	`map_y` real,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`world_id`) REFERENCES `cms_worlds`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cms_world_regions_world_idx` ON `cms_world_regions` (`world_id`);--> statement-breakpoint
CREATE TABLE `cms_world_scenarios` (
	`id` text PRIMARY KEY NOT NULL,
	`world_id` text NOT NULL,
	`location_id` text NOT NULL,
	`title` text NOT NULL,
	`narrative` text DEFAULT '' NOT NULL,
	`goal` text DEFAULT '' NOT NULL,
	`npc_ids_json` text DEFAULT '[]' NOT NULL,
	`quest_ids_json` text DEFAULT '[]' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`world_id`) REFERENCES `cms_worlds`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`location_id`) REFERENCES `cms_world_locations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cms_world_scenarios_world_idx` ON `cms_world_scenarios` (`world_id`);--> statement-breakpoint
CREATE INDEX `cms_world_scenarios_location_idx` ON `cms_world_scenarios` (`location_id`);--> statement-breakpoint
CREATE TABLE `cms_worlds` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`name` text NOT NULL,
	`subtitle` text DEFAULT '' NOT NULL,
	`theme` text DEFAULT 'default' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`cover_gradient` text DEFAULT 'from-[#4f46e5]/20 to-[#f5f7fb]' NOT NULL,
	`cover_accent` text DEFAULT '#4f46e5' NOT NULL,
	`icon` text DEFAULT '🌍' NOT NULL,
	`map_image_url` text,
	`total_exp` integer DEFAULT 0 NOT NULL,
	`unlock_requirements_json` text DEFAULT '[]' NOT NULL,
	`completion_requirements_json` text DEFAULT '[]' NOT NULL,
	`content_status` text DEFAULT 'draft' NOT NULL,
	`published_at` integer,
	`created_by` text,
	`updated_by` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `cms_worlds_status_idx` ON `cms_worlds` (`content_status`);--> statement-breakpoint
CREATE INDEX `cms_worlds_order_idx` ON `cms_worlds` (`order`);--> statement-breakpoint
CREATE TABLE `competencies` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`domain` text DEFAULT 'general' NOT NULL,
	`level_band` text,
	`rubric_json` text,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `competencies_domain_idx` ON `competencies` (`domain`);--> statement-breakpoint
CREATE INDEX `competencies_active_idx` ON `competencies` (`active`);--> statement-breakpoint
CREATE UNIQUE INDEX `competencies_slug_uq` ON `competencies` (`slug`);--> statement-breakpoint
CREATE TABLE `curricula` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`content` text DEFAULT '' NOT NULL,
	`content_format` text DEFAULT 'md' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_by` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `curricula_status_idx` ON `curricula` (`status`);--> statement-breakpoint
CREATE INDEX `curricula_created_at_idx` ON `curricula` (`created_at`);--> statement-breakpoint
CREATE TABLE `graduation_requirements` (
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
CREATE UNIQUE INDEX `graduation_requirements_class_unique` ON `graduation_requirements` (`class_id`);--> statement-breakpoint
CREATE TABLE `intensive_programs` (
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
CREATE UNIQUE INDEX `intensive_programs_code_unique` ON `intensive_programs` (`code`);--> statement-breakpoint
CREATE INDEX `intensive_programs_status_idx` ON `intensive_programs` (`status`);--> statement-breakpoint
CREATE INDEX `intensive_programs_created_at_idx` ON `intensive_programs` (`created_at`);--> statement-breakpoint
CREATE TABLE `intensive_registrations` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`full_name` text NOT NULL,
	`age` integer NOT NULL,
	`phone_number` text NOT NULL,
	`phone_number_normalized` text NOT NULL,
	`referral_code_used` text,
	`referred_by_user_id` text,
	`batch_number` integer NOT NULL,
	`interested_class` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`referred_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `intensive_registrations_batch_idx` ON `intensive_registrations` (`batch_number`,`created_at`,`id`);--> statement-breakpoint
CREATE INDEX `intensive_registrations_created_idx` ON `intensive_registrations` (`created_at`,`id`);--> statement-breakpoint
CREATE INDEX `intensive_registrations_phone_norm_idx` ON `intensive_registrations` (`phone_number_normalized`);--> statement-breakpoint
CREATE INDEX `intensive_registrations_referred_by_idx` ON `intensive_registrations` (`referred_by_user_id`);--> statement-breakpoint
CREATE INDEX `intensive_registrations_user_idx` ON `intensive_registrations` (`user_id`);--> statement-breakpoint
CREATE TABLE `jwks` (
	`id` text PRIMARY KEY NOT NULL,
	`public_key` text NOT NULL,
	`private_key` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer,
	`alg` text,
	`crv` text
);
--> statement-breakpoint
CREATE TABLE `learning_item_competencies` (
	`learning_item_id` text NOT NULL,
	`competency_id` text NOT NULL,
	`role` text DEFAULT 'teaches' NOT NULL,
	`weight` real DEFAULT 1 NOT NULL,
	PRIMARY KEY(`learning_item_id`, `competency_id`, `role`),
	FOREIGN KEY (`learning_item_id`) REFERENCES `learning_items`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`competency_id`) REFERENCES `competencies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `learning_item_competencies_item_idx` ON `learning_item_competencies` (`learning_item_id`);--> statement-breakpoint
CREATE INDEX `learning_item_competencies_comp_idx` ON `learning_item_competencies` (`competency_id`);--> statement-breakpoint
CREATE TABLE `learning_items` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`source_type` text NOT NULL,
	`source_ref` text NOT NULL,
	`estimated_min` integer,
	`meta_json` text,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `learning_items_kind_idx` ON `learning_items` (`kind`);--> statement-breakpoint
CREATE INDEX `learning_items_source_type_idx` ON `learning_items` (`source_type`);--> statement-breakpoint
CREATE INDEX `learning_items_active_idx` ON `learning_items` (`active`);--> statement-breakpoint
CREATE TABLE `phonics_exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`scope` text NOT NULL,
	`lesson_id` text NOT NULL,
	`type` text NOT NULL,
	`prompt` text NOT NULL,
	`prompt_id` text NOT NULL,
	`prompt_audio_text` text,
	`prompt_audio` text,
	`choices` text,
	`choice_labels` text,
	`correct_choice` text,
	`pairs` text,
	`build` text,
	`compare` text,
	`explanation` text NOT NULL,
	`explanation_id` text NOT NULL,
	FOREIGN KEY (`lesson_id`) REFERENCES `phonics_lessons`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `phonics_exercises_scope_idx` ON `phonics_exercises` (`scope`);--> statement-breakpoint
CREATE INDEX `phonics_exercises_lesson_idx` ON `phonics_exercises` (`lesson_id`);--> statement-breakpoint
CREATE TABLE `phonics_incorrect_answers` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`scope` text NOT NULL,
	`lesson_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`prompt` text NOT NULL,
	`correct_answer` text NOT NULL,
	`user_answer` text NOT NULL,
	`created_at` text NOT NULL,
	`resolved` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `phonics_incorrect_answers_user_idx` ON `phonics_incorrect_answers` (`user_id`);--> statement-breakpoint
CREATE TABLE `phonics_lesson_progress` (
	`user_id` text NOT NULL,
	`lesson_id` text NOT NULL,
	`status` text DEFAULT 'not-started' NOT NULL,
	`best_score` integer DEFAULT 0 NOT NULL,
	`last_score` integer DEFAULT 0 NOT NULL,
	`accuracy` integer DEFAULT 0 NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`completed_at` text,
	`mastery` text DEFAULT 'new' NOT NULL,
	`incorrect_exercise_ids` text DEFAULT '[]' NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `lesson_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lesson_id`) REFERENCES `phonics_lessons`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `phonics_lesson_progress_user_idx` ON `phonics_lesson_progress` (`user_id`);--> statement-breakpoint
CREATE TABLE `phonics_lessons` (
	`id` text PRIMARY KEY NOT NULL,
	`scope` text NOT NULL,
	`slug` text NOT NULL,
	`order` integer NOT NULL,
	`title` text NOT NULL,
	`title_id` text NOT NULL,
	`summary` text NOT NULL,
	`summary_id` text NOT NULL,
	`objectives` text NOT NULL,
	`estimated_min` integer NOT NULL,
	`xp_reward` integer NOT NULL,
	`symbol_ids` text NOT NULL,
	`rule_ids` text NOT NULL,
	`exercise_ids` text NOT NULL,
	`quiz_exercise_ids` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `phonics_lessons_scope_order_idx` ON `phonics_lessons` (`scope`,`order`);--> statement-breakpoint
CREATE UNIQUE INDEX `phonics_lessons_scope_slug_uq` ON `phonics_lessons` (`scope`,`slug`);--> statement-breakpoint
CREATE TABLE `phonics_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`scope` text NOT NULL,
	`title` text NOT NULL,
	`title_id` text NOT NULL,
	`explanation` text NOT NULL,
	`explanation_id` text NOT NULL,
	`examples` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `phonics_rules_scope_idx` ON `phonics_rules` (`scope`);--> statement-breakpoint
CREATE TABLE `phonics_symbol_progress` (
	`user_id` text NOT NULL,
	`symbol_id` text NOT NULL,
	`mastery` text DEFAULT 'new' NOT NULL,
	`correct` integer DEFAULT 0 NOT NULL,
	`incorrect` integer DEFAULT 0 NOT NULL,
	`last_reviewed_at` text,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `symbol_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`symbol_id`) REFERENCES `phonics_symbols`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `phonics_symbol_progress_user_idx` ON `phonics_symbol_progress` (`user_id`);--> statement-breakpoint
CREATE TABLE `phonics_symbols` (
	`id` text PRIMARY KEY NOT NULL,
	`scope` text NOT NULL,
	`kind` text NOT NULL,
	`label` text NOT NULL,
	`zhuyin` text,
	`pinyin` text,
	`group_name` text NOT NULL,
	`description` text NOT NULL,
	`description_id` text NOT NULL,
	`audio` text,
	`examples` text NOT NULL,
	`notes` text,
	`common_mistakes` text
);
--> statement-breakpoint
CREATE INDEX `phonics_symbols_scope_idx` ON `phonics_symbols` (`scope`);--> statement-breakpoint
CREATE TABLE `roadmap_edges` (
	`id` text PRIMARY KEY NOT NULL,
	`roadmap_id` text NOT NULL,
	`source_node_id` text NOT NULL,
	`target_node_id` text NOT NULL,
	`kind` text DEFAULT 'main' NOT NULL,
	FOREIGN KEY (`roadmap_id`) REFERENCES `roadmaps`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`source_node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`target_node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `roadmap_edges_roadmap_idx` ON `roadmap_edges` (`roadmap_id`);--> statement-breakpoint
CREATE INDEX `roadmap_edges_source_idx` ON `roadmap_edges` (`source_node_id`);--> statement-breakpoint
CREATE INDEX `roadmap_edges_target_idx` ON `roadmap_edges` (`target_node_id`);--> statement-breakpoint
CREATE TABLE `roadmap_node_assessments` (
	`node_id` text NOT NULL,
	`assessment_id` text NOT NULL,
	`required` integer DEFAULT true NOT NULL,
	`pass_score_override` integer,
	`sort_order` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`node_id`, `assessment_id`),
	FOREIGN KEY (`node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`assessment_id`) REFERENCES `assessments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `roadmap_node_assessments_node_idx` ON `roadmap_node_assessments` (`node_id`);--> statement-breakpoint
CREATE INDEX `roadmap_node_assessments_assessment_idx` ON `roadmap_node_assessments` (`assessment_id`);--> statement-breakpoint
CREATE TABLE `roadmap_node_competencies` (
	`node_id` text NOT NULL,
	`competency_id` text NOT NULL,
	`relation` text DEFAULT 'primary' NOT NULL,
	`weight` real DEFAULT 1 NOT NULL,
	PRIMARY KEY(`node_id`, `competency_id`),
	FOREIGN KEY (`node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`competency_id`) REFERENCES `competencies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `roadmap_node_competencies_node_idx` ON `roadmap_node_competencies` (`node_id`);--> statement-breakpoint
CREATE INDEX `roadmap_node_competencies_comp_idx` ON `roadmap_node_competencies` (`competency_id`);--> statement-breakpoint
CREATE TABLE `roadmap_node_prerequisites` (
	`node_id` text NOT NULL,
	`prerequisite_node_id` text NOT NULL,
	FOREIGN KEY (`node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`prerequisite_node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `roadmap_node_prereq_node_idx` ON `roadmap_node_prerequisites` (`node_id`);--> statement-breakpoint
CREATE INDEX `roadmap_node_prereq_prereq_idx` ON `roadmap_node_prerequisites` (`prerequisite_node_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `roadmap_node_prereq_uq` ON `roadmap_node_prerequisites` (`node_id`,`prerequisite_node_id`);--> statement-breakpoint
CREATE TABLE `roadmap_node_resources` (
	`node_id` text NOT NULL,
	`learning_item_id` text NOT NULL,
	`role` text DEFAULT 'learn' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`is_primary` integer DEFAULT false NOT NULL,
	`unlock_rule_json` text,
	PRIMARY KEY(`node_id`, `learning_item_id`, `role`),
	FOREIGN KEY (`node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`learning_item_id`) REFERENCES `learning_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `roadmap_node_resources_one_primary_uq` ON `roadmap_node_resources` (`node_id`) WHERE "roadmap_node_resources"."is_primary" = 1;--> statement-breakpoint
CREATE INDEX `roadmap_node_resources_node_idx` ON `roadmap_node_resources` (`node_id`);--> statement-breakpoint
CREATE INDEX `roadmap_node_resources_item_idx` ON `roadmap_node_resources` (`learning_item_id`);--> statement-breakpoint
CREATE TABLE `roadmap_node_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`roadmap_id` text NOT NULL,
	`node_id` text NOT NULL,
	`rule_type` text DEFAULT 'unlock' NOT NULL,
	`rule_json` text NOT NULL,
	`priority` integer DEFAULT 0 NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`roadmap_id`) REFERENCES `roadmaps`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `roadmap_node_rules_roadmap_idx` ON `roadmap_node_rules` (`roadmap_id`);--> statement-breakpoint
CREATE INDEX `roadmap_node_rules_node_idx` ON `roadmap_node_rules` (`node_id`);--> statement-breakpoint
CREATE INDEX `roadmap_node_rules_type_idx` ON `roadmap_node_rules` (`rule_type`);--> statement-breakpoint
CREATE TABLE `roadmap_nodes` (
	`id` text PRIMARY KEY NOT NULL,
	`roadmap_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`category` text NOT NULL,
	`estimated_duration` text NOT NULL,
	`lesson_kind` text,
	`lesson_label` text,
	`lesson_href` text,
	`pos_x` real NOT NULL,
	`pos_y` real NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`roadmap_id`) REFERENCES `roadmaps`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `roadmap_nodes_roadmap_idx` ON `roadmap_nodes` (`roadmap_id`);--> statement-breakpoint
CREATE TABLE `roadmaps` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`silabus_json` text,
	`world_category_id` text
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`expires_at` integer NOT NULL,
	`token` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`user_id` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_token_unique` ON `sessions` (`token`);--> statement-breakpoint
CREATE INDEX `sessions_user_id_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE TABLE `user_assessment_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`assessment_id` text NOT NULL,
	`roadmap_id` text,
	`node_id` text,
	`score` integer,
	`max_score` integer,
	`passed` integer,
	`status` text DEFAULT 'submitted' NOT NULL,
	`response_json` text,
	`evaluation_json` text,
	`idempotency_key` text,
	`started_at` integer,
	`submitted_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`assessment_id`) REFERENCES `assessments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`roadmap_id`) REFERENCES `roadmaps`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `user_assessment_attempts_user_idx` ON `user_assessment_attempts` (`user_id`);--> statement-breakpoint
CREATE INDEX `user_assessment_attempts_assessment_idx` ON `user_assessment_attempts` (`assessment_id`);--> statement-breakpoint
CREATE INDEX `user_assessment_attempts_user_node_idx` ON `user_assessment_attempts` (`user_id`,`node_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_assessment_attempts_idempotency_uq` ON `user_assessment_attempts` (`user_id`,`assessment_id`,`idempotency_key`);--> statement-breakpoint
CREATE TABLE `user_competency_mastery` (
	`user_id` text NOT NULL,
	`competency_id` text NOT NULL,
	`state` text DEFAULT 'not_started' NOT NULL,
	`score` real DEFAULT 0 NOT NULL,
	`confidence` real DEFAULT 0 NOT NULL,
	`evidence_count` integer DEFAULT 0 NOT NULL,
	`last_evidence_type` text,
	`last_evidence_id` text,
	`last_evidence_at` integer,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `competency_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`competency_id`) REFERENCES `competencies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_competency_mastery_user_idx` ON `user_competency_mastery` (`user_id`);--> statement-breakpoint
CREATE INDEX `user_competency_mastery_state_idx` ON `user_competency_mastery` (`state`);--> statement-breakpoint
CREATE TABLE `user_favorites` (
	`user_id` text NOT NULL,
	`hanzi` text NOT NULL,
	`vocabulary_id` text,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `hanzi`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`vocabulary_id`) REFERENCES `vocabulary_words`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `user_favorites_user_idx` ON `user_favorites` (`user_id`);--> statement-breakpoint
CREATE TABLE `user_learning_item_progress` (
	`user_id` text NOT NULL,
	`learning_item_id` text NOT NULL,
	`status` text DEFAULT 'not_started' NOT NULL,
	`completed_at` integer,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `learning_item_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`learning_item_id`) REFERENCES `learning_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_learning_item_progress_user_idx` ON `user_learning_item_progress` (`user_id`);--> statement-breakpoint
CREATE TABLE `user_lesson_completions` (
	`user_id` text NOT NULL,
	`lesson_key` text NOT NULL,
	`xp_awarded` integer DEFAULT 0 NOT NULL,
	`completed_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `lesson_key`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_lesson_completions_user_idx` ON `user_lesson_completions` (`user_id`);--> statement-breakpoint
CREATE TABLE `user_phonics_settings` (
	`user_id` text PRIMARY KEY NOT NULL,
	`display_mode` text DEFAULT 'both' NOT NULL,
	`selected_accent` text DEFAULT 'putonghua' NOT NULL,
	`playback_rate` integer DEFAULT 1 NOT NULL,
	`total_xp` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user_profiles` (
	`user_id` text PRIMARY KEY NOT NULL,
	`display_name` text,
	`goal` text DEFAULT 'Conversation' NOT NULL,
	`level` text DEFAULT 'Beginner · HSK 1–2' NOT NULL,
	`daily_goal_min` integer DEFAULT 10 NOT NULL,
	`language` text DEFAULT 'Indonesian / English' NOT NULL,
	`theme_mode` text DEFAULT 'light' NOT NULL,
	`preferred_locale` text DEFAULT 'id' NOT NULL,
	`reminders` integer DEFAULT true NOT NULL,
	`sound` integer DEFAULT true NOT NULL,
	`onboarding_done` integer DEFAULT false NOT NULL,
	`intensive_enrolled` integer DEFAULT false NOT NULL,
	`sidebar_collapsed` integer DEFAULT false NOT NULL,
	`more_menu_layout` text DEFAULT 'grid-2' NOT NULL,
	`selected_path_roadmap_id` text,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user_progress` (
	`user_id` text PRIMARY KEY NOT NULL,
	`xp` integer DEFAULT 0 NOT NULL,
	`words_mastered` integer DEFAULT 0 NOT NULL,
	`lessons_completed` integer DEFAULT 0 NOT NULL,
	`streak_days` integer DEFAULT 0 NOT NULL,
	`accuracy` integer DEFAULT 0 NOT NULL,
	`claimed_daily_reward` integer DEFAULT false NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user_quest_objectives` (
	`id` text PRIMARY KEY NOT NULL,
	`user_quest_id` text NOT NULL,
	`objective_id` text NOT NULL,
	`completed` integer DEFAULT false NOT NULL,
	`completed_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_quest_id`) REFERENCES `user_quests`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`objective_id`) REFERENCES `cms_world_objectives`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_quest_objectives_uq_uqobj` ON `user_quest_objectives` (`user_quest_id`,`objective_id`);--> statement-breakpoint
CREATE INDEX `user_quest_objectives_user_quest_idx` ON `user_quest_objectives` (`user_quest_id`);--> statement-breakpoint
CREATE INDEX `user_quest_objectives_objective_idx` ON `user_quest_objectives` (`objective_id`);--> statement-breakpoint
CREATE TABLE `user_quests` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`quest_id` text NOT NULL,
	`npc_id` text,
	`status` text DEFAULT 'available' NOT NULL,
	`started_at` integer,
	`completed_at` integer,
	`xp_awarded` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`quest_id`) REFERENCES `cms_world_quests`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`npc_id`) REFERENCES `cms_world_npcs`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_quests_user_quest_uq` ON `user_quests` (`user_id`,`quest_id`);--> statement-breakpoint
CREATE INDEX `user_quests_user_idx` ON `user_quests` (`user_id`);--> statement-breakpoint
CREATE INDEX `user_quests_quest_idx` ON `user_quests` (`quest_id`);--> statement-breakpoint
CREATE INDEX `user_quests_status_idx` ON `user_quests` (`status`);--> statement-breakpoint
CREATE TABLE `user_roadmap_branch_choices` (
	`user_id` text NOT NULL,
	`roadmap_id` text NOT NULL,
	`choice_node_id` text NOT NULL,
	`choice_id` text NOT NULL,
	`selected_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `roadmap_id`, `choice_node_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`roadmap_id`) REFERENCES `roadmaps`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`choice_node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_roadmap_branch_choices_user_roadmap_idx` ON `user_roadmap_branch_choices` (`user_id`,`roadmap_id`);--> statement-breakpoint
CREATE TABLE `user_roadmap_node_progress` (
	`user_id` text NOT NULL,
	`roadmap_id` text NOT NULL,
	`node_id` text NOT NULL,
	`status` text NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `roadmap_id`, `node_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`roadmap_id`) REFERENCES `roadmaps`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`node_id`) REFERENCES `roadmap_nodes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_roadmap_node_progress_user_roadmap_idx` ON `user_roadmap_node_progress` (`user_id`,`roadmap_id`);--> statement-breakpoint
CREATE TABLE `user_roadmap_records` (
	`user_id` text NOT NULL,
	`roadmap_id` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`is_selected` integer DEFAULT false NOT NULL,
	`selected_at` integer,
	`started_at` integer,
	`completed_at` integer,
	`last_opened_at` integer,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `roadmap_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`roadmap_id`) REFERENCES `roadmaps`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_roadmap_one_selected_uq` ON `user_roadmap_records` (`user_id`) WHERE "user_roadmap_records"."is_selected" = 1;--> statement-breakpoint
CREATE INDEX `user_roadmap_records_user_status_idx` ON `user_roadmap_records` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `user_roadmap_records_user_completed_idx` ON `user_roadmap_records` (`user_id`,`completed_at`);--> statement-breakpoint
CREATE INDEX `user_roadmap_records_user_selected_idx` ON `user_roadmap_records` (`user_id`,`is_selected`);--> statement-breakpoint
CREATE TABLE `user_task_completions` (
	`user_id` text NOT NULL,
	`task_id` text NOT NULL,
	`xp_awarded` integer DEFAULT 0 NOT NULL,
	`completed_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `task_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_task_completions_user_idx` ON `user_task_completions` (`user_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`email` text NOT NULL,
	`email_verified` integer DEFAULT false NOT NULL,
	`image` text,
	`phone_number` text,
	`phone_number_verified` integer DEFAULT false NOT NULL,
	`referral_code` text,
	`username` text,
	`role` text DEFAULT 'user' NOT NULL,
	`must_change_password` integer DEFAULT false NOT NULL,
	`password_hash` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_phone_number_unique` ON `users` (`phone_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_referral_code_unique` ON `users` (`referral_code`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);--> statement-breakpoint
CREATE TABLE `verifications` (
	`id` text PRIMARY KEY NOT NULL,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `verifications_identifier_idx` ON `verifications` (`identifier`);--> statement-breakpoint
CREATE TABLE `vocabulary_words` (
	`id` text PRIMARY KEY NOT NULL,
	`hanzi` text NOT NULL,
	`pinyin` text NOT NULL,
	`meaning_en` text NOT NULL,
	`meaning_id` text NOT NULL,
	`hsk_level` text NOT NULL,
	`example_hanzi` text NOT NULL,
	`example_meaning_id` text NOT NULL,
	`audio_url` text,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `vocabulary_words_hsk_idx` ON `vocabulary_words` (`hsk_level`);--> statement-breakpoint
CREATE UNIQUE INDEX `vocabulary_words_hanzi_uq` ON `vocabulary_words` (`hanzi`);