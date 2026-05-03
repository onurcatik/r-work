import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { disputeApi } from "@/features/dispute/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import {
  formatCurrency,
  formatName
} from "@/shared/lib/formatters.js";
import { useUiStore } from "@/state/ui-store.js";

const RESOLUTION_OPTIONS = [
  { value: "under_review", label: "Mark under review" },
  { value: "resolved", label: "Resolve dispute" },
  { value: "rejected", label: "Reject dispute" }
];

export default function DisputesPage() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [activeDisputeId, setActiveDisputeId] = useState("");
  const [resolutionStatus, setResolutionStatus] = useState("under_review");
  const [resolutionNote, setResolutionNote] = useState("");

  const disputesQuery = useQuery({
    queryKey: ["disputes"],
    queryFn: disputeApi.list
  });

  const resolveMutation = useMutation({
    mutationFn: ({ disputeId, payload }) => disputeApi.resolve(disputeId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["disputes"] });
      setActiveDisputeId("");
      setResolutionStatus("under_review");
      setResolutionNote("");
      pushToast({
        title: "Dispute updated",
        description: "The dispute decision has been recorded.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Resolution failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const disputes = disputesQuery.data || [];
  const summary = useMemo(
    () => ({
      total: disputes.length,
      open: disputes.filter((item) => item.status === "open").length,
      resolved: disputes.filter((item) => item.status === "resolved").length
    }),
    [disputes]
  );

  if (disputesQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-[32px] bg-white" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="h-28 animate-pulse rounded-[24px] bg-white" key={index} />
          ))}
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="h-52 animate-pulse rounded-[28px] bg-white" key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (disputesQuery.isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-950">Disputes unavailable</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          The dispute list could not be loaded from the backend.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Dispute center
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
          Delivery and payment escalations with audit visibility
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          This page reads real disputes from the backend. Role gates are disabled for now, so
          every authenticated general user can review cases and record resolution decisions.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total disputes</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{summary.total}</p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Open cases</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{summary.open}</p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Resolved</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{summary.resolved}</p>
        </div>
      </section>

      <section className="space-y-4">
        {disputes.length ? (
          disputes.map((dispute) => {
            const contractAmount = dispute.payment?.amount || dispute.contract?.budgetSnapshot?.amount || 0;
            const contractCurrency =
              dispute.payment?.currency || dispute.contract?.budgetSnapshot?.currency || "USD";
            const isActive = activeDisputeId === (dispute.id || dispute._id);

            return (
              <div
                className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
                key={dispute.id || dispute._id}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-lg font-semibold text-slate-950">
                        {dispute.contract?.title || "Contract dispute"}
                      </p>
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">
                        {dispute.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      Opened by {formatName(dispute.openedBy)} against {formatName(dispute.otherParty)}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-slate-950">
                    {formatCurrency(contractAmount, contractCurrency)}
                  </p>
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-950">{dispute.reason}</p>
                <p className="mt-2 text-sm leading-7 text-slate-600">{dispute.description}</p>

                <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
                  <span>Payment snapshot: {dispute.paymentStatusSnapshot || "n/a"}</span>
                  <span>Contract snapshot: {dispute.contractStatusSnapshot || dispute.contract?.status || "n/a"}</span>
                  <span>Evidence files: {dispute.evidenceFiles?.length || 0}</span>
                </div>

                <div className="mt-5 rounded-[24px] bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-950">Resolution decision</p>
                    <button
                      className="text-sm font-semibold text-emerald-700"
                      onClick={() =>
                        setActiveDisputeId(isActive ? "" : dispute.id || dispute._id)
                      }
                      type="button"
                    >
                      {isActive ? "Close editor" : "Update status"}
                    </button>
                  </div>

                  {isActive ? (
                    <div className="mt-4 space-y-4">
                      <select
                        className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-300"
                        onChange={(event) => setResolutionStatus(event.target.value)}
                        value={resolutionStatus}
                      >
                        {RESOLUTION_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <textarea
                        className="min-h-[120px] w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm leading-7 text-slate-900 outline-none focus:border-emerald-300"
                        onChange={(event) => setResolutionNote(event.target.value)}
                        placeholder="Explain the moderation decision and next steps."
                        value={resolutionNote}
                      />
                      <button
                        className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                        disabled={resolveMutation.isPending || !resolutionNote.trim()}
                        onClick={() =>
                          resolveMutation.mutate({
                            disputeId: dispute.id || dispute._id,
                            payload: {
                              status: resolutionStatus,
                              adminDecision: resolutionNote.trim()
                            }
                          })
                        }
                        type="button"
                      >
                        {resolveMutation.isPending ? "Saving..." : "Save decision"}
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-500">
            No disputes are recorded for this account yet.
          </div>
        )}
      </section>
    </div>
  );
}
