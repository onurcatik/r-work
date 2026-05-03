import { Outlet } from "react-router-dom";
import { Breadcrumbs, Navbar, Sidebar } from "@/shared/ui/index.js";
import { adminNavigation } from "@/shared/config/navigation.js";
import { useAuthStore } from "@/state/auth-store.js";

export function AdminLayout() {
  const user = useAuthStore((state) => state.session?.user);

  return (
    <div className="workspace-shell admin-shell">
      <Sidebar items={adminNavigation} title="Platform Control" />
      <div className="workspace-content">
        <Navbar
          compact
          items={[]}
          subtitle={user ? "general user" : ""}
          title="Marketplace control center"
        />
        <div className="page-shell">
          <Breadcrumbs />
          <Outlet />
        </div>
      </div>
    </div>
  );
}
