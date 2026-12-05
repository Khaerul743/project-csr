import { opportunityController } from "@/modules/opportunities";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  return opportunityController.updateCompanyInvitation(request, id);
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const { id } = await params;
  return opportunityController.withdrawCompanyInvitation(request, id);
}
