import { Link } from "react-router-dom";
import {
  formatCurrency,
  formatDeliveryDays,
  formatName,
  formatRating,
  getEntityId,
  getGigStartingPrice,
  getInitials
} from "@/shared/lib/formatters.js";

export function GigCard({ gig }) {
  const gigId = getEntityId(gig);
  const sellerName = formatName(gig?.freelancer);
  const startingPrice = getGigStartingPrice(gig);
  const deliveryLabel = formatDeliveryDays(
    gig?.packages?.basic?.deliveryDays || gig?.deliveryDays
  );

  return (
    <article className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <Link className="block" to={`/gigs/${gigId}`}>
        {gig?.images?.[0] ? (
          <img
            alt={gig.title}
            className="h-56 w-full object-cover"
            src={gig.images[0]}
          />
        ) : (
          <div className="flex h-56 items-end bg-[linear-gradient(135deg,#062b2b_0%,#0f766e_45%,#9ad6cf_100%)] p-5 text-white">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-100">
                {gig?.category || "Featured service"}
              </p>
              <p className="mt-3 max-w-xs text-lg font-semibold leading-7">
                {gig?.title}
              </p>
            </div>
          </div>
        )}
      </Link>

      <div className="p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
            {getInitials(sellerName)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-950">{sellerName}</p>
            <p className="truncate text-xs text-slate-500">
              {gig?.freelancer?.isVerified ? "Verified seller" : "Marketplace seller"}
            </p>
          </div>
        </div>

        <Link className="mt-4 block" to={`/gigs/${gigId}`}>
          <h3 className="line-clamp-2 text-base font-semibold leading-7 text-slate-950 transition hover:text-emerald-700">
            {gig?.title}
          </h3>
        </Link>

        <div className="mt-4 flex items-center gap-3 text-sm text-slate-600">
          <span className="font-semibold text-amber-600">
            {formatRating(gig?.ratingAverage)}
          </span>
          <span>({Number(gig?.reviewCount || 0).toLocaleString()} reviews)</span>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
              Starting at
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-950">
              {formatCurrency(startingPrice)}
            </p>
          </div>
          <p className="text-sm text-slate-500">{deliveryLabel}</p>
        </div>
      </div>
    </article>
  );
}
