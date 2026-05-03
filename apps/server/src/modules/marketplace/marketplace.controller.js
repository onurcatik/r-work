import {
  DASHBOARD_COPY,
  PERMISSIONS,
  ROLES
} from "@upwork-clone/shared";
import { apiResponse } from "../../utils/apiResponse.js";

export const getPlatformOverview = (req, res) => {
  res.status(200).json(
    apiResponse({
      message: "Marketplace foundation loaded",
      data: {
        platform: "Freelancer Marketplace",
        supportedModels: ["project-proposal", "gig-order"],
        roles: [
          {
            key: ROLES.USER,
            label: "User",
            overview: DASHBOARD_COPY[ROLES.USER] || "Unified marketplace access"
          }
        ],
        permissions: Object.values(PERMISSIONS),
        growthTargets: [
          "enterprise accounts",
          "mobile apps",
          "AI matching",
          "global payments"
        ]
      }
    })
  );
};

export const getRoleBlueprint = (req, res) => {
  res.status(200).json(
    apiResponse({
      message: "Unified user blueprint loaded",
      data: {
        [ROLES.USER]: [
          "Create project listings",
          "Search freelancers",
          "Review proposals",
          "Start contracts",
          "Build a public profile",
          "Submit proposals",
          "Create gig packages",
          "Track earnings",
          "Moderate users and listings",
          "Review disputes",
          "Manage categories and settings",
          "Configure commissions",
          "Manage security policies",
          "Control platform configuration"
        ]
      }
    })
  );
};
