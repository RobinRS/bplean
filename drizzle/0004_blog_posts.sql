CREATE TABLE `blog_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`excerpt` text,
	`content_mdx` text,
	`category` text,
	`tags` text DEFAULT '[]',
	`cover_image_url` text,
	`author_id` text REFERENCES `users`(`id`) ON DELETE set null,
	`published` integer NOT NULL DEFAULT false,
	`created_at` integer NOT NULL DEFAULT (unixepoch()),
	`updated_at` integer NOT NULL DEFAULT (unixepoch())
);
CREATE UNIQUE INDEX `blog_posts_slug_unique` ON `blog_posts` (`slug`);
