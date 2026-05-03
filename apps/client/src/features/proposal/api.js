import { httpClient } from "@/shared/api/http-client.js";

export const proposalApi = {
  create: async (payload) => {
    const response = await httpClient("/proposals", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  listForProject: async (projectId, query = {}) => {
    const params = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value);
      }
    });

    const response = await httpClient(
      `/proposals/projects/${projectId}${params.toString() ? `?${params.toString()}` : ""}`
    );

    return response.data;
  },
  shortlist: async (proposalId) => {
    const response = await httpClient(`/proposals/${proposalId}/shortlist`, {
      method: "POST"
    });

    return response.data;
  },
  accept: async (proposalId) => {
    const response = await httpClient(`/proposals/${proposalId}/accept`, {
      method: "POST"
    });

    return response.data;
  },
  reject: async (proposalId) => {
    const response = await httpClient(`/proposals/${proposalId}/reject`, {
      method: "POST"
    });

    return response.data;
  }
};
