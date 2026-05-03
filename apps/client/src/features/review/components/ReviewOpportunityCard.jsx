import {
  formatCurrency,
  formatName
} from "@/shared/lib/formatters.js";

function formatCompletedAt(value) {
  if (!value) {
    return "Completed recently";
  }

  return `Completed ${new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value))}`;
}

export function ReviewOpportunityCard({ opportunity, active, onSelect }) {
  const sourceLabel = opportunity.sourceType === "gig_order" ? "Gig order" : "Project contract";

  return (
    <button
      className={`w-full rounded-[24px] border p-4 text-left transition ${
        active ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white hover:bg-slate-50"
      }`}
      onClick={onSelect}
      type="button"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
            {sourceLabel}
          </p>
          <h3 className="mt-2 font-semibold text-slate-950">{opportunity.title}</h3>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-emerald-700">
          {formatCurrency(opportunity.budgetAmount, opportunity.currency)}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-500">
        <span>Counterparty: {formatName(opportunity.counterparty)}</span>
        <span>{formatCompletedAt(opportunity.completedAt)}</span>
      </div>
      {opportunity.isUnifiedSelfContract ? (
        <p className="mt-3 rounded-2xl bg-emerald-100/70 px-3 py-2 text-xs font-medium text-emerald-800">
          Unified user mode: buyer and seller point to the same demo account for this order.
        </p>
      ) : null}
    </button>
  );
}
