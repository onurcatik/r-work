import { DASHBOARD_COPY, ROLES } from "@upwork-clone/shared";

export function RoleGrid() {
  return (
    <section className="role-grid">
      <article className="card">
        <p className="badge">General user</p>
        <p>{DASHBOARD_COPY[ROLES.USER]}</p>
      </article>
    </section>
  );
}
