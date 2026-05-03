import { Link } from "react-router-dom";
import {
  formatCompactNumber,
  formatName,
  formatRating,
  formatResponseTime,
  getEntityId,
  getInitials
} from "@/shared/lib/formatters.js";

export function SellerSummary({
  profile,
  profileHref,
  messageHref,
  actionLabel = "View seller profile"
}) {
  const sellerName = formatName(profile?.user);

  return (
    <aside className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-lg font-semibold text-emerald-700">
          {getInitials(sellerName)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-950">{sellerName}</h3>
            {profile?.verification?.identityVerified || profile?.user?.isVerified ? (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
                Verified
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {profile?.title || profile?.headline || "Freelance service seller"}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
            Rating
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-950">
            {formatRating(profile?.ratingAverage)}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
            Jobs done
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-950">
            {formatCompactNumber(profile?.completedJobs)}
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-6 text-slate-600">
        {profile?.bio || profile?.overview || "Seller profile details are connected to the live marketplace data model."}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {(profile?.skills || []).slice(0, 5).map((skill) => (
          <span
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
            key={skill}
          >
            {skill}
          </span>
        ))}
      </div>

      <p className="mt-5 text-sm text-slate-500">
        {formatResponseTime(profile?.responseTimeHours)}
      </p>

      <div className="mt-6 flex flex-col gap-3">
        {messageHref ? (
          <Link
            className="rounded-full  px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800 bg-green-700"
            to={messageHref}
          >
            Message seller
          </Link>
        ) : null}
        {profileHref ? (
          <Link
            className="rounded-full border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            to={profileHref}
          >
            {actionLabel}
          </Link>
        ) : null}
      </div>
    </aside>
  );
}
