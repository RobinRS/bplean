CREATE TABLE `project_categories` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `slug` text NOT NULL,
  CONSTRAINT `project_categories_slug_unique` UNIQUE(`slug`)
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
  `author_id` text REFERENCES `users`(`id`) ON DELETE SET NULL,
  `category_id` text REFERENCES `project_categories`(`id`) ON DELETE SET NULL,
  `published` integer DEFAULT false NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL,
  `updated_at` integer DEFAULT (unixepoch()) NOT NULL,
  CONSTRAINT `projects_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `project_images` (
  `id` text PRIMARY KEY NOT NULL,
  `project_id` text NOT NULL REFERENCES `projects`(`id`) ON DELETE CASCADE,
  `url` text NOT NULL,
  `caption` text,
  `order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `author_payment_info` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL REFERENCES `users`(`id`) ON DELETE CASCADE,
  `legal_name` text NOT NULL,
  `iban` text NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL,
  `updated_at` integer DEFAULT (unixepoch()) NOT NULL,
  CONSTRAINT `author_payment_info_user_id_unique` UNIQUE(`user_id`)
);
