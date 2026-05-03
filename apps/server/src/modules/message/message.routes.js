import { PERMISSIONS } from "@upwork-clone/shared";
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizePermissions } from "../../middlewares/authorize.js";
import { messageLimiter } from "../../middlewares/rateLimiters.js";
import { validate } from "../../middlewares/validate.js";
import {
  listConversationsHandler,
  getConversationMessagesHandler,
  sendMessageHandler
} from "./message.controller.js";
import {
  conversationParamsSchema,
  messagesListSchema,
  sendMessageSchema
} from "./message.validation.js";

const router = Router();

router.get("/", authenticate, validate(messagesListSchema), listConversationsHandler);
router.get("/:conversationId", authenticate, validate(conversationParamsSchema), getConversationMessagesHandler);
router.post("/", authenticate, authorizePermissions(PERMISSIONS.MESSAGE_SEND), messageLimiter, validate(sendMessageSchema), sendMessageHandler);

export const messageRoutes = router;
