import { emitSocketEvent } from "../../sockets/index.js";
import { MessageThread } from "./message-thread.model.js";
import { messageRepository } from "./message.repository.js";

export const ensureConversationThread = async ({
  conversationId,
  contextType = "general",
  participants = [],
  projectId = null,
  contractId = null,
  gigId = null,
  disputeId = null
}) => {
  const existing = await MessageThread.findOne({ conversationId });

  if (existing) {
    return existing;
  }

  return MessageThread.create({
    conversationId,
    contextType,
    project: projectId,
    contract: contractId,
    gig: gigId,
    dispute: disputeId,
    participants: participants.map((participant) => ({
      user: participant.user || participant,
      role: participant.role || null,
      unreadCount: 0
    })),
    lastActivityAt: new Date(),
    status: "active"
  });
};

export const postSystemMessage = async ({
  conversationId,
  threadId = null,
  projectId = null,
  contractId = null,
  body,
  recipientIds = [],
  systemType = "system"
}) =>
  messageRepository.create({
    conversationId,
    thread: threadId,
    project: projectId,
    contract: contractId,
    sender: recipientIds[0],
    recipientIds,
    body,
    messageType: "system",
    readBy: [],
    systemType,
    status: "sent"
  });

export const sendMessage = async (senderId, payload) => {
  const thread = await ensureConversationThread({
    conversationId: payload.conversationId,
    contextType: payload.contractId
      ? "contract"
      : payload.projectId
        ? "project"
        : payload.gigId
          ? "gig"
          : "general",
    participants: [senderId, ...(payload.recipientIds || [])],
    projectId: payload.projectId || null,
    contractId: payload.contractId || null,
    gigId: payload.gigId || null
  });

  const message = await messageRepository.create({
    conversationId: payload.conversationId,
    thread: thread._id,
    project: payload.projectId || null,
    contract: payload.contractId || null,
    sender: senderId,
    recipientIds: payload.recipientIds,
    body: payload.body,
    attachments: payload.attachments || [],
    readBy: [senderId]
  });

  await MessageThread.findByIdAndUpdate(thread._id, {
    lastMessageSnapshot: {
      messageId: message._id,
      sender: senderId,
      body: payload.body,
      createdAt: message.createdAt
    },
    lastActivityAt: message.createdAt
  });

  emitSocketEvent(payload.conversationId, "message:new", {
    conversationId: payload.conversationId,
    messageId: message._id.toString()
  });

  return message;
};

export const getConversationMessages = (conversationId) =>
  messageRepository.list(
    { conversationId },
    { sort: "createdAt", limit: 100, skip: 0 },
    {
      populate: { path: "sender", select: "firstName lastName" }
    }
  );

export const listConversations = async (userId) => {
  const items = await MessageThread.find({
    "participants.user": userId
  })
    .populate({ path: "participants.user", select: "firstName lastName role" })
    .populate({ path: "lastMessageSnapshot.sender", select: "firstName lastName" })
    .populate({ path: "contract", select: "title status" })
    .populate({ path: "project", select: "title status" })
    .populate({ path: "gig", select: "title status" })
    .sort({ lastActivityAt: -1 });

  return items;
};
