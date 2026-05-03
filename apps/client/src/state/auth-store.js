import { create } from "zustand";

const STORAGE_KEY = "marketplace-auth";

export const useAuthStore = create((set) => ({
  isReady: false,
  session: null,
  hydrate: () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);

      if (!raw) {
        return;
      }

      const session = JSON.parse(raw);
      set({ session });
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  },
  markReady: (isReady) => set({ isReady }),
  setSession: (session) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    set({ session });
  },
  refreshProfile: (user) =>
    set((state) => {
      const session = state.session
        ? {
            ...state.session,
            user
          }
        : null;

      if (session) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      }

      return { session };
    }),
  clearSession: () => {
    window.localStorage.removeItem(STORAGE_KEY);
    set({ session: null, isReady: true });
  }
}));
