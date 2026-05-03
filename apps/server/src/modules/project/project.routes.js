import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizeOwnership, authorizePermissions } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import { projectRepository } from "./project.repository.js";
import {
  archiveProjectHandler,
  createProjectHandler,
  getProjectHandler,
  inviteFreelancersHandler,
  listMyProjectsHandler,
  listProjectsHandler,
  publishProjectHandler,
  projectRecommendationsHandler,
  updateProjectHandler
} from "./project.controller.js";
import {
  createProjectSchema,
  inviteFreelancersSchema,
  projectListSchema,
  projectParamsSchema,
  updateProjectSchema
} from "./project.validation.js";

const router = Router();

router.get("/", validate(projectListSchema), listProjectsHandler);
router.get(
  "/mine",
  authenticate,
  authorizePermissions(PERMISSIONS.PROJECT_MANAGE),
  validate(projectListSchema),
  listMyProjectsHandler
);
router.get("/:projectId", validate(projectParamsSchema), getProjectHandler);
router.post("/", authenticate, authorizePermissions(PERMISSIONS.PROJECT_CREATE), validate(createProjectSchema), createProjectHandler);
router.patch(
  "/:projectId",
  authenticate,
  authorizePermissions(PERMISSIONS.PROJECT_MANAGE),
  validate(updateProjectSchema),
  authorizeOwnership(async (req) => {
    const project = await projectRepository.findById(req.validated.params.projectId);
    return project?.client;
  }),
  updateProjectHandler
);
router.post(
  "/:projectId/publish",
  authenticate,
  authorizePermissions(PERMISSIONS.PROJECT_MANAGE),
  validate(projectParamsSchema),
  authorizeOwnership(async (req) => {
    const project = await projectRepository.findById(req.validated.params.projectId);
    return project?.client;
  }),
  publishProjectHandler
);
router.post(
  "/:projectId/invitations",
  authenticate,
  authorizePermissions(PERMISSIONS.PROJECT_MANAGE),
  validate(inviteFreelancersSchema),
  authorizeOwnership(async (req) => {
    const project = await projectRepository.findById(req.validated.params.projectId);
    return project?.client;
  }),
  inviteFreelancersHandler
);
router.get(
  "/:projectId/recommendations",
  authenticate,
  authorizePermissions(PERMISSIONS.PROJECT_MANAGE),
  validate(projectParamsSchema),
  authorizeOwnership(async (req) => {
    const project = await projectRepository.findById(req.validated.params.projectId);
    return project?.client;
  }),
  projectRecommendationsHandler
);
router.post(
  "/:projectId/archive",
  authenticate,
  authorizePermissions(PERMISSIONS.PROJECT_MANAGE),
  validate(projectParamsSchema),
  authorizeOwnership(async (req) => {
    const project = await projectRepository.findById(req.validated.params.projectId);
    return project?.client;
  }),
  archiveProjectHandler
);

export const projectRoutes = router;
