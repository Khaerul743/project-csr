import { ActivityRepository } from "./activity.repository";
import { ProgramRepository } from "../programs/program.repository";
import { FinanceRepository } from "../finances/finance.repository";
import {
  CreateActivityDTO,
  ReviewActivityDTO,
  UpdateActivityDTO,
  ActivityWithDetails,
} from "./activity.interface";
import { programActivities, ProgramActivity } from "@/db/schema/program-activities";
import { programStages } from "@/db/schema/program-stages";
import { db } from "@/db";
import { and, eq } from "drizzle-orm";
import {
  NotFoundError,
  ForBiddenError,
  BadRequestError,
} from "@/common/errors/app-error";
import { JwtUserPayload } from "@/common/jwt/jwt.interface";

export class ActivityService {
  constructor(
    private readonly activityRepository: ActivityRepository,
    private readonly programRepository: ProgramRepository,
    private readonly financeRepository?: FinanceRepository
  ) {}

  async getActivitiesByProgramId(
    programId: string,
    authUser: JwtUserPayload
  ): Promise<ActivityWithDetails[]> {
    const program = await this.programRepository.findById(programId);
    if (!program) {
      throw new NotFoundError("Program pelaksanaan tidak ditemukan");
    }

    // Access authorization check
    if (authUser.role === "PARTNER_ADMIN") {
      if (authUser.partnerId !== program.partnerId) {
        throw new ForBiddenError("Anda tidak memiliki akses ke aktivitas program ini");
      }
    } else {
      if (authUser.companyId !== program.companyId) {
        throw new ForBiddenError("Anda tidak memiliki akses ke aktivitas program ini");
      }
    }

    return this.activityRepository.findByProgramId(programId);
  }

  async createActivity(
    programId: string,
    input: CreateActivityDTO,
    authUser: JwtUserPayload
  ): Promise<ProgramActivity> {
    const program = await this.programRepository.findById(programId);
    if (!program) {
      throw new NotFoundError("Program pelaksanaan tidak ditemukan");
    }

    // Only Partner assigned to this program can post activities
    if (authUser.role !== "PARTNER_ADMIN" || authUser.partnerId !== program.partnerId) {
      throw new ForBiddenError("Hanya mitra pelaksana program yang dapat mengunggah laporan aktivitas");
    }

    // Format media URLs as JSON string
    let mediaUrlsStr: string | null = null;
    if (input.mediaUrls) {
      if (Array.isArray(input.mediaUrls)) {
        mediaUrlsStr = JSON.stringify(input.mediaUrls);
      } else if (typeof input.mediaUrls === "string") {
        mediaUrlsStr = input.mediaUrls;
      }
    }

    const activityDate = input.activityDate instanceof Date
      ? input.activityDate
      : new Date(input.activityDate);

    if (isNaN(activityDate.getTime())) {
      throw new BadRequestError("Format tanggal kegiatan tidak valid");
    }

    // STRICT GUARDRAIL: Kewajiban Pencairan Dana Termin Awal Sebelum Pelaksanaan Tahapan
    if (this.financeRepository) {
      const summary = await this.financeRepository.getFinancialSummary(programId);
      if (summary.totalConfirmedReceived <= 0) {
        throw new BadRequestError(
          "Pelaksanaan tahapan dan pelaporan kegiatan lapangan belum dapat dimulai karena perusahaan belum mencairkan dana termin awal (Termin 1) atau dana belum dikonfirmasi masuk ke rekening kas mitra. Pastikan pencairan dana termin telah diproses terlebih dahulu."
        );
      }
    }

    const created = await this.activityRepository.create({
      programId,
      stageId: input.stageId || null,
      submittedBy: authUser.sub,
      title: input.title.trim(),
      description: input.description.trim(),
      activityDate,
      location: input.location?.trim() || null,
      beneficiariesReachedCount: input.beneficiariesReachedCount ?? null,
      beneficiariesReached: input.beneficiariesReached?.trim() || null,
      fundsSpent: "0",
      mediaUrls: mediaUrlsStr,
      documentUrl: input.documentUrl?.trim() || null,
      status: "SUBMITTED",
    });

    // If program was PLANNED, automatically update to IN_PROGRESS upon first activity!
    if (program.status === "PLANNED") {
      await this.programRepository.update(programId, {
        status: "IN_PROGRESS",
      });
    }

    // Automatically move linked stage from PENDING -> IN_PROGRESS when activity is submitted
    if (input.stageId) {
      await db
        .update(programStages)
        .set({ status: "IN_PROGRESS" })
        .where(and(eq(programStages.id, input.stageId), eq(programStages.status, "PENDING")));
    }

    return created;
  }

