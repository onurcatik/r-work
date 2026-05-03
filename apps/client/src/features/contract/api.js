import { httpClient } from "@/shared/api/http-client.js";

export const contractApi = {
  getById: async (contractId) => {
    const response = await httpClient(`/contracts/${contractId}`);
    return response.data;
  },
  complete: async (contractId) => {
    const response = await httpClient(`/contracts/${contractId}/complete`, {
      method: "POST",
      body: JSON.stringify({})
    });

    return response.data;
  }
};
