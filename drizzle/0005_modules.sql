CREATE TABLE `modules` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`abbr` text,
	`description` text,
	`icon` text,
	`color` text,
	`category` text,
	`sort_order` integer NOT NULL DEFAULT 0,
	`published` integer NOT NULL DEFAULT false,
	`created_at` integer NOT NULL DEFAULT (unixepoch()),
	`updated_at` integer NOT NULL DEFAULT (unixepoch())
);
CREATE UNIQUE INDEX `modules_slug_unique` ON `modules` (`slug`);
