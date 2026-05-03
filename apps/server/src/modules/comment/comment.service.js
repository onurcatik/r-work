import {
  AUDIT_ACTIONS,
  COMMENT_ENTITY_TYPES,
  COMMENT_STATUSES,
  LOG_CHANNELS,
  NOTIFICATION_TYPES
} from "../../config/constants.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { Category } from "../category/category.model.js";
import { Gig } from "../gig/gig.model.js";
import { createNotification } from "../notification/notification.service.js";
import { Profile } from "../profile/profile.model.js";
import { NotFoundError, PermissionError, ValidationAppError } from "../../utils/errors.js";
import { commentRepository } from "./comment.repository.js";

const publicCommentFilter = {
  status: COMMENT_STATUSES.PUBLISHED,
  isVisible: true
};

const toId = (value) => value?._id?.toString?.() || value?.toString?.() || "";

const buildCommentQuery = (filter) =>
  commentRepository.list(
    {
      ...filter,
      ...publicCommentFilter
    },
    {
      sort: "-createdAt",
      limit: 100,
      skip: 0
    },
    {
      populate: [
        { path: "author", select: "firstName lastName username isVerified" },
        { path: "parentComment", select: "body author createdAt" }
      ]
    }
  );

const resolveTarget = async (entityType, entityId) => {
  if (entityType === COMMENT_ENTITY_TYPES.GIG) {
    const gig = await Gig.findOne({
      _id: entityId,
      isDeleted: false
    }).select("title freelancer");

    if (!gig) {
      throw new NotFoundError("Gig not found");
    }

    return {
      target: gig,
      ownerId: toId(gig.freelancer),
      label: gig.title
    };
  }

  if (entityType === COMMENT_ENTITY_TYPES.FREELANCER) {
    const profile =
      (await Profile.findOne({
        _id: entityId,
        isDeleted: false
      }).select("title headline user")) ||
      (await Profile.findOne({
        user: entityId,
        isDeleted: false
      }).select("title headline user"));

    if (!profile) {
      throw new NotFoundError("Freelancer profile not found");
    }

    return {
      target: profile,
      ownerId: toId(profile.user),
      label: profile.title || profile.headline || "Freelancer profile"
    };
  }

  if (entityType === COMMENT_ENTITY_TYPES.CATEGORY) {
    const category = await Category.findOne({
      _id: entityId,
      isDeleted: false
    }).select("name createdBy");

    if (!category) {
      throw new NotFoundError("Category not found");
    }

    return {
      target: category,
      ownerId: toId(category.createdBy),
      label: category.name
    };
  }

  throw new ValidationAppError("Unsupported comment entity type", [
    {
      path: "body.entityType",
      message: "Use gig, freelancer or category"
    }
  ]);
};

const ensureParentComment = async ({ parentComment, entityType, entityId }) => {
  if (!parentComment) {
    return null;
  }

  const parent = await commentRepository.findOne({
    _id: parentComment,
    entityType,
    entityId,
    ...publicCommentFilter
  });

  if (!parent) {
    throw new ValidationAppError("Parent comment not found", [
      {
        path: "body.parentComment",
        message: "Choose a visible comment from the same entity"
      }
    ]);
  }

  return parent;
};

const canModerate = (actor = {}) =>
  ["admin", "super_admin"].includes(actor.originalRole || actor.role);

const ensureCommentAccess = (comment, actor, action = "manage") => {
  const actorId = actor?.sub || actor?.id;

  if (toId(comment.author) === String(actorId) || canModerate(actor)) {
    return;
  }

  throw new PermissionError(`You can only ${action} your own comments`);
};

export const listCommentsForEntity = (entityType, entityId) =>
  buildCommentQuery({
    entityType,
    entityId
  });

export const createComment = async (actor, payload) => {
  const { ownerId, label } = await resolveTarget(payload.entityType, payload.entityId);
  await ensureParentComment(payload);

  const comment = await commentRepository.create({
    author: actor.sub,
    entityType: payload.entityType,
    entityId: payload.entityId,
    body: payload.body.trim(),
    parentComment: payload.parentComment || null,
    metadata: payload.metadata || {},
    createdBy: actor.sub,
    updatedBy: actor.sub
  });

  await recordAuditLog({
    actor: actor.sub,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "comment",
    resourceId: comment._id.toString(),
    meta: {
      action: "comment.created",
      entityType: payload.entityType,
      entityId: payload.entityId
    }
  });

  if (ownerId && ownerId !== String(actor.sub)) {
    await createNotification({
      user: ownerId,
      type: NOTIFICATION_TYPES.SYSTEM_ALERT,
      title: "New comment received",
      body: `A new comment was added to ${label}.`,
      channels: ["in_app"],
      entityType: "comment",
      entityId: comment._id.toString()
    });
  }

  return commentRepository.findById(comment._id, {
    populate: [
      { path: "author", select: "firstName lastName username isVerified" },
      { path: "parentComment", select: "body author createdAt" }
    ]
  });
};

export const updateComment = async (actor, commentId, payload) => {
  const comment = await commentRepository.findById(commentId);

  if (!comment) {
    throw new NotFoundError("Comment not found");
  }

  ensureCommentAccess(comment, actor, "update");

  const update = {
    updatedBy: actor.sub
  };

  if (payload.body !== undefined) {
    update.body = payload.body.trim();
  }

  if (payload.metadata !== undefined) {
    update.metadata = payload.metadata;
  }

  if (payload.isVisible !== undefined) {
    update.isVisible = payload.isVisible;
    update.status = payload.isVisible ? COMMENT_STATUSES.PUBLISHED : COMMENT_STATUSES.HIDDEN;
  }

  const updated = await commentRepository.updateById(commentId, update);

  await recordAuditLog({
    actor: actor.sub,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "comment",
    resourceId: commentId,
    meta: {
      action: "comment.updated",
      fields: Object.keys(payload)
    }
  });

  return commentRepository.findById(updated._id, {
    populate: { path: "author", select: "firstName lastName username isVerified" }
  });
};

export const archiveComment = async (actor, commentId) => {
  const comment = await commentRepository.findById(commentId);

  if (!comment) {
    throw new NotFoundError("Comment not found");
  }

  ensureCommentAccess(comment, actor, "delete");

  const updated = await commentRepository.updateById(commentId, {
    isVisible: false,
    isDeleted: true,
    deletedBy: actor.sub,
    updatedBy: actor.sub,
    status: COMMENT_STATUSES.ARCHIVED
  });

  await recordAuditLog({
    actor: actor.sub,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "comment",
    resourceId: commentId,
    meta: {
      action: "comment.archived",
      entityType: comment.entityType,
      entityId: toId(comment.entityId)
    }
  });

  return updated;
};
