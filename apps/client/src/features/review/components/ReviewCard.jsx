import {
  formatName,
  formatRating,
  getInitials
} from "@/shared/lib/formatters.js";

function formatReviewDate(value) {
  if (!value) {
    return "Recently";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

export function ReviewCard({ review, compact = false }) {
  const reviewerName = formatName(review?.reviewer);
  const sourceTitle = review?.gig?.title || review?.project?.title || review?.contract?.title;

  return (
    <article className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
          {getInitials(reviewerName) || "★"}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-950">{reviewerName}</p>
              <p className="mt-1 text-xs text-slate-400">{formatReviewDate(review?.createdAt)}</p>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
              ★ {formatRating(review?.rating)}
            </span>
          </div>

          {sourceTitle && !compact ? (
            <p className="mt-3 rounded-2xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
              Related to: {sourceTitle}
            </p>
          ) : null}

          <p className="mt-3 text-sm leading-7 text-slate-600">
            {review?.comment || "The buyer left a rating without written feedback."}
          </p>

          {!compact && (review?.skillRating || review?.communicationRating || review?.deliveryRating) ? (
            <div className="mt-4 grid gap-2 text-xs font-medium text-slate-500 sm:grid-cols-3">
              {review.skillRating ? <span>Skill: {formatRating(review.skillRating)}</span> : null}
              {review.communicationRating ? (
                <span>Communication: {formatRating(review.communicationRating)}</span>
              ) : null}
              {review.deliveryRating ? (
                <span>Delivery: {formatRating(review.deliveryRating)}</span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
