import {
  ACTIVITY_TYPES,
  GIG_MODERATION_STATUSES,
  GIG_STATUSES,
  PROJECT_STATUSES
} from "../../config/constants.js";
import { buildPaginationMeta, parseListQuery } from "../../utils/query.js";
import { ActivityLog } from "../user/activity-log.model.js";
import { gigRepository } from "../gig/gig.repository.js";
import { FreelancerProfile } from "../profile/freelancer-profile.model.js";
import { SavedItem } from "./saved-item.model.js";
import { SearchHistory } from "./search-history.model.js";
import { projectRepository } from "../project/project.repository.js";

const toSkillsArray = (skills) =>
  String(skills || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const recordSearchHistory = async (userId, searchType, query, resultCount) => {
  if (!userId) {
    return null;
  }

  return SearchHistory.create({
    user: userId,
    searchType,
    query: query.search || "",
    filters: query,
    resultCount,
    status: "recorded"
  });
};

export const searchProjects = async (query, userId = null) => {
  const listQuery = parseListQuery(query);
  const filter = {
    status: {
      $in: [PROJECT_STATUSES.OPEN, PROJECT_STATUSES.INVITING, PROJECT_STATUSES.HIRED]
    }
  };

  if (query.category) filter.category = query.category;
  if (query.budgetType) filter.budgetType = query.budgetType;
  if (query.experienceLevel) filter.experienceLevel = query.experienceLevel;
  if (query.deliveryDays) filter.deliveryDays = { $lte: query.deliveryDays };
  if (query.skills) filter.skills = { $in: toSkillsArray(query.skills) };
  if (query.priceMin || query.priceMax) {
    filter.fixedPrice = {
      ...(query.priceMin ? { $gte: query.priceMin } : {}),
      ...(query.priceMax ? { $lte: query.priceMax } : {})
    };
  }
  if (query.location) filter["locationPreference.country"] = query.location;
  if (query.verifiedClient === "true") filter["clientSnapshot.paymentVerified"] = true;
  if (query.proposalCount) filter.proposalCount = { $lte: query.proposalCount };
  if (query.publishedAfter) filter.publishedAt = { $gte: new Date(query.publishedAfter) };

  const [items, total] = await Promise.all([
    projectRepository.list(filter, listQuery, {
      searchFields: ["title", "description", "skills"],
      populate: { path: "client", select: "firstName lastName isVerified" }
    }),
    projectRepository.count(filter)
  ]);

  await recordSearchHistory(userId, "project", query, total);

  return {
    items,
    pagination: buildPaginationMeta({
      total,
      page: listQuery.page,
      limit: listQuery.limit
    })
  };
};

export const searchFreelancers = async (query, userId = null) => {
  const listQuery = parseListQuery(query);
  const filter = {
    status: "active"
  };

  if (query.location) filter.location = query.location;
  if (query.availabilityStatus) filter.availabilityStatus = query.availabilityStatus;
  if (query.skills) filter.skills = { $in: toSkillsArray(query.skills) };
  if (query.priceMin || query.priceMax) {
    filter.hourlyRate = {
      ...(query.priceMin ? { $gte: query.priceMin } : {}),
      ...(query.priceMax ? { $lte: query.priceMax } : {})
    };
  }
  if (query.experienceLevel) filter.experienceLevel = query.experienceLevel;
  if (query.ratingMin) filter["metrics.averageRating"] = { $gte: query.ratingMin };
  if (query.completedJobsMin) filter["metrics.completedJobs"] = { $gte: query.completedJobsMin };
  if (query.language) filter["languages.name"] = query.language;

  const [items, total] = await Promise.all([
    FreelancerProfile.find(filter)
      .sort(listQuery.sort)
      .skip(listQuery.skip)
      .limit(listQuery.limit)
      .populate("user", "firstName lastName username isVerified"),
    FreelancerProfile.countDocuments(filter)
  ]);

  await recordSearchHistory(userId, "freelancer", query, total);

  return {
    items,
    pagination: buildPaginationMeta({
      total,
      page: listQuery.page,
      limit: listQuery.limit
    })
  };
};

export const searchGigs = async (query, userId = null) => {
  const listQuery = parseListQuery(query);
  const filter = {
    status: GIG_STATUSES.ACTIVE,
    moderationStatus: GIG_MODERATION_STATUSES.APPROVED
  };

  if (query.category) filter.category = query.category;
  if (query.packageType) {
    filter[`packages.${query.packageType}.price`] = { $gt: 0 };
  }
  if (query.priceMin || query.priceMax) {
    filter["packages.basic.price"] = {
      ...(query.priceMin ? { $gte: query.priceMin } : {}),
      ...(query.priceMax ? { $lte: query.priceMax } : {})
    };
  }
  if (query.deliveryDays) filter.deliveryDays = { $lte: query.deliveryDays };
  if (query.revisions) filter.revisions = { $gte: query.revisions };
  if (query.ratingMin) filter.ratingAverage = { $gte: query.ratingMin };

  const [items, total] = await Promise.all([
    gigRepository.list(filter, listQuery, {
      searchFields: ["title", "description", "category", "skills"],
      populate: { path: "freelancer", select: "firstName lastName username isVerified" }
    }),
    gigRepository.count(filter)
  ]);

  await recordSearchHistory(userId, "gig", query, total);

  return {
    items,
    pagination: buildPaginationMeta({
      total,
      page: listQuery.page,
      limit: listQuery.limit
    })
  };
};

export const listSavedItems = async (userId) =>
  SavedItem.find({ user: userId, status: "active" }).sort({ createdAt: -1 });

export const saveItem = async (userId, payload) =>
  SavedItem.findOneAndUpdate(
    {
      user: userId,
      itemType: payload.itemType,
      entityId: payload.entityId
    },
    {
      user: userId,
      itemType: payload.itemType,
      entityId: payload.entityId,
      status: "active"
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true
    }
  );

export const removeSavedItem = async (userId, params) =>
  SavedItem.findOneAndUpdate(
    {
      user: userId,
      itemType: params.itemType,
      entityId: params.entityId
    },
    {
      status: "archived",
      isDeleted: true
    },
    {
      new: true
    }
  );

export const trackRecentView = async (userId, payload) => {
  const activityTypeMap = {
    project: ACTIVITY_TYPES.PROJECT_VIEW,
    gig: ACTIVITY_TYPES.GIG_VIEW,
    freelancer: ACTIVITY_TYPES.SEARCH
  };

  const history = await SearchHistory.create({
    user: userId,
    searchType: payload.searchType,
    query: payload.query || "",
    filters: payload.filters || {},
    interactedEntityIds: [payload.entityId],
    status: "recorded"
  });

  await ActivityLog.create({
    user: userId,
    activityType: activityTypeMap[payload.searchType] || ACTIVITY_TYPES.SEARCH,
    entityType: payload.searchType,
    entityId: payload.entityId,
    status: "recorded"
  });

  if (payload.searchType === "project") {
    const project = await projectRepository.findById(payload.entityId);

    if (project) {
      const projectUpdate = {
        $inc: {
          viewCount: 1
        }
      };

      if (String(project.client) === String(userId)) {
        projectUpdate.$set = {
          "activity.lastViewedByClientAt": new Date()
        };
      }

      await projectRepository.updateById(payload.entityId, projectUpdate);
    }
  }

  return history;
};

export const listRecentViews = async (userId) =>
  SearchHistory.find({ user: userId, status: "recorded" })
    .sort({ createdAt: -1 })
    .limit(25);
