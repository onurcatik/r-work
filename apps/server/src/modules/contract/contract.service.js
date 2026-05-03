import {
  AUDIT_ACTIONS,
  CONTRACT_PAYMENT_TYPES,
  CONTRACT_SOURCE_TYPES,
  CONTRACT_STATUSES,
  CONTRACT_TYPES,
  DOMAIN_EVENTS,
  LOG_CHANNELS,
  MILESTONE_STATUSES,
  NOTIFICATION_TYPES,
  PAYMENT_STATUSES,
  PROJECT_STATUSES
} from "../../config/constants.js";
import { eventBus } from "../../events/event-bus.js";
import {
  BusinessRuleError,
  NotFoundError,
  PermissionError
} from "../../utils/errors.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { createNotification } from "../notification/notification.service.js";
import { releaseContractEscrow } from "../payment/payment.service.js";
import { projectRepository } from "../project/project.repository.js";
import { ensureConversationThread } from "../message/message.service.js";
import { contractRepository } from "./contract.repository.js";

const transitions = {
  [CONTRACT_STATUSES.DRAFT]: [
    CONTRACT_STATUSES.PENDING_PAYMENT,
    CONTRACT_STATUSES.CANCELLED
  ],
  [CONTRACT_STATUSES.PENDING_PAYMENT]: [
    CONTRACT_STATUSES.ACTIVE,
    CONTRACT_STATUSES.CANCELLED
  ],
  [CONTRACT_STATUSES.ACTIVE]: [
    CONTRACT_STATUSES.SUBMITTED,
    CONTRACT_STATUSES.COMPLETED,
    CONTRACT_STATUSES.CANCELLED,
    CONTRACT_STATUSES.DISPUTED
  ],
  [CONTRACT_STATUSES.SUBMITTED]: [
    CONTRACT_STATUSES.REVISION_REQUESTED,
    CONTRACT_STATUSES.APPROVED,
    CONTRACT_STATUSES.DISPUTED
  ],
  [CONTRACT_STATUSES.REVISION_REQUESTED]: [
    CONTRACT_STATUSES.ACTIVE,
    CONTRACT_STATUSES.SUBMITTED
  ],
  [CONTRACT_STATUSES.APPROVED]: [CONTRACT_STATUSES.COMPLETED],
  [CONTRACT_STATUSES.COMPLETED]: [],
  [CONTRACT_STATUSES.CANCELLED]: [],
  [CONTRACT_STATUSES.DISPUTED]: [
    CONTRACT_STATUSES.APPROVED,
    CONTRACT_STATUSES.CANCELLED,
    CONTRACT_STATUSES.REFUNDED
  ],
  [CONTRACT_STATUSES.REFUNDED]: []
};

const getContract = async (contractId) => {
  const contract = await contractRepository.findById(contractId, {
    populate: [
      { path: "client", select: "firstName lastName" },
      { path: "freelancer", select: "firstName lastName" },
      { path: "project", select: "title status client fixedPrice budgetType" },
      { path: "gig", select: "title status freelancer packages" }
    ]
  });

  if (!contract) {
    throw new NotFoundError("Contract not found");
  }

  return contract;
};

const ensureActorRole = (contract, actorId, allowedRoles) => {
  const roleMatches = [];

  if (String(contract.client?._id || contract.client) === String(actorId)) {
    roleMatches.push("client");
  }

  if (String(contract.freelancer?._id || contract.freelancer) === String(actorId)) {
    roleMatches.push("freelancer");
  }

  if (!roleMatches.some((role) => allowedRoles.includes(role))) {
    throw new PermissionError("You cannot perform this action on the contract");
  }
};

const transitionContract = async (contract, nextStatus, extra = {}) => {
  const allowed = transitions[contract.status] || [];

  if (!allowed.includes(nextStatus)) {
    throw new BusinessRuleError(`Cannot move contract from ${contract.status} to ${nextStatus}`);
  }

  const updated = await contractRepository.updateById(contract._id, {
    status: nextStatus,
    ...extra
  });

  return updated;
};

