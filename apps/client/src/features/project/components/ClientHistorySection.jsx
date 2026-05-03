import { useState } from "react";
import { formatCurrency, truncateText } from "@/shared/lib/formatters.js";

function HistoryCard({ item }) {
  const [expanded, setExpanded] = useState(false);
  const feedback = expanded ? item.feedback : truncateText(item.feedback, 150);

  return (
    <article className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">{item.title}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {item.contractType} · {item.workDate ? new Date(item.workDate).toLocaleDateString() : "Recent"}
          </p>
        </div>
        <p className="text-lg font-semibold text-slate-950">{formatCurrency(item.amount || 0)}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
        <span>Client to freelancer: {item.clientToFreelancerRating || "N/A"} / 5</span>
        <span>Freelancer to client: {item.freelancerToClientRating || "N/A"} / 5</span>
      </div>

      <p className="mt-4 text-sm leading-7 text-slate-600">
        {feedback || "No written feedback provided."}
        {item.feedback?.length > 150 ? (
          <button
            className="ml-2 font-semibold text-emerald-700"
            onClick={() => setExpanded((value) => !value)}
            type="button"
          >
            {expanded ? "less" : "more"}
          </button>
        ) : null}
      </p>
    </article>
  );
}

export function ClientHistorySection({ history }) {
  if (!history?.length) {
    return (
      <div className="rounded-[30px] border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        This client does not have visible recent history yet.
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {history.map((item, index) => (
        <HistoryCard item={item} key={`${item.title}-${index}`} />
      ))}
    </div>
  );
}
