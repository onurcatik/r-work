import { httpClient } from "@/shared/api/http-client.js";

function normalizeListResponse(response) {
  const data = response.data || [];

  return {
    data,
    items: data,
    pagination: response.pagination || null,
    meta: response.meta || null
  };
}

export const gigApi = {
  list: async (query = {}) => {
    const params = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value);
      }
    });

    const response = await httpClient(`/gigs${params.toString() ? `?${params.toString()}` : ""}`);
    return normalizeListResponse(response);
  },
  getById: async (gigId) => {
    const response = await httpClient(`/gigs/${gigId}`);
    return response.data;
  },
  purchase: async (gigId, payload) => {
    const response = await httpClient(`/gigs/${gigId}/purchase`, {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  }
};
