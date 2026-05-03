import { PERMISSIONS } from "./permissions.js";

export const ROLES = {
  USER: "user"
};

export const ROLE_LABELS = {
  [ROLES.USER]: "User"
};

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export const ROLE_PERMISSIONS = {
  [ROLES.USER]: ALL_PERMISSIONS
};

export const PUBLIC_REGISTRATION_ROLES = [ROLES.USER];