  async reviewActivity(
    activityId: string,
    input: ReviewActivityDTO,
    authUser: JwtUserPayload
  ): Promise<ProgramActivity> {
    const activity = await this.activityRepository.findById(activityId);
    if (!activity) {
      throw new NotFoundError("Aktivitas tidak ditemukan");
    }

    const program = await this.programRepository.findById(activity.programId);
    if (!program) {
      throw new NotFoundError("Program pelaksanaan tidak ditemukan");
    }

    // Only Company associated with this program can review
    if (authUser.role === "PARTNER_ADMIN" || authUser.companyId !== program.companyId) {
      throw new ForBiddenError("Hanya perusahaan sponsor yang dapat memverifikasi laporan aktivitas");
    }

    const updateData: Partial<ProgramActivity> = {};
    if (input.status) {
      updateData.status = input.status;
      updateData.verifiedBy = authUser.sub;
      updateData.verifiedAt = new Date();
    }
    if (input.companyFeedback !== undefined) {
      updateData.companyFeedback = input.companyFeedback?.trim() || null;
    }
    if (input.stageId !== undefined) {
      updateData.stageId = input.stageId || null;
    }

    const updated = await this.activityRepository.update(activityId, updateData);

    const resolvedStageId = input.stageId !== undefined ? input.stageId : activity.stageId;
    if (resolvedStageId) {
      if (input.status === "VERIFIED") {
        await db
          .update(programStages)
          .set({ status: "COMPLETED" })
          .where(eq(programStages.id, resolvedStageId));
      } else if (input.status === "REVISION_REQUESTED") {
        const verifiedOnStage = await db
          .select({ id: programActivities.id })
          .from(programActivities)
          .where(
            and(
              eq(programActivities.stageId, resolvedStageId),
              eq(programActivities.status, "VERIFIED")
            )
          )
          .limit(1);
        if (verifiedOnStage.length === 0) {
          await db
            .update(programStages)
            .set({ status: "IN_PROGRESS" })
            .where(eq(programStages.id, resolvedStageId));
        }
      }
    }

    return updated;
  }

  async updateActivity(
    activityId: string,
    input: UpdateActivityDTO,
    authUser: JwtUserPayload
  ): Promise<ProgramActivity> {
    const activity = await this.activityRepository.findById(activityId);
    if (!activity) {
      throw new NotFoundError("Aktivitas tidak ditemukan");
    }

    const program = await this.programRepository.findById(activity.programId);
    if (!program) {
      throw new NotFoundError("Program pelaksanaan tidak ditemukan");
    }

    if (authUser.role !== "PARTNER_ADMIN" || authUser.partnerId !== program.partnerId) {
      throw new ForBiddenError(
        "Hanya mitra pelaksana program yang dapat mengubah laporan aktivitas"
      );
    }

    if (activity.status === "VERIFIED") {
      throw new BadRequestError(
        "Laporan aktivitas yang sudah diverifikasi perusahaan tidak dapat diubah"
      );
    }

    const updateData: Partial<ProgramActivity> = {};

    if (input.stageId !== undefined) {
      updateData.stageId = input.stageId || null;
    }
    if (input.title !== undefined) {
      updateData.title = input.title.trim();
    }
    if (input.description !== undefined) {
      updateData.description = input.description.trim();
    }
    if (input.activityDate !== undefined) {
      const parsedDate =
        input.activityDate instanceof Date
          ? input.activityDate
          : new Date(input.activityDate);
      if (isNaN(parsedDate.getTime())) {
        throw new BadRequestError("Format tanggal kegiatan tidak valid");
      }
      updateData.activityDate = parsedDate;
    }
    if (input.location !== undefined) {
      updateData.location = input.location?.trim() || null;
    }
    if (input.beneficiariesReachedCount !== undefined) {
      updateData.beneficiariesReachedCount = input.beneficiariesReachedCount ?? null;
    }
    if (input.beneficiariesReached !== undefined) {
      updateData.beneficiariesReached = input.beneficiariesReached?.trim() || null;
    }
    if (input.documentUrl !== undefined) {
      updateData.documentUrl = input.documentUrl?.trim() || null;
    }
    if (input.mediaUrls !== undefined) {
      if (Array.isArray(input.mediaUrls)) {
        updateData.mediaUrls = input.mediaUrls.length > 0 ? JSON.stringify(input.mediaUrls) : null;
      } else if (typeof input.mediaUrls === "string") {
        updateData.mediaUrls = input.mediaUrls || null;
      } else {
        updateData.mediaUrls = null;
      }
    }

    if (activity.status === "REVISION_REQUESTED") {
      updateData.status = "SUBMITTED";
    }

    return this.activityRepository.update(activityId, updateData);
  }

  async deleteActivity(
    activityId: string,
    authUser: JwtUserPayload
  ): Promise<void> {
    const activity = await this.activityRepository.findById(activityId);
    if (!activity) {
      throw new NotFoundError("Aktivitas tidak ditemukan");
    }

    const program = await this.programRepository.findById(activity.programId);
    if (!program) {
      throw new NotFoundError("Program pelaksanaan tidak ditemukan");
    }

    // Only submitter or assigned Partner can delete
    if (authUser.role !== "PARTNER_ADMIN" || authUser.partnerId !== program.partnerId) {
      throw new ForBiddenError("Hanya mitra pelaksana yang dapat menghapus laporan aktivitas");
    }

    await this.activityRepository.delete(activityId);
  }
}
