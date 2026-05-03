import mongoose from "mongoose";
import { ROLE_PERMISSIONS, ROLES } from "@upwork-clone/shared";
import {
  ACCOUNT_STATUSES,
  PROFILE_TYPES,
  VERIFICATION_STATUSES
} from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const LEGACY_ROLE_VALUES = [
  "client",
  "freelancer",
  "agency_owner",
  "agency_member",
  "admin",
  "super_admin"
];
const USER_ROLE_VALUES = [ROLES.USER, ...LEGACY_ROLE_VALUES];

const userSchema = createBaseSchema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    phone: {
      type: String,
      trim: true,
      default: null
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: USER_ROLE_VALUES,
      required: true,
      default: ROLES.USER,
      index: true
    },
    roles: {
      type: [String],
      enum: USER_ROLE_VALUES,
      default: () => [ROLES.USER]
    },
    permissions: {
      type: [String],
      default: []
    },
    profileType: {
      type: String,
      enum: Object.values(PROFILE_TYPES),
      default: PROFILE_TYPES.CLIENT,
      index: true
    },
    accountStatus: {
      type: String,
      enum: Object.values(ACCOUNT_STATUSES),
      default: ACCOUNT_STATUSES.PENDING_VERIFICATION,
      index: true
    },
    verificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUSES),
      default: VERIFICATION_STATUSES.PENDING,
      index: true
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    emailVerificationTokenHash: String,
    emailVerificationExpiresAt: Date,
    passwordResetTokenHash: String,
    passwordResetExpiresAt: Date,
    failedLoginCount: {
      type: Number,
      default: 0
    },
    failedLoginWindowStartedAt: Date,
    lockedUntil: Date,
    lastLoginAt: Date,
    lastSeenAt: Date,
    passwordChangedAt: Date,
    lastPasswordResetAt: Date,
    timezone: String,
    locale: {
      type: String,
      default: "en"
    },
    sessionVersion: {
      type: Number,
      default: 0
    },
    sessionInvalidAfter: Date,
    securitySettings: {
      loginAlertsEnabled: {
        type: Boolean,
        default: true
      },
      twoFactorRequired: {
        type: Boolean,
        default: false
      },
      trustedDeviceGraceDays: {
        type: Number,
        default: 30
      }
    },
    twoFactor: {
      enabled: {
        type: Boolean,
        default: false
      },
      method: {
        type: String,
        enum: ["app", "sms", "email", "backup_code"],
        default: "app"
      },
      recoveryCodesGeneratedAt: Date
    }
  },
  {
    includeStatus: true,
    statusEnum: Object.values(ACCOUNT_STATUSES),
    defaultStatus: ACCOUNT_STATUSES.PENDING_VERIFICATION
  }
);

userSchema.virtual("fullName").get(function fullName() {
  return `${this.firstName} ${this.lastName}`.trim();
});

userSchema.pre("save", function normalizeUser(next) {
  if (this.email) {
    this.email = this.email.toLowerCase();
  }

  if (this.username) {
    this.username = this.username.toLowerCase();
  }

  this.role = ROLES.USER;
  this.roles = [ROLES.USER];

  this.permissions = ROLE_PERMISSIONS[ROLES.USER] || [];

  if (this.isModified("accountStatus") || !this.status) {
    this.status = this.accountStatus;
  }

  if (this.isModified("status")) {
    this.accountStatus = this.status;
  }

  if (this.isModified("isVerified")) {
    this.verificationStatus = this.isVerified
      ? VERIFICATION_STATUSES.VERIFIED
      : VERIFICATION_STATUSES.PENDING;
  }

  if (this.isModified("verificationStatus")) {
    this.isVerified = this.verificationStatus === VERIFICATION_STATUSES.VERIFIED;
  }

  next();
});

userSchema.index({ role: 1, accountStatus: 1 });
userSchema.index({ verificationStatus: 1, createdAt: -1 });

export const User = mongoose.model("User", userSchema);
