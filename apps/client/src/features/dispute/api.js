import { httpClient } from "@/shared/api/http-client.js";

export const disputeApi = {
  create: async (payload) => {
    const response = await httpClient("/disputes", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  list: async () => {
    const response = await httpClient("/disputes");
    return response.data;
  },
  resolve: async (disputeId, payload) => {
    const response = await httpClient(`/disputes/${disputeId}/resolve`, {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  }
};
