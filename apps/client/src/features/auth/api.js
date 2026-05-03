import { httpClient } from "@/shared/api/http-client.js";

export const authApi = {
  register: async (payload) => {
    const response = await httpClient("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  verifyEmail: async ({ token }) => {
    const response = await httpClient("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token })
    });

    return response.data;
  },
  login: async (payload) => {
    const response = await httpClient("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    return response.data;
  },
  getMe: async () => {
    const response = await httpClient("/auth/me");
    return response.data;
  },
  requestPasswordReset: async ({ email }) => {
    const response = await httpClient("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email })
    });

    return {
      ...response.data,
      email
    };
  }
};
