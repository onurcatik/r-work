import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { apiLimiter } from "./middlewares/rateLimiters.js";
import { requestLogger } from "./middlewares/requestLogger.js";
import { sanitizeRequest } from "./middlewares/sanitizeRequest.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFound } from "./middlewares/notFound.js";
import { apiRoutes } from "./routes/index.js";
import { apiResponse } from "./utils/apiResponse.js";

export const createApp = () => {
  const app = express();
  const allowedOrigins = new Set(env.clientUrls);
  const localDevOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
  const corsOptions = {
    origin(origin, callback) {
      const isLocalDevOrigin =
        env.nodeEnv !== "production" && origin && localDevOriginPattern.test(origin);

      if (!origin || allowedOrigins.has(origin) || isLocalDevOrigin) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Device-Name"],
    exposedHeaders: ["Set-Cookie"],
    optionsSuccessStatus: 204
  };

  app.use(cors(corsOptions));
  app.options("*", cors(corsOptions));
  app.use(helmet());
  app.use(express.json());
  app.use(cookieParser());
  app.use(sanitizeRequest);
  app.use(requestLogger);
  app.use(apiLimiter);

  app.get("/", (req, res) => {
    res.status(200).json(
      apiResponse({
        message: "Freelancer marketplace API ready",
        data: {
          version: "v1",
          docs: "/api/v1/docs"
        }
      })
    );
  });

  app.use("/api/v1", apiRoutes);
  app.use(notFound);
  app.use(errorHandler);

  return app;
};
