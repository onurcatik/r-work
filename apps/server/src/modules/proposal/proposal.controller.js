import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  acceptProposal,
  createProposal,
  getProjectProposals,
  markProposalShortlisted,
  markProposalViewed,
  rejectProposal,
  updateProposal,
  withdrawProposal
} from "./proposal.service.js";

export const createProposalHandler = asyncHandler(async (req, res) => {
  const proposal = await createProposal(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Proposal submitted",
      data: proposal
    })
  );
});

export const listProjectProposalsHandler = asyncHandler(async (req, res) => {
  const result = await getProjectProposals(
    req.validated.params.projectId,
    req.user.sub,
    req.validated.query || {}
  );

  res.status(200).json(
    apiResponse({
      message: "Project proposals loaded",
      data: result
    })
  );
});

export const updateProposalHandler = asyncHandler(async (req, res) => {
  const proposal = await updateProposal(
    req.validated.params.proposalId,
    req.user.sub,
    req.validated.body
  );

  res.status(200).json(
    apiResponse({
      message: "Proposal updated",
      data: proposal
    })
  );
});

export const viewProposalHandler = asyncHandler(async (req, res) => {
  const proposal = await markProposalViewed(req.validated.params.proposalId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Proposal viewed",
      data: proposal
    })
  );
});

export const shortlistProposalHandler = asyncHandler(async (req, res) => {
  const proposal = await markProposalShortlisted(req.validated.params.proposalId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Proposal shortlisted",
      data: proposal
    })
  );
});

export const withdrawProposalHandler = asyncHandler(async (req, res) => {
  const proposal = await withdrawProposal(req.validated.params.proposalId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Proposal withdrawn",
      data: proposal
    })
  );
});

export const acceptProposalHandler = asyncHandler(async (req, res) => {
  const result = await acceptProposal(req.validated.params.proposalId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Proposal accepted and contract started",
      data: result
    })
  );
});

export const rejectProposalHandler = asyncHandler(async (req, res) => {
  const proposal = await rejectProposal(req.validated.params.proposalId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Proposal rejected",
      data: proposal
    })
  );
});
