import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  getMyProfile,
  getPublicProfile,
  listPublicProfiles,
  upsertProfile
} from "./profile.service.js";

export const upsertProfileHandler = asyncHandler(async (req, res) => {
  const profile = await upsertProfile(req.user.sub, req.validated.body);

  res.status(200).json(
    apiResponse({
      message: "Profile saved",
      data: profile
    })
  );
});

export const getMyProfileHandler = asyncHandler(async (req, res) => {
  const profile = await getMyProfile(req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Profile loaded",
      data: profile
    })
  );
});

export const getPublicProfileHandler = asyncHandler(async (req, res) => {
  const profile = await getPublicProfile(req.validated.params.profileId);

  res.status(200).json(
    apiResponse({
      message: "Public profile loaded",
      data: profile
    })
  );
});

export const listPublicProfilesHandler = asyncHandler(async (req, res) => {
  const result = await listPublicProfiles(req.validated.query || {});

  res.status(200).json(
    apiResponse({
      message: "Public freelancer profiles loaded",
      data: result.items,
      pagination: result.pagination
    })
  );
});
