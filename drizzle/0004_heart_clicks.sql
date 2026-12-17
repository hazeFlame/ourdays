CREATE TABLE `heart_clicks` (
	`id` text PRIMARY KEY NOT NULL,
	`ip_hash` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `heart_clicks_created_at_idx` ON `heart_clicks` (`created_at`);--> statement-breakpoint
CREATE INDEX `heart_clicks_ip_created_idx` ON `heart_clicks` (`ip_hash`,`created_at`);