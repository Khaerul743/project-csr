import { disputeController } from "@/modules/disputes";

export async function GET(request: Request) {
  return disputeController.getAdminDisputes(request);
}
