import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  getAdminDashboard,
  listSettings,
  moderateResource,
  updateSetting
} from "./admin.service.js";

export const adminDashboardHandler = asyncHandler(async (req, res) => {
  const data = await getAdminDashboard();

  res.status(200).json(
    apiResponse({
      message: "Admin dashboard loaded",
      data
    })
  );
});

export const listSettingsHandler = asyncHandler(async (req, res) => {
  const items = await listSettings();

  res.status(200).json(
    apiResponse({
      message: "Platform settings loaded",
      data: items
    })
  );
});

export const updateSettingHandler = asyncHandler(async (req, res) => {
  const setting = await updateSetting(req.user.sub, req.validated.body);

  res.status(200).json(
    apiResponse({
      message: "Platform setting saved",
      data: setting
    })
  );
});

export const moderateResourceHandler = asyncHandler(async (req, res) => {
  const result = await moderateResource(
    req.user.sub,
    req.validated.params,
    req.validated.body
  );

  res.status(200).json(
    apiResponse({
      message: "Moderation action recorded",
      data: result
    })
  );
});
