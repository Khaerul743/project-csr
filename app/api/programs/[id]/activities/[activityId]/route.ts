import { activityController } from "@/modules/activities";

interface RouteParams {
  params: Promise<{ id: string; activityId: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const { activityId } = await params;
  return activityController.update(request, activityId);
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { activityId } = await params;
  return activityController.review(request, activityId);
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const { activityId } = await params;
  return activityController.delete(request, activityId);
}