export const createContractFromProposal = async ({
  clientId,
  freelancerId,
  projectId,
  title,
  milestones,
  budgetAmount
}) => {
  const contract = await contractRepository.create({
    client: clientId,
    freelancer: freelancerId,
    project: projectId,
    title,
    contractType: CONTRACT_TYPES.PROJECT,
    sourceType: CONTRACT_SOURCE_TYPES.PROJECT_PROPOSAL,
    paymentType: milestones?.length ? CONTRACT_PAYMENT_TYPES.MILESTONE : CONTRACT_PAYMENT_TYPES.FIXED,
    milestones,
    status: CONTRACT_STATUSES.PENDING_PAYMENT,
    paymentStatus: PAYMENT_STATUSES.PENDING,
    budgetSnapshot: {
      amount: budgetAmount,
      currency: "USD",
      budgetType: milestones?.length ? CONTRACT_PAYMENT_TYPES.MILESTONE : CONTRACT_PAYMENT_TYPES.FIXED
    },
    stateHistory: [
      {
        status: CONTRACT_STATUSES.PENDING_PAYMENT,
        changedBy: clientId,
        changedAt: new Date(),
        note: "Contract created from accepted proposal"
      }
    ]
  });

  await ensureConversationThread({
    conversationId: `contract-${contract._id.toString()}`,
    contextType: "contract",
    contractId: contract._id,
    projectId,
    participants: [
      { user: clientId, role: "client" },
      { user: freelancerId, role: "freelancer" }
    ]
  });

  eventBus.emit(DOMAIN_EVENTS.CONTRACT_STARTED, {
    contractId: contract._id.toString(),
    clientId,
    freelancerId
  });

  return contract;
};

export const createContractFromGigOrder = async ({
  clientId,
  freelancerId,
  gigId,
  title,
  totalAmount,
  deliveryDays
}) => {
  const contract = await contractRepository.create({
    client: clientId,
    freelancer: freelancerId,
    gig: gigId,
    title,
    contractType: CONTRACT_TYPES.GIG,
    sourceType: CONTRACT_SOURCE_TYPES.GIG_ORDER,
    paymentType: CONTRACT_PAYMENT_TYPES.FIXED,
    status: CONTRACT_STATUSES.PENDING_PAYMENT,
    paymentStatus: PAYMENT_STATUSES.PENDING,
    endDate: deliveryDays ? new Date(Date.now() + deliveryDays * 24 * 60 * 60 * 1000) : null,
    budgetSnapshot: {
      amount: totalAmount,
      currency: "USD",
      budgetType: CONTRACT_PAYMENT_TYPES.FIXED
    },
    stateHistory: [
      {
        status: CONTRACT_STATUSES.PENDING_PAYMENT,
        changedBy: clientId,
        changedAt: new Date(),
        note: "Contract created from gig order"
      }
    ]
  });

  await ensureConversationThread({
    conversationId: `contract-${contract._id.toString()}`,
    contextType: "contract",
    contractId: contract._id,
    gigId,
    participants: [
      { user: clientId, role: "client" },
      { user: freelancerId, role: "freelancer" }
    ]
  });

  return contract;
};

export const getContractById = async (contractId) => getContract(contractId);

