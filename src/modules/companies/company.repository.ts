import { eq, like, or, count, inArray, and, ne } from "drizzle-orm";
import { db } from "@/db";
import { companies, Company } from "@/db/schema/companies";
import { users, User, UserRole, UserStatus } from "@/db/schema/users";
import { opportunities } from "@/db/schema/opportunities";
import { programs } from "@/db/schema/programs";
import { partners } from "@/db/schema/partners";
import { programDisbursements } from "@/db/schema/program-disbursements";
import { programExpenses } from "@/db/schema/program-expenses";
import { programActivities } from "@/db/schema/program-activities";
import { programReviews } from "@/db/schema/program-reviews";
import { programStages } from "@/db/schema/program-stages";
import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
  CompanyListQuery,
  CompanyMetrics,
} from "./company.interface";

export class CompanyRepository {
  async findById(id: string): Promise<Company | null> {
    const result = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
    return result[0] ?? null;
  }

  async findMembers(companyId: string) {
    return await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        status: users.status,
        avatarUrl: users.avatarUrl,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.companyId, companyId));
  }

  async findMemberById(companyId: string, memberId: string) {
    const result = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        status: users.status,
        avatarUrl: users.avatarUrl,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(and(eq(users.id, memberId), eq(users.companyId, companyId)))
      .limit(1);
    return result[0] ?? null;
  }

  async countActiveManagement(companyId: string, excludeUserId?: string): Promise<number> {
    const conditions = [
      eq(users.companyId, companyId),
      eq(users.role, "MANAGEMENT"),
      eq(users.status, "ACTIVE"),
    ];
    if (excludeUserId) {
      conditions.push(ne(users.id, excludeUserId));
    }
    const [result] = await db
      .select({ count: count() })
      .from(users)
      .where(and(...conditions));
    return Number(result?.count ?? 0);
  }

  async updateMember(
    companyId: string,
    memberId: string,
    data: { role?: UserRole; status?: UserStatus }
  ) {
    await db
      .update(users)
      .set({
        ...(data.role ? { role: data.role } : {}),
        ...(data.status ? { status: data.status } : {}),
      })
      .where(and(eq(users.id, memberId), eq(users.companyId, companyId)));

    return this.findMemberById(companyId, memberId);
  }

  async findByName(name: string): Promise<Company | null> {
    const result = await db.select().from(companies).where(eq(companies.name, name)).limit(1);
    return result[0] ?? null;
  }

  async createCompanyWithAdmin(
    dto: CreateCompanyDTO,
    userId: string
  ): Promise<{ company: Company; updatedUser: User }> {
    return await db.transaction(async (tx) => {
      const companyId = crypto.randomUUID();

      await tx.insert(companies).values({
        id: companyId,
        name: dto.name,
        tagline: dto.tagline ?? null,
        description: dto.description ?? null,
        csrVision: dto.csrVision ?? null,
        industry: dto.industry ?? null,
        companySize: dto.companySize ?? null,
        foundedYear: dto.foundedYear ? Number(dto.foundedYear) : null,
        email: dto.email || null,
        phone: dto.phone || null,
        address: dto.address ?? null,
        city: dto.city ?? null,
        province: dto.province ?? null,
        website: dto.website || null,
        logoUrl: dto.logoUrl || null,
        coverUrl: dto.coverUrl || null,
        nibNumber: dto.nibNumber ?? null,
        npwpNumber: dto.npwpNumber ?? null,
        sustainabilityReportUrl: dto.sustainabilityReportUrl || null,
        instagramUrl: dto.instagramUrl || null,
        linkedinUrl: dto.linkedinUrl || null,
        csrLeaders: dto.csrLeaders
          ? typeof dto.csrLeaders === "string"
            ? dto.csrLeaders
            : JSON.stringify(dto.csrLeaders)
          : null,
        status: "ACTIVE",
      });

      await tx
        .update(users)
        .set({
          companyId: companyId,
          role: "MANAGEMENT",
        })
        .where(eq(users.id, userId));

      const [company] = await tx.select().from(companies).where(eq(companies.id, companyId)).limit(1);
      const [updatedUser] = await tx.select().from(users).where(eq(users.id, userId)).limit(1);

      if (!company || !updatedUser) {
        throw new Error("Failed to create company or update user in transaction");
      }

      return { company, updatedUser };
    });
  }

  async updateCompany(id: string, dto: UpdateCompanyDTO): Promise<Company> {
    const updateData: any = { ...dto };

    if (dto.csrLeaders !== undefined) {
      updateData.csrLeaders = dto.csrLeaders
        ? typeof dto.csrLeaders === "string"
          ? dto.csrLeaders
          : JSON.stringify(dto.csrLeaders)
        : null;
    }

    if (dto.foundedYear !== undefined) {
      updateData.foundedYear = dto.foundedYear ? Number(dto.foundedYear) : null;
    }

    await db.update(companies).set(updateData).where(eq(companies.id, id));
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error("Company not found after update");
    }
    return updated;
  }

  async getMetrics(companyId: string): Promise<CompanyMetrics> {
    // 1. Opportunities of this company
    const companyOpps = await db
      .select({ id: opportunities.id })
      .from(opportunities)
      .where(eq(opportunities.companyId, companyId));
    const totalOpportunities = companyOpps.length;

    // 2. Programs of this company
    const companyPrograms = await db
      .select({
        id: programs.id,
        budget: programs.budget,
        spentBudget: programs.spentBudget,
        status: programs.status,
        partnerId: programs.partnerId,
      })
      .from(programs)
      .where(eq(programs.companyId, companyId));

    const totalPrograms = companyPrograms.length;
    const completedPrograms = companyPrograms.filter((p) => p.status === "COMPLETED").length;

    // Realized spent budget vs allocated budget
    const totalDisbursedBudget = companyPrograms.reduce((acc, curr) => acc + Number(curr.spentBudget || 0), 0);
    const totalAllocatedBudget = companyPrograms.reduce((acc, curr) => acc + Number(curr.budget || 0), 0);

    // Distinct partners engaged
    const partnerIds = new Set(companyPrograms.filter((p) => p.status === "IN_PROGRESS" || p.status === "COMPLETED").map((p) => p.partnerId).filter(Boolean));
    const totalPartnersEngaged = partnerIds.size;

    if (totalPrograms === 0) {
      return {
        totalDisbursedBudget,
        totalAllocatedBudget,
        completedPrograms,
        totalPrograms,
        totalOpportunities,
        totalPartnersEngaged,
        averageRating: 0,
        totalReviews: 0,
      };
    }

    // 3. Beneficiary Reviews from the company's programs
    const programIds = companyPrograms.map((p) => p.id);
    const reviews = await db
      .select({ rating: programReviews.rating })
      .from(programReviews)
      .where(inArray(programReviews.programId, programIds));

    const totalReviews = reviews.length;
    let averageRating = 0;
    if (totalReviews > 0) {
      const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
      averageRating = Number((sum / totalReviews).toFixed(1));
    }

    return {
      totalDisbursedBudget,
      totalAllocatedBudget,
      completedPrograms,
      totalPrograms,
      totalOpportunities,
      totalPartnersEngaged,
      averageRating,
      totalReviews,
    };
  }

  async getCompanyPrograms(companyId: string) {
    return await db.select().from(programs).where(eq(programs.companyId, companyId));
  }

  async getOpenOpportunities(companyId: string) {
    return await db
      .select()
      .from(opportunities)
      .where(eq(opportunities.companyId, companyId));
  }

  async findAll(query: CompanyListQuery): Promise<{ data: Company[]; total: number; page: number; limit: number }> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 10));
    const offset = (page - 1) * limit;

    const condition = query.search
      ? or(
          like(companies.name, `%${query.search}%`),
          like(companies.city, `%${query.search}%`),
          like(companies.industry, `%${query.search}%`)
        )
      : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(companies)
      .where(condition);

    const total = Number(totalResult?.count ?? 0);

    const data = await db
      .select()
      .from(companies)
      .where(condition)
      .limit(limit)
      .offset(offset);

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async getFinancialOversightRawData(companyId: string) {
    const companyPrograms = await db
      .select({
        program: programs,
        partnerName: partners.name,
        partnerLogo: partners.logoUrl,
        partnerCity: partners.city,
        partnerProvince: partners.province,
      })
      .from(programs)
      .leftJoin(partners, eq(programs.partnerId, partners.id))
      .where(eq(programs.companyId, companyId));

    if (companyPrograms.length === 0) {
      return {
        companyPrograms: [],
        disbursements: [],
        expenses: [],
      };
    }

    const programIds = companyPrograms.map((p) => p.program.id);

    const [disbursements, expenses] = await Promise.all([
      db
        .select()
        .from(programDisbursements)
        .where(inArray(programDisbursements.programId, programIds)),
      db
        .select()
        .from(programExpenses)
        .where(inArray(programExpenses.programId, programIds)),
    ]);

    return {
      companyPrograms,
      disbursements,
      expenses,
    };
  }

  async getPartnerEvaluationsRawData(companyId: string) {
    const companyPrograms = await db
      .select({
        program: programs,
        partner: partners,
      })
      .from(programs)
      .innerJoin(partners, eq(programs.partnerId, partners.id))
      .where(eq(programs.companyId, companyId));

    if (companyPrograms.length === 0) {
      return {
        companyPrograms: [],
        activities: [],
        expenses: [],
        reviews: [],
        stages: [],
        partnersList: [],
      };
    }

    const programIds = companyPrograms.map((p) => p.program.id);

    const [activities, expenses, reviews, stages] = await Promise.all([
      db
        .select()
        .from(programActivities)
        .where(inArray(programActivities.programId, programIds)),
      db
        .select()
        .from(programExpenses)
        .where(inArray(programExpenses.programId, programIds)),
      db
        .select()
        .from(programReviews)
        .where(inArray(programReviews.programId, programIds)),
      db
        .select()
        .from(programStages)
        .where(inArray(programStages.programId, programIds)),
    ]);

    // Extract unique partners
    const partnersMap = new Map<string, typeof partners.$inferSelect>();
    for (const row of companyPrograms) {
      if (row.partner && !partnersMap.has(row.partner.id)) {
        partnersMap.set(row.partner.id, row.partner);
      }
    }

    return {
      companyPrograms,
      activities,
      expenses,
      reviews,
      stages,
      partnersList: Array.from(partnersMap.values()),
    };
  }
}
