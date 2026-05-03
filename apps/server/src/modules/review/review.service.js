import mongoose from "mongoose";
import {
  AUDIT_ACTIONS,
  CONTRACT_STATUSES,
  DOMAIN_EVENTS,
  LOG_CHANNELS,
  NOTIFICATION_TYPES,
  REVIEW_VISIBILITY_STATUSES
} from "../../config/constants.js";
import { eventBus } from "../../events/event-bus.js";
import { BusinessRuleError } from "../../utils/errors.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { Contract } from "../contract/contract.model.js";
import { contractRepository } from "../contract/contract.repository.js";
import { Gig } from "../gig/gig.model.js";
import { createNotification } from "../notification/notification.service.js";
import { FreelancerProfile } from "../profile/freelancer-profile.model.js";
import { Profile } from "../profile/profile.model.js";
import { Review } from "./review.model.js";
import { reviewRepository } from "./review.repository.js";

const publishedReviewFilter = {
  isVisible: true,
  status: REVIEW_VISIBILITY_STATUSES.PUBLISHED
};

const toId = (value) => value?._id?.toString?.() || value?.toString?.() || "";
const toObjectId = (value) => new mongoose.Types.ObjectId(toId(value));

const recalculateUserRating = async (userId) => {
  const [stats] = await Review.aggregate([
    {
      $match: {
        reviewee: toObjectId(userId),
        ...publishedReviewFilter
      }
    },
    {
      $group: {
        _id: "$reviewee",
        reviewCount: { $sum: 1 },
        ratingAverage: { $avg: "$rating" }
      }
    }
  ]);

  const reviewCount = stats?.reviewCount || 0;
  const ratingAverage = Number((stats?.ratingAverage || 0).toFixed(2));
  const successScore = Math.min(100, Math.round((ratingAverage / 5) * 100));

  await Promise.all([
    FreelancerProfile.findOneAndUpdate(
      { user: userId },
      {
        $set: {
          "metrics.averageRating": ratingAverage,
          "metrics.completedJobs": reviewCount,
          "metrics.successScore": successScore,
          ratingAverage,
          completedJobs: reviewCount,
          successScore
        }
      }
    ),
    Profile.findOneAndUpdate(
      { user: userId },
      {
        $set: {
          ratingAverage,
          completedJobs: reviewCount,
          successScore
        }
      }
    )
  ]);

  return {
    reviewCount,
    ratingAverage
  };
};

const recalculateGigRating = async (gigId) => {
  if (!gigId) {
    return null;
  }

  const [stats] = await Review.aggregate([
    {
      $match: {
        gig: toObjectId(gigId),
        ...publishedReviewFilter
      }
    },
    {
      $group: {
        _id: "$gig",
        reviewCount: { $sum: 1 },
        ratingAverage: { $avg: "$rating" }
      }
    }
  ]);

  const reviewCount = stats?.reviewCount || 0;
  const ratingAverage = Number((stats?.ratingAverage || 0).toFixed(2));

  await Gig.findByIdAndUpdate(gigId, {
    reviewCount,
    ratingAverage
  });

  return {
    reviewCount,
    ratingAverage
  };
};

const buildPublicReviewQuery = (filter) =>
  reviewRepository
    .list(
      {
        ...filter,
        ...publishedReviewFilter
      },
      { sort: "-createdAt", limit: 50, skip: 0 },
      {
        populate: [
          { path: "reviewer", select: "firstName lastName username isVerified" },
          { path: "reviewee", select: "firstName lastName username isVerified" },
          { path: "contract", select: "title contractType sourceType completedAt" },
          { path: "gig", select: "title" }
        ]
      }
    )
    .select("-privateFeedback");

