import { JOB_NAMES } from "../config/constants.js";
import { logger } from "../utils/logger.js";
import { registerJobHandler } from "./job-queue.js";

let initialized = false;

export const registerJobHandlers = () => {
  if (initialized) {
    return;
  }

  initialized = true;

  registerJobHandler(JOB_NAMES.SEND_EMAIL, async (payload) => {
    logger.request("Simulated email send", payload);
  });

  registerJobHandler(JOB_NAMES.PROCESS_PAYMENT_WEBHOOK, async (payload) => {
    logger.payment("Processed webhook job", payload);
  });

  registerJobHandler(JOB_NAMES.DISTRIBUTE_NOTIFICATION, async (payload) => {
    logger.request("Distributed notification", payload);
  });

  registerJobHandler(JOB_NAMES.RECALCULATE_PROFILE_SCORE, async (payload) => {
    logger.request("Recalculated profile score", payload);
  });

  registerJobHandler(JOB_NAMES.GENERATE_REPORT, async (payload) => {
    logger.admin("Generated report", payload);
  });
};
