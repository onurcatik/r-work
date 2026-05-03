export const ACCOUNT_STATUSES = {
  ACTIVE: "active",
  PENDING_VERIFICATION: "pending_verification",
  SUSPENDED: "suspended",
  BLOCKED: "blocked"
};

export const VERIFICATION_STATUSES = {
  UNVERIFIED: "unverified",
  PENDING: "pending",
  VERIFIED: "verified",
  REJECTED: "rejected"
};

export const PROFILE_TYPES = {
  CLIENT: "client",
  FREELANCER: "freelancer",
  AGENCY: "agency"
};

export const EXPERIENCE_LEVELS = {
  ENTRY: "entry",
  INTERMEDIATE: "intermediate",
  EXPERT: "expert"
};

export const PROJECT_BUDGET_TYPES = {
  FIXED: "fixed",
  HOURLY: "hourly"
};

export const PROJECT_VISIBILITIES = {
  PUBLIC: "public",
  INVITE_ONLY: "invite_only",
  PRIVATE: "private"
};

export const PROJECT_STATUSES = {
  DRAFT: "draft",
  OPEN: "open",
  INVITING: "inviting",
  IN_REVIEW: "in_review",
  HIRED: "hired",
  ACTIVE: "active",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  ARCHIVED: "archived",
  DISPUTED: "disputed"
};

PROJECT_STATUSES.PUBLISHED = PROJECT_STATUSES.OPEN;
PROJECT_STATUSES.IN_PROGRESS = PROJECT_STATUSES.ACTIVE;
PROJECT_STATUSES.CLOSED = PROJECT_STATUSES.COMPLETED;

export const GIG_VISIBILITIES = {
  PUBLIC: "public",
  UNLISTED: "unlisted",
  PAUSED: "paused"
};

export const GIG_STATUSES = {
  DRAFT: "draft",
  PENDING_REVIEW: "pending_review",
  ACTIVE: "active",
  PAUSED: "paused",
  REJECTED: "rejected",
  ARCHIVED: "archived",
  SUSPENDED: "suspended"
};

export const GIG_MODERATION_STATUSES = {
  DRAFT: "draft",
  PENDING_REVIEW: "pending_review",
  APPROVED: "approved",
  REJECTED: "rejected",
  SUSPENDED: "suspended"
};

export const PROPOSAL_STATUSES = {
  SUBMITTED: "submitted",
  VIEWED: "viewed",
  SHORTLISTED: "shortlisted",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  WITHDRAWN: "withdrawn",
  EXPIRED: "expired"
};

export const INVITATION_STATUSES = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  DECLINED: "declined",
  EXPIRED: "expired",
  WITHDRAWN: "withdrawn"
};

export const CONTRACT_TYPES = {
  PROJECT: "project",
  GIG: "gig"
};

export const CONTRACT_SOURCE_TYPES = {
  PROJECT_PROPOSAL: "project_proposal",
  GIG_ORDER: "gig_order"
};

export const CONTRACT_PAYMENT_TYPES = {
  FIXED: "fixed",
  MILESTONE: "milestone",
  HOURLY: "hourly"
};

export const CONTRACT_STATUSES = {
  DRAFT: "draft",
  PENDING_PAYMENT: "pending_payment",
  ACTIVE: "active",
  SUBMITTED: "submitted",
  REVISION_REQUESTED: "revision_requested",
  APPROVED: "approved",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  DISPUTED: "disputed",
  REFUNDED: "refunded"
};

export const MILESTONE_STATUSES = {
  PENDING: "pending",
  FUNDED: "funded",
  SUBMITTED: "submitted",
  APPROVED: "approved",
  RELEASED: "released",
  CANCELLED: "cancelled",
  DISPUTED: "disputed"
};

export const DELIVERY_STATUSES = {
  SUBMITTED: "submitted",
  REVISION_REQUESTED: "revision_requested",
  APPROVED: "approved",
  REJECTED: "rejected"
};

export const PAYMENT_PROVIDERS = {
  MOCK_STRIPE: "mock_stripe",
  STRIPE: "stripe",
  PAYPAL: "paypal",
  MANUAL: "manual"
};

