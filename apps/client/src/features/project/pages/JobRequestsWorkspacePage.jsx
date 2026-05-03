import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { projectApi } from "@/features/project/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import {
  formatCurrency,
  formatRelativeTime,
  truncateText
} from "@/shared/lib/formatters.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";

function statusTone(status) {
  if (status === "open" || status === "inviting") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (status === "draft") {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-slate-100 text-slate-600";
}

export default function JobRequestsWorkspacePage() {
  const user = useAuthStore((state) => state.session?.user);
  const pushToast = useUiStore((state) => state.pushToast);
  const jobsQuery = useQuery({
    queryKey: ["jobs", "workspace", user?.id],
    queryFn: () =>
      projectApi.listMine({
        limit: 20,
        sort: "-updatedAt"
      }),
    enabled: Boolean(user)
  });

  const publishMutation = useMutation({
    mutationFn: (projectId) => projectApi.publish(projectId),
    onSuccess: (_data, projectId) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["home"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["job", "detail", projectId] });
      pushToast({
        title: "Job published",
        description: "This job request is now visible in the public job feed.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Publish failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const jobs = jobsQuery.data?.data || [];

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Client workspace
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">
              My job requests
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
              Draft, published and in-progress ozel is taleplerini tek ekranda yonet; gerekirse
              taslak kaydet, sonra yayina al ve gelen basvurulari ayni akistan incele.
            </p>
          </div>
          <Link
            className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            to="/app/jobs/new"
          >
            New job request
          </Link>
        </div>
      </section>

      {jobsQuery.isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="h-40 animate-pulse rounded-[28px] bg-white" key={index} />
          ))}
        </div>
      ) : null}

      {jobsQuery.isError ? (
        <div className="rounded-[28px] border border-red-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-950">Workspace jobs unavailable</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">{jobsQuery.error.message}</p>
          <button
            className="mt-5 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            onClick={() => jobsQuery.refetch()}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : null}

      {!jobsQuery.isLoading && !jobsQuery.isError && jobs.length ? (
        <div className="space-y-4">
          {jobs.map((job) => {
            const isDraft = job.status === "draft";
            const budgetLabel =
              job.budgetType === "fixed"
                ? formatCurrency(job.fixedPrice || job.budgetRange?.min || 0)
                : `${formatCurrency(job.hourlyMin || job.budgetRange?.min || 0)} - ${formatCurrency(job.hourlyMax || job.budgetRange?.max || 0)} / hr`;

            return (
              <article
                className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
                key={job.id}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${statusTone(job.status)}`}
                      >
                        {job.status}
                      </span>
                      <span className="text-sm text-slate-500">
                        {formatRelativeTime(job.updatedAt || job.createdAt)}
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl font-semibold text-slate-950">{job.title}</h2>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {truncateText(job.summary || job.description, 180)}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                      <span>{job.budgetType === "fixed" ? "Fixed price" : "Hourly"}</span>
                      <span>{budgetLabel}</span>
                      <span>{job.proposalCount || 0} proposals</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {!isDraft ? (
                      <Link
                        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        to={`/jobs/${job.id}`}
                      >
                        View public detail
                      </Link>
                    ) : null}
                    {isDraft ? (
                      <button
                        className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                        disabled={publishMutation.isPending}
                        onClick={() => publishMutation.mutate(job.id)}
                        type="button"
                      >
                        {publishMutation.isPending ? "Publishing..." : "Publish job"}
                      </button>
                    ) : (
                      <Link
                        className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                        to={`/app/jobs/${job.id}/applications`}
                      >
                        Review applications
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      {!jobsQuery.isLoading && !jobsQuery.isError && !jobs.length ? (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No job requests found yet. Create a new request to start receiving proposals.
        </div>
      ) : null}
    </div>
  );
}
