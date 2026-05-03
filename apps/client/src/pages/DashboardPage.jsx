import { DASHBOARD_COPY, PERMISSIONS, ROLES } from "@upwork-clone/shared";
import { StatCard } from "../components/StatCard.jsx";
import { useAuth } from "../state/AuthContext.jsx";

const dashboardStats = [
  ["Marketplace Access", "Full", "Projects, gigs, payments and settings are open"],
  ["Admin Tools", "Enabled", "Moderation, disputes and platform settings are available"],
  ["Role Gates", "Off", "Permissions can be configured again later"]
];

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <section className="stack">
      <div className="card hero-card">
        <p className="eyebrow">General user</p>
        <h2>{user.firstName}, your control center is ready.</h2>
        <p className="lead">{DASHBOARD_COPY[ROLES.USER]}</p>
      </div>

      <section className="stats-grid">
        {dashboardStats.map(([label, value, hint]) => (
          <StatCard key={label} label={label} value={value} hint={hint} />
        ))}
      </section>

      <section className="card">
        <h3>Granted permissions</h3>
        <div className="pill-row">
          {(user.permissions || []).map((permission) => (
            <span className="pill" key={permission}>
              {permission}
            </span>
          ))}
          {!user.permissions?.length && (
            <span className="pill">{PERMISSIONS.ACCOUNT_MANAGE_SELF}</span>
          )}
        </div>
      </section>
    </section>
  );
}
