import { httpClient } from "@/shared/api/http-client.js";

export const messageApi = {
  listConversations: async () => {
    const response = await httpClient("/messages");
    return response.data;
  },
  getConversationMessages: async (conversationId) => {
    const response = await httpClient(`/messages/${conversationId}`);
    return response.data;
  },
  sendMessage: async (payload) => {
    const response = await httpClient("/messages", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  }
};
