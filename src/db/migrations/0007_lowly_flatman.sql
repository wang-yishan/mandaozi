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
ALTER TABLE `users` ADD `referral_code` text;--> statement-breakpoint
CREATE UNIQUE INDEX `users_referral_code_unique` ON `users` (`referral_code`);