export const PAYMENT_STATUSES = {
  PENDING: "pending",
  AUTHORIZED: "authorized",
  ESCROWED: "escrowed",
  RELEASED: "released",
  REFUNDED: "refunded",
  PARTIALLY_REFUNDED: "partially_refunded",
  CHARGEBACK: "chargeback",
  CANCELLED: "cancelled",
  ESCROW_HELD: "escrowed",
  SUCCEEDED: "released",
  PAYOUT_PENDING: "payout_pending",
  PAYOUT_COMPLETED: "payout_completed",
  FAILED: "failed"
};

export const ESCROW_STATUSES = {
  NONE: "none",
  HELD: "held",
  PARTIALLY_RELEASED: "partially_released",
  RELEASED: "released",
  REFUNDED: "refunded",
  DISPUTED: "disputed"
};

export const PAYOUT_STATUSES = {
  PENDING: "pending",
  APPROVED: "approved",
  PROCESSING: "processing",
  PAID: "paid",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REJECTED: "rejected"
};

export const PAYOUT_METHODS = {
  BANK_TRANSFER: "bank_transfer",
  PAYPAL: "paypal",
  PAYONEER: "payoneer",
  STRIPE_EXPRESS: "stripe_express",
  MANUAL: "manual"
};

export const WALLET_TRANSACTION_TYPES = {
  ESCROW_CREDIT: "escrow_credit",
  ESCROW_RELEASE: "escrow_release",
  COMMISSION_DEBIT: "commission_debit",
  PAYOUT_DEBIT: "payout_debit",
  REFUND_DEBIT: "refund_debit",
  ADJUSTMENT_CREDIT: "adjustment_credit",
  ADJUSTMENT_DEBIT: "adjustment_debit"
};

export const DISPUTE_STATUSES = {
  OPEN: "open",
  UNDER_REVIEW: "under_review",
  WAITING_RESPONSE: "waiting_response",
  RESOLVED: "resolved",
  REJECTED: "rejected",
  ESCALATED: "escalated"
};

export const NOTIFICATION_CHANNELS = {
  IN_APP: "in_app",
  EMAIL: "email"
};

export const NOTIFICATION_TYPES = {
  PROJECT_PUBLISHED: "project_published",
  PROJECT_INVITATION: "project_invitation",
  PROPOSAL_RECEIVED: "proposal_received",
  PROPOSAL_VIEWED: "proposal_viewed",
  PROPOSAL_SHORTLISTED: "proposal_shortlisted",
  PROPOSAL_ACCEPTED: "proposal_accepted",
  MESSAGE_RECEIVED: "message_received",
  PAYMENT_UPDATED: "payment_updated",
  DELIVERY_SUBMITTED: "delivery_submitted",
  REVISION_REQUESTED: "revision_requested",
  DISPUTE_OPENED: "dispute_opened",
  REVIEW_RECEIVED: "review_received",
  GIG_PURCHASED: "gig_purchased",
  SYSTEM_ALERT: "system_alert",
  ADMIN_DECISION: "admin_decision"
};

export const MESSAGE_TYPES = {
  TEXT: "text",
  FILE: "file",
  SYSTEM: "system",
  OFFER: "offer",
  DELIVERY: "delivery",
  DISPUTE: "dispute"
};

export const REVIEW_VISIBILITY_STATUSES = {
  PENDING: "pending",
  PUBLISHED: "published",
  HIDDEN: "hidden",
  FLAGGED: "flagged"
};

export const COMMENT_ENTITY_TYPES = {
  GIG: "gig",
  FREELANCER: "freelancer",
  CATEGORY: "category"
};

export const COMMENT_STATUSES = {
  PUBLISHED: "published",
  HIDDEN: "hidden",
  FLAGGED: "flagged",
  ARCHIVED: "archived"
};

export const FILE_UPLOAD_PURPOSES = {
  PROFILE_IMAGE: "profile_image",
  PORTFOLIO: "portfolio",
  GIG_MEDIA: "gig_media",
  PROPOSAL_ATTACHMENT: "proposal_attachment",
  DELIVERY_FILE: "delivery_file",
  MESSAGE_ATTACHMENT: "message_attachment",
  DISPUTE_EVIDENCE: "dispute_evidence",
  VERIFICATION_DOCUMENT: "verification_document"
};

export const FILE_ACCESS_TYPES = {
  PUBLIC: "public",
  PRIVATE: "private"
};

