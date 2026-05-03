import { buildPaginationMeta, parseListQuery } from "../../utils/query.js";
import { auditLogRepository } from "./audit-log.repository.js";

export const recordAuditLog = async (payload, options = {}) =>
  auditLogRepository.create(payload, options);

export const listAuditLogs = async (query) => {
  const listQuery = parseListQuery(query);
  const filter = {};

  if (query.action) {
    filter.action = query.action;
  }

  const [items, total] = await Promise.all([
    auditLogRepository.list(filter, listQuery),
    auditLogRepository.count(filter)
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
