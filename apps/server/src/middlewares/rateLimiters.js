import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";
import { RateLimitAppError } from "../utils/errors.js";

const createLimiter = (max, message) =>
  rateLimit({
    windowMs: env.rateLimitWindowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(new RateLimitAppError(message, [{ path: req.originalUrl, message }]))
  });

export const apiLimiter = createLimiter(env.rateLimitMaxRequests, "Too many API requests");
export const loginLimiter = createLimiter(10, "Too many login attempts");
export const proposalLimiter = createLimiter(20, "Too many proposal attempts");
export const messageLimiter = createLimiter(60, "Too many messages");
export const commentLimiter = createLimiter(30, "Too many comment attempts");
export const uploadLimiter = createLimiter(15, "Too many upload attempts");
export const paymentLimiter = createLimiter(20, "Too many payment attempts");
