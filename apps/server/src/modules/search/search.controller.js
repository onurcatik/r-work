import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  listRecentViews,
  listSavedItems,
  removeSavedItem,
  saveItem,
  searchFreelancers,
  searchGigs,
  searchProjects,
  trackRecentView
} from "./search.service.js";

export const searchProjectsHandler = asyncHandler(async (req, res) => {
  const data = await searchProjects(req.validated.query || {}, req.user?.sub || null);

  res.status(200).json(
    apiResponse({
      message: "Project search complete",
      data
    })
  );
});

export const searchFreelancersHandler = asyncHandler(async (req, res) => {
  const data = await searchFreelancers(req.validated.query || {}, req.user?.sub || null);

  res.status(200).json(
    apiResponse({
      message: "Freelancer search complete",
      data
    })
  );
});

export const searchGigsHandler = asyncHandler(async (req, res) => {
  const data = await searchGigs(req.validated.query || {}, req.user?.sub || null);

  res.status(200).json(
    apiResponse({
      message: "Gig search complete",
      data
    })
  );
});

export const listSavedItemsHandler = asyncHandler(async (req, res) => {
  const data = await listSavedItems(req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Saved items loaded",
      data
    })
  );
});

export const saveItemHandler = asyncHandler(async (req, res) => {
  const data = await saveItem(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Item saved",
      data
    })
  );
});

export const removeSavedItemHandler = asyncHandler(async (req, res) => {
  const data = await removeSavedItem(req.user.sub, req.validated.params);

  res.status(200).json(
    apiResponse({
      message: "Saved item removed",
      data
    })
  );
});

export const trackRecentViewHandler = asyncHandler(async (req, res) => {
  const data = await trackRecentView(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Recent view recorded",
      data
    })
  );
});

export const listRecentViewsHandler = asyncHandler(async (req, res) => {
  const data = await listRecentViews(req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Recent views loaded",
      data
    })
  );
});
