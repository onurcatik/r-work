import { formatRating } from "@/shared/lib/formatters.js";

export function RatingSummary({ reviews = [], average, count, pendingCount = 0 }) {
  const reviewCount = Number(count ?? reviews.length ?? 0);
  const averageRating =
    average ??
    (reviewCount
      ? reviews.reduce((total, review) => total + Number(review.rating || 0), 0) / reviewCount
      : 0);

  const scoreWidth = Math.min(100, Math.max(0, (Number(averageRating || 0) / 5) * 100));

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Average rating</p>
        <div className="mt-2 flex items-end gap-2">
          <p className="text-3xl font-semibold text-slate-950">{formatRating(averageRating)}</p>
          <span className="pb-1 text-sm font-medium text-amber-600">/ 5</span>
        </div>
        <div className="mt-4 h-2 rounded-full bg-slate-100">
          <div className="h-2 rounded-full bg-amber-400" style={{ width: `${scoreWidth}%` }} />
        </div>
      </div>
      <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Published reviews</p>
        <p className="mt-2 text-3xl font-semibold text-slate-950">
          {reviewCount.toLocaleString()}
        </p>
        <p className="mt-2 text-sm text-slate-500">Visible public feedback records.</p>
      </div>
      <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Pending feedback</p>
        <p className="mt-2 text-3xl font-semibold text-slate-950">
          {Number(pendingCount || 0).toLocaleString()}
        </p>
        <p className="mt-2 text-sm text-slate-500">Completed contracts ready to review.</p>
      </div>
    </div>
  );
}
