import { NavLink, Outlet } from "react-router-dom";
import { Breadcrumbs } from "@/shared/ui/index.js";
import { getWorkspaceNavigation } from "@/shared/config/navigation.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";

export function WorkspaceLayout() {
  const user = useAuthStore((state) => state.session?.user);
  const logout = useAuthStore((state) => state.clearSession);
  const isSidebarOpen = useUiStore((state) => state.isSidebarOpen);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const navItems = getWorkspaceNavigation(user?.role);

  return (
    <div className="grid min-h-screen bg-slate-100 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside
        className={`border-r border-slate-200 bg-slate-950 px-5 py-6 text-white transition ${
          isSidebarOpen ? "block" : "hidden lg:block"
        }`}
      >
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-400">
              Workspace
            </p>
            <h2 className="mt-2 text-xl font-semibold">{user?.firstName || "User"}</h2>
            <p className="mt-1 text-sm text-slate-400">general user</p>
          </div>
          <button
            className="rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300 lg:hidden"
            onClick={toggleSidebar}
            type="button"
          >
            Close
          </button>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              className={({ isActive }) =>
                `block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-white text-slate-950"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`
              }
              to={item.href}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 lg:hidden"
                onClick={toggleSidebar}
                type="button"
              >
                Menu
              </button>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-600">
                  {user?.role?.replaceAll("_", " ")}
                </p>
                <h1 className="text-lg font-semibold text-slate-950">
                  Marketplace workspace
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <NavLink
                className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
                to="/app/jobs/new"
              >
                Post job request
              </NavLink>
              <button
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                onClick={() => logout()}
                type="button"
              >
                Sign out
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Breadcrumbs />
          <Outlet />
        </div>
      </div>
    </div>
  );
}
