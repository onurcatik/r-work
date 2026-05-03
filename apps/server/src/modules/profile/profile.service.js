import { PROFILE_TYPES } from "../../config/constants.js";
import { NotFoundError } from "../../utils/errors.js";
import { queueJob } from "../../jobs/job-queue.js";
import { JOB_NAMES } from "../../config/constants.js";
import { buildPaginationMeta, parseListQuery } from "../../utils/query.js";
import { profileRepository } from "./profile.repository.js";

const calculateCompletionScore = (payload) => {
  const fields = [
    payload.title,
    payload.bio,
    payload.location,
    payload.skills?.length,
    payload.portfolio?.length,
    payload.languages?.length
  ];
  const completed = fields.filter(Boolean).length;
  return Math.round((completed / fields.length) * 100);
};

export const upsertProfile = async (userId, payload) => {
  const completionScore = calculateCompletionScore(payload);
  const existing = await profileRepository.findOne({ user: userId });

  const basePayload = {
    ...payload,
    completionScore
  };

  const profile = existing
    ? await profileRepository.updateById(existing._id, basePayload)
    : await profileRepository.create({
        user: userId,
        profileType: payload.profileType || PROFILE_TYPES.FREELANCER,
        ...basePayload
      });

  queueJob(JOB_NAMES.RECALCULATE_PROFILE_SCORE, {
    userId,
    completionScore
  });

  return profile;
};

export const getMyProfile = async (userId) => {
  const profile = await profileRepository.findOne({ user: userId });

  if (!profile) {
    throw new NotFoundError("Profile not found");
  }

  return profile;
};

export const getPublicProfile = async (profileId) => {
  const profile = await profileRepository.findById(profileId, {
    populate: { path: "user", select: "firstName lastName role isVerified" }
  });

  if (!profile) {
    throw new NotFoundError("Profile not found");
  }

  return profile;
};

export const listPublicProfiles = async (query) => {
  const listQuery = parseListQuery(query);
  const filter = {
    status: "active"
  };

  if (query.profileType) {
    filter.profileType = query.profileType;
  }

  if (query.location) {
    filter.location = query.location;
  }

  if (query.userId) {
    filter.user = query.userId;
  }

  if (query.skills) {
    filter.skills = {
      $in: String(query.skills)
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    };
  }

  if (query.priceMin || query.priceMax) {
    filter.hourlyRate = {
      ...(query.priceMin ? { $gte: Number(query.priceMin) } : {}),
      ...(query.priceMax ? { $lte: Number(query.priceMax) } : {})
    };
  }

  if (query.ratingMin) {
    filter.ratingAverage = {
      $gte: Number(query.ratingMin)
    };
  }

  const [items, total] = await Promise.all([
    profileRepository.list(filter, listQuery, {
      searchFields: ["title", "bio", "skills"],
      populate: { path: "user", select: "firstName lastName role isVerified" }
    }),
    profileRepository.count(filter)
  ]);

  return {
    items,
    pagination: buildPaginationMeta({
      total,
      page: listQuery.page,
      limit: listQuery.limit
    })
  };
};
