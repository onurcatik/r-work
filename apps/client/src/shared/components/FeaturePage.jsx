import {
  Alert,
  Badge,
  Button,
  Card,
  Pagination,
  Skeleton,
  StatCard,
  Table
} from "@/shared/ui/index.js";
import { Link } from "react-router-dom";

export function FeaturePage({
  eyebrow,
  title,
  description,
  badges = [],
  alerts = [],
  metrics = [],
  sections = [],
  table,
  actionLabel,
  actionHref,
  children
}) {
  return (
    <div className="feature-stack">
      <Card className="hero-card">
        <div className="hero-card__row">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2>{title}</h2>
          </div>
          {actionLabel ? (
            <Link className="cta-link" to={actionHref}>
              {actionLabel}
            </Link>
          ) : null}
        </div>
        <p className="lead">{description}</p>
        <div className="pill-row">
          {badges.map((badge) => (
            <Badge key={badge}>{badge}</Badge>
          ))}
        </div>
      </Card>

      {alerts.length ? (
        <div className="stack-compact">
          {alerts.map((alert) => (
            <Alert
              key={alert.title}
              description={alert.description}
              title={alert.title}
              tone={alert.tone}
            />
          ))}
        </div>
      ) : null}

      {metrics.length ? (
        <div className="stats-grid">
          {metrics.map((metric) => (
            <StatCard key={metric.label} {...metric} />
          ))}
        </div>
      ) : null}

      {sections.length ? (
        <div className="content-grid">
          {sections.map((section) => (
            <Card key={section.title}>
              <div className="section-heading">
                <h3>{section.title}</h3>
                {section.tag ? <Badge tone="success">{section.tag}</Badge> : null}
              </div>
              <p>{section.description}</p>
              {section.items ? (
                <ul className="bullet-list">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
              {section.loading ? <Skeleton className="section-skeleton" /> : null}
            </Card>
          ))}
        </div>
      ) : null}

      {table ? (
        <Card>
          <div className="section-heading">
            <h3>{table.title}</h3>
            <Button type="button" variant="ghost">
              Saved filters
            </Button>
          </div>
          <Table columns={table.columns} rows={table.rows} />
          <Pagination currentPage={1} totalPages={6} />
        </Card>
      ) : null}

      {children}
    </div>
  );
}
