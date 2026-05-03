import { ZodError } from "zod";
import { apiResponse } from "../utils/apiResponse.js";
import { logger } from "../utils/logger.js";

function toFieldErrors(details) {
  if (!Array.isArray(details)) {
    return null;
  }

  return details.reduce((accumulator, detail) => {
    const rawPath = String(detail.path || "").replace(/^(body|query|params)\./, "");

    if (rawPath && !accumulator[rawPath]) {
      accumulator[rawPath] = detail.message;
    }

    return accumulator;
  }, {});
}

export const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  const message =
    error instanceof ZodError
      ? "Validation failed"
      : error.message || "Internal server error";

  const details =
    error instanceof ZodError
      ? error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message
        }))
      : error.details || null;
  const fieldErrors = toFieldErrors(details);

  if (statusCode >= 500) {
    logger.error("Unhandled server error", {
      message: error.message,
      path: req.originalUrl
    });
  }

  res.status(statusCode).json(
    apiResponse({
      success: false,
      message,
      data: null,
      errors: details
        ? {
            fieldErrors,
            details
          }
        : [{ code: error.code || "UNKNOWN_ERROR", message }],
      meta: {
        path: req.originalUrl,
        method: req.method
      }
    })
  );
};