export const submitDelivery = async (contractId, actorId, payload) => {
  const contract = await getContract(contractId);
  ensureActorRole(contract, actorId, ["freelancer"]);

  const milestoneUpdate = payload.milestoneId
    ? {
        milestones: contract.milestones.map((milestone) =>
          String(milestone._id) === String(payload.milestoneId)
            ? { ...milestone.toObject(), status: MILESTONE_STATUSES.SUBMITTED }
            : milestone
        )
      }
    : {};

  const updated = await transitionContract(contract, CONTRACT_STATUSES.SUBMITTED, {
    ...milestoneUpdate,
    $push: {
      deliveries: {
        milestoneId: payload.milestoneId || null,
        freelancer: actorId,
        note: payload.note,
        fileIds: payload.fileIds || [],
        submittedAt: new Date()
      }
    }
  });

  await createNotification({
    user: contract.client._id || contract.client,
    type: NOTIFICATION_TYPES.DELIVERY_SUBMITTED,
    title: "Delivery submitted",
    body: contract.title,
    channels: ["in_app", "email"],
    entityType: "contract",
    entityId: contractId,
    actionLink: `/app/contracts/${contractId}`
  });

  await recordAuditLog({
    actor: actorId,
    action: AUDIT_ACTIONS.CONTRACT_STATUS_CHANGED,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "contract",
    resourceId: contractId,
    meta: {
      stage: "delivery_submitted",
      milestoneId: payload.milestoneId || null
    }
  });

  eventBus.emit(DOMAIN_EVENTS.DELIVERY_SUBMITTED, {
    contractId,
    clientId: contract.client._id?.toString() || contract.client.toString()
  });

  return updated;
};

export const requestRevision = async (contractId, actorId, payload) => {
  const contract = await getContract(contractId);
  ensureActorRole(contract, actorId, ["client"]);

  const updated = await transitionContract(contract, CONTRACT_STATUSES.REVISION_REQUESTED, {
    deliveries: contract.deliveries.map((delivery) =>
      payload.deliveryId && String(delivery._id) === String(payload.deliveryId)
        ? { ...delivery.toObject(), status: "revision_requested", revisionCount: (delivery.revisionCount || 0) + 1 }
        : delivery
    ),
    milestones: contract.milestones.map((milestone) =>
      payload.deliveryId && String(milestone._id) === String(payload.deliveryId)
        ? { ...milestone.toObject(), status: MILESTONE_STATUSES.PENDING }
        : milestone
    ),
    $push: {
      revisionRequests: {
        deliveryId: payload.deliveryId || null,
        reason: payload.reason,
        requestedChanges: payload.requestedChanges || [],
        fileIds: payload.fileIds || [],
        createdAt: new Date()
      }
    }
  });

  await createNotification({
    user: contract.freelancer._id || contract.freelancer,
    type: NOTIFICATION_TYPES.REVISION_REQUESTED,
    title: "Revision requested",
    body: contract.title,
    channels: ["in_app", "email"],
    entityType: "contract",
    entityId: contractId
  });

  await recordAuditLog({
    actor: actorId,
    action: AUDIT_ACTIONS.CONTRACT_STATUS_CHANGED,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "contract",
    resourceId: contractId,
    meta: {
      stage: "revision_requested"
    }
  });

  eventBus.emit(DOMAIN_EVENTS.REVISION_REQUESTED, {
    contractId,
    userIds: [String(contract.freelancer._id || contract.freelancer)]
  });

  return updated;
};

const shouldAutoCompleteContract = (contract) =>
  !contract.milestones?.some((milestone) =>
    [MILESTONE_STATUSES.PENDING, MILESTONE_STATUSES.FUNDED, MILESTONE_STATUSES.SUBMITTED].includes(
      milestone.status
    )
  );

