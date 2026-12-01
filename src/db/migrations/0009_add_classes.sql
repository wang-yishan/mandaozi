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
CREATE UNIQUE INDEX `class_instructors_class_admin_unique` ON `class_instructors` (`class_id`,`admin_user_id`);
--> statement-breakpoint
CREATE INDEX `class_instructors_class_idx` ON `class_instructors` (`class_id`);
--> statement-breakpoint
CREATE INDEX `class_instructors_admin_idx` ON `class_instructors` (`admin_user_id`);
--> statement-breakpoint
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
CREATE INDEX `class_students_class_idx` ON `class_students` (`class_id`);
--> statement-breakpoint
CREATE INDEX `class_students_user_idx` ON `class_students` (`user_id`);
--> statement-breakpoint
CREATE INDEX `class_students_intensive_idx` ON `class_students` (`intensive_registration_id`);
--> statement-breakpoint
CREATE TABLE `classes` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`code` text NOT NULL,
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
	FOREIGN KEY (`created_by_admin_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`updated_by_admin_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `classes_code_unique` ON `classes` (`code`);
--> statement-breakpoint
CREATE INDEX `classes_status_idx` ON `classes` (`status`);
--> statement-breakpoint
CREATE INDEX `classes_start_date_idx` ON `classes` (`start_date`);
--> statement-breakpoint
CREATE INDEX `classes_created_at_idx` ON `classes` (`created_at`);