export const FILE_SCAN_STATUSES = {
  PENDING: "pending",
  CLEAN: "clean",
  FLAGGED: "flagged",
  FAILED: "failed"
};

export const AUDIT_ACTIONS = {
  LOGIN_ATTEMPT: "login_attempt",
  ROLE_CHANGED: "role_changed",
  PAYMENT_UPDATED: "payment_updated",
  DISPUTE_DECISION: "dispute_decision",
  CONTRACT_STATUS_CHANGED: "contract_status_changed",
  ADMIN_ACTION: "admin_action",
  PROFILE_VERIFIED: "profile_verified",
  FILE_REVIEWED: "file_reviewed",
  SETTING_UPDATED: "setting_updated"
};

export const LOG_CHANNELS = {
  REQUEST: "request",
  ERROR: "error",
  SECURITY: "security",
  PAYMENT: "payment",
  ADMIN: "admin"
};

export const RISK_LEVELS = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical"
};

export const REPORT_ENTITY_TYPES = {
  PROJECT: "project",
  GIG: "gig",
  PROFILE: "profile",
  MESSAGE: "message",
  REVIEW: "review"
};

export const REPORT_STATUSES = {
  OPEN: "open",
  UNDER_REVIEW: "under_review",
  RESOLVED: "resolved",
  REJECTED: "rejected"
};

export const SAVED_ITEM_TYPES = {
  PROJECT: "project",
  GIG: "gig",
  FREELANCER: "freelancer"
};

export const SEARCH_TYPES = {
  PROJECT: "project",
  GIG: "gig",
  FREELANCER: "freelancer"
};

export const VERIFICATION_REQUEST_TYPES = {
  IDENTITY: "identity",
  PAYMENT: "payment",
  COMPANY: "company",
  AGENCY: "agency"
};

export const VERIFICATION_REQUEST_STATUSES = {
  PENDING: "pending",
  IN_REVIEW: "in_review",
  APPROVED: "approved",
  REJECTED: "rejected",
  RESUBMIT_REQUIRED: "resubmit_required"
};

export const BADGE_TYPES = {
  TOP_RATED: "top_rated",
  RISING_TALENT: "rising_talent",
  PAYMENT_VERIFIED: "payment_verified",
  IDENTITY_VERIFIED: "identity_verified",
  FAST_RESPONDER: "fast_responder",
  EXPERT_VETTED: "expert_vetted"
};

export const ACTIVITY_TYPES = {
  LOGIN: "login",
  SEARCH: "search",
  PROJECT_VIEW: "project_view",
  GIG_VIEW: "gig_view",
  PROPOSAL_SUBMIT: "proposal_submit",
  MESSAGE_SEND: "message_send",
  PAYMENT_INITIATED: "payment_initiated",
  CONTRACT_UPDATED: "contract_updated"
};

export const COMMISSION_TARGET_TYPES = {
  CATEGORY: "category",
  USER_LEVEL: "user_level",
  PROJECT_TYPE: "project_type",
  GIG_TYPE: "gig_type",
  CUSTOM: "custom"
};

export const JOB_NAMES = {
  SEND_EMAIL: "send_email",
  PROCESS_PAYMENT_WEBHOOK: "process_payment_webhook",
  DISTRIBUTE_NOTIFICATION: "distribute_notification",
  RECALCULATE_PROFILE_SCORE: "recalculate_profile_score",
  GENERATE_REPORT: "generate_report"
};

export const DOMAIN_EVENTS = {
  PROJECT_PUBLISHED: "project.published",
  PROJECT_INVITED: "project.invited",
  PROPOSAL_CREATED: "proposal.created",
  PROPOSAL_VIEWED: "proposal.viewed",
  PROPOSAL_SHORTLISTED: "proposal.shortlisted",
  PROPOSAL_ACCEPTED: "proposal.accepted",
  CONTRACT_STARTED: "contract.started",
  PAYMENT_SUCCEEDED: "payment.succeeded",
  DELIVERY_SUBMITTED: "delivery.submitted",
  REVISION_REQUESTED: "contract.revision_requested",
  REVIEW_CREATED: "review.created",
  GIG_PURCHASED: "gig.purchased",
  DISPUTE_OPENED: "dispute.opened"
};
