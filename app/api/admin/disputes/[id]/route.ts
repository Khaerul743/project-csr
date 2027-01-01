import { disputeController } from "@/modules/disputes";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return disputeController.resolveAdminDispute(request, id);
}

