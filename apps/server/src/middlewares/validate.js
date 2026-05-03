import { ZodError } from "zod";
import { ValidationAppError } from "../utils/errors.js";

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
    files: req.files,
    file: req.file
  });

  if (!result.success) {
    const details =
      result.error instanceof ZodError
        ? result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message
          }))
        : null;

    return next(new ValidationAppError("Validation failed", details));
  }

  req.validated = result.data;
  next();
};
