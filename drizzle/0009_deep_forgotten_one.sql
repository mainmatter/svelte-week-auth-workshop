PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_user` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`password` blob,
	`salt` text,
	`github_id` text
);
--> statement-breakpoint
INSERT INTO `__new_user`("id", "username", "password", "salt", "github_id") SELECT "id", "username", "password", "salt", null as "github_id" FROM `user`;--> statement-breakpoint
DROP TABLE `user`;--> statement-breakpoint
ALTER TABLE `__new_user` RENAME TO `user`;--> statement-breakpoint
PRAGMA foreign_keys=ON;