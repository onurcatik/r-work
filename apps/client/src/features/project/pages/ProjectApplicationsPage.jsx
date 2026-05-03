import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { proposalApi } from "@/features/proposal/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import { formatCurrency, formatName } from "@/shared/lib/formatters.js";
import { useUiStore } from "@/state/ui-store.js";

export default function ProjectApplicationsPage() {
  const { projectId } = useParams();
  const pushToast = useUiStore((state) => state.pushToast);

  const proposalsQuery = useQuery({
    queryKey: ["proposals", "project", projectId],
    queryFn: () => proposalApi.listForProject(projectId, { view: "cards" }),
    enabled: Boolean(projectId)
  });

  const mutation = useMutation({
    mutationFn: async ({ proposalId, action }) => {
      if (action === "shortlist") {
        return proposalApi.shortlist(proposalId);
      }

      if (action === "accept") {
        return proposalApi.accept(proposalId);
      }

      return proposalApi.reject(proposalId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["proposals", "project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["job", "detail", projectId] });
      const actionLabel = {
        shortlist: "shortlisted",
        accept: "accepted",
        reject: "rejected"
      }[variables.action];
      pushToast({
        title: `Proposal ${actionLabel}`,
        description: "Proposal state was updated successfully.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Action failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const proposals = proposalsQuery.data?.items || [];

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Client workflow
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Incoming applications</h1>
          </div>
          <Link className="text-sm font-semibold text-emerald-700" to={`/jobs/${projectId}`}>
            Back to job detail
          </Link>
        </div>
      </section>

      {proposalsQuery.isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="h-44 animate-pulse rounded-[28px] bg-white" key={index} />
          ))}
        </div>
      ) : proposals.length ? (
        <div className="space-y-4">
          {proposals.map((proposal) => (
            <article
              className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
              key={proposal.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-950">
                    {formatName(proposal.freelancer)}
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">{proposal.status}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-semibold text-slate-950">{formatCurrency(proposal.price)}</p>
                  <p className="mt-1 text-sm text-slate-500">{proposal.deliveryDays} days</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-7 text-slate-600">{proposal.coverLetter}</p>

              <div className="mt-5 grid gap-3 md:grid-cols-4">
                <div className="rounded-[22px] bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Rating
                  </p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">
                    {(proposal.comparison?.ratingAverage || 0).toFixed(1)}
                  </p>
                </div>
                <div className="rounded-[22px] bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Success
                  </p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">
                    {proposal.comparison?.successScore || 0}%
                  </p>
                </div>
                <div className="rounded-[22px] bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Jobs done
                  </p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">
                    {proposal.comparison?.completedJobs || 0}
                  </p>
                </div>
                <div className="rounded-[22px] bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Portfolio
                  </p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">
                    {proposal.comparison?.portfolioCount || 0}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  onClick={() => mutation.mutate({ proposalId: proposal.id, action: "shortlist" })}
                  type="button"
                >
                  Shortlist
                </button>
                <button
                  className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                  onClick={() => mutation.mutate({ proposalId: proposal.id, action: "accept" })}
                  type="button"
                >
                  Accept
                </button>
                <button
                  className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                  onClick={() => mutation.mutate({ proposalId: proposal.id, action: "reject" })}
                  type="button"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : proposalsQuery.isError ? (
        <div className="rounded-[28px] border border-red-200 bg-white p-8 text-sm text-slate-600 shadow-sm">
          {proposalsQuery.error.message}
        </div>
      ) : (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No proposals have been submitted for this job yet.
        </div>
      )}
    </div>
  );
}
