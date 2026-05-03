export class AppError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ValidationAppError extends AppError {
  constructor(message = "Validation failed", details = null) {
    super(422, "VALIDATION_ERROR", message, details);
  }
}

export class AuthenticationError extends AppError {
  constructor(message = "Authentication required", details = null) {
    super(401, "AUTH_ERROR", message, details);
  }
}

export class PermissionError extends AppError {
  constructor(message = "You do not have permission", details = null) {
    super(403, "PERMISSION_ERROR", message, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found", details = null) {
    super(404, "NOT_FOUND", message, details);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflict detected", details = null) {
    super(409, "CONFLICT_ERROR", message, details);
  }
}

export class BusinessRuleError extends AppError {
  constructor(message = "Business rule failed", details = null) {
    super(400, "BUSINESS_RULE_ERROR", message, details);
  }
}

export class PaymentError extends AppError {
  constructor(message = "Payment operation failed", details = null) {
    super(422, "PAYMENT_ERROR", message, details);
  }
}

export class RateLimitAppError extends AppError {
  constructor(message = "Too many requests", details = null) {
    super(429, "RATE_LIMIT", message, details);
  }
}
