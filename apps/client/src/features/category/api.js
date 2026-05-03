import { httpClient } from "@/shared/api/http-client.js";

function buildQueryString(query = {}) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });

  return params.toString() ? `?${params.toString()}` : "";
}

export const categoryApi = {
  list: async (query = {}) => {
    const { manageView, ...filters } = query;
    const endpoint = manageView ? "/categories/manage" : "/categories";
    const response = await httpClient(`${endpoint}${buildQueryString(filters)}`);
    return response.data;
  },
  getById: async (categoryId, options = {}) => {
    const endpoint = options.manageView
      ? `/categories/manage/${categoryId}`
      : `/categories/${categoryId}`;
    const response = await httpClient(endpoint);
    return response.data;
  },
  create: async (payload) => {
    const response = await httpClient("/categories", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  update: async (categoryId, payload) => {
    const response = await httpClient(`/categories/${categoryId}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  remove: async (categoryId) => {
    const response = await httpClient(`/categories/${categoryId}`, {
      method: "DELETE"
    });

    return response.data;
  },
  archive: async (categoryId) => categoryApi.remove(categoryId)
};
