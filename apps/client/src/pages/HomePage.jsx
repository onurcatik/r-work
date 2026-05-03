import { RoleGrid } from "../components/RoleGrid.jsx";

export function HomePage() {
  return (
    <section className="stack">
      <div className="hero card hero-card">
        <p className="eyebrow">Upwork + Fiverr Inspired</p>
        <h2>Production-minded freelancer marketplace foundation</h2>
        <p className="lead">
          This starter covers the multi-role product core: auth, permissions,
          protected routing and scalable module boundaries for projects, gigs,
          contracts and payments.
        </p>
      </div>
      <RoleGrid />
    </section>
  );
}
