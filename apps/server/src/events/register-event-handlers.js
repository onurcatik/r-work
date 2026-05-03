import { DOMAIN_EVENTS, JOB_NAMES, NOTIFICATION_TYPES } from "../config/constants.js";
import { queueJob } from "../jobs/job-queue.js";
import { logger } from "../utils/logger.js";
import { eventBus } from "./event-bus.js";
import { createNotification } from "../modules/notification/notification.service.js";

let initialized = false;

export const registerEventHandlers = () => {
  if (initialized) {
    return;
  }

  initialized = true;

  eventBus.on(DOMAIN_EVENTS.PROPOSAL_CREATED, (payload) => {
    logger.request("Domain event received", { event: DOMAIN_EVENTS.PROPOSAL_CREATED });
    queueJob(JOB_NAMES.DISTRIBUTE_NOTIFICATION, payload);
    (payload.userIds || []).forEach((userId) => {
      void createNotification({
        user: userId,
        type: NOTIFICATION_TYPES.PROPOSAL_RECEIVED,
        title: "New proposal received",
        body: "A freelancer sent a proposal to your project.",
        channels: ["in_app", "email"],
        metadata: payload
      }).catch((error) => logger.error("Notification creation failed", { error: error.message }));
    });
  });

  eventBus.on(DOMAIN_EVENTS.PROPOSAL_ACCEPTED, (payload) => {
    queueJob(JOB_NAMES.DISTRIBUTE_NOTIFICATION, payload);
    (payload.userIds || []).forEach((userId) => {
      void createNotification({
        user: userId,
        type: NOTIFICATION_TYPES.PROPOSAL_ACCEPTED,
        title: "Proposal accepted",
        body: "Your proposal was accepted and a contract has started.",
        channels: ["in_app", "email"],
        metadata: payload
      }).catch((error) => logger.error("Notification creation failed", { error: error.message }));
    });
  });

  eventBus.on(DOMAIN_EVENTS.CONTRACT_STARTED, (payload) => {
    queueJob(JOB_NAMES.RECALCULATE_PROFILE_SCORE, payload);
  });

  eventBus.on(DOMAIN_EVENTS.PAYMENT_SUCCEEDED, (payload) => {
    queueJob(JOB_NAMES.PROCESS_PAYMENT_WEBHOOK, payload);
    (payload.userIds || []).forEach((userId) => {
      void createNotification({
        user: userId,
        type: NOTIFICATION_TYPES.PAYMENT_UPDATED,
        title: "Payment updated",
        body: "A payment event changed the status of your contract funds.",
        channels: ["in_app", "email"],
        metadata: payload
      }).catch((error) => logger.error("Notification creation failed", { error: error.message }));
    });
  });

  eventBus.on(DOMAIN_EVENTS.DELIVERY_SUBMITTED, (payload) => {
    queueJob(JOB_NAMES.DISTRIBUTE_NOTIFICATION, payload);
    (payload.userIds || []).forEach((userId) => {
      void createNotification({
        user: userId,
        type: NOTIFICATION_TYPES.DELIVERY_SUBMITTED,
        title: "Delivery submitted",
        body: "A delivery is ready for review.",
        channels: ["in_app", "email"],
        metadata: payload
      }).catch((error) => logger.error("Notification creation failed", { error: error.message }));
    });
  });

  eventBus.on(DOMAIN_EVENTS.DISPUTE_OPENED, (payload) => {
    queueJob(JOB_NAMES.DISTRIBUTE_NOTIFICATION, payload);
    (payload.userIds || []).forEach((userId) => {
      void createNotification({
        user: userId,
        type: NOTIFICATION_TYPES.DISPUTE_OPENED,
        title: "Dispute opened",
        body: "A dispute was opened for one of your contracts.",
        channels: ["in_app", "email"],
        metadata: payload
      }).catch((error) => logger.error("Notification creation failed", { error: error.message }));
    });
  });

  eventBus.on(DOMAIN_EVENTS.PROJECT_PUBLISHED, (payload) => {
    (payload.userIds || []).forEach((userId) => {
      void createNotification({
        user: userId,
        type: NOTIFICATION_TYPES.PROJECT_PUBLISHED,
        title: "New matching project",
        body: "A newly published project matches your skills.",
        channels: ["in_app"],
        metadata: payload
      }).catch((error) => logger.error("Notification creation failed", { error: error.message }));
    });
  });

  eventBus.on(DOMAIN_EVENTS.PROJECT_INVITED, (payload) => {
    (payload.userIds || []).forEach((userId) => {
      void createNotification({
        user: userId,
        type: NOTIFICATION_TYPES.PROJECT_INVITATION,
        title: "You were invited to a project",
        body: "A client invited you to submit a proposal.",
        channels: ["in_app", "email"],
        metadata: payload
      }).catch((error) => logger.error("Notification creation failed", { error: error.message }));
    });
  });
};
