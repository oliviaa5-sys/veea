CREATE TABLE `business_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`company` text NOT NULL,
	`service` text NOT NULL,
	`requirements` text NOT NULL,
	`date` text NOT NULL,
	`status` text DEFAULT 'New' NOT NULL
);
