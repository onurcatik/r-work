import { httpClient } from "@/shared/api/http-client.js";

export const reviewApi = {
  create: async (payload) => {
    const response = await httpClient("/reviews", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  listMine: async () => {
    const response = await httpClient("/reviews/me");
    return response.data;
  },
  listOpportunities: async () => {
    const response = await httpClient("/reviews/opportunities");
    return response.data;
  },
  listForUser: async (userId) => {
    const response = await httpClient(`/reviews/user/${userId}`);
    return response.data;
  },
  listForGig: async (gigId) => {
    const response = await httpClient(`/reviews/gig/${gigId}`);
    return response.data;
  }
};
