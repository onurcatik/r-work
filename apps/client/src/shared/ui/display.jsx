import { cn } from "@/shared/lib/cn.js";

export function Card({ children, className }) {
  return <section className={cn("ui-card", className)}>{children}</section>;
}

export function Badge({ children, tone = "neutral" }) {
  return <span className={cn("ui-badge", `ui-badge--${tone}`)}>{children}</span>;
}

export function Avatar({ initials, status = "online" }) {
  return (
    <span className="ui-avatar">
      <span>{initials}</span>
      <span className={cn("ui-avatar__status", `is-${status}`)} />
    </span>
  );
}

export function Table({ columns, rows }) {
  return (
    <div className="table-wrap">
      <table className="ui-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id || index}>
              {columns.map((column) => (
                <td key={column.key}>{row[column.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <Card className="state-panel">
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </Card>
  );
}

export function LoadingState({ message = "Loading..." }) {
  return (
    <Card className="state-panel">
      <div className="skeleton-block" />
      <p>{message}</p>
    </Card>
  );
}

export function ErrorState({ title = "Something went wrong", description }) {
  return (
    <Card className="state-panel state-panel--error">
      <h3>{title}</h3>
      <p>{description}</p>
    </Card>
  );
}

export function StatCard({ label, value, hint }) {
  return (
    <Card className="stat-card">
      <p className="stat-label">{label}</p>
      <strong className="stat-value">{value}</strong>
      <p className="stat-hint">{hint}</p>
    </Card>
  );
}
