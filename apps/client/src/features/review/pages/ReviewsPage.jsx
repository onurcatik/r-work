import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  RatingSummary,
  ReviewForm,
  ReviewList,
  ReviewOpportunityCard
} from "@/features/review/components/index.js";
import { reviewApi } from "@/features/review/api.js";
import { createReviewFormSchema } from "@/features/review/schemas.js";
import { queryClient } from "@/shared/api/query-client.js";
import { useUiStore } from "@/state/ui-store.js";

const reviewDefaults = {
  rating: 5,
  skillRating: 5,
  communicationRating: 5,
  deliveryRating: 5,
  comment: "",
  privateFeedback: ""
};

export default function ReviewsPage() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [activeOpportunity, setActiveOpportunity] = useState(null);

  const receivedReviewsQuery = useQuery({
    queryKey: ["reviews", "me"],
    queryFn: reviewApi.listMine
  });

  const opportunitiesQuery = useQuery({
    queryKey: ["reviews", "opportunities"],
    queryFn: reviewApi.listOpportunities
  });

  const form = useForm({
    resolver: zodResolver(createReviewFormSchema),
    defaultValues: reviewDefaults
  });

  const createMutation = useMutation({
    mutationFn: reviewApi.create,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["contract"] }),
        queryClient.invalidateQueries({ queryKey: ["gigs"] }),
        queryClient.invalidateQueries({ queryKey: ["gig"] }),
        queryClient.invalidateQueries({ queryKey: ["profiles"] }),
        queryClient.invalidateQueries({ queryKey: ["profile"] }),
        queryClient.invalidateQueries({ queryKey: ["home"] }),
        queryClient.invalidateQueries({ queryKey: ["marketplace"] }),
        queryClient.invalidateQueries({ queryKey: ["marketplace-overview"] })
      ]);

      form.reset(reviewDefaults);
      setActiveOpportunity(null);
      pushToast({
        title: "Review submitted",
        description: "The review was saved and marketplace rating data was refreshed.",
        tone: "success"
      });
    },
    onError: (error) => {
      Object.entries(error.fieldErrors || {}).forEach(([field, message]) => {
        if (field in reviewDefaults || field === "contractId" || field === "revieweeId") {
          form.setError(field, { type: "server", message });
        }
      });

      pushToast({
        title: "Review failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const receivedReviews = receivedReviewsQuery.data || [];
  const opportunities = opportunitiesQuery.data || [];
  const averageRating = useMemo(() => {
    if (!receivedReviews.length) {
      return 0;
    }

    return (
      receivedReviews.reduce((total, review) => total + Number(review.rating || 0), 0) /
      receivedReviews.length
    );
  }, [receivedReviews]);

  const handleOpportunitySelect = (opportunity) => {
    setActiveOpportunity(opportunity);
    form.reset(reviewDefaults);
  };

  const handleSubmit = async (values) => {
    if (!activeOpportunity) {
      return;
    }

    try {
      await createMutation.mutateAsync({
        contractId: activeOpportunity.contractId,
        revieweeId: activeOpportunity.revieweeId,
        ...values
      });
    } catch {
      // The mutation onError handler maps field errors and shows feedback.
    }
  };

  if (receivedReviewsQuery.isLoading || opportunitiesQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[36px] bg-white" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="h-32 animate-pulse rounded-[24px] bg-white" key={index} />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
          <div className="h-[360px] animate-pulse rounded-[32px] bg-white" />
          <div className="h-[360px] animate-pulse rounded-[32px] bg-white" />
        </div>
      </div>
    );
  }

  if (receivedReviewsQuery.isError || opportunitiesQuery.isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-red-600">
          Reviews unavailable
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">
          Review data could not be loaded
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
          The review history or pending review opportunities request failed. Retry both live API
          reads without refreshing the page.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            onClick={() => receivedReviewsQuery.refetch()}
            type="button"
          >
            Retry reviews
          </button>
          <button
            className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            onClick={() => opportunitiesQuery.refetch()}
            type="button"
          >
            Retry opportunities
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Reviews and ratings
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
          Review completed orders with real backend data
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Completed contracts become review opportunities, submissions persist in MongoDB, and
          gig/profile rating metrics refresh through TanStack Query invalidation.
        </p>
      </section>

      <RatingSummary
        average={averageRating}
        count={receivedReviews.length}
        pendingCount={opportunities.length}
        reviews={receivedReviews}
      />

      <section className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Ready to review
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                Completed contracts awaiting feedback
              </h2>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {opportunities.length ? (
              opportunities.map((opportunity) => (
                <ReviewOpportunityCard
                  active={activeOpportunity?.contractId === opportunity.contractId}
                  key={opportunity.contractId}
                  onSelect={() => handleOpportunitySelect(opportunity)}
                  opportunity={opportunity}
                />
              ))
            ) : (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm leading-6 text-slate-500">
                There are no completed contracts waiting for your review right now.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
            Review composer
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">
            {activeOpportunity ? "Leave structured feedback" : "Select a completed contract"}
          </h2>
          <ReviewForm
            form={form}
            isPending={createMutation.isPending}
            onSubmit={handleSubmit}
            opportunity={activeOpportunity}
          />
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Review history
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-950">Feedback you have received</h2>

        <div className="mt-6">
          <ReviewList
            emptyText="No reviews have been recorded for this account yet."
            isError={receivedReviewsQuery.isError}
            isLoading={receivedReviewsQuery.isLoading}
            onRetry={() => receivedReviewsQuery.refetch()}
            reviews={receivedReviews}
          />
        </div>
      </section>
    </div>
  );
}
