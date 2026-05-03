import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { loginLimiter } from "../../middlewares/rateLimiters.js";
import { validate } from "../../middlewares/validate.js";
import {
  forgotPasswordHandler,
  login,
  logout,
  logoutAll,
  me,
  refresh,
  register,
  resetPasswordHandler,
  verifyEmailHandler
} from "./auth.controller.js";
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema
} from "./auth.validation.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", loginLimiter, validate(loginSchema), login);
router.post("/refresh", validate(refreshSchema), refresh);
router.post("/verify-email", validate(verifyEmailSchema), verifyEmailHandler);
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPasswordHandler);
router.post("/reset-password", validate(resetPasswordSchema), resetPasswordHandler);
router.post("/logout", authenticate, logout);
router.post("/logout-all", authenticate, logoutAll);
router.get("/me", authenticate, me);

export const authRoutes = router;
