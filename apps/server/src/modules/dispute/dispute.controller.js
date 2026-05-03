import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { createDispute, listDisputes, resolveDispute } from "./dispute.service.js";

export const createDisputeHandler = asyncHandler(async (req, res) => {
  const dispute = await createDispute(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Dispute opened",
      data: dispute
    })
  );
});

export const listDisputesHandler = asyncHandler(async (req, res) => {
  const disputes = await listDisputes(req.user);

  res.status(200).json(
    apiResponse({
      message: "Disputes loaded",
      data: disputes
    })
  );
});

export const resolveDisputeHandler = asyncHandler(async (req, res) => {
  const dispute = await resolveDispute(
    req.user.sub,
    req.validated.params.disputeId,
    req.validated.body
  );

  res.status(200).json(
    apiResponse({
      message: "Dispute resolved",
      data: dispute
    })
  );
});
