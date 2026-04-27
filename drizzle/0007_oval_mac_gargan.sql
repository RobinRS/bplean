ALTER TABLE `modules` ADD `border` text;--> statement-breakpoint
ALTER TABLE `modules` ADD `abbr_color` text;--> statement-breakpoint
ALTER TABLE `modules` ADD `bg` text;--> statement-breakpoint
ALTER TABLE `modules` ADD `doc_book` text;--> statement-breakpoint
ALTER TABLE `modules` ADD `doc_slug` text;--> statement-breakpoint
ALTER TABLE `sap_tables` ADD `long_desc` text;--> statement-breakpoint
ALTER TABLE `sap_tables` ADD `table_type` text;--> statement-breakpoint
ALTER TABLE `sap_tables` ADD `modules` text DEFAULT '[]';--> statement-breakpoint
ALTER TABLE `sap_tables` ADD `fields` text DEFAULT '[]';--> statement-breakpoint
ALTER TABLE `sap_tables` ADD `related_transactions` text DEFAULT '[]';--> statement-breakpoint
ALTER TABLE `sap_tables` ADD `related_tables` text DEFAULT '[]';--> statement-breakpoint
ALTER TABLE `tcodes` ADD `long_desc` text;--> statement-breakpoint
ALTER TABLE `tcodes` ADD `area` text;--> statement-breakpoint
ALTER TABLE `tcodes` ADD `type` text;--> statement-breakpoint
ALTER TABLE `tcodes` ADD `modules` text DEFAULT '[]';--> statement-breakpoint
ALTER TABLE `tcodes` ADD `related_tables` text DEFAULT '[]';--> statement-breakpoint
ALTER TABLE `tcodes` ADD `related_transactions` text DEFAULT '[]';