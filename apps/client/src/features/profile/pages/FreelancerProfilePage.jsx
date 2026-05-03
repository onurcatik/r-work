import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { CommentSection } from "@/features/comment/components/index.js";
import { GigCard, ReviewList } from "@/features/marketplace/components/index.js";
import { profileApi } from "@/features/profile/api.js";
import { reviewApi } from "@/features/review/api.js";
import { gigApi } from "@/features/gig/api.js";
import {
  buildConversationId,
  formatCompactNumber,
  formatCurrency,
  formatName,
  formatRating,
  formatResponseTime,
  getEntityId,
  getInitials
} from "@/shared/lib/formatters.js";
import { useAuthStore } from "@/state/auth-store.js";

export default function FreelancerProfilePage() {
  const { profileId } = useParams();
  const user = useAuthStore((state) => state.session?.user);

  const profileQuery = useQuery({
    queryKey: ["profile", "public", profileId],
    queryFn: () => profileApi.getById(profileId),
    enabled: Boolean(profileId)
  });

  const sellerUserId = getEntityId(profileQuery.data?.user);

  const gigsQuery = useQuery({
    queryKey: ["gigs", "seller-profile", sellerUserId],
    queryFn: () =>
      gigApi.list({
        freelancerId: sellerUserId,
        limit: 6,
        sort: "-orderCount"
      }),
    enabled: Boolean(sellerUserId)
  });

  const reviewsQuery = useQuery({
    queryKey: ["reviews", "profile", sellerUserId],
    queryFn: () => reviewApi.listForUser(sellerUserId),
    enabled: Boolean(sellerUserId)
  });

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-80 animate-pulse rounded-[36px] bg-white" />
        <div className="h-64 animate-pulse rounded-[32px] bg-white" />
        <div className="h-[420px] animate-pulse rounded-[32px] bg-white" />
      </div>
    );
  }

  if (profileQuery.isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-950">Profile unavailable</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">{profileQuery.error.message}</p>
        <button
          className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          onClick={() => profileQuery.refetch()}
          type="button"
        >
          Retry
        </button>
      </div>
    );
  }

  const profile = profileQuery.data;
  const sellerName = formatName(profile?.user);
  const messageHref =
    user && sellerUserId
      ? `/app/messages?conversationId=${encodeURIComponent(
          buildConversationId({
            buyerId: user.id,
            sellerId: sellerUserId,
            gigId: `profile-${profileId}`
          })
        )}&recipientId=${encodeURIComponent(sellerUserId)}&sellerName=${encodeURIComponent(
          sellerName
        )}`
      : "/auth/login";

  return (
    <div className="space-y-6 pb-8">
      <section className="overflow-hidden rounded-[38px] border border-slate-200 bg-[linear-gradient(135deg,#061f1f_0%,#0f766e_42%,#edf9f7_100%)] p-8 text-white shadow-sm">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 text-2xl font-semibold backdrop-blur">
                {getInitials(sellerName)}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-emerald-100">
                  Seller profile
                </p>
                <h1 className="mt-2 text-4xl font-semibold">{sellerName}</h1>
                <p className="mt-2 text-base text-emerald-50/90">
                  {profile?.title || profile?.headline || "Freelance service specialist"}
                </p>
              </div>
            </div>

            <p className="mt-6 max-w-3xl text-sm leading-8 text-emerald-50/90 sm:text-base">
              {profile?.bio || profile?.overview || "This seller profile is connected to live marketplace profile data, trust signals and active service listings."}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {(profile?.skills || []).slice(0, 6).map((skill) => (
                <span
                  className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white/90"
                  key={skill}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="w-full max-w-md rounded-[32px] bg-white/95 p-6 text-slate-950 shadow-xl shadow-slate-950/10">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[22px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Rating
                </p>
                <p className="mt-2 text-2xl font-semibold">{formatRating(profile?.ratingAverage)}</p>
              </div>
              <div className="rounded-[22px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Jobs
                </p>
                <p className="mt-2 text-2xl font-semibold">
                  {formatCompactNumber(profile?.completedJobs)}
                </p>
              </div>
              <div className="rounded-[22px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Hourly rate
                </p>
                <p className="mt-2 text-2xl font-semibold">{formatCurrency(profile?.hourlyRate || 0)}</p>
              </div>
              <div className="rounded-[22px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Response
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {formatResponseTime(profile?.responseTimeHours)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <Link
                className="rounded-full px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800 bg-green-700"
                to={messageHref}
              >
                Message seller
              </Link>
              <Link
                className="rounded-full border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                to={`/gigs?freelancerId=${encodeURIComponent(sellerUserId)}`}
              >
                View services
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Portfolio and expertise
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Seller profile details
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {(profile?.portfolio || []).length ? (
                profile.portfolio.map((item, index) => (
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5" key={`${item.title}-${index}`}>
                    <h3 className="text-lg font-semibold text-slate-950">{item.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {item.description || "Portfolio case connected to profile data."}
                    </p>
                    {item.url ? (
                      <a
                        className="mt-4 inline-block text-sm font-semibold text-emerald-700"
                        href={item.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Open case study
                      </a>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  Portfolio not added yet.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Active gigs
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  Satisa acik hizmetler
                </h2>
              </div>
              <Link
                className="text-sm font-semibold text-emerald-700"
                to={`/gigs?freelancerId=${encodeURIComponent(sellerUserId)}`}
              >
                See all gigs
              </Link>
            </div>

            {gigsQuery.isLoading ? (
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div className="h-[340px] animate-pulse rounded-[30px] bg-slate-50" key={index} />
                ))}
              </div>
            ) : gigsQuery.data?.data?.length ? (
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {gigsQuery.data.data.map((gig) => (
                  <GigCard gig={gig} key={gig.id || gig._id} />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                No active gigs published yet.
              </div>
            )}
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Reviews
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  Public buyer feedback
                </h2>
              </div>
              <p className="text-sm text-slate-500">
                {Number(profile?.completedJobs || 0).toLocaleString()} tracked completions
              </p>
            </div>

            <div className="mt-6">
              <ReviewList
                emptyText="Bu seller icin henuz public review bulunmuyor."
                isError={reviewsQuery.isError}
                isLoading={reviewsQuery.isLoading}
                onRetry={() => reviewsQuery.refetch()}
                reviews={reviewsQuery.data || []}
                showSummary
                summary={{
                  average: profile?.ratingAverage,
                  count: profile?.completedJobs || reviewsQuery.data?.length || 0
                }}
              />
            </div>
          </div>

          <CommentSection
            description="Leave a public profile comment or ask a general question. Contract reviews remain separate from comments."
            entityId={profileId}
            entityType="freelancer"
            title="Freelancer comments"
          />
        </div>

        <aside className="space-y-6">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Marketplace signals
            </p>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-600">
              <li>- Availability: {profile?.availabilityStatus || "available"}</li>
              <li>- Success score: {profile?.successScore || 0}%</li>
              <li>- Profile completion: {profile?.completionScore || profile?.profileCompletionScore || 0}%</li>
              <li>- Repeat hire rate: {profile?.repeatHireRate || 0}%</li>
            </ul>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Languages
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(profile?.languages || []).length ? (
                profile.languages.map((language) => (
                  <span
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
                    key={`${language.name}-${language.proficiency}`}
                  >
                    {language.name} {language.proficiency ? `- ${language.proficiency}` : ""}
                  </span>
                ))
              ) : (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  Languages not specified
                </span>
              )}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
