import { httpClient } from "@/shared/api/http-client.js";

export const commentApi = {
  listByEntity: async ({ entityType, entityId }) => {
    const response = await httpClient(`/comments/${entityType}/${entityId}`);
    return response.data;
  },
  create: async (payload) => {
    const response = await httpClient("/comments", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  update: async (commentId, payload) => {
    const response = await httpClient(`/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  remove: async (commentId) => {
    const response = await httpClient(`/comments/${commentId}`, {
      method: "DELETE"
    });

    return response.data;
  }
};
