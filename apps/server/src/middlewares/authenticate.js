import jwt from "jsonwebtoken";
import { PERMISSIONS, ROLES } from "@upwork-clone/shared";
import { env } from "../config/env.js";
import { AuthenticationError } from "../utils/errors.js";

export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : req.cookies?.accessToken || null;

  if (!token) {
    return next(new AuthenticationError("Authentication required"));
  }

  try {
    const payload = jwt.verify(token, env.jwtAccessSecret);
    req.user = {
      ...payload,
      role: ROLES.USER,
      originalRole: payload.role || ROLES.USER,
      permissions: Object.values(PERMISSIONS)
    };
    next();
  } catch (error) {
    next(new AuthenticationError("Invalid or expired token"));
  }
};
