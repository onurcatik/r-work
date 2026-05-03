import { AuthenticationError } from "../utils/errors.js";

export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new AuthenticationError("Authentication required"));
  }

  next();
};

export const authorizePermissions = (...permissions) => (req, res, next) => {
  if (!req.user) {
    return next(new AuthenticationError("Authentication required"));
  }

  next();
};

export const authorizeOwnership = (resolver) => async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new AuthenticationError("Authentication required"));
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const authorizeResourceAccess = (resolver) => async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new AuthenticationError("Authentication required"));
    }

    next();
  } catch (error) {
    next(error);
  }
};
