import { AuthUser } from "@/common/guards/auth.guard";
import { BadRequestError, ForbiddenError, NotFoundError } from "@/common/errors/app-error";
import { AppLogger } from "@/common/logger/app-logger";
import { DisputeRepository } from "./dispute.repository";
import { CreateDisputeInput, ResolveDisputeInput } from "./dispute.validation";

export class DisputeService {
  private readonly logger = new AppLogger("DisputeService");

  constructor(private readonly disputeRepository: DisputeRepository) {}

  private async getAuthorizedProgram(programId: string, user: AuthUser) {
    const program = await this.disputeRepository.findProgramById(programId);
    if (!program) {
      throw new NotFoundError("Program tidak ditemukan");
    }

    if (user.role === "SUPER_ADMIN") {
      return program;
    }

    if (
      (user.role === "CSR_ADMIN" || user.role === "MANAGEMENT") &&
      user.companyId &&
      program.companyId === user.companyId
    ) {
      return program;
    }

    if (
      user.role === "PARTNER_ADMIN" &&
      user.partnerId &&
      program.partnerId === user.partnerId
    ) {
      return program;
    }

    throw new ForbiddenError("Anda tidak memiliki akses ke program ini");
  }

  async getProgramDisputes(programId: string, user: AuthUser) {
    await this.getAuthorizedProgram(programId, user);
    return this.disputeRepository.findByProgramId(programId);
  }

  async createProgramDispute(programId: string, user: AuthUser, dto: CreateDisputeInput) {
    const program = await this.getAuthorizedProgram(programId, user);

    if (user.role === "MANAGEMENT") {
      throw new ForbiddenError("Akun Management hanya memiliki akses lihat (read-only)");
    }

    const isCompanyReporter = user.role === "CSR_ADMIN";
    const reporterSide = isCompanyReporter ? "COMPANY" : "PARTNER";
    const reportedSide = isCompanyReporter ? "PARTNER" : "COMPANY";

    if (isCompanyReporter && !program.partnerId) {
      throw new BadRequestError("Program ini belum memiliki mitra pelaksana yang dapat dilaporkan");
    }
    if (!isCompanyReporter && !program.companyId) {
      throw new BadRequestError("Program ini belum memiliki perusahaan sponsor yang dapat dilaporkan");
    }

    const created = await this.disputeRepository.create({
      programId,
      reporterUserId: user.sub,
      reporterSide,
      reporterCompanyId: isCompanyReporter ? user.companyId ?? null : null,
      reporterPartnerId: !isCompanyReporter ? user.partnerId ?? null : null,
      reportedSide,
      reportedCompanyId: reportedSide === "COMPANY" ? program.companyId : null,
      reportedPartnerId: reportedSide === "PARTNER" ? program.partnerId : null,
      category: dto.category,
      severity: dto.severity,
      title: dto.title,
      description: dto.description,
      evidenceUrl: dto.evidenceUrl ? dto.evidenceUrl.trim() : null,
    });

    this.logger.info(
      `Dispute created (${created?.id}) by ${reporterSide} user ${user.sub} on program ${programId}`
    );

    return created;
  }

  async getAdminDisputes(params: {
    status?: string;
    severity?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    return this.disputeRepository.findAllForAdmin(params);
  }

  async resolveAdminDispute(
    disputeId: string,
    adminUser: AuthUser,
    dto: ResolveDisputeInput
  ) {
    const dispute = await this.disputeRepository.findDisputeById(disputeId);
    if (!dispute) {
      throw new NotFoundError("Laporan sengketa tidak ditemukan");
    }

    const updated = await this.disputeRepository.resolveDispute({
      disputeId,
      adminUserId: adminUser.sub,
      status: dto.status,
      adminResolutionNotes: dto.adminResolutionNotes,
      suspendTarget: Boolean(dto.suspendTarget),
      cancelProgram: Boolean(dto.cancelProgram),
      reportedSide: dispute.reportedSide,
      reportedCompanyId: dispute.reportedCompanyId,
      reportedPartnerId: dispute.reportedPartnerId,
      programId: dispute.programId,
    });

    this.logger.info(
      `Super Admin ${adminUser.sub} updated dispute ${disputeId} to ${dto.status} (suspend=${dto.suspendTarget}, cancel=${dto.cancelProgram})`
    );

    return updated;
  }
}

