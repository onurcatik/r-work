import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "../lib/api.js";

const AuthContext = createContext(null);
const STORAGE_KEY = "marketplace-auth";

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const persisted = window.localStorage.getItem(STORAGE_KEY);

    if (!persisted) {
      setIsReady(true);
      return;
    }

    let parsed = null;

    try {
      parsed = JSON.parse(persisted);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      setIsReady(true);
      return;
    }

    setSessionState(parsed);

    apiFetch("/auth/me")
      .then((payload) => {
        setSessionState((current) => ({
          ...current,
          user: payload.data
        }));
      })
      .catch(() => {
        window.localStorage.removeItem(STORAGE_KEY);
        setSessionState(null);
      })
      .finally(() => {
        setIsReady(true);
      });
  }, []);

  const setSession = (nextSession) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSessionState(nextSession);
  };

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setSessionState(null);
  };

  const value = {
    isReady,
    session,
    user: session?.user || null,
    setSession,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
