import {
  GIG_MODERATION_STATUSES,
  GIG_STATUSES,
  PROFILE_TYPES,
  PROJECT_STATUSES
} from "../../config/constants.js";
import { Gig } from "../gig/gig.model.js";
import { Profile } from "../profile/profile.model.js";
import { Project } from "../project/project.model.js";

const SYNC_SOURCE = "project_publish";

const getId = (value) => value?._id || value;

const getProjectPrice = (project) => {
  const amount =
    project.fixedPrice ||
    project.budgetRange?.min ||
    project.budgetRange?.max ||
    project.hourlyMax ||
    project.hourlyMin ||
    100;

  return Math.max(Number(amount) || 100, 25);
};

const buildPackageSet = (project) => {
  const basePrice = getProjectPrice(project);
  const deliveryDays = Math.max(Number(project.deliveryDays) || 7, 1);

  return {
    basic: {
      name: "Basic",
      packageType: "basic",
      description: "Starter delivery based on this published marketplace request.",
      price: basePrice,
      deliveryDays,
      revisions: 1,
      featureList: (project.deliverables || project.requirements || []).slice(0, 4)
    },
    standard: {
      name: "Standard",
      packageType: "standard",
      description: "Expanded delivery with extra polish and implementation support.",
      price: Math.round(basePrice * 1.5),
      deliveryDays: deliveryDays + 3,
      revisions: 2,
      featureList: (project.deliverables || project.requirements || []).slice(0, 6)
    },
    premium: {
      name: "Premium",
      packageType: "premium",
      description: "Full-service delivery with deeper QA and handoff support.",
      price: Math.round(basePrice * 2),
      deliveryDays: deliveryDays + 7,
      revisions: 3,
      featureList: (project.deliverables || project.requirements || []).slice(0, 8)
    }
  };
};

export async function ensureMarketplacePresenceForProject(project, actorId = null) {
  const ownerId = getId(project.client) || actorId;

  if (!ownerId) {
    return null;
  }

  await Profile.findOneAndUpdate(
    { user: ownerId },
    {
      $setOnInsert: {
        user: ownerId,
        profileType: PROFILE_TYPES.FREELANCER,
        title: "Marketplace specialist",
        headline: "Available for custom job requests and service work",
        bio: "This public profile was created from real marketplace activity so cards can render immediately while the full profile is completed.",
        location: project.locationPreference?.country || "",
        hourlyRate: project.hourlyMax || project.hourlyMin || 50,
        ratingAverage: project.clientStats?.ratingAverage || 0,
        completedJobs: project.clientStats?.totalHires || 0,
        createdBy: actorId || ownerId,
        metadata: {
          source: SYNC_SOURCE,
          projectId: project._id?.toString()
        }
      },
      $set: {
        skills: project.skills || [],
        status: "active",
        updatedBy: actorId || ownerId
      }
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  const packageSet = buildPackageSet(project);
  const gigPayload = {
    freelancer: ownerId,
    title: project.title,
    description: project.description,
    category: project.category,
    categoryRef: project.categoryRef || null,
    skills: project.skills || [],
    packages: packageSet,
    deliveryDays: packageSet.basic.deliveryDays,
    revisions: packageSet.basic.revisions,
    moderationStatus: GIG_MODERATION_STATUSES.APPROVED,
    status: GIG_STATUSES.ACTIVE,
    isActive: true,
    createdBy: actorId || ownerId,
    updatedBy: actorId || ownerId,
    metadata: {
      source: SYNC_SOURCE,
      projectId: project._id?.toString()
    }
  };

  return Gig.findOneAndUpdate(
    {
      "metadata.source": SYNC_SOURCE,
      "metadata.projectId": project._id?.toString()
    },
    { $set: gigPayload },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}

export async function backfillMarketplacePresenceFromProjects(limit = 50) {
  const projects = await Project.find({
    status: {
      $in: [
        PROJECT_STATUSES.OPEN,
        PROJECT_STATUSES.INVITING,
        PROJECT_STATUSES.HIRED,
        PROJECT_STATUSES.ACTIVE
      ]
    },
    isDeleted: false
  })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(limit);

  const results = await Promise.allSettled(
    projects.map((project) => ensureMarketplacePresenceForProject(project, getId(project.client)))
  );

  return {
    scanned: projects.length,
    synced: results.filter((result) => result.status === "fulfilled").length
  };
}
