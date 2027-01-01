import { and, count, desc, eq, like, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  programDisputes,
  DisputeActionTaken,
  DisputeCategory,
  DisputeReporterSide,
  DisputeSeverity,
  DisputeStatus,
} from "@/db/schema/program-disputes";
import { programs } from "@/db/schema/programs";
import { companies } from "@/db/schema/companies";
import { partners } from "@/db/schema/partners";
import { users } from "@/db/schema/users";

export interface CreateDisputeRecord {
  programId: string;
  reporterUserId: string;
  reporterSide: DisputeReporterSide;
  reporterCompanyId: string | null;
  reporterPartnerId: string | null;
  reportedSide: DisputeReporterSide;
  reportedCompanyId: string | null;
  reportedPartnerId: string | null;
  category: DisputeCategory;
  severity: DisputeSeverity;
  title: string;
  description: string;
  evidenceUrl: string | null;
}

export interface DisputeListItem {
  id: string;
  programId: string;
  programTitle: string;
  programStatus: string;
  reporterUserId: string;
  reporterName: string | null;
  reporterSide: DisputeReporterSide;
  companyName: string | null;
  partnerName: string | null;
  reportedSide: DisputeReporterSide;
  reportedCompanyId: string | null;
  reportedPartnerId: string | null;
  category: DisputeCategory;
  severity: DisputeSeverity;
  title: string;
  description: string;
  evidenceUrl: string | null;
  status: DisputeStatus;
  adminResolutionNotes: string | null;
  actionTaken: DisputeActionTaken;
  resolvedBy: string | null;
  resolvedByName: string | null;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class DisputeRepository {
  async findProgramById(programId: string) {
    const [row] = await db
      .select()
      .from(programs)
      .where(eq(programs.id, programId))
      .limit(1);
    return row ?? null;
  }

  async findDisputeById(disputeId: string) {
    const [row] = await db
      .select()
      .from(programDisputes)
      .where(eq(programDisputes.id, disputeId))
      .limit(1);
    return row ?? null;
  }

  async create(data: CreateDisputeRecord) {
    const id = crypto.randomUUID();
    await db.insert(programDisputes).values({
      id,
      ...data,
      status: "OPEN",
      actionTaken: "NONE",
    });
    return this.findDisputeById(id);
  }

  async findByProgramId(programId: string): Promise<DisputeListItem[]> {
    const rows = await db
      .select({
        dispute: programDisputes,
        programTitle: programs.title,
        programStatus: programs.status,
        companyName: companies.name,
        partnerName: partners.name,
        reporterName: users.name,
      })
      .from(programDisputes)
      .innerJoin(programs, eq(programDisputes.programId, programs.id))
      .leftJoin(companies, eq(programs.companyId, companies.id))
      .leftJoin(partners, eq(programs.partnerId, partners.id))
      .leftJoin(users, eq(programDisputes.reporterUserId, users.id))
      .where(eq(programDisputes.programId, programId))
      .orderBy(desc(programDisputes.createdAt));

    return rows.map((r) => ({
      ...r.dispute,
      programTitle: r.programTitle,
      programStatus: r.programStatus,
      companyName: r.companyName ?? null,
      partnerName: r.partnerName ?? null,
      reporterName: r.reporterName ?? null,
      resolvedByName: null,
    }));
  }

  async findAllForAdmin(params: {
    status?: string;
    severity?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(50, Math.max(1, params.limit || 10));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (params.status && params.status !== "ALL") {
      conditions.push(eq(programDisputes.status, params.status as DisputeStatus));
    }
    if (params.severity && params.severity !== "ALL") {
      conditions.push(eq(programDisputes.severity, params.severity as DisputeSeverity));
    }
    if (params.search && params.search.trim()) {
      const q = `%${params.search.trim()}%`;
      conditions.push(
        or(
          like(programDisputes.title, q),
          like(programDisputes.description, q),
          like(programs.title, q),
          like(companies.name, q),
          like(partners.name, q)
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [totalRow], summaryRows] = await Promise.all([
      db
        .select({
          dispute: programDisputes,
          programTitle: programs.title,
          programStatus: programs.status,
          companyName: companies.name,
          partnerName: partners.name,
          reporterName: users.name,
        })
        .from(programDisputes)
        .innerJoin(programs, eq(programDisputes.programId, programs.id))
        .leftJoin(companies, eq(programs.companyId, companies.id))
        .leftJoin(partners, eq(programs.partnerId, partners.id))
        .leftJoin(users, eq(programDisputes.reporterUserId, users.id))
        .where(whereClause)
        .orderBy(desc(programDisputes.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: count() })
        .from(programDisputes)
        .innerJoin(programs, eq(programDisputes.programId, programs.id))
        .leftJoin(companies, eq(programs.companyId, companies.id))
        .leftJoin(partners, eq(programs.partnerId, partners.id))
        .where(whereClause),
      db
        .select({
          status: programDisputes.status,
          severity: programDisputes.severity,
          total: sql<number>`COUNT(*)`,
        })
        .from(programDisputes)
        .groupBy(programDisputes.status, programDisputes.severity),
    ]);

    let openCount = 0;
    let investigatingCount = 0;
    let resolvedCount = 0;
    let dismissedCount = 0;
    let criticalCount = 0;

    for (const row of summaryRows) {
      const n = Number(row.total || 0);
      if (row.status === "OPEN") openCount += n;
      else if (row.status === "UNDER_INVESTIGATION") investigatingCount += n;
      else if (row.status === "RESOLVED") resolvedCount += n;
      else if (row.status === "DISMISSED") dismissedCount += n;
      if (row.severity === "CRITICAL" && (row.status === "OPEN" || row.status === "UNDER_INVESTIGATION")) {
        criticalCount += n;
      }
    }

    const total = Number(totalRow?.count || 0);

    return {
      items: rows.map((r) => ({
        ...r.dispute,
        programTitle: r.programTitle,
        programStatus: r.programStatus,
        companyName: r.companyName ?? null,
        partnerName: r.partnerName ?? null,
        reporterName: r.reporterName ?? null,
        resolvedByName: null,
      })),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      summary: {
        openCount,
        investigatingCount,
        resolvedCount,
        dismissedCount,
        criticalCount,
        activeCount: openCount + investigatingCount,
      },
    };
  }

  async resolveDispute(params: {
    disputeId: string;
    adminUserId: string;
    status: DisputeStatus;
    adminResolutionNotes: string;
    suspendTarget: boolean;
    cancelProgram: boolean;
    reportedSide: DisputeReporterSide;
    reportedCompanyId: string | null;
    reportedPartnerId: string | null;
    programId: string;
  }) {
    let actionTaken: DisputeActionTaken = "NONE";
    if (params.suspendTarget && params.cancelProgram) {
      actionTaken = "SUSPENDED_AND_CANCELLED";
    } else if (params.suspendTarget) {
      actionTaken = "SUSPENDED_TARGET";
    } else if (params.cancelProgram) {
      actionTaken = "CANCELLED_PROGRAM";
    }

    const isClosed = params.status === "RESOLVED" || params.status === "DISMISSED";

    await db
      .update(programDisputes)
      .set({
        status: params.status,
        adminResolutionNotes: params.adminResolutionNotes,
        actionTaken,
        resolvedBy: params.adminUserId,
        resolvedAt: isClosed ? new Date() : null,
      })
      .where(eq(programDisputes.id, params.disputeId));

    if (params.suspendTarget) {
      if (params.reportedSide === "PARTNER" && params.reportedPartnerId) {
        await db
          .update(partners)
          .set({ status: "SUSPENDED" })
          .where(eq(partners.id, params.reportedPartnerId));
      } else if (params.reportedSide === "COMPANY" && params.reportedCompanyId) {
        await db
          .update(companies)
          .set({ status: "SUSPENDED" })
          .where(eq(companies.id, params.reportedCompanyId));
      }
    }

    if (params.cancelProgram) {
      await db
        .update(programs)
        .set({ status: "CANCELLED" })
        .where(eq(programs.id, params.programId));
    }

    return this.findDisputeById(params.disputeId);
  }
}

