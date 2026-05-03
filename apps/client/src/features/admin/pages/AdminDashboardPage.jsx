import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { adminApi } from "@/features/admin/api.js";
import {
  formatCompactNumber,
  formatCurrency,
  formatRelativeTime
} from "@/shared/lib/formatters.js";

function MetricCard({ label, value, hint }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-slate-950">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-[32px] bg-white" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="h-36 animate-pulse rounded-[28px] bg-white" key={index} />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="h-[360px] animate-pulse rounded-[32px] bg-white" />
        <div className="h-[360px] animate-pulse rounded-[32px] bg-white" />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const dashboardQuery = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: adminApi.getDashboard
  });

  const reportsQuery = useQuery({
    queryKey: ["admin", "reports", "open-preview"],
    queryFn: () => adminApi.listReports({ status: "open", limit: 5 })
  });

  if (dashboardQuery.isLoading || reportsQuery.isLoading) {
    return <DashboardSkeleton />;
  }

  if (dashboardQuery.isError || reportsQuery.isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-red-600">
          Control dashboard unavailable
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">
          Operasyon verilerini yukleyemedik.
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Dashboard metrikleri veya moderasyon kuyrugu okunamadi. API baglantisini kontrol ederek
          tekrar deneyin.
        </p>
      </div>
    );
  }

  const dashboard = dashboardQuery.data || {};
  const reports = reportsQuery.data?.items || [];

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Platform control plane
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
          Marketplace health, moderation ve finansal sinyaller
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Bu ekran artik sabit vitrin metni yerine backend dashboard servisi ve report
          kuyrugundan gelen gercek veriyi gosterir.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          hint="Son 7 gunde acilan yeni hesaplar dahil"
          label="Toplam users"
          value={formatCompactNumber(dashboard.totalUsers)}
        />
        <MetricCard
          hint="Open, inviting, hired ve active statuler"
          label="Active jobs"
          value={formatCompactNumber(dashboard.activeProjects)}
        />
        <MetricCard
          hint="Onayli ve active gig sayisi"
          label="Active gigs"
          value={formatCompactNumber(dashboard.activeGigs)}
        />
        <MetricCard
          hint="Tum odeme kayitlarindan hesaplanan toplam"
          label="Payment volume"
          value={formatCurrency(dashboard.paymentVolume)}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Marketplace integrity
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                Operations watchlist
              </h2>
            </div>
            <Link className="text-sm font-semibold text-emerald-700" to="/admin/moderation">
              Open moderation
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Open disputes</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">
                {formatCompactNumber(dashboard.openDisputes)}
              </p>
            </div>
            <div className="rounded-[24px] bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Commission revenue</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">
                {formatCurrency(dashboard.commissionRevenue)}
              </p>
            </div>
            <div className="rounded-[24px] bg-slate-50 p-5">
              <p className="text-sm text-slate-500">New users</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">
                {formatCompactNumber(dashboard.newUsers)}
              </p>
            </div>
            <div className="rounded-[24px] bg-slate-50 p-5">
              <p className="text-sm text-slate-500">System health</p>
              <p className="mt-2 text-3xl font-semibold capitalize text-slate-950">
                {dashboard.systemHealth || "unknown"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Moderation queue
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                Open reports
              </h2>
            </div>
            <Link className="text-sm font-semibold text-emerald-700" to="/admin/moderation">
              View all
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {reports.length ? (
              reports.map((report) => (
                <div
                  className="rounded-[24px] border border-slate-200 p-4"
                  key={report.id || report._id}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-950">
                      {report.entityType}: {report.reason}
                    </p>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">
                      {report.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {report.description}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    {formatRelativeTime(report.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                No open moderation reports right now.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
