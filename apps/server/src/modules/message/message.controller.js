import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  listConversations,
  getConversationMessages,
  sendMessage
} from "./message.service.js";

export const listConversationsHandler = asyncHandler(async (req, res) => {
  const conversations = await listConversations(req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Conversations loaded",
      data: conversations
    })
  );
});

export const sendMessageHandler = asyncHandler(async (req, res) => {
  const message = await sendMessage(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Message sent",
      data: message
    })
  );
});

export const getConversationMessagesHandler = asyncHandler(async (req, res) => {
  const messages = await getConversationMessages(req.validated.params.conversationId);

  res.status(200).json(
    apiResponse({
      message: "Conversation messages loaded",
      data: messages
    })
  );
});
