import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { listAuditLogs } from "./audit-log.service.js";

export const listAuditLogsHandler = asyncHandler(async (req, res) => {
  const result = await listAuditLogs(req.query);

  res.status(200).json(
    apiResponse({
      message: "Audit logs loaded",
      data: result.items,
      pagination: result.pagination
    })
  );
});
