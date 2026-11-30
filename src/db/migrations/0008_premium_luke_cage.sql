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
ALTER TABLE `users` ADD `username` text;--> statement-breakpoint
ALTER TABLE `users` ADD `role` text DEFAULT 'user' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `must_change_password` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `password_hash` text;--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);