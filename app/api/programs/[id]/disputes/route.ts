import { disputeController } from "@/modules/disputes";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return disputeController.getProgramDisputes(request, id);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return disputeController.createProgramDispute(request, id);
}

