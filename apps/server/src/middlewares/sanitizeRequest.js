import { sanitizePayload } from "../utils/sanitize.js";

export const sanitizeRequest = (req, res, next) => {
  if (req.body) {
    req.body = sanitizePayload(req.body);
  }

  if (req.query) {
    req.query = sanitizePayload(req.query);
  }

  if (req.params) {
    req.params = sanitizePayload(req.params);
  }

  next();
};
