DROP TABLE IF EXISTS `lessons`;
--> statement-breakpoint
DROP TABLE IF EXISTS `learning_modules`;
--> statement-breakpoint
ALTER TABLE `curricula` ADD `content` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `curricula` ADD `content_format` text DEFAULT 'md' NOT NULL;
