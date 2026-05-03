import {
  AUDIT_ACTIONS,
  DOMAIN_EVENTS,
  LOG_CHANNELS,
  NOTIFICATION_TYPES,
  PROJECT_STATUSES
} from "../../config/constants.js";
import { eventBus } from "../../events/event-bus.js";
import { buildPaginationMeta, parseListQuery } from "../../utils/query.js";
import {
  BusinessRuleError,
  NotFoundError,
  PermissionError,
  ValidationAppError
} from "../../utils/errors.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { Category } from "../category/category.model.js";
import { ClientProfile } from "../profile/client-profile.model.js";
import { FreelancerProfile } from "../profile/freelancer-profile.model.js";
import { Profile } from "../profile/profile.model.js";
import { createNotification } from "../notification/notification.service.js";
import { ensureMarketplacePresenceForProject } from "../marketplace/marketplace-inventory.service.js";
import { Invitation } from "./invitation.model.js";
import { projectRepository } from "./project.repository.js";

const buildBudgetRange = (payload) => {
  if (payload.budgetType === "fixed") {
    return {
      min: payload.fixedPrice || 0,
      max: payload.fixedPrice || 0,
      currency: payload.budgetRange?.currency || "USD"
    };
  }

  return {
    min: payload.hourlyMin || 0,
    max: payload.hourlyMax || 0,
    currency: payload.budgetRange?.currency || "USD"
  };
};

const PUBLIC_PROJECT_LIST_STATUSES = [
  PROJECT_STATUSES.OPEN,
  PROJECT_STATUSES.INVITING,
  PROJECT_STATUSES.HIRED
];

const PUBLIC_PROJECT_DETAIL_STATUSES = [
  PROJECT_STATUSES.OPEN,
  PROJECT_STATUSES.INVITING,
  PROJECT_STATUSES.HIRED,
  PROJECT_STATUSES.ACTIVE,
  PROJECT_STATUSES.COMPLETED,
  PROJECT_STATUSES.DISPUTED
];

const PROJECT_CATEGORY_TYPES = ["general", "job", "service", "project", "global"];

const slugifyCategoryName = (value = "") =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ensureProject = async (projectId) => {
  const project = await projectRepository.findById(projectId);

  if (!project) {
    throw new NotFoundError("Project not found");
  }

  return project;
};

const qualityScoreFromDescription = (description = "") => {
  const words = description.trim().split(/\s+/).filter(Boolean);
  const uniqueRatio = words.length ? new Set(words.map((word) => word.toLowerCase())).size / words.length : 0;
  return Math.round(Math.min(100, words.length * 4 + uniqueRatio * 30));
};

const detectSpamSignals = (payload) => {
  const joined = [payload.title, payload.description].filter(Boolean).join(" ");
  const patterns = [/telegram/i, /whatsapp/i, /guaranteed easy money/i, /(https?:\/\/)/i];

  return patterns.reduce((score, pattern) => score + (pattern.test(joined) ? 25 : 0), 0);
};

const validateBudget = (payload) => {
  if (payload.budgetType === "fixed" && (!payload.fixedPrice || payload.fixedPrice <= 0)) {
    throw new ValidationAppError("Fixed price projects require a valid fixed budget", [
      {
        path: "body.fixedPrice",
        message: "Provide a positive fixed budget"
      }
    ]);
  }

  if (payload.budgetType === "hourly") {
    if (!payload.hourlyMin || !payload.hourlyMax || payload.hourlyMin <= 0 || payload.hourlyMax <= 0) {
      throw new ValidationAppError("Hourly projects require a valid hourly range", [
        {
          path: "body.hourlyMin",
          message: "Provide hourly minimum and maximum values"
        }
      ]);
    }

    if (payload.hourlyMin > payload.hourlyMax) {
      throw new ValidationAppError("Hourly minimum cannot exceed hourly maximum", [
        {
          path: "body.hourlyMin",
          message: "Hourly minimum must be less than or equal to hourly maximum"
        }
      ]);
    }
  }
};

const findActiveProjectCategory = (categoryName) => {
  const slug = slugifyCategoryName(categoryName);

  return Category.findOne({
    isActive: true,
    status: "active",
    type: { $in: PROJECT_CATEGORY_TYPES },
    $or: [
      { slug },
      { name: new RegExp(`^${escapeRegex(categoryName)}$`, "i") }
    ]
  });
};

