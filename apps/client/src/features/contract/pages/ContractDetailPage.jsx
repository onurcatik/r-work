import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { contractApi } from "@/features/contract/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import { formatCurrency, getEntityId } from "@/shared/lib/formatters.js";
import { useUiStore } from "@/state/ui-store.js";

export default function ContractDetailPage() {
  const { contractId } = useParams();
  const navigate = useNavigate();
  const pushToast = useUiStore((state) => state.pushToast);
  const contractQuery = useQuery({
    queryKey: ["contract", "detail", contractId],
    queryFn: () => contractApi.getById(contractId),
    enabled: Boolean(contractId)
  });

  const completeMutation = useMutation({
    mutationFn: () => contractApi.complete(contractId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["contract"] }),
        queryClient.invalidateQueries({ queryKey: ["reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["gigs"] }),
        queryClient.invalidateQueries({ queryKey: ["gig"] }),
        queryClient.invalidateQueries({ queryKey: ["profiles"] }),
        queryClient.invalidateQueries({ queryKey: ["profile"] })
      ]);

      pushToast({
        title: "Contract completed",
        description: "This order is now ready for review.",
        tone: "success"
      });
      navigate("/app/reviews");
    },
    onError: (error) => {
      pushToast({
        title: "Completion failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  if (contractQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-white" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-[420px] animate-pulse rounded-[32px] bg-white" />
          <div className="h-[420px] animate-pulse rounded-[32px] bg-white" />
        </div>
      </div>
    );
  }

  if (contractQuery.isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-950">Contract unavailable</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">{contractQuery.error.message}</p>
        <button
          className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          onClick={() => contractQuery.refetch()}
          type="button"
        >
          Retry
        </button>
      </div>
    );
  }

  const contract = contractQuery.data;
  const canComplete = !["completed", "cancelled", "refunded"].includes(contract.status);

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Order detail
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
              {contract.title}
            </h1>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Gig ve project tabanli siparisler ayni contract altyapisi uzerinden izlenir.
              Delivery, revision, escrow ve dispute durumu burada toplanir.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[22px] bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Status
              </p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{contract.status}</p>
            </div>
            <div className="rounded-[22px] bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Payment
              </p>
              <p className="mt-2 text-lg font-semibold text-slate-950">
                {contract.paymentStatus || "pending"}
              </p>
            </div>
            <div className="rounded-[22px] bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Budget
              </p>
              <p className="mt-2 text-lg font-semibold text-slate-950">
                {formatCurrency(contract.budgetSnapshot?.amount || 0)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Scope
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  Contract summary
                </h2>
              </div>
              <Link className="text-sm font-semibold text-emerald-700" to="/app/messages">
                Open messages
              </Link>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Type
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {contract.contractType}
                </p>
                <p className="mt-3 text-sm text-slate-500">{contract.paymentType}</p>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Source
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {contract.sourceType}
                </p>
                <p className="mt-3 text-sm text-slate-500">
                  {contract.gig?.title || contract.project?.title || "Marketplace workflow"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Milestones
            </p>
            <div className="mt-5 space-y-4">
              {contract.milestones?.length ? (
                contract.milestones.map((milestone) => (
                  <div
                    className="rounded-[24px] border border-slate-200 bg-slate-50 p-5"
                    key={getEntityId(milestone) || milestone.title}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-semibold text-slate-950">{milestone.title}</h3>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
                        {milestone.status}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {milestone.description || "Milestone scope follows the contract agreement."}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                      <span>{formatCurrency(milestone.amount || 0)}</span>
                      <span>
                        Due:{" "}
                        {milestone.dueDate
                          ? new Date(milestone.dueDate).toLocaleDateString()
                          : "Flexible"}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  This order does not use milestone slicing.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Delivery and revision
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-950">Deliveries</p>
                <p className="mt-2 text-3xl font-semibold text-slate-950">
                  {contract.deliveries?.length || 0}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Submitted files and notes stay tied to the contract.
                </p>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-950">Revision requests</p>
                <p className="mt-2 text-3xl font-semibold text-slate-950">
                  {contract.revisionRequests?.length || 0}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Revision history remains visible for both parties.
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Payment safety
            </p>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-600">
              <li>- Payment state: {contract.paymentStatus || "pending"}</li>
              <li>- Escrow release follows approval and dispute rules.</li>
              <li>- Contract state machine prevents unsafe transitions.</li>
            </ul>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Next actions
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Link
                className="rounded-full bg-slate-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
                to="/app/messages"
              >
                Continue conversation
              </Link>
              <Link
                className="rounded-full border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                to="/gigs"
              >
                Browse more services
              </Link>
              {canComplete ? (
                <button
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-5 py-3 text-center text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={completeMutation.isPending}
                  onClick={() => completeMutation.mutate()}
                  type="button"
                >
                  {completeMutation.isPending ? "Completing..." : "Complete and review"}
                </button>
              ) : (
                <Link
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-5 py-3 text-center text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                  to="/app/reviews"
                >
                  Leave a review
                </Link>
              )}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
