import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  archiveProject,
  createProject,
  getProjectById,
  getProjectRecommendations,
  inviteFreelancersToProject,
  listProjects,
  listMyProjects,
  publishProject,
  updateProject
} from "./project.service.js";

export const createProjectHandler = asyncHandler(async (req, res) => {
  const project = await createProject(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Project created",
      data: project
    })
  );
});

export const listProjectsHandler = asyncHandler(async (req, res) => {
  const result = await listProjects(req.validated.query || {});

  res.status(200).json(
    apiResponse({
      message: "Projects loaded",
      data: result.items,
      pagination: result.pagination
    })
  );
});

export const listMyProjectsHandler = asyncHandler(async (req, res) => {
  const result = await listMyProjects(req.user.sub, req.validated.query || {});

  res.status(200).json(
    apiResponse({
      message: "Your projects loaded",
      data: result.items,
      pagination: result.pagination
    })
  );
});

export const getProjectHandler = asyncHandler(async (req, res) => {
  const project = await getProjectById(req.validated.params.projectId);

  res.status(200).json(
    apiResponse({
      message: "Project loaded",
      data: project
    })
  );
});

export const updateProjectHandler = asyncHandler(async (req, res) => {
  const project = await updateProject(
    req.validated.params.projectId,
    req.validated.body,
    req.user.sub
  );

  res.status(200).json(
    apiResponse({
      message: "Project updated",
      data: project
    })
  );
});

export const publishProjectHandler = asyncHandler(async (req, res) => {
  const project = await publishProject(req.validated.params.projectId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Project published",
      data: project
    })
  );
});

export const archiveProjectHandler = asyncHandler(async (req, res) => {
  const project = await archiveProject(req.validated.params.projectId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Project archived",
      data: project
    })
  );
});

export const inviteFreelancersHandler = asyncHandler(async (req, res) => {
  const result = await inviteFreelancersToProject(
    req.validated.params.projectId,
    req.user.sub,
    req.validated.body
  );

  res.status(200).json(
    apiResponse({
      message: "Freelancers invited",
      data: result
    })
  );
});

export const projectRecommendationsHandler = asyncHandler(async (req, res) => {
  const recommendations = await getProjectRecommendations(req.validated.params.projectId);

  res.status(200).json(
    apiResponse({
      message: "Project recommendations loaded",
      data: recommendations
    })
  );
});
