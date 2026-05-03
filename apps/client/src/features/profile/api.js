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

export const profileApi = {
  list: async (query = {}) => {
    const params = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value);
      }
    });
    const response = await httpClient(`/profiles${params.toString() ? `?${params.toString()}` : ""}`);
    return normalizeListResponse(response);
  },
  getById: async (profileId) => {
    const response = await httpClient(`/profiles/${profileId}`);
    return response.data;
  }
};
