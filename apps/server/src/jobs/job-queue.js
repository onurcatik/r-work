import { logger } from "../utils/logger.js";

const handlers = new Map();

export const registerJobHandler = (jobName, handler) => {
  handlers.set(jobName, handler);
};

export const queueJob = (jobName, payload) => {
  logger.request("Queued background job", { jobName });

  setTimeout(async () => {
    const handler = handlers.get(jobName);

    if (!handler) {
      logger.error("No job handler registered", { jobName });
      return;
    }

    try {
      await handler(payload);
    } catch (error) {
      logger.error("Background job failed", { jobName, error: error.message });
    }
  }, 0);
};
