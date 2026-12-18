CREATE TABLE `progress` (
	`question_id` text PRIMARY KEY NOT NULL,
	`status` text DEFAULT 'new' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`ease` real DEFAULT 2.5 NOT NULL,
	`interval_days` real DEFAULT 0 NOT NULL,
	`reps` integer DEFAULT 0 NOT NULL,
	`due_at` text,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `progress_due` ON `progress` (`due_at`);--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`domain` text NOT NULL,
	`category` text NOT NULL,
	`category_slug` text NOT NULL,
	`level` text NOT NULL,
	`question` text NOT NULL,
	`question_en` text,
	`answer` text NOT NULL,
	`example` text,
	`follow_ups` text NOT NULL,
	`links` text NOT NULL,
	`tags` text NOT NULL,
	`source` text,
	`position` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `questions_domain_level` ON `questions` (`domain`,`level`);--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`question_id` text NOT NULL,
	`grade` text NOT NULL,
	`at` text DEFAULT (datetime('now')) NOT NULL
);
