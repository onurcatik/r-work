import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  createGig,
  getGigById,
  listGigs,
  moderateGig,
  purchaseGig
} from "./gig.service.js";

export const createGigHandler = asyncHandler(async (req, res) => {
  const gig = await createGig(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Gig created",
      data: gig
    })
  );
});

export const listGigsHandler = asyncHandler(async (req, res) => {
  const result = await listGigs(req.validated.query || {});

  res.status(200).json(
    apiResponse({
      message: "Gigs loaded",
      data: result.items,
      pagination: result.pagination
    })
  );
});

export const getGigHandler = asyncHandler(async (req, res) => {
  const gig = await getGigById(req.validated.params.gigId);

  res.status(200).json(
    apiResponse({
      message: "Gig loaded",
      data: gig
    })
  );
});

export const moderateGigHandler = asyncHandler(async (req, res) => {
  const gig = await moderateGig(
    req.validated.params.gigId,
    req.validated.body
  );

  res.status(200).json(
    apiResponse({
      message: "Gig moderation updated",
      data: gig
    })
  );
});

export const purchaseGigHandler = asyncHandler(async (req, res) => {
  const result = await purchaseGig(req.user.sub, req.validated.params.gigId, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Gig order created",
      data: result
    })
  );
});
