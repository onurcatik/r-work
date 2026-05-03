import {
  AUDIT_ACTIONS,
  DOMAIN_EVENTS,
  LOG_CHANNELS,
  NOTIFICATION_TYPES,
  PROJECT_STATUSES,
  PROPOSAL_STATUSES
} from "../../config/constants.js";
import { eventBus } from "../../events/event-bus.js";
import { buildPaginationMeta, parseListQuery } from "../../utils/query.js";
import {
  BusinessRuleError,
  ConflictError,
  NotFoundError,
  PermissionError
} from "../../utils/errors.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { createNotification } from "../notification/notification.service.js";
import { FreelancerProfile } from "../profile/freelancer-profile.model.js";
import { Profile } from "../profile/profile.model.js";
import { projectRepository } from "../project/project.repository.js";
import { createContractFromProposal } from "../contract/contract.service.js";
import { proposalRepository } from "./proposal.repository.js";

const ACTIVE_PROPOSAL_STATUSES = [
  PROPOSAL_STATUSES.SUBMITTED,
  PROPOSAL_STATUSES.VIEWED,
  PROPOSAL_STATUSES.SHORTLISTED
];

const ensureProposal = async (proposalId, options = {}) => {
  const proposal = await proposalRepository.findById(proposalId, options);

  if (!proposal) {
    throw new NotFoundError("Proposal not found");
  }

  return proposal;
};

const getFreelancerProfile = async (freelancerId) => {
  const freelancerProfile =
    (await FreelancerProfile.findOne({ user: freelancerId })) ||
    (await Profile.findOne({ user: freelancerId, profileType: "freelancer" }));

  return freelancerProfile;
};

const ensureFreelancerCanApply = async (freelancerId, project) => {
  const freelancerProfile = await getFreelancerProfile(freelancerId);

  if (!freelancerProfile) {
    throw new BusinessRuleError("Complete your freelancer profile before applying");
  }

  const completionScore =
    freelancerProfile.metrics?.profileCompletionRate ||
    freelancerProfile.profileCompletionScore ||
    freelancerProfile.completionScore ||
    0;

  if (completionScore < 40) {
    throw new BusinessRuleError("Your profile completion must reach at least 40% before applying");
  }

  const recentProposalCount = await proposalRepository.count({
    freelancer: freelancerId,
    createdAt: {
      $gte: new Date(Date.now() - 1000 * 60 * 60)
    }
  });

  if (recentProposalCount >= 20) {
    throw new BusinessRuleError("Proposal activity looks spammy. Please slow down and try again later.");
  }

  if (![PROJECT_STATUSES.OPEN, PROJECT_STATUSES.INVITING].includes(project.status)) {
    throw new BusinessRuleError("This project is not open for new proposals");
  }

  return freelancerProfile;
};

export const createProposal = async (freelancerId, payload) => {
  const project = await projectRepository.findById(payload.projectId);

  if (!project) {
    throw new NotFoundError("Project not found");
  }

  if (String(project.client) === String(freelancerId)) {
    throw new BusinessRuleError("You cannot submit a proposal to your own project");
  }

  const existing = await proposalRepository.findOne({
    project: payload.projectId,
    freelancer: freelancerId,
    status: {
      $in: ACTIVE_PROPOSAL_STATUSES
    }
  });

  if (existing) {
    throw new ConflictError("You already submitted a proposal to this project");
  }

  await ensureFreelancerCanApply(freelancerId, project);

  const proposal = await proposalRepository.create({
    project: payload.projectId,
    freelancer: freelancerId,
    client: project.client,
    price: payload.price,
    deliveryDays: payload.deliveryDays,
    coverLetter: payload.coverLetter,
    revisionTerms: payload.revisionTerms,
    availabilityNote: payload.availabilityNote,
    milestonePlan: payload.milestonePlan,
    attachments: payload.attachments || []
  });

  await projectRepository.updateById(project._id, {
    proposalCount: project.proposalCount + 1
  });

  await createNotification({
    user: project.client,
    type: NOTIFICATION_TYPES.PROPOSAL_RECEIVED,
    title: "New proposal received",
    body: project.title,
    channels: ["in_app", "email"],
    entityType: "proposal",
    entityId: proposal._id.toString(),
    actionLink: `/app/jobs/${project._id}/applications`
  });

  await recordAuditLog({
    actor: freelancerId,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "proposal",
    resourceId: proposal._id.toString(),
    meta: {
      stage: "submitted",
      projectId: payload.projectId
    }
  });

  eventBus.emit(DOMAIN_EVENTS.PROPOSAL_CREATED, {
    proposalId: proposal._id.toString(),
    projectId: payload.projectId,
    userIds: [project.client.toString()]
  });

  return proposalRepository.findById(proposal._id, {
    populate: [
      { path: "project", select: "title client" },
      { path: "freelancer", select: "firstName lastName" }
    ]
  });
};

