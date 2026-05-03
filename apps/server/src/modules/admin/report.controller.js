import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { createReport, listReports } from "./report.service.js";

export const createReportHandler = asyncHandler(async (req, res) => {
  const report = await createReport(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Report submitted",
      data: report
    })
  );
});

export const listReportsHandler = asyncHandler(async (req, res) => {
  const result = await listReports(req.validated.query || {});

  res.status(200).json(
    apiResponse({
      message: "Reports loaded",
      data: result.items,
      pagination: result.pagination
    })
  );
});
