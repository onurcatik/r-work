import { getEntityId } from "@/shared/lib/formatters.js";
import { RatingSummary } from "./RatingSummary.jsx";
import { ReviewCard } from "./ReviewCard.jsx";
import { ReviewEmptyState } from "./ReviewEmptyState.jsx";

export function ReviewList({
  reviews,
  isLoading,
  isError,
  onRetry,
  emptyText = "No reviews yet.",
  showSummary = false,
  summary
}) {
  if (isLoading) {
    return (
      <div className="grid gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            className="h-36 animate-pulse rounded-[28px] border border-slate-200 bg-white"
            key={index}
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-[28px] border border-red-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-red-600">Reviews could not be loaded.</p>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          The review API returned an error. You can retry without leaving this page.
        </p>
        {onRetry ? (
          <button
            className="mt-4 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            onClick={onRetry}
            type="button"
          >
            Retry
          </button>
        ) : null}
      </div>
    );
  }

  if (!reviews?.length) {
    return (
      <ReviewEmptyState
        description={emptyText}
        title="No published reviews"
      />
    );
  }

  return (
    <div className="space-y-4">
      {showSummary ? (
        <RatingSummary
          average={summary?.average}
          count={summary?.count}
          reviews={reviews}
        />
      ) : null}
      <div className="grid gap-4">
        {reviews.map((review) => (
          <ReviewCard
            key={getEntityId(review) || `${review.reviewer?.id}-${review.createdAt}`}
            review={review}
          />
        ))}
      </div>
    </div>
  );
}
