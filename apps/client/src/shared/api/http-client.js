import { env } from "@/shared/config/env.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";

let refreshPromise = null;

async function parsePayload(response) {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  return response.json();
}

function toFieldErrors(details) {
  if (!Array.isArray(details)) {
    return null;
  }

  return details.reduce((accumulator, detail) => {
    const rawPath = String(detail.path || "").replace(/^(body|query|params)\./, "");

    if (rawPath && !accumulator[rawPath]) {
      accumulator[rawPath] = detail.message;
    }

    return accumulator;
  }, {});
}

async function refreshAccessToken() {
  const session = useAuthStore.getState().session;
  const refreshToken = session?.tokens?.refreshToken;

  if (!refreshToken) {
    return null;
  }

  if (!refreshPromise) {
    refreshPromise = fetch(`${env.apiBaseUrl}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ refreshToken })
    })
      .then(async (response) => {
        const payload = await parsePayload(response);

        if (!response.ok || !payload?.data) {
          throw new Error(payload?.message || "Session refresh failed");
        }

        useAuthStore.getState().setSession(payload.data);
        return payload.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function handleUnauthorized() {
  useAuthStore.getState().clearSession();
  useUiStore.getState().pushToast({
    title: "Session expired",
    description: "Please sign in again to keep working securely.",
    tone: "warning"
  });

  if (window.location.pathname !== "/auth/session-expired") {
    window.location.assign("/auth/session-expired");
  }
}

export async function httpClient(path, options = {}, retry = true) {
  const session = useAuthStore.getState().session;
  const hasBody = options.body !== undefined && options.body !== null;
  const baseHeaders = {
    ...(session?.tokens?.accessToken
      ? { Authorization: `Bearer ${session.tokens.accessToken}` }
      : {}),
    ...(options.headers || {})
  };

  if (hasBody && !baseHeaders["Content-Type"]) {
    baseHeaders["Content-Type"] = "application/json";
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...options,
    headers: baseHeaders
  });

  const payload = await parsePayload(response);

  if (response.status === 401 && retry && session?.tokens?.refreshToken) {
    try {
      await refreshAccessToken();
      return httpClient(path, options, false);
    } catch {
      handleUnauthorized();
      throw new Error("Session expired");
    }
  }

  if (response.status === 401) {
    handleUnauthorized();
  }

  if (!response.ok) {
    const responseErrors = payload?.errors || payload?.details || null;
    const details = Array.isArray(responseErrors)
      ? responseErrors
      : responseErrors?.details || null;
    const fieldErrors = Array.isArray(responseErrors)
      ? toFieldErrors(responseErrors)
      : responseErrors?.fieldErrors || null;
    const error = new Error(payload?.message || "Request failed");
    error.status = response.status;
    error.details = details;
    error.fieldErrors = fieldErrors;
    throw error;
  }

  return payload;
}
