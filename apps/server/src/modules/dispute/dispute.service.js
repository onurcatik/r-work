import { PERMISSIONS } from "@upwork-clone/shared";
import {
  AUDIT_ACTIONS,
  DISPUTE_STATUSES,
  DOMAIN_EVENTS,
  LOG_CHANNELS,
  NOTIFICATION_TYPES
} from "../../config/constants.js";
import { eventBus } from "../../events/event-bus.js";
import { NotFoundError, PermissionError } from "../../utils/errors.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { markContractDisputed } from "../contract/contract.service.js";
import { contractRepository } from "../contract/contract.repository.js";
import { createNotification } from "../notification/notification.service.js";
import { disputeRepository } from "./dispute.repository.js";

export const createDispute = async (openedBy, payload) => {
  const contract = await contractRepository.findById(payload.contractId);

  if (!contract) {
    throw new NotFoundError("Contract not found");
  }

  const participants = [String(contract.client), String(contract.freelancer)];

  if (!participants.includes(String(openedBy))) {
    throw new PermissionError("Only contract participants can open disputes");
  }

  const dispute = await disputeRepository.create({
    contract: payload.contractId,
    payment: payload.paymentId || null,
    openedBy,
    otherParty: payload.otherParty,
    reason: payload.reason,
    description: payload.description,
    evidenceFiles: payload.evidenceFiles || [],
    paymentStatusSnapshot: contract.paymentStatus,
    contractStatusSnapshot: contract.status
  });

  await markContractDisputed(payload.contractId);

  await createNotification({
    user: payload.otherParty,
    type: NOTIFICATION_TYPES.DISPUTE_OPENED,
    title: "Dispute opened",
    body: contract.title || "A contract dispute was opened.",
    channels: ["in_app", "email"],
    entityType: "dispute",
    entityId: dispute._id.toString()
  });

  await recordAuditLog({
    actor: openedBy,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "dispute",
    resourceId: dispute._id.toString(),
    meta: {
      stage: "opened",
      contractId: payload.contractId
    }
  });

  eventBus.emit(DOMAIN_EVENTS.DISPUTE_OPENED, {
    disputeId: dispute._id.toString(),
    contractId: payload.contractId,
    userIds: [openedBy, payload.otherParty]
  });

  return dispute;
};

export const listDisputes = (user) => {
  const canReviewAll = user.permissions?.includes(PERMISSIONS.DISPUTE_REVIEW);
  const filter = canReviewAll
    ? {}
    : {
        $or: [{ openedBy: user.sub }, { otherParty: user.sub }]
      };

  return disputeRepository.list(filter, { sort: "-createdAt", limit: 50, skip: 0 }, {
    populate: [
      { path: "openedBy", select: "firstName lastName role" },
      { path: "otherParty", select: "firstName lastName role" },
      { path: "contract", select: "title status budgetSnapshot" },
      { path: "payment", select: "amount currency status escrowStatus" }
    ]
  });
};

export const resolveDispute = async (adminId, disputeId, payload) => {
  const dispute = await disputeRepository.findById(disputeId);

  if (!dispute) {
    throw new NotFoundError("Dispute not found");
  }

  const updated = await disputeRepository.updateById(disputeId, {
    status: payload.status,
    adminDecision: payload.adminDecision
  });

  await recordAuditLog({
    actor: adminId,
    action: AUDIT_ACTIONS.DISPUTE_DECISION,
    channel: LOG_CHANNELS.ADMIN,
    resourceType: "dispute",
    resourceId: disputeId,
    meta: payload
  });

  return updated;
};
