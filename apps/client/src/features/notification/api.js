import { httpClient } from "@/shared/api/http-client.js";

export const notificationApi = {
  list: async () => {
    const response = await httpClient("/notifications");
    return response.data;
  },
  markRead: async (notificationId) => {
    const response = await httpClient(`/notifications/${notificationId}/read`, {
      method: "POST"
    });

    return response.data;
  }
};
