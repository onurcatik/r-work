import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  formatCurrency,
  formatRelativeTime,
  truncateText
} from "@/shared/lib/formatters.js";

function ratingStars(value) {
  const rating = Math.max(0, Math.min(5, Math.round(Number(value || 0))));
  return `${"★".repeat(rating)}${"☆".repeat(5 - rating)}`;
}

function budgetLabel(project) {
  if (project.budgetType === "fixed") {
    return `${formatCurrency(project.fixedPrice || project.budgetRange?.min || 0)} fixed`;
  }

  return `${formatCurrency(project.hourlyMin || project.budgetRange?.min || 0)} - ${formatCurrency(project.hourlyMax || project.budgetRange?.max || 0)} / hr`;
}

function proposalRangeLabel(project) {
  if (project.proposalsRange?.label) {
    return project.proposalsRange.label;
  }

  if (project.proposalCount >= 20) {
    return "20 to 50";
  }

  if (project.proposalCount >= 10) {
    return "10 to 15";
  }

  return "Less than 5";
}

export function JobRequestCard({
  project,
  isSaved = false,
  onToggleSave,
  onHide
}) {
  const [expanded, setExpanded] = useState(false);
  const preview = useMemo(
    () => (expanded ? project.description : truncateText(project.description, 180)),
    [expanded, project.description]
  );

  return (
    <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300 hover:shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm text-slate-500">{formatRelativeTime(project.publishedAt || project.createdAt)}</p>
          <Link
            className="text-2xl font-semibold leading-tight text-slate-950 transition hover:text-emerald-700"
            to={`/jobs/${project.id}`}
          >
            {project.title}
          </Link>
          <div className="flex flex-wrap gap-3 text-sm text-slate-600">
            <span>{project.budgetType === "fixed" ? "Fixed price" : "Hourly"}</span>
            <span>{project.experienceLevel || "Intermediate"}</span>
            <span>{budgetLabel(project)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              isSaved
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
            onClick={() => onToggleSave?.(project)}
            type="button"
          >
            {isSaved ? "Saved" : "Save job"}
          </button>
          <button
            className="rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-50"
            onClick={() => onHide?.(project)}
            type="button"
          >
            Hide
          </button>
        </div>
      </div>

      <p className="mt-5 text-sm leading-8 text-slate-600">
        {preview}
        {project.description?.length > 180 ? (
          <button
            className="ml-2 font-semibold text-emerald-700"
            onClick={() => setExpanded((value) => !value)}
            type="button"
          >
            {expanded ? "less" : "more"}
          </button>
        ) : null}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {(project.skills || []).map((skill) => (
          <span
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
            key={skill}
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            Client
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-950">
            {project.clientSnapshot?.paymentVerified || project.paymentVerified ? "Payment verified" : "Payment unverified"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {project.clientStats?.country || project.locationPreference?.country || "Remote"}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            Client score
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-950">
            {Number(project.clientStats?.ratingAverage || project.clientSnapshot?.averageRating || 0).toFixed(1)} / 5
          </p>
          <p className="mt-1 text-xs tracking-[0.16em] text-amber-500">
            {ratingStars(project.clientStats?.ratingAverage || project.clientSnapshot?.averageRating || 0)}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {formatCurrency(project.clientStats?.totalSpent || project.clientSnapshot?.totalSpend || 0)} spent
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            Proposals
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-950">{proposalRangeLabel(project)}</p>
          <p className="mt-1 text-sm text-slate-500">{project.proposalCount || 0} received</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            Location
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-950">
            {project.locationPreference?.isWorldwide ? "Remote" : project.locationPreference?.country || "Remote"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {project.projectDuration || "Open timeline"}
          </p>
        </div>
      </div>
    </article>
  );
}
