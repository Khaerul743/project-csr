import { mysqlTable, varchar, text, mysqlEnum, timestamp } from "drizzle-orm/mysql-core";
import { programs } from "./programs";
import { companies } from "./companies";
import { partners } from "./partners";
import { users } from "./users";

export const disputeReporterSideEnum = ["COMPANY", "PARTNER"] as const;
export type DisputeReporterSide = (typeof disputeReporterSideEnum)[number];

export const disputeCategoryEnum = [
  "PENYALAHGUNAAN_DANA",
  "LAPORAN_FIKTIF",
  "MANGKIR_PELAKSANAAN",
  "TERMIN_TIDAK_CAIR",
  "PELANGGARAN_MOU",
  "LAINNYA",
] as const;
export type DisputeCategory = (typeof disputeCategoryEnum)[number];

export const disputeSeverityEnum = ["MEDIUM", "HIGH", "CRITICAL"] as const;
export type DisputeSeverity = (typeof disputeSeverityEnum)[number];

export const disputeStatusEnum = [
  "OPEN",
  "UNDER_INVESTIGATION",
  "RESOLVED",
  "DISMISSED",
] as const;
export type DisputeStatus = (typeof disputeStatusEnum)[number];

export const disputeActionTakenEnum = [
  "NONE",
  "SUSPENDED_TARGET",
  "CANCELLED_PROGRAM",
  "SUSPENDED_AND_CANCELLED",
] as const;
export type DisputeActionTaken = (typeof disputeActionTakenEnum)[number];

export const programDisputes = mysqlTable("program_disputes", {
  id: varchar("id", { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  programId: varchar("program_id", { length: 36 })
    .notNull()
    .references(() => programs.id, { onDelete: "cascade" }),
  reporterUserId: varchar("reporter_user_id", { length: 36 })
    .notNull()
    .references(() => users.id),
  reporterSide: mysqlEnum("reporter_side", disputeReporterSideEnum).notNull(),
  reporterCompanyId: varchar("reporter_company_id", { length: 36 }).references(() => companies.id),
  reporterPartnerId: varchar("reporter_partner_id", { length: 36 }).references(() => partners.id),
  reportedSide: mysqlEnum("reported_side", disputeReporterSideEnum).notNull(),
  reportedCompanyId: varchar("reported_company_id", { length: 36 }).references(() => companies.id),
  reportedPartnerId: varchar("reported_partner_id", { length: 36 }).references(() => partners.id),
  category: mysqlEnum("category", disputeCategoryEnum).notNull(),
  severity: mysqlEnum("severity", disputeSeverityEnum).notNull().default("HIGH"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  evidenceUrl: text("evidence_url"),
  status: mysqlEnum("status", disputeStatusEnum).notNull().default("OPEN"),
  adminResolutionNotes: text("admin_resolution_notes"),
  actionTaken: mysqlEnum("action_taken", disputeActionTakenEnum).notNull().default("NONE"),
  resolvedBy: varchar("resolved_by", { length: 36 }).references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ProgramDispute = typeof programDisputes.$inferSelect;
export type NewProgramDispute = typeof programDisputes.$inferInsert;

