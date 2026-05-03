import { AUDIT_ACTIONS, LOG_CHANNELS } from "../../config/constants.js";
import { buildPaginationMeta, parseListQuery } from "../../utils/query.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { reportRepository } from "./report.repository.js";

export const createReport = async (reporterId, payload) => {
  const report = await reportRepository.create({
    reporter: reporterId,
    entityType: payload.entityType,
    entityId: payload.entityId,
    reason: payload.reason,
    description: payload.description || "",
    evidenceFiles: payload.evidenceFiles || []
  });

  await recordAuditLog({
    actor: reporterId,
    action: AUDIT_ACTIONS.ADMIN_ACTION,
    channel: LOG_CHANNELS.REQUEST,
    resourceType: "report",
    resourceId: report._id.toString(),
    meta: {
      stage: "created",
      entityType: payload.entityType,
      entityId: payload.entityId
    }
  });

  return report;
};

export const listReports = async (query = {}) => {
  const listQuery = parseListQuery(query);
  const filter = {};

  if (query.entityType) {
    filter.entityType = query.entityType;
  }

  if (query.status) {
    filter.status = query.status;
  }

  const [items, total] = await Promise.all([
    reportRepository.list(filter, listQuery, {
      populate: { path: "reporter", select: "firstName lastName email role" }
    }),
    reportRepository.count(filter)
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
