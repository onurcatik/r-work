import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { PERMISSIONS, ROLES } from "@upwork-clone/shared";
import { ACCOUNT_STATUSES, AUDIT_ACTIONS, JOB_NAMES, LOG_CHANNELS } from "../../config/constants.js";
import { env } from "../../config/env.js";
import { queueJob } from "../../jobs/job-queue.js";
import {
  AuthenticationError,
  BusinessRuleError,
  ConflictError,
  NotFoundError
} from "../../utils/errors.js";
import { createRawToken, hashToken } from "../../utils/crypto.js";
import { isStrongPassword } from "../../utils/password.js";
import { userRepository } from "../user/user.repository.js";
import { authRepository } from "./auth.repository.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";

const createSessionId = () => crypto.randomUUID();

const signAccessToken = (user, sessionId) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: ROLES.USER,
      sessionId
    },
    env.jwtAccessSecret,
    { expiresIn: env.accessTokenTtl }
  );

const signRefreshToken = (user, sessionId) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      sessionId,
      sessionVersion: user.sessionVersion || 0
    },
    env.jwtRefreshSecret,
    { expiresIn: env.refreshTokenTtl }
  );

const decodeJwtExpiry = (token) => {
  const payload = jwt.decode(token);
  return payload?.exp ? new Date(payload.exp * 1000) : null;
};

const sanitizeUser = (user) => ({
  id: user._id.toString(),
  firstName: user.firstName,
  lastName: user.lastName,
  fullName: user.fullName,
  email: user.email,
  role: ROLES.USER,
  originalRole: user.role || ROLES.USER,
  accountStatus: user.accountStatus,
  isVerified: user.isVerified,
  lastLoginAt: user.lastLoginAt,
  permissions: Object.values(PERMISSIONS)
});

const buildVerificationPayload = (user, verificationToken = null) => ({
  user: sanitizeUser(user),
  verificationRequired: !user.isVerified,
  verificationToken:
    env.nodeEnv === "production" || !verificationToken ? undefined : verificationToken
});

const createAuthPayload = async (user, context, existingSessionId = null) => {
  const sessionId = existingSessionId || createSessionId();
  const accessToken = signAccessToken(user, sessionId);
  const refreshToken = signRefreshToken(user, sessionId);

  const existingSession = await authRepository.findValidSession(sessionId);
  const sessionData = {
    user: user._id,
    sessionId,
    refreshTokenHash: hashToken(refreshToken),
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
    deviceLabel: context.deviceLabel,
    lastActiveAt: new Date(),
    expiresAt: decodeJwtExpiry(refreshToken),
    isValid: true
  };

  if (existingSession) {
    await authRepository.updateById(existingSession._id, sessionData);
  } else {
    await authRepository.create(sessionData);
  }

  return {
    user: sanitizeUser(user),
    tokens: {
      accessToken,
      refreshToken
    },
    session: {
      sessionId,
      deviceLabel: context.deviceLabel || "Web session"
    }
  };
};

const ensureAccountCanLogin = (user) => {
  if (!user) {
    throw new AuthenticationError("Invalid email or password");
  }

  if (user.accountStatus === ACCOUNT_STATUSES.PENDING_VERIFICATION || !user.isVerified) {
    throw new BusinessRuleError("Verify your email before signing in");
  }

  if (user.accountStatus === ACCOUNT_STATUSES.SUSPENDED) {
    throw new BusinessRuleError("Account is suspended");
  }

  if (user.accountStatus === ACCOUNT_STATUSES.BLOCKED) {
    throw new BusinessRuleError("Account is blocked");
  }
};

export const registerUser = async (payload, context) => {
  const existingUser = await userRepository.findByEmail(payload.email);

  if (existingUser) {
    throw new ConflictError("A user with this email already exists");
  }

  if (!isStrongPassword(payload.password)) {
    throw new BusinessRuleError("Password does not meet the strong password policy");
  }

  const verificationToken = createRawToken();

  const user = await userRepository.create({
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email,
    passwordHash: await bcrypt.hash(payload.password, 12),
    role: ROLES.USER,
    roles: [ROLES.USER],
    permissions: Object.values(PERMISSIONS),
    accountStatus: ACCOUNT_STATUSES.PENDING_VERIFICATION,
    emailVerificationTokenHash: hashToken(verificationToken),
    emailVerificationExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24)
  });

  queueJob(JOB_NAMES.SEND_EMAIL, {
    type: "verify-email",
    email: user.email,
    token: verificationToken
  });

  await recordAuditLog({
    actor: user._id,
    action: AUDIT_ACTIONS.LOGIN_ATTEMPT,
    channel: LOG_CHANNELS.SECURITY,
    meta: {
      stage: "register"
    },
    ipAddress: context.ipAddress,
    userAgent: context.userAgent
  });

  return buildVerificationPayload(user, verificationToken);
};

