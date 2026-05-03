import {
  AUDIT_ACTIONS,
  GIG_MODERATION_STATUSES,
  GIG_STATUSES,
  LOG_CHANNELS,
  NOTIFICATION_TYPES,
  PAYMENT_STATUSES
} from "../../config/constants.js";
import { buildPaginationMeta, parseListQuery } from "../../utils/query.js";
import { BusinessRuleError, NotFoundError } from "../../utils/errors.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { Category } from "../category/category.model.js";
import { createContractFromGigOrder } from "../contract/contract.service.js";
import { createNotification } from "../notification/notification.service.js";
import { checkoutPayment } from "../payment/payment.service.js";
import { gigRepository } from "./gig.repository.js";

const ensureGigQuality = async (payload) => {
  const category = await Category.findOne({
    $or: [{ slug: payload.category?.toLowerCase?.() }, { name: payload.category }],
    status: "active"
  });

  if (!category) {
    throw new BusinessRuleError("Choose an active category before publishing a gig");
  }

  if (!payload.packages?.basic || !payload.packages?.standard || !payload.packages?.premium) {
    throw new BusinessRuleError("Basic, standard and premium packages are all required");
  }

  return category;
};

export const createGig = async (freelancerId, payload) => {
  const category = await ensureGigQuality(payload);
  const primaryPackage = payload.packages?.basic || payload.packages?.standard || payload.packages?.premium;

  return gigRepository.create({
    ...payload,
    freelancer: freelancerId,
    categoryRef: category._id,
    deliveryDays: primaryPackage?.deliveryDays || payload.deliveryDays || 0,
    revisions: primaryPackage?.revisions || payload.revisions || 0,
    moderationStatus: GIG_MODERATION_STATUSES.PENDING_REVIEW,
    status: GIG_STATUSES.PENDING_REVIEW
  });
};

export const listGigs = async (query) => {
  const listQuery = parseListQuery(query);
  const filter = {};
  const packageKey =
    query.packageType && ["basic", "standard", "premium"].includes(query.packageType)
      ? query.packageType
      : "basic";

  if (query.category) {
    filter.category = query.category;
  }

  if (query.freelancerId) {
    filter.freelancer = query.freelancerId;
  }

  if (query.packageType) {
    filter[`packages.${query.packageType}.price`] = { $gt: 0 };
  }

  if (query.priceMin || query.priceMax) {
    filter[`packages.${packageKey}.price`] = {
      ...(query.priceMin ? { $gte: Number(query.priceMin) } : {}),
      ...(query.priceMax ? { $lte: Number(query.priceMax) } : {})
    };
  }

  if (query.deliveryDays) {
    filter[`packages.${packageKey}.deliveryDays`] = { $lte: Number(query.deliveryDays) };
  }

  if (query.revisions) {
    filter[`packages.${packageKey}.revisions`] = { $gte: Number(query.revisions) };
  }

  if (query.ratingMin) {
    filter.ratingAverage = { $gte: Number(query.ratingMin) };
  }

  if (query.moderationStatus) {
    filter.moderationStatus = query.moderationStatus;
  }

  if (query.status) {
    filter.status = query.status;
  } else {
    filter.status = GIG_STATUSES.ACTIVE;
    filter.moderationStatus = GIG_MODERATION_STATUSES.APPROVED;
  }

  const [items, total] = await Promise.all([
    gigRepository.list(filter, listQuery, {
      searchFields: ["title", "description", "category", "skills"],
      populate: { path: "freelancer", select: "firstName lastName isVerified" }
    }),
    gigRepository.count(filter)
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

export const getGigById = async (gigId) => {
  const gig = await gigRepository.findById(gigId, {
    populate: { path: "freelancer", select: "firstName lastName isVerified" }
  });

  if (!gig) {
    throw new NotFoundError("Gig not found");
  }

  return gig;
};

export const moderateGig = async (gigId, payload) => {
  const gig = await getGigById(gigId);
  const nextStatus =
    payload.status ||
    (payload.moderationStatus === GIG_MODERATION_STATUSES.APPROVED
      ? GIG_STATUSES.ACTIVE
      : payload.moderationStatus);

  return gigRepository.updateById(gig._id, {
    moderationStatus: payload.moderationStatus,
    status: nextStatus,
    isActive: nextStatus === GIG_STATUSES.ACTIVE
  });
};

export const purchaseGig = async (clientId, gigId, payload) => {
  const gig = await getGigById(gigId);

  if (
    gig.moderationStatus !== GIG_MODERATION_STATUSES.APPROVED ||
    gig.status !== GIG_STATUSES.ACTIVE
  ) {
    throw new BusinessRuleError("This gig is not currently available for purchase");
  }

  const selectedPackage = gig.packages?.[payload.packageType];

  if (!selectedPackage?.price) {
    throw new BusinessRuleError("The selected package is not available");
  }

  const selectedExtras = (gig.extras || []).filter((extra) =>
    (payload.extraTitles || []).includes(extra.title)
  );
  const extrasTotal = selectedExtras.reduce((sum, extra) => sum + (extra.price || 0), 0);
  const totalAmount = Number((selectedPackage.price + extrasTotal).toFixed(2));

  const contract = await createContractFromGigOrder({
    clientId,
    freelancerId: gig.freelancer._id || gig.freelancer,
    gigId,
    title: gig.title,
    totalAmount,
    deliveryDays: selectedPackage.deliveryDays
  });

  const payment = await checkoutPayment(clientId, {
    contractId: contract._id.toString(),
    amount: totalAmount
  });

  await gigRepository.updateById(gigId, {
    $inc: {
      orderCount: 1
    }
  });

  await createNotification({
    user: gig.freelancer._id || gig.freelancer,
    type: NOTIFICATION_TYPES.GIG_PURCHASED,
    title: "New gig order",
    body: gig.title,
    channels: ["in_app", "email"],
    entityType: "contract",
    entityId: contract._id.toString(),
    actionLink: `/app/contracts/${contract._id}`
  });

  await recordAuditLog({
    actor: clientId,
    action: AUDIT_ACTIONS.PAYMENT_UPDATED,
    channel: LOG_CHANNELS.PAYMENT,
    resourceType: "gig",
    resourceId: gigId,
    meta: {
      stage: "purchased",
      contractId: contract._id.toString(),
      paymentStatus: PAYMENT_STATUSES.ESCROWED
    }
  });

  return {
    gig,
    package: payload.packageType,
    extras: selectedExtras,
    totalAmount,
    contract,
    payment
  };
};
