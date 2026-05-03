import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { adminApi } from "@/features/admin/api.js";
import { formatRelativeTime, truncateText } from "@/shared/lib/formatters.js";

function updateFilters(searchParams, setSearchParams, updates) {
  const next = new URLSearchParams(searchParams);

  Object.entries(updates).forEach(([key, value]) => {
    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
  });

  next.set("page", "1");
  setSearchParams(next);
}

function getEntityHref(report) {
  if (report.entityType === "project") {
    return `/jobs/${report.entityId}`;
  }

  if (report.entityType === "gig") {
    return `/gigs/${report.entityId}`;
  }

  if (report.entityType === "profile") {
    return `/freelancers/${report.entityId}`;
  }

  return null;
}

export default function ModerationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = {
    entityType: searchParams.get("entityType") || "",
    status: searchParams.get("status") || "",
    page: searchParams.get("page") || "1",
    limit: "12",
    sort: "-createdAt"
  };

  const reportsQuery = useQuery({
    queryKey: ["admin", "reports", filters],
    queryFn: () => adminApi.listReports(filters)
  });

  const reports = reportsQuery.data?.items || [];
  const pagination = reportsQuery.data?.pagination;

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Trust and safety
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Moderation queue</h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
              Inappropriate flag kayitlari, job reportlari ve diger kullanici bildirimleri burada
              tek kuyrukta toplanir. Genel kullanici entity tipine ve duruma gore filtreleyip ilgili
              kayda inebilir.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <div className="rounded-[22px] bg-slate-50 px-4 py-3 text-sm">
              <p className="text-slate-500">Open reports</p>
              <p className="mt-1 text-xl font-semibold text-slate-950">
                {reports.filter((item) => item.status === "open").length}
              </p>
            </div>
            <div className="rounded-[22px] bg-slate-50 px-4 py-3 text-sm">
              <p className="text-slate-500">This page</p>
              <p className="mt-1 text-xl font-semibold text-slate-950">{reports.length}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Entity type</span>
          <select
            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
            onChange={(event) => updateFilters(searchParams, setSearchParams, { entityType: event.target.value })}
            value={filters.entityType}
          >
            <option value="">All entities</option>
            <option value="project">Project / Job</option>
            <option value="gig">Gig</option>
            <option value="profile">Profile</option>
            <option value="message">Message</option>
            <option value="review">Review</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Status</span>
          <select
            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
            onChange={(event) => updateFilters(searchParams, setSearchParams, { status: event.target.value })}
            value={filters.status}
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="under_review">Under review</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>

        <div className="flex items-end">
          <button
            className="h-12 rounded-full border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            onClick={() => {
              setSearchParams(new URLSearchParams());
            }}
            type="button"
          >
            Clear filters
          </button>
        </div>
      </section>

      {reportsQuery.isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="h-44 animate-pulse rounded-[28px] bg-white" key={index} />
          ))}
        </div>
      ) : null}

      {reportsQuery.isError ? (
        <div className="rounded-[28px] border border-red-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-950">Moderation data unavailable</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">{reportsQuery.error.message}</p>
          <button
            className="mt-5 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            onClick={() => reportsQuery.refetch()}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : null}

      {!reportsQuery.isLoading && !reportsQuery.isError && reports.length ? (
        <div className="space-y-4">
          {reports.map((report) => {
            const entityHref = getEntityHref(report);

            return (
              <article
                className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
                key={report.id}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                        {report.entityType}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
                        {report.status}
                      </span>
                      <span className="text-sm text-slate-500">
                        {formatRelativeTime(report.createdAt)}
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl font-semibold text-slate-950">{report.reason}</h2>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {truncateText(report.description, 220) || "No extra description provided."}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                      <span>Reporter: {report.reporter?.email || "Unknown"}</span>
                      <span>Entity ID: {report.entityId}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {entityHref ? (
                      <Link
                        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        to={entityHref}
                      >
                        Open entity
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      {!reportsQuery.isLoading && !reportsQuery.isError && !reports.length ? (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No moderation reports matched these filters.
        </div>
      ) : null}

      {!reportsQuery.isLoading && !reportsQuery.isError && pagination ? (
        <div className="flex items-center justify-between rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-3">
            <button
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              disabled={pagination.page <= 1}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.set("page", String(pagination.page - 1));
                setSearchParams(next);
              }}
              type="button"
            >
              Previous
            </button>
            <button
              className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.set("page", String(pagination.page + 1));
                setSearchParams(next);
              }}
              type="button"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
