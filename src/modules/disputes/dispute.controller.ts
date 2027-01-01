import { NextResponse } from "next/server";
import { ApiResponse } from "@/common/utils/api-response";
import { ErrorHandler } from "@/common/utils/error-handler";
import { AuthGuard } from "@/common/guards/auth.guard";
import { DisputeService } from "./dispute.service";
import { createDisputeSchema, resolveDisputeSchema } from "./dispute.validation";

export class DisputeController {
  constructor(private readonly disputeService: DisputeService) {}

  async getProgramDisputes(request: Request, programId: string): Promise<NextResponse> {
    try {
      const user = AuthGuard.authenticate(request);
      const data = await this.disputeService.getProgramDisputes(programId, user);
      return ApiResponse.success(data, "Daftar laporan program berhasil diambil");
    } catch (error) {
      return ErrorHandler.handle(error);
    }
  }

  async createProgramDispute(request: Request, programId: string): Promise<NextResponse> {
    try {
      const user = AuthGuard.authenticate(request);
      AuthGuard.authorize(user, ["CSR_ADMIN", "PARTNER_ADMIN"]);

      const body = await request.json();
      const validated = createDisputeSchema.parse(body);

      const created = await this.disputeService.createProgramDispute(programId, user, validated);
      return ApiResponse.created(
        created,
        "Laporan pelanggaran berhasil dikirim dan akan ditindaklanjuti oleh Super Admin"
      );
    } catch (error) {
      return ErrorHandler.handle(error);
    }
  }

  async getAdminDisputes(request: Request): Promise<NextResponse> {
    try {
      const user = AuthGuard.authenticate(request);
      AuthGuard.authorize(user, ["SUPER_ADMIN"]);

      const { searchParams } = new URL(request.url);
      const status = searchParams.get("status") || "ALL";
      const severity = searchParams.get("severity") || "ALL";
      const search = searchParams.get("search") || "";
      const page = Number(searchParams.get("page") || "1");
      const limit = Number(searchParams.get("limit") || "10");

      const data = await this.disputeRepositoryFilterFix({
        status,
        severity,
        search,
        page,
        limit,
      });

      return ApiResponse.success(data, "Daftar laporan sengketa berhasil diambil");
    } catch (error) {
      return ErrorHandler.handle(error);
    }
  }

  private disputeRepositoryFilterFix(params: {
    status?: string;
    severity?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    return this.disputeService.getAdminDisputes(params);
  }

  async resolveAdminDispute(request: Request, disputeId: string): Promise<NextResponse> {
    try {
      const user = AuthGuard.authenticate(request);
      AuthGuard.authorize(user, ["SUPER_ADMIN"]);

      const body = await request.json();
      const validated = resolveDisputeSchema.parse(body);

      const updated = await this.disputeService.resolveAdminDispute(disputeId, user, validated);
      return ApiResponse.success(updated, "Tindak lanjut laporan sengketa berhasil disimpan");
    } catch (error) {
      return ErrorHandler.handle(error);
    }
  }
}

