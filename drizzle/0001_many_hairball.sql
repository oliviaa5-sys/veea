CREATE TABLE `contributor_locations` (
	`email` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`country` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `contributor_locations_owner_unique` ON `contributor_locations` (`owner`);