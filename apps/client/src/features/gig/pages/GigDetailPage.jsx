import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CommentSection } from "@/features/comment/components/index.js";
import { gigApi } from "@/features/gig/api.js";
import {
  PackageSelector,
  ReviewList,
  SellerSummary
} from "@/features/marketplace/components/index.js";
import { profileApi } from "@/features/profile/api.js";
import { reviewApi } from "@/features/review/api.js";
import {
  buildConversationId,
  formatCompactNumber,
  formatCurrency,
  formatDeliveryDays,
  formatName,
  getEntityId
} from "@/shared/lib/formatters.js";
import { useAuthStore } from "@/state/auth-store.js";

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-96 animate-pulse rounded-[36px] bg-white" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <div className="h-48 animate-pulse rounded-[30px] bg-white" />
          <div className="h-80 animate-pulse rounded-[30px] bg-white" />
        </div>
        <div className="h-[480px] animate-pulse rounded-[30px] bg-white" />
      </div>
    </div>
  );
}

export default function GigDetailPage() {
  const { gigId } = useParams();
  const user = useAuthStore((state) => state.session?.user);
  const [selectedPackage, setSelectedPackage] = useState("basic");

  const gigQuery = useQuery({
    queryKey: ["gig", "detail", gigId],
    queryFn: () => gigApi.getById(gigId),
    enabled: Boolean(gigId)
  });

  const sellerId = getEntityId(gigQuery.data?.freelancer);

  const sellerProfileQuery = useQuery({
    queryKey: ["profiles", "seller", sellerId],
    queryFn: async () => {
      const response = await profileApi.list({
        userId: sellerId,
        limit: 1
      });

      return response.data?.[0] || null;
    },
    enabled: Boolean(sellerId)
  });

  const reviewsQuery = useQuery({
    queryKey: ["reviews", "gig", gigId],
    queryFn: () => reviewApi.listForGig(gigId),
    enabled: Boolean(gigId)
  });

  if (gigQuery.isLoading) {
    return <DetailSkeleton />;
  }

  if (gigQuery.isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-950">Gig details unavailable</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">{gigQuery.error.message}</p>
        <button
          className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          onClick={() => gigQuery.refetch()}
          type="button"
        >
          Retry
        </button>
      </div>
    );
  }

  const gig = gigQuery.data;
  const sellerProfile = sellerProfileQuery.data;
  const packageKey = gig?.packages?.[selectedPackage]
    ? selectedPackage
    : ["basic", "standard", "premium"].find((key) => gig?.packages?.[key]);
  const activePackage = gig?.packages?.[packageKey];
  const sellerName = formatName(gig?.freelancer);
  const messageHref =
    user && sellerId
      ? `/app/messages?conversationId=${encodeURIComponent(
          buildConversationId({
            buyerId: user.id,
            sellerId,
            gigId
          })
        )}&recipientId=${encodeURIComponent(sellerId)}&gigId=${encodeURIComponent(
          gigId
        )}&sellerName=${encodeURIComponent(sellerName)}`
      : "/auth/login";
  const checkoutHref =
    user && packageKey
      ? `/app/payments/checkout?gigId=${encodeURIComponent(
          gigId
        )}&packageType=${encodeURIComponent(packageKey)}`
      : "/auth/login";

  const faqItems = gig?.faq || [];
  const reviews = reviewsQuery.data || [];
  const stats = useMemo(
    () => [
      {
        label: "Starting at",
        value: formatCurrency(activePackage?.price || 0)
      },
      {
        label: "Delivery",
        value: formatDeliveryDays(activePackage?.deliveryDays || gig?.deliveryDays)
      },
      {
        label: "Orders",
        value: formatCompactNumber(gig?.orderCount)
      }
    ],
    [activePackage?.deliveryDays, activePackage?.price, gig?.deliveryDays, gig?.orderCount]
  );

  return (
    <div className="space-y-6 pb-8">
      <section className="overflow-hidden rounded-[38px] border border-slate-200 bg-white shadow-sm">
        {gig?.images?.[0] ? (
          <img alt={gig.title} className="h-[380px] w-full object-cover" src={gig.images[0]} />
        ) : (
          <div className="flex h-[380px] items-end bg-[linear-gradient(135deg,#0f172a_0%,#0f766e_50%,#d7f4ef_100%)] p-8 text-white">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-100">
                {gig?.category || "Featured gig"}
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
                {gig?.title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/90 sm:text-base">
                {gig?.description}
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Gig detail
                </p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-950">{gig.title}</h2>
                <p className="mt-4 text-sm leading-8 text-slate-600">{gig.description}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {stats.map((item) => (
                  <div className="rounded-[24px] bg-slate-50 px-5 py-4" key={item.label}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                      {item.label}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-slate-950">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Package comparison
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  Basic, Standard ve Premium
                </h2>
              </div>
              <Link className="text-sm font-semibold text-emerald-700" to={checkoutHref}>
                Continue to checkout
              </Link>
            </div>

            <div className="mt-6">
              <PackageSelector
                onChange={setSelectedPackage}
                packages={gig?.packages}
                selectedPackage={packageKey}
              />
            </div>

            {gig?.extras?.length ? (
              <div className="mt-6 rounded-[28px] bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-950">Available extras</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {gig.extras.map((extra) => (
                    <div className="rounded-2xl border border-slate-200 bg-white p-4" key={extra.title}>
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-slate-950">{extra.title}</p>
                        <p className="text-sm font-semibold text-emerald-700">
                          {formatCurrency(extra.price)}
                        </p>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {extra.description || "Optional add-on for more scope or faster turnaround."}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Scope and delivery
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Hizmet neleri kapsiyor?
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-950">Included in the active package</p>
                <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-600">
                  {(activePackage?.featureList || []).length ? (
                    activePackage.featureList.map((feature) => <li key={feature}>- {feature}</li>)
                  ) : (
                    <>
                      <li>- Scoped delivery tied to the selected package.</li>
                      <li>- Communication through the platform messaging system.</li>
                      <li>- Revisions and approval workflow through contracts.</li>
                    </>
                  )}
                </ul>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-950">Trust signals</p>
                <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-600">
                  <li>- {Number(gig?.reviewCount || 0).toLocaleString()} public reviews</li>
                  <li>- {Number(gig?.orderCount || 0).toLocaleString()} completed orders tracked</li>
                  <li>- Package checkout starts a real contract and escrow flow</li>
                </ul>
              </div>
            </div>
          </div>

          {faqItems.length ? (
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                FAQ
              </p>
              <div className="mt-5 space-y-4">
                {faqItems.map((item) => (
                  <div className="rounded-[24px] bg-slate-50 p-5" key={item.question}>
                    <h3 className="text-lg font-semibold text-slate-950">{item.question}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Reviews
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  Gercek backend yorumlari
                </h2>
              </div>
              <p className="text-sm text-slate-500">
                {Number(gig?.reviewCount || reviews.length).toLocaleString()} total reviews
              </p>
            </div>
            <div className="mt-6">
              <ReviewList
                emptyText="Bu seller icin henuz yayinlanmis review bulunmuyor."
                isError={reviewsQuery.isError}
                isLoading={reviewsQuery.isLoading}
                onRetry={() => reviewsQuery.refetch()}
                reviews={reviews}
                showSummary
                summary={{
                  average: gig?.ratingAverage,
                  count: gig?.reviewCount || reviews.length
                }}
              />
            </div>
          </div>

          <CommentSection
            description="Ask public pre-sale questions or leave a general comment about this service. This does not affect review ratings."
            entityId={gigId}
            entityType="gig"
            title="Gig comments"
          />
        </div>

        <div className="space-y-6">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Checkout CTA
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              {packageKey?.toUpperCase()} package ready
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Paket secimi checkout ekranina tasinir ve satin alma tutari backend tarafinda
              tekrar dogrulanir.
            </p>
            <div className="mt-6 rounded-[24px] bg-slate-50 p-5">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-slate-500">Selected package</p>
                <p className="text-lg font-semibold text-slate-950">
                  {formatCurrency(activePackage?.price || 0)}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-4 text-sm text-slate-500">
                <span>{formatDeliveryDays(activePackage?.deliveryDays || gig?.deliveryDays)}</span>
                <span>{activePackage?.revisions || 0} revisions</span>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                className="rounded-full bg-slate-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
                to={checkoutHref}
              >
                Buy this service
              </Link>
              <Link
                className="rounded-full border border-slate-200 px-5 py-3 text-center text-sm font-semibold bg-white transition hover:bg-slate-50 bg-green-700"
                to={messageHref}
              >
                Message seller
              </Link>
            </div>
          </div>

          <SellerSummary
            actionLabel="Open full profile"
            messageHref={messageHref}
            profile={sellerProfile || { user: gig?.freelancer }}
            profileHref={sellerProfile ? `/freelancers/${getEntityId(sellerProfile)}` : "/freelancers"}
          />
        </div>
      </section>
    </div>
  );
}
