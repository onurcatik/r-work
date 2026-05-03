import { Link } from "react-router-dom";
import {
  formatCompactNumber,
  formatCurrency,
  formatName,
  formatRating,
  getEntityId,
  getInitials
} from "@/shared/lib/formatters.js";

export function FreelancerCard({ profile }) {
  const profileId = getEntityId(profile);
  const userId = getEntityId(profile?.user);
  const sellerName = formatName(profile?.user);
  const skills = (profile?.skills || []).slice(0, 4);

  return (
    <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-base font-semibold text-emerald-700">
          {getInitials(sellerName)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              className="text-lg font-semibold text-slate-950 transition hover:text-emerald-700"
              to={`/freelancers/${profileId}`}
            >
              {sellerName}
            </Link>
            {profile?.user?.isVerified ? (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
                Verified
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {profile?.title || profile?.headline || "Freelance specialist"}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {skills.length ? (
          skills.map((skill) => (
            <span
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
              key={skill}
            >
              {skill}
            </span>
          ))
        ) : (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Open to multiple service categories
          </span>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-slate-600">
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
            Completed jobs
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-950">
            {formatCompactNumber(profile?.completedJobs)}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
            Starting rate
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-950">
            {formatCurrency(profile?.hourlyRate || 0)}
            <span className="ml-1 text-sm font-medium text-slate-500">/hr</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            to={`/gigs?freelancerId=${encodeURIComponent(userId)}`}
          >
            View services
          </Link>
          <Link
            className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            to={`/freelancers/${profileId}`}
          >
            Profile
          </Link>
        </div>
      </div>
    </article>
  );
}
