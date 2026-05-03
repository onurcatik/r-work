import { httpClient } from "@/shared/api/http-client.js";

export const paymentApi = {
  checkout: async (payload) => {
    const response = await httpClient("/payments/checkout", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  getLedger: async () => {
    const response = await httpClient("/payments/ledger");
    return response.data;
  }
};
