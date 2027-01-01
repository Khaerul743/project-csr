import { DisputeRepository } from "./dispute.repository";
import { DisputeService } from "./dispute.service";
import { DisputeController } from "./dispute.controller";

export * from "./dispute.validation";
export * from "./dispute.repository";
export * from "./dispute.service";
export * from "./dispute.controller";

const disputeRepository = new DisputeRepository();
const disputeService = new DisputeService(disputeRepository);
export const disputeController = new DisputeController(disputeService);

