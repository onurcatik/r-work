import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/shared/lib/cn.js";
import { Button } from "./controls.jsx";

export function Navbar({
  title,
  subtitle,
  items,
  cta,
  trailingAction,
  compact = false,
  onMenuToggle
}) {
  return (
    <header className={cn("topbar", compact && "topbar--compact")}>
      <div className="topbar__left">
        {onMenuToggle && (
          <Button onClick={onMenuToggle} type="button" variant="ghost">
            Menu
          </Button>
        )}
        <div>
          <p className="eyebrow">{subtitle}</p>
          <h1>{title}</h1>
        </div>
      </div>
      <nav className="topnav">
        {items.map((item) => (
          <NavLink key={item.href} to={item.href}>
            {item.label}
          </NavLink>
        ))}
        {cta ? (
          <NavLink className="cta-link" to={cta.href}>
            {cta.label}
          </NavLink>
        ) : null}
        {trailingAction ? (
          <Button onClick={trailingAction.onClick} type="button" variant="secondary">
            {trailingAction.label}
          </Button>
        ) : null}
      </nav>
    </header>
  );
}

export function Sidebar({ items = [], title, isOpen = true, onClose }) {
  return (
    <aside className={cn("sidebar", isOpen ? "is-open" : "is-collapsed")}>
      <div className="sidebar__header">
        <div>
          <p className="eyebrow">Navigation</p>
          <h2>{title}</h2>
        </div>
        {onClose ? (
          <Button onClick={onClose} type="button" variant="ghost">
            Close
          </Button>
        ) : null}
      </div>
      <nav className="sidebar__nav">
        {items.map((item) => (
          <NavLink key={item.href} to={item.href}>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export function Breadcrumbs() {
  const location = useLocation();
  const parts = location.pathname.split("/").filter(Boolean);
  const crumbs = parts.map((part, index) => ({
    label: part.replaceAll("-", " "),
    href: `/${parts.slice(0, index + 1).join("/")}`
  }));

  return (
    <div className="breadcrumbs">
      <NavLink to="/">Home</NavLink>
      {crumbs.map((crumb) => (
        <NavLink key={crumb.href} to={crumb.href}>
          {crumb.label}
        </NavLink>
      ))}
    </div>
  );
}

export function Dropdown({ label, items }) {
  return (
    <details className="dropdown">
      <summary>{label}</summary>
      <div className="dropdown__menu">
        {items.map((item) => (
          <button key={item.label} onClick={item.onClick} type="button">
            {item.label}
          </button>
        ))}
      </div>
    </details>
  );
}

export function Tabs({ items, activeKey, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {items.map((item) => (
        <button
          key={item.key}
          className={cn("tabs__item", activeKey === item.key && "is-active")}
          onClick={() => onChange(item.key)}
          role="tab"
          type="button"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function Pagination({ currentPage, totalPages }) {
  return (
    <div className="pagination">
      <Button type="button" variant="ghost">
        Prev
      </Button>
      <span>
        Page {currentPage} / {totalPages}
      </span>
      <Button type="button" variant="ghost">
        Next
      </Button>
    </div>
  );
}
