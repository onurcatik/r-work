import { useQuery } from "@tanstack/react-query";
import { paymentApi } from "@/features/payment/api.js";
import {
  formatCurrency,
  formatRelativeTime
} from "@/shared/lib/formatters.js";

export default function EarningsPage() {
  const ledgerQuery = useQuery({
    queryKey: ["payments", "ledger"],
    queryFn: paymentApi.getLedger
  });

  if (ledgerQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-[32px] bg-white" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="h-28 animate-pulse rounded-[24px] bg-white" key={index} />
          ))}
        </div>
        <div className="h-[320px] animate-pulse rounded-[32px] bg-white" />
      </div>
    );
  }

  if (ledgerQuery.isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-950">Earnings unavailable</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Wallet ledger data could not be loaded from the backend.
        </p>
      </div>
    );
  }

  const wallet = ledgerQuery.data?.wallet;
  const payments = ledgerQuery.data?.payments || [];
  const currency = wallet?.currency || payments[0]?.currency || "USD";

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Earnings ledger
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
          Pending escrow, available balance and payout readiness
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          This page now reads the wallet ledger endpoint instead of showing static payout rows.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Pending escrow</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">
            {formatCurrency(wallet?.pendingBalance, currency)}
          </p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Available balance</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">
            {formatCurrency(wallet?.availableBalance, currency)}
          </p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total earnings</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">
            {formatCurrency(wallet?.totalEarnings, currency)}
          </p>
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Wallet activity
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Recent payment records</h2>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {payments.length ? (
            payments.map((payment) => (
              <div
                className="rounded-[24px] border border-slate-200 p-4"
                key={payment.id || payment._id}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-950">
                      {payment.providerReference || payment.contract || "Wallet entry"}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Status: {payment.status} | Escrow: {payment.escrowStatus || "n/a"}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-slate-950">
                    {formatCurrency(payment.freelancerEarnings || payment.amount, payment.currency)}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-500">
                  <span>Gross: {formatCurrency(payment.amount, payment.currency)}</span>
                  <span>Commission: {formatCurrency(payment.platformCommission, payment.currency)}</span>
                  <span>{formatRelativeTime(payment.createdAt)}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
              No payment ledger entries are available for this account yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
