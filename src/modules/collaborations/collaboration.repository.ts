import { eq, and, or, like, desc, count, ne, inArray } from "drizzle-orm";
import { db } from "@/db";
import { ConflictError } from "@/common/errors/app-error";
import { collaborations, Collaboration, NewCollaboration } from "@/db/schema/collaborations";
import { opportunities } from "@/db/schema/opportunities";
import { proposals } from "@/db/schema/proposals";
import { companies } from "@/db/schema/companies";
import { partners } from "@/db/schema/partners";
import { programs } from "@/db/schema/programs";
import { programStages } from "@/db/schema/program-stages";
import { CollaborationListQuery, CollaborationWithDetails } from "./collaboration.interface";

export interface CompetitorClosureNotice {
  partnerId: string;
  partnerName: string;
  partnerEmail: string | null;
  stageClosed: "COLLABORATION" | "PROPOSAL";
}

function appendSystemNoteToCollaborationNotes(
  rawNotes: string | null,
  systemNote: string
): string {
  const stampedNote = `[Sistem]: ${systemNote}`;
  if (!rawNotes) return stampedNote;

  try {
    const parsed = JSON.parse(rawNotes);
    if (parsed && typeof parsed === "object") {
      const existingText =
        typeof parsed.textNotes === "string" && parsed.textNotes.trim()
          ? `${parsed.textNotes.trim()}\n\n`
          : "";
      const history = Array.isArray(parsed.history) ? parsed.history : [];
      return JSON.stringify({
        ...parsed,
        textNotes: `${existingText}${stampedNote}`,
        lastUpdatedBy: "CSR_ADMIN",
        lastUpdatedAt: new Date().toISOString(),
        history: [
          ...history,
          {
            timestamp: new Date().toISOString(),
            actor: "CSR_ADMIN",
            action: "AUTO_CANCELLED_OPPORTUNITY_AWARDED",
            notes: systemNote,
          },
        ],
      });
    }
  } catch {
    // Plain text fallback
  }

  return `${rawNotes.trim()}\n\n${stampedNote}`;
}

export class CollaborationRepository {
  async findById(id: string): Promise<CollaborationWithDetails | null> {
    const rows = await db
      .select({
        collaboration: collaborations,
        opportunityTitle: opportunities.title,
        opportunityFocusArea: opportunities.focusArea,
        opportunityTargetCity: opportunities.targetCity,
        opportunityTargetProvince: opportunities.targetProvince,
        opportunityDescription: opportunities.description,
        proposalTitle: proposals.title,
        proposalSummary: proposals.summary,
        proposedBudget: proposals.proposedBudget,
        proposalDocumentUrl: proposals.documentUrl,
        proposalDurationMonths: proposals.durationMonths,
        proposalTargetBeneficiaries: proposals.targetBeneficiaries,
        companyName: companies.name,
        companyLogo: companies.logoUrl,
        companyCity: companies.city,
        companyEmail: companies.email,
        partnerName: partners.name,
        partnerLogo: partners.logoUrl,
        partnerCity: partners.city,
        partnerEmail: partners.email,
        partnerFocusArea: partners.focusArea,
      })
      .from(collaborations)
      .leftJoin(opportunities, eq(collaborations.opportunityId, opportunities.id))
      .leftJoin(proposals, eq(collaborations.proposalId, proposals.id))
      .leftJoin(companies, eq(collaborations.companyId, companies.id))
      .leftJoin(partners, eq(collaborations.partnerId, partners.id))
      .where(eq(collaborations.id, id))
      .limit(1);

    if (!rows[0]) return null;

    const r = rows[0];
    return {
      ...r.collaboration,
      opportunityTitle: r.opportunityTitle,
      opportunityFocusArea: r.opportunityFocusArea,
      opportunityTargetCity: r.opportunityTargetCity,
      opportunityTargetProvince: r.opportunityTargetProvince,
      opportunityDescription: r.opportunityDescription,
      proposalTitle: r.proposalTitle,
      proposalSummary: r.proposalSummary,
      proposedBudget: r.proposedBudget,
      proposalDocumentUrl: r.proposalDocumentUrl,
      proposalDurationMonths: r.proposalDurationMonths,
      proposalTargetBeneficiaries: r.proposalTargetBeneficiaries,
      companyName: r.companyName,
      companyLogo: r.companyLogo,
      companyCity: r.companyCity,
      companyEmail: r.companyEmail,
      partnerName: r.partnerName,
      partnerLogo: r.partnerLogo,
      partnerCity: r.partnerCity,
      partnerEmail: r.partnerEmail,
      partnerFocusArea: r.partnerFocusArea,
    };
  }

