import { Server } from "socket.io";
import { logger } from "../utils/logger.js";

let io = null;

export const attachSocketServer = (httpServer, clientUrl) => {
  io = new Server(httpServer, {
    cors: {
      origin: clientUrl,
      credentials: true
    }
  });

  io.on("connection", (socket) => {
    logger.request("Socket connected", { socketId: socket.id });

    socket.on("conversation:join", (conversationId) => {
      socket.join(conversationId);
    });
  });

  return io;
};

export const emitSocketEvent = (room, eventName, payload) => {
  if (!io) {
    return;
  }

  io.to(room).emit(eventName, payload);
};
