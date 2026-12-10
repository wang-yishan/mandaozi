-- Per-user quest progress (NPC interaction)
CREATE TABLE IF NOT EXISTS `user_quests` (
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
CREATE UNIQUE INDEX IF NOT EXISTS `user_quests_user_quest_uq` ON `user_quests` (`user_id`,`quest_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `user_quests_user_idx` ON `user_quests` (`user_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `user_quests_quest_idx` ON `user_quests` (`quest_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `user_quests_status_idx` ON `user_quests` (`status`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `user_quest_objectives` (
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
CREATE UNIQUE INDEX IF NOT EXISTS `user_quest_objectives_uq_uqobj` ON `user_quest_objectives` (`user_quest_id`,`objective_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `user_quest_objectives_user_quest_idx` ON `user_quest_objectives` (`user_quest_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `user_quest_objectives_objective_idx` ON `user_quest_objectives` (`objective_id`);
