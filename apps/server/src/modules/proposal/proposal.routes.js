import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import {
  authorizePermissions,
  authorizeResourceAccess
} from "../../middlewares/authorize.js";
import { proposalLimiter } from "../../middlewares/rateLimiters.js";
import { validate } from "../../middlewares/validate.js";
import {
  acceptProposalHandler,
  createProposalHandler,
  listProjectProposalsHandler,
  rejectProposalHandler,
  shortlistProposalHandler,
  updateProposalHandler,
  viewProposalHandler,
  withdrawProposalHandler
} from "./proposal.controller.js";
import {
  createProposalSchema,
  projectProposalListSchema,
  proposalParamsSchema,
  proposalViewSchema,
  updateProposalSchema
} from "./proposal.validation.js";
import { projectRepository } from "../project/project.repository.js";
import { proposalRepository } from "./proposal.repository.js";

const router = Router();

const clientOwnsProposalProject = authorizeResourceAccess(async (req) => {
  const proposal = await proposalRepository.findById(req.validated.params.proposalId, {
    populate: { path: "project", select: "client" }
  });

  if (!proposal?.project?.client) {
    return false;
  }

  return String(proposal.project.client) === String(req.user.sub);
});

const freelancerOwnsProposal = authorizeResourceAccess(async (req) => {
  const proposal = await proposalRepository.findById(req.validated.params.proposalId);
  return proposal && String(proposal.freelancer) === String(req.user.sub);
});

router.post(
  "/",
  authenticate,
  authorizePermissions(PERMISSIONS.PROPOSAL_CREATE),
  proposalLimiter,
  validate(createProposalSchema),
  createProposalHandler
);
router.get(
  "/projects/:projectId",
  authenticate,
  authorizePermissions(PERMISSIONS.PROPOSAL_REVIEW),
  validate(projectProposalListSchema),
  authorizeResourceAccess(async (req) => {
    const project = await projectRepository.findById(req.validated.params.projectId);
    return project && String(project.client) === String(req.user.sub);
  }),
  listProjectProposalsHandler
);
router.patch(
  "/:proposalId",
  authenticate,
  authorizePermissions(PERMISSIONS.PROPOSAL_MANAGE),
  validate(updateProposalSchema),
  freelancerOwnsProposal,
  updateProposalHandler
);
router.post(
  "/:proposalId/view",
  authenticate,
  authorizePermissions(PERMISSIONS.PROPOSAL_REVIEW),
  validate(proposalViewSchema),
  clientOwnsProposalProject,
  viewProposalHandler
);
router.post(
  "/:proposalId/shortlist",
  authenticate,
  authorizePermissions(PERMISSIONS.PROPOSAL_REVIEW),
  validate(proposalParamsSchema),
  clientOwnsProposalProject,
  shortlistProposalHandler
);
router.post(
  "/:proposalId/withdraw",
  authenticate,
  authorizePermissions(PERMISSIONS.PROPOSAL_MANAGE),
  validate(proposalParamsSchema),
  freelancerOwnsProposal,
  withdrawProposalHandler
);
router.post(
  "/:proposalId/accept",
  authenticate,
  authorizePermissions(PERMISSIONS.PROPOSAL_REVIEW),
  validate(proposalParamsSchema),
  clientOwnsProposalProject,
  acceptProposalHandler
);
router.post(
  "/:proposalId/reject",
  authenticate,
  authorizePermissions(PERMISSIONS.PROPOSAL_REVIEW),
  validate(proposalParamsSchema),
  clientOwnsProposalProject,
  rejectProposalHandler
);

export const proposalRoutes = router;