export const loginUser = async ({ email, password, deviceLabel }, context) => {
  const user = await userRepository.findByEmail(email);
  ensureAccountCanLogin(user);

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    await userRepository.updateById(user._id, {
      failedLoginCount: (user.failedLoginCount || 0) + 1
    });
    throw new AuthenticationError("Invalid email or password");
  }

  user.lastLoginAt = new Date();
  user.lastSeenAt = new Date();
  user.failedLoginCount = 0;
  await user.save();

  await recordAuditLog({
    actor: user._id,
    action: AUDIT_ACTIONS.LOGIN_ATTEMPT,
    channel: LOG_CHANNELS.SECURITY,
    meta: {
      stage: "login"
    },
    ipAddress: context.ipAddress,
    userAgent: context.userAgent
  });

  return createAuthPayload(user, { ...context, deviceLabel });
};

export const refreshUserSession = async (refreshToken, context) => {
  try {
    const payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
    const user = await userRepository.findById(payload.sub);
    const session = await authRepository.findValidSession(payload.sessionId);

    ensureAccountCanLogin(user);

    if (!session || session.refreshTokenHash !== hashToken(refreshToken)) {
      throw new AuthenticationError("Invalid session");
    }

    return createAuthPayload(user, context, payload.sessionId);
  } catch (error) {
    throw new AuthenticationError("Invalid or expired refresh token");
  }
};

export const logoutUser = async (sessionId) => {
  if (!sessionId) {
    return { loggedOut: true };
  }

  await authRepository.invalidateSession(sessionId);
  return { loggedOut: true };
};

export const logoutAllSessions = async (userId) => {
  await authRepository.invalidateUserSessions(userId);
  await userRepository.updateById(userId, {
    $inc: { sessionVersion: 1 }
  });
  return { invalidated: true };
};

export const verifyEmail = async (token) => {
  const user = await userRepository.findOne({
    emailVerificationTokenHash: hashToken(token),
    emailVerificationExpiresAt: { $gte: new Date() }
  });

  if (!user) {
    throw new NotFoundError("Verification token is invalid or expired");
  }

  user.isVerified = true;
  user.accountStatus = ACCOUNT_STATUSES.ACTIVE;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpiresAt = undefined;
  await user.save();

  return createAuthPayload(user, {
    ipAddress: null,
    userAgent: "email-verification",
    deviceLabel: "Verified session"
  });
};

export const forgotPassword = async (email) => {
  const user = await userRepository.findByEmail(email);

  if (!user) {
    return { submitted: true };
  }

  const resetToken = createRawToken();
  user.passwordResetTokenHash = hashToken(resetToken);
  user.passwordResetExpiresAt = new Date(Date.now() + 1000 * 60 * 30);
  await user.save();

  queueJob(JOB_NAMES.SEND_EMAIL, {
    type: "forgot-password",
    email: user.email,
    token: resetToken
  });

  return {
    submitted: true,
    resetToken: env.nodeEnv === "production" ? undefined : resetToken
  };
};

export const resetPassword = async ({ token, newPassword }) => {
  if (!isStrongPassword(newPassword)) {
    throw new BusinessRuleError("Password does not meet the strong password policy");
  }

  const user = await userRepository.findOne({
    passwordResetTokenHash: hashToken(token),
    passwordResetExpiresAt: { $gte: new Date() }
  });

  if (!user) {
    throw new NotFoundError("Reset token is invalid or expired");
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  user.sessionVersion += 1;
  await user.save();
  await authRepository.invalidateUserSessions(user._id);

  return { reset: true };
};

export const getCurrentUserProfile = async (userId) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new NotFoundError("User not found");
  }

  return sanitizeUser(user);
};
