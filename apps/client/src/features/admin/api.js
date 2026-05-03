import { httpClient } from "@/shared/api/http-client.js";

export const adminApi = {
  getDashboard: async () => {
    const response = await httpClient("/admin/dashboard");
    return response.data;
  },
  listReports: async (query = {}) => {
    const params = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value);
      }
    });

    const response = await httpClient(`/reports${params.toString() ? `?${params.toString()}` : ""}`);
    return response.data;
  },
  listSettings: async () => {
    const response = await httpClient("/admin/settings");
    return response.data;
  },
  updateSetting: async (payload) => {
    const response = await httpClient("/admin/settings", {
      method: "PUT",
      body: JSON.stringify(payload)
    });

    return response.data;
  }
};