export const createReview = async (reviewerId, payload) => {
  const contract = await contractRepository.findById(payload.contractId);

  if (!contract || contract.status !== CONTRACT_STATUSES.COMPLETED) {
    throw new BusinessRuleError("Reviews can only be created after completed contracts");
  }

  const clientId = toId(contract.client);
  const freelancerId = toId(contract.freelancer);
  const reviewer = String(reviewerId);
  const requestedReviewee = String(payload.revieweeId);
  const participants = [clientId, freelancerId].filter(Boolean);
  const uniqueParticipants = new Set(participants);
  const isUnifiedSelfContract = uniqueParticipants.size === 1 && uniqueParticipants.has(reviewer);

  if (!participants.includes(reviewer)) {
    throw new BusinessRuleError("Only contract participants can review each other");
  }

  const normalizedRevieweeId = isUnifiedSelfContract ? reviewer : requestedReviewee;

  if (
    !isUnifiedSelfContract &&
    (!participants.includes(normalizedRevieweeId) || normalizedRevieweeId === reviewer)
  ) {
    throw new BusinessRuleError("Reviews must target the other contract participant");
  }

  const existingReview = await reviewRepository.findOne({
    contract: payload.contractId,
    reviewer: reviewerId
  });

  if (existingReview) {
    throw new BusinessRuleError("You already submitted a review for this contract");
  }

  const review = await reviewRepository.create({
    contract: payload.contractId,
    gig: contract.gig || null,
    project: contract.project || null,
    client: contract.client,
    freelancer: contract.freelancer,
    reviewer: reviewerId,
    reviewee: normalizedRevieweeId,
    rating: payload.rating,
    comment: payload.comment,
    privateFeedback: payload.privateFeedback,
    skillRating: payload.skillRating,
    communicationRating: payload.communicationRating,
    deliveryRating: payload.deliveryRating
  });

  await Promise.all([
    recalculateUserRating(normalizedRevieweeId),
    recalculateGigRating(contract.gig)
  ]);

  await createNotification({
    user: normalizedRevieweeId,
    type: NOTIFICATION_TYPES.REVIEW_RECEIVED,
    title: "New review received",
    body: payload.comment,
    channels: ["in_app"],
    entityType: "review",
    entityId: review._id.toString()
  });

  await recordAuditLog({
    actor: reviewerId,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "review",
    resourceId: review._id.toString(),
    meta: {
      contractId: payload.contractId,
      gigId: contract.gig?.toString?.() || null,
      projectId: contract.project?.toString?.() || null,
      rating: payload.rating,
      isUnifiedSelfContract
    }
  });

  eventBus.emit(DOMAIN_EVENTS.REVIEW_CREATED, {
    reviewId: review._id.toString(),
    userIds: [String(normalizedRevieweeId)]
  });

  return Review.findById(review._id)
    .populate({ path: "reviewer", select: "firstName lastName username isVerified" })
    .populate({ path: "reviewee", select: "firstName lastName username isVerified" })
    .populate({ path: "gig", select: "title" })
    .select("-privateFeedback");
};

export const listReviewsForUser = (userId) => buildPublicReviewQuery({ reviewee: userId });

export const listReviewsForGig = (gigId) => buildPublicReviewQuery({ gig: gigId });

export const listReviewOpportunities = async (userId) => {
  const contracts = await Contract.find({
    status: CONTRACT_STATUSES.COMPLETED,
    $or: [{ client: userId }, { freelancer: userId }]
  })
    .populate({ path: "client", select: "firstName lastName username" })
    .populate({ path: "freelancer", select: "firstName lastName username" })
    .populate({ path: "gig", select: "title" })
    .populate({ path: "project", select: "title" })
    .sort({ completedAt: -1, updatedAt: -1 })
    .limit(25);

  if (!contracts.length) {
    return [];
  }

  const reviews = await Review.find({
    reviewer: userId,
    contract: { $in: contracts.map((contract) => contract._id) }
  }).select("contract");

  const reviewedContractIds = new Set(reviews.map((review) => String(review.contract)));

  return contracts
    .filter((contract) => !reviewedContractIds.has(String(contract._id)))
    .map((contract) => {
      const clientId = toId(contract.client);
      const freelancerId = toId(contract.freelancer);
      const isUnifiedSelfContract = clientId === freelancerId && clientId === String(userId);
      const isClientReviewer = clientId === String(userId);
      const counterparty = isUnifiedSelfContract
        ? contract.freelancer
        : isClientReviewer
          ? contract.freelancer
          : contract.client;

      return {
        contractId: contract._id.toString(),
        title: contract.title,
        contractType: contract.contractType,
        sourceType: contract.sourceType,
        gigId: contract.gig?._id?.toString?.() || contract.gig?.toString?.() || null,
        projectId: contract.project?._id?.toString?.() || contract.project?.toString?.() || null,
        gig: contract.gig || null,
        project: contract.project || null,
        completedAt: contract.completedAt || contract.updatedAt,
        budgetAmount: contract.budgetSnapshot?.amount || 0,
        currency: contract.budgetSnapshot?.currency || "USD",
        revieweeId: toId(counterparty),
        counterparty,
        reviewerRole: isUnifiedSelfContract ? "unified_user" : isClientReviewer ? "client" : "freelancer",
        isUnifiedSelfContract
      };
    });
};
