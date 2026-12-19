import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const workspaces = sqliteTable("workspaces", {
  ownerId: text("owner_id").primaryKey(),
  data: text("data").notNull(),
  revision: integer("revision").notNull().default(0),
  updatedAt: text("updated_at").notNull()
});
export const locations=sqliteTable("contributor_locations",{
 email:text("email").primaryKey(), owner:text("owner").notNull().unique(), country:text("country").notNull()
})
export const requests=sqliteTable("business_requests",{
 id:text("id").primaryKey(), name:text("name").notNull(),email:text("email").notNull(),
 company:text("company").notNull(),service:text("service").notNull(),requirements:text("requirements").notNull(),
 date:text("date").notNull(),status:text("status").notNull().default("New")
})