export const getProjectProposals = async (projectId, clientId, query) => {
  const project = await projectRepository.findById(projectId);

  if (!project) {
    throw new NotFoundError("Project not found");
  }

  if (String(project.client) !== String(clientId)) {
    throw new PermissionError("You cannot view proposals for this project");
  }

  const listQuery = parseListQuery(query);
  const filter = { project: projectId };

  if (query.status) {
    filter.status = query.status;
  }

  const [items, total] = await Promise.all([
    proposalRepository.list(filter, listQuery, {
      populate: [
        { path: "freelancer", select: "firstName lastName username isVerified" },
        { path: "project", select: "title client" }
      ]
    }),
    proposalRepository.count(filter)
  ]);

  const freelancerIds = items.map((item) => item.freelancer?._id).filter(Boolean);
  const freelancerProfiles = await FreelancerProfile.find({
    user: { $in: freelancerIds }
  }).lean();
  const profileMap = new Map(
    freelancerProfiles.map((profile) => [String(profile.user), profile])
  );

  const comparison = items.map((proposal) => {
    const profile = profileMap.get(String(proposal.freelancer?._id)) || {};

    return {
      ...proposal.toObject(),
      comparison: {
        ratingAverage: profile.metrics?.averageRating || profile.ratingAverage || 0,
        successScore: profile.metrics?.successScore || profile.successScore || 0,
        completedJobs: profile.metrics?.completedJobs || profile.completedJobs || 0,
        experienceLevel: profile.experienceLevel || "intermediate",
        portfolioCount: profile.portfolio?.length || 0
      }
    };
  });

  return {
    view: query.view || "table",
    items: comparison,
    pagination: buildPaginationMeta({
      total,
      page: listQuery.page,
      limit: listQuery.limit
    })
  };
};

export const updateProposal = async (proposalId, freelancerId, payload) => {
  const proposal = await ensureProposal(proposalId);

  if (String(proposal.freelancer) !== String(freelancerId)) {
    throw new PermissionError("Only the proposal owner can update it");
  }

  if (!ACTIVE_PROPOSAL_STATUSES.includes(proposal.status)) {
    throw new BusinessRuleError("Only active proposals can be updated");
  }

  return proposalRepository.updateById(proposalId, payload);
};

export const markProposalViewed = async (proposalId, clientId) => {
  const proposal = await ensureProposal(proposalId, {
    populate: { path: "project", select: "title client" }
  });

  if (String(proposal.project.client) !== String(clientId)) {
    throw new PermissionError("Only the project owner can view this proposal");
  }

  if (proposal.status === PROPOSAL_STATUSES.SUBMITTED) {
    await createNotification({
      user: proposal.freelancer,
      type: NOTIFICATION_TYPES.PROPOSAL_VIEWED,
      title: "Proposal viewed",
      body: proposal.project.title,
      channels: ["in_app"],
      entityType: "proposal",
      entityId: proposalId
    });

    eventBus.emit(DOMAIN_EVENTS.PROPOSAL_VIEWED, {
      proposalId,
      userIds: [proposal.freelancer.toString()]
    });
  }

  return proposalRepository.updateById(proposalId, {
    status:
      proposal.status === PROPOSAL_STATUSES.SUBMITTED
        ? PROPOSAL_STATUSES.VIEWED
        : proposal.status,
    viewedAt: proposal.viewedAt || new Date()
  });
};

export const markProposalShortlisted = async (proposalId, clientId) => {
  const proposal = await ensureProposal(proposalId, {
    populate: { path: "project", select: "title client" }
  });

  if (String(proposal.project.client) !== String(clientId)) {
    throw new PermissionError("Only the project owner can shortlist proposals");
  }

  if (![PROPOSAL_STATUSES.SUBMITTED, PROPOSAL_STATUSES.VIEWED].includes(proposal.status)) {
    throw new BusinessRuleError("Only submitted or viewed proposals can be shortlisted");
  }

  const updated = await proposalRepository.updateById(proposalId, {
    status: PROPOSAL_STATUSES.SHORTLISTED,
    respondedAt: new Date()
  });

  await createNotification({
    user: proposal.freelancer,
    type: NOTIFICATION_TYPES.PROPOSAL_SHORTLISTED,
    title: "Proposal shortlisted",
    body: proposal.project.title,
    channels: ["in_app"],
    entityType: "proposal",
    entityId: proposalId
  });

  eventBus.emit(DOMAIN_EVENTS.PROPOSAL_SHORTLISTED, {
    proposalId,
    userIds: [proposal.freelancer.toString()]
  });

  return updated;
};

