import {
  GIG_MODERATION_STATUSES,
  GIG_STATUSES,
  PROJECT_STATUSES
} from "../../config/constants.js";
import { AUDIT_ACTIONS, LOG_CHANNELS } from "../../config/constants.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { adminRepository } from "./admin.repository.js";
import { userRepository } from "../user/user.repository.js";
import { projectRepository } from "../project/project.repository.js";
import { gigRepository } from "../gig/gig.repository.js";
import { disputeRepository } from "../dispute/dispute.repository.js";
import { paymentRepository } from "../payment/payment.repository.js";

export const getAdminDashboard = async () => {
  const [
    totalUsers,
    activeProjects,
    activeGigs,
    openDisputes,
    paymentVolume,
    newUsers
  ] = await Promise.all([
    userRepository.count({}),
    projectRepository.count({
      status: {
        $in: [
          PROJECT_STATUSES.OPEN,
          PROJECT_STATUSES.INVITING,
          PROJECT_STATUSES.HIRED,
          PROJECT_STATUSES.ACTIVE
        ]
      }
    }),
    gigRepository.count({
      status: GIG_STATUSES.ACTIVE,
      moderationStatus: GIG_MODERATION_STATUSES.APPROVED
    }),
    disputeRepository.count({ status: "open" }),
    paymentRepository.model.aggregate([
      {
        $group: {
          _id: null,
          totalVolume: { $sum: "$amount" },
          totalCommission: { $sum: "$platformCommission" }
        }
      }
    ]),
    userRepository.count({
      createdAt: {
        $gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7)
      }
    })
  ]);

  const paymentTotals = paymentVolume[0] || { totalVolume: 0, totalCommission: 0 };

  return {
    totalUsers,
    activeProjects,
    activeGigs,
    openDisputes,
    paymentVolume: paymentTotals.totalVolume,
    commissionRevenue: paymentTotals.totalCommission,
    newUsers,
    suspiciousTransactions: 0,
    moderationQueue: 0,
    systemHealth: "healthy"
  };
};

export const listSettings = () => adminRepository.list({}, { sort: "key", limit: 100, skip: 0 });

const normalizeSettingScope = (scope) =>
  scope === "admin" || scope === "super_admin" ? "user" : scope || "system";

export const updateSetting = async (adminId, payload) => {
  const existing = await adminRepository.findOne({ key: payload.key });
  const scope = normalizeSettingScope(payload.scope || existing?.scope);

  const setting = existing
    ? await adminRepository.updateById(existing._id, {
        value: payload.value,
        scope,
        updatedBy: adminId
      })
    : await adminRepository.create({
        key: payload.key,
        value: payload.value,
        scope,
        updatedBy: adminId
      });

  await recordAuditLog({
    actor: adminId,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.ADMIN,
    resourceType: "setting",
    resourceId: setting._id.toString(),
    meta: payload
  });

  return setting;
};

export const moderateResource = async (adminId, params, payload) => {
  await recordAuditLog({
    actor: adminId,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.ADMIN,
    resourceType: params.resourceType,
    resourceId: params.resourceId,
    meta: payload
  });

  return {
    resourceType: params.resourceType,
    resourceId: params.resourceId,
    action: payload.action,
    note: payload.note || null
  };
};
