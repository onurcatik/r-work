import dotenv from "dotenv";

dotenv.config();

const clientUrls = (
  process.env.CLIENT_URLS ||
  [
    process.env.CLIENT_URL,
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174"
  ]
    .filter(Boolean)
    .join(",")
)
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

export const env = {
  host: process.env.HOST || "127.0.0.1",
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  clientUrls,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/freelancer-marketplace",
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || "dev-access-secret",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "dev-refresh-secret",
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || "15m",
  refreshTokenTtl: process.env.REFRESH_TOKEN_TTL || "7d",
  cookieSecure: process.env.COOKIE_SECURE === "true",
  fileUploadMaxBytes: Number(process.env.FILE_UPLOAD_MAX_BYTES || 5 * 1024 * 1024),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 200),
  swaggerServerUrl: process.env.SWAGGER_SERVER_URL || "http://localhost:5000",
  nodeEnv: process.env.NODE_ENV || "development"
};
