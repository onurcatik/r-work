import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { env } from "../../config/env.js";
import {
  forgotPassword,
  getCurrentUserProfile,
  loginUser,
  logoutAllSessions,
  logoutUser,
  refreshUserSession,
  registerUser,
  resetPassword,
  verifyEmail
} from "./auth.service.js";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.cookieSecure
};

const buildContext = (req) => ({
  ipAddress: req.ip,
  userAgent: req.headers["user-agent"],
  deviceLabel: req.validated?.body?.deviceLabel || req.headers["x-device-name"]
});

const setAuthCookies = (res, tokens) => {
  res.cookie("accessToken", tokens.accessToken, cookieOptions);
  res.cookie("refreshToken", tokens.refreshToken, cookieOptions);
};

const clearAuthCookies = (res) => {
  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
};

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.validated.body, buildContext(req));

  if (result.tokens) {
    setAuthCookies(res, result.tokens);
  }

  res.status(201).json(
    apiResponse({
      message: result.verificationRequired
        ? "Account created. Verify your email to activate the session."
        : "Account created successfully",
      data: result
    })
  );
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.validated.body, buildContext(req));
  setAuthCookies(res, result.tokens);

  res.status(200).json(
    apiResponse({
      message: "Login successful",
      data: result
    })
  );
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.validated.body.refreshToken || req.cookies?.refreshToken;
  const result = await refreshUserSession(token, buildContext(req));
  setAuthCookies(res, result.tokens);

  res.status(200).json(
    apiResponse({
      message: "Session refreshed",
      data: result
    })
  );
});

export const logout = asyncHandler(async (req, res) => {
  await logoutUser(req.user?.sessionId);
  clearAuthCookies(res);

  res.status(200).json(
    apiResponse({
      message: "Logged out successfully",
      data: { loggedOut: true }
    })
  );
});

export const logoutAll = asyncHandler(async (req, res) => {
  const result = await logoutAllSessions(req.user.sub);
  clearAuthCookies(res);

  res.status(200).json(
    apiResponse({
      message: "All sessions invalidated",
      data: result
    })
  );
});

export const me = asyncHandler(async (req, res) => {
  const profile = await getCurrentUserProfile(req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Current user loaded",
      data: profile
    })
  );
});

export const verifyEmailHandler = asyncHandler(async (req, res) => {
  const profile = await verifyEmail(req.validated.body.token);
  setAuthCookies(res, profile.tokens);

  res.status(200).json(
    apiResponse({
      message: "Email verified",
      data: profile
    })
  );
});

export const forgotPasswordHandler = asyncHandler(async (req, res) => {
  const result = await forgotPassword(req.validated.body.email);

  res.status(200).json(
    apiResponse({
      message: "If the email exists, reset instructions were queued",
      data: result
    })
  );
});

export const resetPasswordHandler = asyncHandler(async (req, res) => {
  const result = await resetPassword(req.validated.body);

  res.status(200).json(
    apiResponse({
      message: "Password reset successful",
      data: result
    })
  );
});
