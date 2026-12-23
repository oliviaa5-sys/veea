CREATE TABLE support_tickets (
 id TEXT PRIMARY KEY NOT NULL,
 owner TEXT NOT NULL,
 email TEXT NOT NULL,
 summary TEXT NOT NULL,
 details TEXT NOT NULL,
 created TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE support_usage (
 owner TEXT PRIMARY KEY NOT NULL,
 window INTEGER NOT NULL,
 calls INTEGER NOT NULL
);
