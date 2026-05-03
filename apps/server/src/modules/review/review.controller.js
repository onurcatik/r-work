import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  createReview,
  listReviewsForGig,
  listReviewOpportunities,
  listReviewsForUser
} from "./review.service.js";

export const createReviewHandler = asyncHandler(async (req, res) => {
  const review = await createReview(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Review created",
      data: review
    })
  );
});

export const listMyReviewsHandler = asyncHandler(async (req, res) => {
  const reviews = await listReviewsForUser(req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Reviews loaded",
      data: reviews
    })
  );
});

export const listReviewOpportunitiesHandler = asyncHandler(async (req, res) => {
  const opportunities = await listReviewOpportunities(req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Review opportunities loaded",
      data: opportunities
    })
  );
});

export const listUserReviewsHandler = asyncHandler(async (req, res) => {
  const reviews = await listReviewsForUser(req.validated.params.userId);

  res.status(200).json(
    apiResponse({
      message: "Public reviews loaded",
      data: reviews
    })
  );
});

export const listGigReviewsHandler = asyncHandler(async (req, res) => {
  const reviews = await listReviewsForGig(req.validated.params.gigId);

  res.status(200).json(
    apiResponse({
      message: "Gig reviews loaded",
      data: reviews
    })
  );
});
