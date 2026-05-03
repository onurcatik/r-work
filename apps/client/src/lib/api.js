const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

export const apiFetch = async (path, options = {}) => {
  const auth = window.localStorage.getItem("marketplace-auth");
  const session = auth ? JSON.parse(auth) : null;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(session?.tokens?.accessToken
        ? { Authorization: `Bearer ${session.tokens.accessToken}` }
        : {}),
      ...(options.headers || {})
    }
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.message || "Request failed");
  }

  return payload;
};
