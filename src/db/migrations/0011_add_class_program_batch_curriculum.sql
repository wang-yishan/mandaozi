ALTER TABLE `classes` ADD `program_id` text REFERENCES `intensive_programs`(`id`) ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE `classes` ADD `batch_id` text REFERENCES `batches`(`id`) ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE `classes` ADD `curriculum_id` text REFERENCES `curricula`(`id`) ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX `classes_program_idx` ON `classes` (`program_id`);
--> statement-breakpoint
CREATE INDEX `classes_batch_idx` ON `classes` (`batch_id`);
--> statement-breakpoint
CREATE INDEX `classes_curriculum_idx` ON `classes` (`curriculum_id`);