export const approveContract = async (contractId, actorId, payload = {}) => {
  const contract = await getContract(contractId);
  ensureActorRole(contract, actorId, ["client"]);

  let updated = await transitionContract(contract, CONTRACT_STATUSES.APPROVED, {
    milestones: contract.milestones.map((milestone) =>
      payload.milestoneId && String(milestone._id) === String(payload.milestoneId)
        ? {
            ...milestone.toObject(),
            status: MILESTONE_STATUSES.APPROVED,
            clientApprovedAt: new Date()
          }
        : !payload.milestoneId && milestone.status === MILESTONE_STATUSES.SUBMITTED
          ? {
              ...milestone.toObject(),
              status: MILESTONE_STATUSES.APPROVED,
              clientApprovedAt: new Date()
            }
          : milestone
    )
  });

  await releaseContractEscrow(contractId, {
    actorId,
    milestoneId: payload.milestoneId || null
  });

  await createNotification({
    user: contract.freelancer._id || contract.freelancer,
    type: NOTIFICATION_TYPES.PAYMENT_UPDATED,
    title: "Escrow released",
    body: contract.title,
    channels: ["in_app", "email"],
    entityType: "contract",
    entityId: contractId
  });

  if (shouldAutoCompleteContract(updated)) {
    updated = await transitionContract(updated, CONTRACT_STATUSES.COMPLETED, {
      completedAt: new Date()
    });

    if (updated.project) {
      await projectRepository.updateById(updated.project._id || updated.project, {
        status: PROJECT_STATUSES.COMPLETED
      });
    }
  }

  await recordAuditLog({
    actor: actorId,
    action: AUDIT_ACTIONS.CONTRACT_STATUS_CHANGED,
    channel: LOG_CHANNELS.PAYMENT,
    resourceType: "contract",
    resourceId: contractId,
    meta: {
      stage: "approved",
      milestoneId: payload.milestoneId || null
    }
  });

  return updated;
};

export const completeContract = async (contractId, actorId) => {
  const contract = await getContract(contractId);
  ensureActorRole(contract, actorId, ["client", "freelancer"]);

  if (contract.paymentStatus === PAYMENT_STATUSES.ESCROWED) {
    await releaseContractEscrow(contractId, {
      actorId
    });
  }

  const updated = await transitionContract(contract, CONTRACT_STATUSES.COMPLETED, {
    completedAt: new Date()
  });

  if (contract.project) {
    await projectRepository.updateById(contract.project._id || contract.project, {
      status: PROJECT_STATUSES.COMPLETED
    });
  }

  await createNotification({
    user: contract.client._id || contract.client,
    type: NOTIFICATION_TYPES.REVIEW_RECEIVED,
    title: "Contract completed",
    body: contract.title,
    channels: ["in_app"]
  });

  await createNotification({
    user: contract.freelancer._id || contract.freelancer,
    type: NOTIFICATION_TYPES.REVIEW_RECEIVED,
    title: "Contract completed",
    body: contract.title,
    channels: ["in_app"]
  });

  return updated;
};

export const cancelContract = async (contractId, actorId) => {
  const contract = await getContract(contractId);
  ensureActorRole(contract, actorId, ["client", "freelancer"]);
  return transitionContract(contract, CONTRACT_STATUSES.CANCELLED, {
    cancelledAt: new Date()
  });
};

export const markContractActiveAfterPayment = async (contractId, actorId = null) => {
  const contract = await getContract(contractId);

  if (contract.status !== CONTRACT_STATUSES.PENDING_PAYMENT) {
    return contract;
  }

  const updated = await transitionContract(contract, CONTRACT_STATUSES.ACTIVE, {
    startedAt: contract.startedAt || new Date(),
    paymentStatus: PAYMENT_STATUSES.ESCROWED
  });

  await recordAuditLog({
    actor: actorId,
    action: AUDIT_ACTIONS.CONTRACT_STATUS_CHANGED,
    channel: LOG_CHANNELS.PAYMENT,
    resourceType: "contract",
    resourceId: contractId,
    meta: {
      stage: "activated_after_payment"
    }
  });

  return updated;
};

export const refundContract = async (contractId, actorId = null) => {
  const contract = await getContract(contractId);
  return transitionContract(contract, CONTRACT_STATUSES.REFUNDED, {
    refundedAt: new Date(),
    paymentStatus: PAYMENT_STATUSES.REFUNDED
  });
};

export const markContractDisputed = async (contractId) => {
  const contract = await getContract(contractId);
  const updated = await transitionContract(contract, CONTRACT_STATUSES.DISPUTED);

  if (contract.project) {
    await projectRepository.updateById(contract.project._id || contract.project, {
      status: PROJECT_STATUSES.DISPUTED
    });
  }

  return updated;
};
