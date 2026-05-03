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

export const projectApi = {
  list: async (query = {}) => {
    const params = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value);
      }
    });

    const response = await httpClient(`/projects${params.toString() ? `?${params.toString()}` : ""}`);
    return normalizeListResponse(response);
  },
  getById: async (projectId) => {
    const response = await httpClient(`/projects/${projectId}`);
    return response.data;
  },
  listMine: async (query = {}) => {
    const params = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value);
      }
    });

    const response = await httpClient(`/projects/mine${params.toString() ? `?${params.toString()}` : ""}`);
    return normalizeListResponse(response);
  },
  create: async (payload) => {
    const response = await httpClient("/projects", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  publish: async (projectId) => {
    const response = await httpClient(`/projects/${projectId}/publish`, {
      method: "POST"
    });

    return response.data;
  },
  saveJob: async (projectId) => {
    const response = await httpClient("/search/saved-items", {
      method: "POST",
      body: JSON.stringify({
        itemType: "project",
        entityId: projectId
      })
    });

    return response.data;
  },
  unsaveJob: async (projectId) => {
    const response = await httpClient(`/search/saved-items/project/${projectId}`, {
      method: "DELETE"
    });

    return response.data;
  },
  listSavedJobs: async () => {
    const response = await httpClient("/search/saved-items");
    return response.data;
  },
  trackRecentView: async (payload) => {
    const response = await httpClient("/search/recent-views", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  flagJob: async (payload) => {
    const response = await httpClient("/reports", {
      method: "POST",
      body: JSON.stringify({
        entityType: "project",
        ...payload
      })
    });

    return response.data;
  }
};