  async findByCompanyId(
    companyId: string,
    query: CollaborationListQuery
  ): Promise<{ data: CollaborationWithDetails[]; total: number; page: number; limit: number }> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 10));
    const offset = (page - 1) * limit;

    const conditions = [eq(collaborations.companyId, companyId)];

    if (query.status) {
      conditions.push(eq(collaborations.status, query.status));
    }
    if (query.search) {
      conditions.push(
        or(
          like(opportunities.title, `%${query.search}%`),
          like(partners.name, `%${query.search}%`),
          like(proposals.title, `%${query.search}%`)
        )!
      );
    }

    const whereClause = and(...conditions);

    const [totalRes] = await db
      .select({ count: count() })
      .from(collaborations)
      .leftJoin(opportunities, eq(collaborations.opportunityId, opportunities.id))
      .leftJoin(partners, eq(collaborations.partnerId, partners.id))
      .leftJoin(proposals, eq(collaborations.proposalId, proposals.id))
      .where(whereClause);

    const total = Number(totalRes?.count ?? 0);

    const rows = await db
      .select({
        collaboration: collaborations,
        opportunityTitle: opportunities.title,
        opportunityFocusArea: opportunities.focusArea,
        opportunityTargetCity: opportunities.targetCity,
        opportunityTargetProvince: opportunities.targetProvince,
        opportunityDescription: opportunities.description,
        proposalTitle: proposals.title,
        proposalSummary: proposals.summary,
        proposedBudget: proposals.proposedBudget,
        proposalDocumentUrl: proposals.documentUrl,
        proposalDurationMonths: proposals.durationMonths,
        proposalTargetBeneficiaries: proposals.targetBeneficiaries,
        companyName: companies.name,
        companyLogo: companies.logoUrl,
        companyCity: companies.city,
        companyEmail: companies.email,
        partnerName: partners.name,
        partnerLogo: partners.logoUrl,
        partnerCity: partners.city,
        partnerEmail: partners.email,
        partnerFocusArea: partners.focusArea,
      })
      .from(collaborations)
      .leftJoin(opportunities, eq(collaborations.opportunityId, opportunities.id))
      .leftJoin(proposals, eq(collaborations.proposalId, proposals.id))
      .leftJoin(companies, eq(collaborations.companyId, companies.id))
      .leftJoin(partners, eq(collaborations.partnerId, partners.id))
      .where(whereClause)
      .orderBy(desc(collaborations.createdAt))
      .limit(limit)
      .offset(offset);

    const data: CollaborationWithDetails[] = rows.map((r) => ({
      ...r.collaboration,
      opportunityTitle: r.opportunityTitle,
      opportunityFocusArea: r.opportunityFocusArea,
      opportunityTargetCity: r.opportunityTargetCity,
      opportunityTargetProvince: r.opportunityTargetProvince,
      opportunityDescription: r.opportunityDescription,
      proposalTitle: r.proposalTitle,
      proposalSummary: r.proposalSummary,
      proposedBudget: r.proposedBudget,
      proposalDocumentUrl: r.proposalDocumentUrl,
      proposalDurationMonths: r.proposalDurationMonths,
      proposalTargetBeneficiaries: r.proposalTargetBeneficiaries,
      companyName: r.companyName,
      companyLogo: r.companyLogo,
      companyCity: r.companyCity,
      companyEmail: r.companyEmail,
      partnerName: r.partnerName,
      partnerLogo: r.partnerLogo,
      partnerCity: r.partnerCity,
      partnerEmail: r.partnerEmail,
      partnerFocusArea: r.partnerFocusArea,
    }));

    return { data, total, page, limit };
  }

  async findByPartnerId(
    partnerId: string,
    query: CollaborationListQuery
  ): Promise<{ data: CollaborationWithDetails[]; total: number; page: number; limit: number }> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 10));
    const offset = (page - 1) * limit;

    const conditions = [eq(collaborations.partnerId, partnerId)];

    if (query.status) {
      conditions.push(eq(collaborations.status, query.status));
    }
    if (query.search) {
      conditions.push(
        or(
          like(opportunities.title, `%${query.search}%`),
          like(companies.name, `%${query.search}%`),
          like(proposals.title, `%${query.search}%`)
        )!
      );
    }

    const whereClause = and(...conditions);

    const [totalRes] = await db
      .select({ count: count() })
      .from(collaborations)
      .leftJoin(opportunities, eq(collaborations.opportunityId, opportunities.id))
      .leftJoin(companies, eq(collaborations.companyId, companies.id))
      .leftJoin(proposals, eq(collaborations.proposalId, proposals.id))
      .where(whereClause);

    const total = Number(totalRes?.count ?? 0);

    const rows = await db
      .select({
        collaboration: collaborations,
        opportunityTitle: opportunities.title,
        opportunityFocusArea: opportunities.focusArea,
        opportunityTargetCity: opportunities.targetCity,
        opportunityTargetProvince: opportunities.targetProvince,
        opportunityDescription: opportunities.description,
        proposalTitle: proposals.title,
        proposalSummary: proposals.summary,
        proposedBudget: proposals.proposedBudget,
        proposalDocumentUrl: proposals.documentUrl,
        proposalDurationMonths: proposals.durationMonths,
        proposalTargetBeneficiaries: proposals.targetBeneficiaries,
        companyName: companies.name,
        companyLogo: companies.logoUrl,
        companyCity: companies.city,
        companyEmail: companies.email,
        partnerName: partners.name,
        partnerLogo: partners.logoUrl,
        partnerCity: partners.city,
        partnerEmail: partners.email,
        partnerFocusArea: partners.focusArea,
      })
      .from(collaborations)
      .leftJoin(opportunities, eq(collaborations.opportunityId, opportunities.id))
      .leftJoin(proposals, eq(collaborations.proposalId, proposals.id))
      .leftJoin(companies, eq(collaborations.companyId, companies.id))
      .leftJoin(partners, eq(collaborations.partnerId, partners.id))
      .where(whereClause)
      .orderBy(desc(collaborations.createdAt))
      .limit(limit)
      .offset(offset);

    const data: CollaborationWithDetails[] = rows.map((r) => ({
      ...r.collaboration,
      opportunityTitle: r.opportunityTitle,
      opportunityFocusArea: r.opportunityFocusArea,
      opportunityTargetCity: r.opportunityTargetCity,
      opportunityTargetProvince: r.opportunityTargetProvince,
      opportunityDescription: r.opportunityDescription,
      proposalTitle: r.proposalTitle,
      proposalSummary: r.proposalSummary,
      proposedBudget: r.proposedBudget,
      proposalDocumentUrl: r.proposalDocumentUrl,
      proposalDurationMonths: r.proposalDurationMonths,
      proposalTargetBeneficiaries: r.proposalTargetBeneficiaries,
      companyName: r.companyName,
      companyLogo: r.companyLogo,
      companyCity: r.companyCity,
      companyEmail: r.companyEmail,
      partnerName: r.partnerName,
      partnerLogo: r.partnerLogo,
      partnerCity: r.partnerCity,
      partnerEmail: r.partnerEmail,
      partnerFocusArea: r.partnerFocusArea,
    }));

    return { data, total, page, limit };
  }

  async update(id: string, data: Partial<NewCollaboration>): Promise<Collaboration> {
    await db.update(collaborations).set(data).where(eq(collaborations.id, id));

    const [updated] = await db
      .select()
      .from(collaborations)
      .where(eq(collaborations.id, id))
      .limit(1);

    if (!updated) {
      throw new Error("Kolaborasi tidak ditemukan setelah diperbarui");
    }

    return updated;
  }

  async finalizeAgreement(
    id: string,
    data: Partial<NewCollaboration>,
    collabDetails: CollaborationWithDetails
  ): Promise<{
    collaboration: Collaboration;
    competitorNotifications: CompetitorClosureNotice[];
  }> {
    return await db.transaction(async (tx) => {
      // 0. Kunci mutlak 1 Peluang = 1 Mitra Pelaksana (cegah MoU ganda)
      const [existingWinnerCollab] = await tx
        .select({ id: collaborations.id })
        .from(collaborations)
        .where(
          and(
            eq(collaborations.opportunityId, collabDetails.opportunityId),
            ne(collaborations.id, id),
            eq(collaborations.status, "AGREED")
          )
        )
        .limit(1);

      const [existingOppProgram] = await tx
        .select({ id: programs.id, collaborationId: programs.collaborationId })
        .from(programs)
        .where(eq(programs.opportunityId, collabDetails.opportunityId))
        .limit(1);

      if (
        existingWinnerCollab ||
        (existingOppProgram && existingOppProgram.collaborationId !== id)
      ) {
        throw new ConflictError(
          "Peluang CSR ini sudah memiliki mitra pelaksana terpilih dan program telah dibentuk."
        );
      }

      const updatePayload: Partial<NewCollaboration> = {
        ...data,
        status: "AGREED",
        agreedAt: new Date(),
      };

      await tx.update(collaborations).set(updatePayload).where(eq(collaborations.id, id));

      // Otomatis inisialisasi entri program di tabel programs jika belum ada
      const existingProg = await tx
        .select()
        .from(programs)
        .where(eq(programs.collaborationId, id))
        .limit(1);

      let programId = existingProg[0]?.id;

      let proposalOverview = collabDetails.proposalSummary || null;
      let proposalActivities: any[] = [];
      if (collabDetails.proposalSummary) {
        try {
          const parsed = JSON.parse(collabDetails.proposalSummary);
          if (parsed && typeof parsed === "object") {
            if (typeof parsed.overview === "string") proposalOverview = parsed.overview;
            if (Array.isArray(parsed.activities)) proposalActivities = parsed.activities;
          }
        } catch {
          // plain text fallback
        }
      }

      if (!existingProg[0]) {
        programId = crypto.randomUUID();
        const finalBudget = data.finalBudget || collabDetails.finalBudget || "0";
        await tx.insert(programs).values({
          id: programId,
          collaborationId: id,
          opportunityId: collabDetails.opportunityId,
          companyId: collabDetails.companyId,
          partnerId: collabDetails.partnerId,
          title: collabDetails.proposalTitle || collabDetails.opportunityTitle || "Program Kemitraan CSR",
          description: proposalOverview,
          focusArea: (collabDetails.opportunityFocusArea as any) || "LAINNYA",
          budget: finalBudget,
          spentBudget: "0",
          targetBeneficiariesCount:
            data.targetBeneficiariesCount !== undefined
              ? data.targetBeneficiariesCount
              : (collabDetails.targetBeneficiariesCount ?? null),
          targetBeneficiaries: data.targetBeneficiaries || collabDetails.targetBeneficiaries || null,
          targetCity: collabDetails.opportunityTargetCity || null,
          startDate: data.startDate || null,
          endDate: data.endDate || null,
          status: "PLANNED",
        });
      }

      // Sinkronisasi otomatis rencana milestone yang disepakati ke tabel tahapan monitoring (program_stages)
      let agreedStages: Array<{
        title: string;
        description?: string | null;
        targetTimeline?: string | null;
        expectedEvidence?: string | null;
        suggestedKpi?: string | null;
        source: "MANUAL" | "AI_GENERATED";
      }> = [];

      const rawNotesToInspect = data.notes !== undefined ? data.notes : collabDetails.notes;
      if (rawNotesToInspect) {
        try {
          const parsedNotes = JSON.parse(rawNotesToInspect);
          if (parsedNotes && Array.isArray(parsedNotes.milestones) && parsedNotes.milestones.length > 0) {
            agreedStages = parsedNotes.milestones.map((m: any) => ({
              title: m.title || "Tahapan Pelaksanaan",
              description: m.description || null,
              targetTimeline: m.targetTimeline || null,
              expectedEvidence: m.expectedEvidence || null,
              suggestedKpi: m.suggestedKpi || null,
              source: m.source === "AI_GENERATED" ? "AI_GENERATED" : "MANUAL",
            }));
          }
        } catch {
          // format plain text lama
        }
      }

      // Fallback ke proposalActivities lama jika tidak ada milestone di notes
      if (agreedStages.length === 0 && proposalActivities.length > 0) {
        agreedStages = proposalActivities.map((act: any, idx: number) => ({
          title: act.title || ("Tahapan Pelaksanaan " + (idx + 1)),
          description: act.description || null,
          targetTimeline: act.targetTimeline || null,
          expectedEvidence: act.expectedEvidence || null,
          suggestedKpi: act.suggestedKpi || null,
          source: "MANUAL" as const,
        }));
      }

      if (programId && agreedStages.length > 0) {
        const existingStages = await tx
          .select({ id: programStages.id })
          .from(programStages)
          .where(eq(programStages.programId, programId));

        if (existingStages.length === 0) {
          const stagesToInsert = agreedStages.map((act, idx: number) => ({
            id: crypto.randomUUID(),
            programId,
            orderIndex: idx + 1,
            title: (act.title || "").replace(/^(?:tahap(?:an)?\s*\d*[\s:.-]*)+/i, "").trim() || act.title,
            description: act.description,
            targetTimeline: act.targetTimeline,
            expectedEvidence: act.expectedEvidence,
            suggestedKpi: act.suggestedKpi,
            status: "PENDING" as const,
            source: act.source,
          }));
          await tx.insert(programStages).values(stagesToInsert);
        }
      }

      // 4. Tutup peluang CSR terkait agar tidak menerima proposal baru
      await tx
        .update(opportunities)
        .set({
          status: "CLOSED",
          updatedAt: new Date(),
        })
        .where(eq(opportunities.id, collabDetails.opportunityId));

      // 5. Batalkan kolaborasi negosiasi lain & tolak proposal pesaing pada peluang yang sama
      const noticeMap = new Map<string, CompetitorClosureNotice>();

      const competingCollabs = await tx
        .select({
          id: collaborations.id,
          partnerId: collaborations.partnerId,
          notes: collaborations.notes,
          partnerName: partners.name,
          partnerEmail: partners.email,
        })
        .from(collaborations)
        .innerJoin(partners, eq(collaborations.partnerId, partners.id))
        .where(
          and(
            eq(collaborations.opportunityId, collabDetails.opportunityId),
            ne(collaborations.id, id),
            eq(collaborations.status, "NEGOTIATION")
          )
        );

      const collabCancelReason =
        "Kolaborasi dibatalkan otomatis karena perusahaan telah menyepakati MoU final dengan mitra pelaksana terpilih untuk peluang CSR ini.";

      for (const comp of competingCollabs) {
        await tx
          .update(collaborations)
          .set({
            status: "CANCELLED",
            notes: appendSystemNoteToCollaborationNotes(comp.notes, collabCancelReason),
            updatedAt: new Date(),
          })
          .where(eq(collaborations.id, comp.id));

        noticeMap.set(comp.partnerId, {
          partnerId: comp.partnerId,
          partnerName: comp.partnerName,
          partnerEmail: comp.partnerEmail,
          stageClosed: "COLLABORATION",
        });
      }

      const competingProposals = await tx
        .select({
          id: proposals.id,
          partnerId: proposals.partnerId,
          partnerName: partners.name,
          partnerEmail: partners.email,
        })
        .from(proposals)
        .innerJoin(partners, eq(proposals.partnerId, partners.id))
        .where(
          and(
            eq(proposals.opportunityId, collabDetails.opportunityId),
            ne(proposals.id, collabDetails.proposalId),
            inArray(proposals.status, [
              "SUBMITTED",
              "UNDER_REVIEW",
              "REVISION_REQUESTED",
              "ACCEPTED",
            ])
          )
        );

      if (competingProposals.length > 0) {
        await tx
          .update(proposals)
          .set({
            status: "REJECTED",
            reviewedAt: new Date(),
            feedback:
              "Terima kasih atas partisipasi Anda. Peluang CSR ini telah resmi ditutup karena perusahaan telah menetapkan mitra pelaksana terpilih untuk menjalankan program.",
            updatedAt: new Date(),
          })
          .where(
            inArray(
              proposals.id,
              competingProposals.map((p) => p.id)
            )
          );

        for (const p of competingProposals) {
          if (!noticeMap.has(p.partnerId)) {
            noticeMap.set(p.partnerId, {
              partnerId: p.partnerId,
              partnerName: p.partnerName,
              partnerEmail: p.partnerEmail,
              stageClosed: "PROPOSAL",
            });
          }
        }
      }

      const [updated] = await tx
        .select()
        .from(collaborations)
        .where(eq(collaborations.id, id))
        .limit(1);

      return {
        collaboration: updated,
        competitorNotifications: Array.from(noticeMap.values()),
      };
    });
  }

  async saveImpactPrediction(id: string, predictionJson: string): Promise<void> {
    await db
      .update(collaborations)
      .set({
        impactPrediction: predictionJson,
        impactPredictedAt: new Date(),
      })
      .where(eq(collaborations.id, id));
  }
}

export const collaborationRepository = new CollaborationRepository();