export const withdrawProposal = async (proposalId, freelancerId) => {
  const proposal = await ensureProposal(proposalId);

  if (String(proposal.freelancer) !== String(freelancerId)) {
    throw new PermissionError("Only the proposal owner can withdraw it");
  }

  if (!ACTIVE_PROPOSAL_STATUSES.includes(proposal.status)) {
    throw new BusinessRuleError("Only active proposals can be withdrawn");
  }

  return proposalRepository.updateById(proposalId, {
    status: PROPOSAL_STATUSES.WITHDRAWN,
    withdrawnReason: "Withdrawn by freelancer",
    respondedAt: new Date()
  });
};

export const acceptProposal = async (proposalId, clientId) => {
  const proposal = await ensureProposal(proposalId, {
    populate: { path: "project", select: "title client status budgetType fixedPrice hourlyMin hourlyMax" }
  });

  if (String(proposal.project.client) !== String(clientId)) {
    throw new PermissionError("Only the project owner can accept proposals");
  }

  if (![PROPOSAL_STATUSES.SUBMITTED, PROPOSAL_STATUSES.VIEWED, PROPOSAL_STATUSES.SHORTLISTED].includes(proposal.status)) {
    throw new BusinessRuleError("This proposal can no longer be accepted");
  }

  const updatedProposal = await proposalRepository.updateById(proposalId, {
    status: PROPOSAL_STATUSES.ACCEPTED,
    respondedAt: new Date()
  });

  await proposalRepository.model.updateMany(
    {
      project: proposal.project._id,
      _id: { $ne: proposalId },
      status: { $in: ACTIVE_PROPOSAL_STATUSES }
    },
    {
      status: PROPOSAL_STATUSES.REJECTED,
      respondedAt: new Date(),
      clientResponse: "Another proposal was selected."
    }
  );

  await projectRepository.updateById(proposal.project._id, {
    status: PROJECT_STATUSES.HIRED
  });

  const contract = await createContractFromProposal({
    clientId: proposal.project.client,
    freelancerId: proposal.freelancer,
    projectId: proposal.project._id,
    title: proposal.project.title,
    milestones: proposal.milestonePlan,
    budgetAmount:
      proposal.project.budgetType === "fixed"
        ? proposal.price
        : proposal.project.hourlyMax || proposal.price
  });

  await createNotification({
    user: proposal.freelancer,
    type: NOTIFICATION_TYPES.PROPOSAL_ACCEPTED,
    title: "Proposal accepted",
    body: proposal.project.title,
    channels: ["in_app", "email"],
    entityType: "contract",
    entityId: contract._id.toString(),
    actionLink: `/app/contracts/${contract._id}`
  });

  await recordAuditLog({
    actor: clientId,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "proposal",
    resourceId: proposalId,
    meta: {
      stage: "accepted",
      contractId: contract._id.toString()
    }
  });

  eventBus.emit(DOMAIN_EVENTS.PROPOSAL_ACCEPTED, {
    proposalId,
    contractId: contract._id.toString(),
    userIds: [proposal.freelancer.toString()]
  });

  return {
    proposal: updatedProposal,
    contract
  };
};

export const rejectProposal = async (proposalId, clientId) => {
  const proposal = await ensureProposal(proposalId, {
    populate: { path: "project", select: "client title" }
  });

  if (String(proposal.project.client) !== String(clientId)) {
    throw new PermissionError("Only the project owner can reject proposals");
  }

  const updated = await proposalRepository.updateById(proposalId, {
    status: PROPOSAL_STATUSES.REJECTED
  });

  await createNotification({
    user: proposal.freelancer,
    type: NOTIFICATION_TYPES.PROPOSAL_VIEWED,
    title: "Proposal outcome updated",
    body: `${proposal.project.title} was not selected.`,
    channels: ["in_app"],
    entityType: "proposal",
    entityId: proposalId
  });

  return updated;
};
