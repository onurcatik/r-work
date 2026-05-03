import { create } from "zustand";

export const useUiStore = create((set) => ({
  isSidebarOpen: true,
  toasts: [],
  toggleSidebar: () =>
    set((state) => ({
      isSidebarOpen: !state.isSidebarOpen
    })),
  closeSidebar: () => set({ isSidebarOpen: false }),
  pushToast: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        {
          id: crypto.randomUUID(),
          tone: "info",
          ...toast
        }
      ]
    })),
  dismissToast: (toastId) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== toastId)
    }))
}));