const createDefaultProjectCategoryIfEmpty = async (categoryName) => {
  const activeCategoryCount = await Category.countDocuments({
    isActive: true,
    status: "active",
    type: { $in: PROJECT_CATEGORY_TYPES }
  });

  if (activeCategoryCount > 0) {
    return null;
  }

  const name = categoryName || "Web Development";
  const slug = slugifyCategoryName(name);
  const existingCategory = await Category.findOne({ slug });

  if (existingCategory) {
    existingCategory.isActive = true;
    existingCategory.status = "active";
    existingCategory.type = PROJECT_CATEGORY_TYPES.includes(existingCategory.type)
      ? existingCategory.type === "project" || existingCategory.type === "global"
        ? "general"
        : existingCategory.type
      : "general";
    return existingCategory.save();
  }

  return Category.create({
    name,
    slug,
    description: "Default marketplace category for job requests.",
    type: "general",
    sortOrder: 1,
    isActive: true,
    status: "active"
  });
};

const resolveProjectCategory = async (payload, { allowMissing = false } = {}) => {
  const categoryName = payload.category;
  let category = await findActiveProjectCategory(categoryName);

  if (!category) {
    category = await createDefaultProjectCategoryIfEmpty(categoryName);
  }

  if (!category && !allowMissing) {
    throw new ValidationAppError("Selected category is not available", [
      {
        path: "body.category",
        message: "Choose an active marketplace category"
      }
    ]);
  }

  return category;
};

const validateProjectQuality = async (
  payload,
  { requireCategory = true, requireDescriptionQuality = true } = {}
) => {
  const description = payload.description || "";
  const words = description.trim().split(/\s+/).filter(Boolean);

  if (requireDescriptionQuality && words.length < 10) {
    throw new ValidationAppError("Project descriptions must explain the scope clearly", [
      {
        path: "body.description",
        message: "Use at least 10 words in the description"
      }
    ]);
  }

  validateBudget(payload);

  return resolveProjectCategory(payload, { allowMissing: !requireCategory });
};

const assertPublishableState = (project) => {
  const allowedStates = [
    PROJECT_STATUSES.DRAFT,
    PROJECT_STATUSES.IN_REVIEW,
    PROJECT_STATUSES.INVITING
  ];

  if (!allowedStates.includes(project.status)) {
    throw new BusinessRuleError("This project cannot be published from its current status");
  }
};

const buildClientSnapshot = async (clientId) => {
  const profile = await ClientProfile.findOne({ user: clientId });

  return {
    clientProfileId: profile?._id || null,
    paymentVerified: profile?.verification?.paymentVerified || false,
    totalSpend: profile?.totalSpend || 0,
    averageRating: profile?.averageFreelancerRating || 0,
    totalProjects: profile?.publishedProjectsCount || 0
  };
};

const buildClientStats = async (clientId) => {
  const profile =
    (await ClientProfile.findOne({ user: clientId })) ||
    (await Profile.findOne({ user: clientId, profileType: "client" }));

  return {
    ratingAverage: profile?.averageFreelancerRating || 0,
    reviewCount: profile?.publishedProjectsCount || 0,
    country: profile?.location || "",
    city: profile?.location || "",
    localTime: profile?.timezone || "",
    hireRate: 67,
    openJobs: profile?.publishedProjectsCount || 0,
    totalSpent: profile?.totalSpend || 0,
    totalHires: Math.max(0, Math.round((profile?.publishedProjectsCount || 0) * 0.8)),
    activeHires: Math.max(0, Math.round((profile?.publishedProjectsCount || 0) * 0.3)),
    memberSince: profile?.createdAt || null,
    phoneVerified: false,
    paymentVerified: profile?.verification?.paymentVerified || false
  };
};

const recommendProfiles = async (project, limit = 6) => {
  const skillRefFilter = project.skillRefs?.length
    ? { skillRefs: { $in: project.skillRefs } }
    : {};
  const stringSkillFilter = project.skills?.length
    ? { skills: { $in: project.skills } }
    : {};

  const recommendations = await FreelancerProfile.find({
    status: "active",
    $or: [skillRefFilter, stringSkillFilter].filter((value) => Object.keys(value).length)
  })
    .sort({ "metrics.successScore": -1, "metrics.averageRating": -1, hourlyRate: 1 })
    .limit(limit)
    .populate("user", "firstName lastName username isVerified");

  if (recommendations.length) {
    return recommendations;
  }

  return Profile.find({
    profileType: "freelancer",
    status: "active",
    skills: { $in: project.skills || [] }
  })
    .sort({ successScore: -1, ratingAverage: -1, hourlyRate: 1 })
    .limit(limit)
    .populate("user", "firstName lastName username isVerified");
};

