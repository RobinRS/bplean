CREATE TABLE `author_payment_info` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`legal_name` text NOT NULL,
	`iban` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `author_payment_info_user_id_unique` ON `author_payment_info` (`user_id`);--> statement-breakpoint
CREATE TABLE `blog_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`excerpt` text,
	`content_mdx` text,
	`category` text,
	`tags` text DEFAULT '[]',
	`cover_image_url` text,
	`author_id` text,
	`published` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `blog_posts_slug_unique` ON `blog_posts` (`slug`);--> statement-breakpoint
CREATE TABLE `module_process_links` (
	`module_id` text NOT NULL,
	`process_id` text NOT NULL,
	FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`process_id`) REFERENCES `module_processes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `module_process_links_pk` ON `module_process_links` (`module_id`,`process_id`);--> statement-breakpoint
CREATE TABLE `module_processes` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`abbr` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `module_table_links` (
	`module_id` text NOT NULL,
	`table_id` text NOT NULL,
	FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`table_id`) REFERENCES `sap_tables`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `module_table_links_pk` ON `module_table_links` (`module_id`,`table_id`);--> statement-breakpoint
CREATE TABLE `module_tcode_links` (
	`module_id` text NOT NULL,
	`tcode_id` text NOT NULL,
	FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tcode_id`) REFERENCES `tcodes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `module_tcode_links_pk` ON `module_tcode_links` (`module_id`,`tcode_id`);--> statement-breakpoint
CREATE TABLE `modules` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`abbr` text,
	`description` text,
	`long_description` text,
	`topics` text,
	`icon` text,
	`color` text,
	`category` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`published` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `modules_slug_unique` ON `modules` (`slug`);--> statement-breakpoint
CREATE TABLE `process_steps` (
	`id` text PRIMARY KEY NOT NULL,
	`process_id` text NOT NULL,
	`tcode_code` text NOT NULL,
	`label` text NOT NULL,
	`step_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`process_id`) REFERENCES `module_processes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `process_table_links` (
	`process_id` text NOT NULL,
	`table_id` text NOT NULL,
	FOREIGN KEY (`process_id`) REFERENCES `module_processes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`table_id`) REFERENCES `sap_tables`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `process_table_links_pk` ON `process_table_links` (`process_id`,`table_id`);--> statement-breakpoint
CREATE TABLE `process_tcode_links` (
	`process_id` text NOT NULL,
	`tcode_id` text NOT NULL,
	FOREIGN KEY (`process_id`) REFERENCES `module_processes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tcode_id`) REFERENCES `tcodes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `process_tcode_links_pk` ON `process_tcode_links` (`process_id`,`tcode_id`);--> statement-breakpoint
CREATE TABLE `project_categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `project_categories_slug_unique` ON `project_categories` (`slug`);--> statement-breakpoint
CREATE TABLE `project_images` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`url` text NOT NULL,
	`caption` text,
	`order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`short_description` text,
	`github_repo` text NOT NULL,
	`download_url` text,
	`readme_url` text,
	`pricing_cents` integer DEFAULT 0 NOT NULL,
	`author_id` text,
	`category_id` text,
	`published` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`category_id`) REFERENCES `project_categories`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `projects_slug_unique` ON `projects` (`slug`);--> statement-breakpoint
CREATE TABLE `sap_tables` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sap_tables_name_unique` ON `sap_tables` (`name`);--> statement-breakpoint
CREATE TABLE `tcodes` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`description` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tcodes_code_unique` ON `tcodes` (`code`);--> statement-breakpoint
ALTER TABLE `lessons` ADD `excerpt` text;--> statement-breakpoint
ALTER TABLE `lessons` ADD `process_mdx` text;--> statement-breakpoint
ALTER TABLE `lessons` ADD `explanation_mdx` text;--> statement-breakpoint
ALTER TABLE `lessons` ADD `implementation_mdx` text;--> statement-breakpoint
ALTER TABLE `lessons` ADD `testing_mdx` text;--> statement-breakpoint
ALTER TABLE `lessons` ADD `hints_mdx` text;--> statement-breakpoint
ALTER TABLE `lessons` ADD `video_url` text;--> statement-breakpoint
ALTER TABLE `lessons` ADD `exam_json` text;--> statement-breakpoint
ALTER TABLE `lessons` ADD `puzzle_starter_code` text;--> statement-breakpoint
ALTER TABLE `lessons` ADD `has_separate_testing` integer DEFAULT false NOT NULL;