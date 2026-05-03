import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { queryClient } from "@/shared/api/query-client.js";
import { ToastViewport } from "@/shared/ui/index.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";
import { authApi } from "@/features/auth/api.js";

export function AppProviders({ children }) {
  const hydrate = useAuthStore((state) => state.hydrate);
  const markReady = useAuthStore((state) => state.markReady);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const pushToast = useUiStore((state) => state.pushToast);
  const session = useAuthStore((state) => state.session);

  useEffect(() => {
    const bootstrap = async () => {
      hydrate();

      try {
        const currentSession = useAuthStore.getState().session;

        if (currentSession?.tokens?.accessToken) {
          const profile = await authApi.getMe();
          refreshProfile(profile);
        }
      } catch (error) {
        useAuthStore.getState().clearSession();
        pushToast({
          title: "Session ended",
          description: "Please sign in again to continue safely.",
          tone: "warning"
        });
      } finally {
        markReady(true);
      }
    };

    bootstrap();
  }, [hydrate, markReady, pushToast, refreshProfile]);

  useEffect(() => {
    if (!session?.user) {
      return;
    }

    document.title = `${session.user.firstName} | Freelancer Marketplace`;
  }, [session]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ToastViewport />
    </QueryClientProvider>
  );
}