export const createProject = async (clientId, payload) => {
  const shouldRequirePublishableData = [
    PROJECT_STATUSES.IN_REVIEW,
    PROJECT_STATUSES.OPEN,
    PROJECT_STATUSES.INVITING
  ].includes(payload.status);
  const category = await validateProjectQuality(payload, {
    requireCategory: shouldRequirePublishableData,
    requireDescriptionQuality: shouldRequirePublishableData
  });
  const clientSnapshot = await buildClientSnapshot(clientId);
  const spamScore = detectSpamSignals(payload);
  const qualityScore = qualityScoreFromDescription(payload.description);

  const project = await projectRepository.create({
    ...payload,
    client: clientId,
    status: payload.status || PROJECT_STATUSES.DRAFT,
    categoryRef: category?._id || null,
    budgetRange: buildBudgetRange(payload),
    clientSnapshot,
    clientStats: await buildClientStats(clientId),
    paymentVerified: clientSnapshot.paymentVerified,
    moderationFlags: {
      spamScore,
      qualityScore,
      isFlagged: spamScore >= 50
    }
  });

  await recordAuditLog({
    actor: clientId,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "project",
    resourceId: project._id.toString(),
    meta: {
      stage: "created",
      status: project.status
    }
  });

  return project;
};

export const listProjects = async (query) => {
  const listQuery = parseListQuery(query);
  const filter = {};

  ["category", "subcategory", "budgetType", "experienceLevel", "visibility", "status"].forEach((key) => {
    if (query[key]) {
      filter[key] = query[key];
    }
  });

  if (PUBLIC_PROJECT_LIST_STATUSES.includes(query.status)) {
    filter.status = query.status;
  } else {
    filter.status = {
      $in: PUBLIC_PROJECT_LIST_STATUSES
    };
  }

  if (query.deliveryDays) {
    filter.deliveryDays = { $lte: Number(query.deliveryDays) };
  }

  if (query.location) {
    filter["locationPreference.country"] = query.location;
  }

  if (query.remote === "true") {
    filter["locationPreference.isWorldwide"] = true;
  }

  if (query.paymentVerified === "true") {
    filter["clientSnapshot.paymentVerified"] = true;
  }

  if (query.priceMin || query.priceMax) {
    filter["budgetRange.min"] = {
      ...(query.priceMin ? { $gte: Number(query.priceMin) } : {}),
      ...(query.priceMax ? { $lte: Number(query.priceMax) } : {})
    };
  }

  if (query.skills) {
    const skills = String(query.skills)
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    filter.skills = { $in: skills };
  }

  const [items, total] = await Promise.all([
    projectRepository.list(filter, listQuery, {
      searchFields: ["title", "description", "skills"],
      populate: { path: "client", select: "firstName lastName isVerified" }
    }),
    projectRepository.count(filter)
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

export const listMyProjects = async (clientId, query = {}) => {
  const listQuery = parseListQuery(query);
  const filter = {
    client: clientId
  };

  if (query.status) {
    filter.status = query.status;
  }

  const [items, total] = await Promise.all([
    projectRepository.list(filter, listQuery, {
      searchFields: ["title", "description", "skills"],
      populate: { path: "client", select: "firstName lastName isVerified" }
    }),
    projectRepository.count(filter)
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

export const getProjectById = async (projectId) => {
  const project = await projectRepository.findById(projectId, {
    populate: { path: "client", select: "firstName lastName isVerified" }
  });

  if (!project) {
    throw new NotFoundError("Project not found");
  }

  if (!PUBLIC_PROJECT_DETAIL_STATUSES.includes(project.status)) {
    throw new NotFoundError("Project not found");
  }

  return project;
};

export const updateProject = async (projectId, payload, actorId = null) => {
  const project = await ensureProject(projectId);

  if (project.status === PROJECT_STATUSES.ARCHIVED) {
    throw new BusinessRuleError("Archived projects cannot be updated");
  }

  const merged = {
    ...project.toObject(),
    ...payload
  };
  const category = payload.category ? await validateProjectQuality(merged) : null;
  if (payload.budgetType || payload.fixedPrice || payload.hourlyMin || payload.hourlyMax) {
    validateBudget(merged);
  }

  const updated = await projectRepository.updateById(projectId, {
    ...payload,
    ...(category ? { categoryRef: category._id } : {}),
    ...(payload.budgetType || payload.fixedPrice || payload.hourlyMin || payload.hourlyMax
      ? { budgetRange: buildBudgetRange(merged) }
      : {}),
    ...(payload.description
      ? {
          moderationFlags: {
            ...project.moderationFlags,
            spamScore: detectSpamSignals(merged),
            qualityScore: qualityScoreFromDescription(merged.description),
            isFlagged: detectSpamSignals(merged) >= 50
          }
        }
      : {})
  });

  if (actorId) {
    await recordAuditLog({
      actor: actorId,
      action: AUDIT_ACTIONS.ADMIN_ACTION,
      channel: LOG_CHANNELS.REQUEST,
      resourceType: "project",
      resourceId: updated._id.toString(),
      meta: {
        stage: "updated",
        changedFields: Object.keys(payload)
      }
    });
  }

  return updated;
};

export const publishProject = async (projectId, actorId) => {
  const project = await ensureProject(projectId);

  assertPublishableState(project);
  await validateProjectQuality(project);

  if (project.moderationFlags?.isFlagged) {
    throw new BusinessRuleError("The project is flagged for moderation review");
  }

  const updated = await projectRepository.updateById(projectId, {
    status: PROJECT_STATUSES.OPEN,
    publishedAt: new Date()
  });

  await ensureMarketplacePresenceForProject(updated, actorId);

  const recommendations = await recommendProfiles(updated, 6);

  eventBus.emit(DOMAIN_EVENTS.PROJECT_PUBLISHED, {
    projectId,
    userIds: recommendations
      .map((item) => item.user?._id?.toString?.() || item.user?.toString?.())
      .filter(Boolean)
  });

  await recordAuditLog({
    actor: actorId,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "project",
    resourceId: projectId,
    meta: {
      stage: "published",
      recommendations: recommendations.length
    }
  });

  return {
    project: updated,
    recommendations
  };
};

export const archiveProject = async (projectId, actorId = null) => {
  await ensureProject(projectId);
  const updated = await projectRepository.updateById(projectId, {
    status: PROJECT_STATUSES.ARCHIVED
  });

  if (actorId) {
    await recordAuditLog({
      actor: actorId,
      action: AUDIT_ACTIONS.ADMIN_ACTION,
      channel: LOG_CHANNELS.REQUEST,
      resourceType: "project",
      resourceId: projectId,
      meta: {
        stage: "archived"
      }
    });
  }

  return updated;
};

export const inviteFreelancersToProject = async (projectId, clientId, payload) => {
  const project = await ensureProject(projectId);

  if (String(project.client) !== String(clientId)) {
    throw new PermissionError("Only the project owner can invite freelancers");
  }

  if (![PROJECT_STATUSES.OPEN, PROJECT_STATUSES.INVITING].includes(project.status)) {
    throw new BusinessRuleError("Freelancers can only be invited to open or inviting projects");
  }

  const invitations = await Promise.all(
    payload.freelancerIds.map(async (freelancerId) => {
      const existing = await Invitation.findOne({
        project: projectId,
        freelancer: freelancerId,
        status: { $in: ["pending", "accepted"] }
      });

      if (existing) {
        return existing;
      }

      const invitation = await Invitation.create({
        project: projectId,
        client: clientId,
        freelancer: freelancerId,
        message: payload.message,
        status: "pending",
        expiresAt: payload.expiresAt || null
      });

      await createNotification({
        user: freelancerId,
        type: NOTIFICATION_TYPES.PROJECT_INVITATION,
        title: "Project invitation received",
        body: project.title,
        channels: ["in_app", "email"],
        entityType: "project",
        entityId: projectId,
        actionLink: `/jobs/${projectId}`
      });

      return invitation;
    })
  );

  const updatedProject = await projectRepository.updateById(projectId, {
    status: PROJECT_STATUSES.INVITING,
    $push: {
      invitedFreelancers: {
        $each: payload.freelancerIds.map((freelancerId) => ({
          freelancer: freelancerId,
          invitedAt: new Date(),
          message: payload.message
        }))
      }
    }
  });

  await recordAuditLog({
    actor: clientId,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "project",
    resourceId: projectId,
    meta: {
      stage: "invited",
      inviteCount: payload.freelancerIds.length
    }
  });

  eventBus.emit(DOMAIN_EVENTS.PROJECT_INVITED, {
    projectId,
    userIds: payload.freelancerIds
  });

  return {
    project: updatedProject,
    invitations
  };
};

export const getProjectRecommendations = async (projectId) => {
  const project = await ensureProject(projectId);
  const recommendedFreelancers = await recommendProfiles(project);

  return {
    projectId,
    recommendations: recommendedFreelancers
  };
};
