import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { adminApi } from "@/features/admin/api.js";
import { gigApi } from "@/features/gig/api.js";
import { messageApi } from "@/features/message/api.js";
import { paymentApi } from "@/features/payment/api.js";
import { projectApi } from "@/features/project/api.js";
import { reviewApi } from "@/features/review/api.js";
import {
  formatCompactNumber,
  formatCurrency
} from "@/shared/lib/formatters.js";
import { useAuthStore } from "@/state/auth-store.js";

function DashboardCard({ label, value, hint }) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-950 ">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

async function loadUnifiedDashboard(user) {
  const [projects, gigs, ledger, messages, reviewOpportunities, dashboard] = await Promise.all([
    projectApi.listMine({ limit: 5 }),
    gigApi.list({ freelancerId: user.id, status: "active", limit: 6 }),
    paymentApi.getLedger(),
    messageApi.listConversations(),
    reviewApi.listOpportunities(),
    adminApi.getDashboard()
  ]);

  return {
    metrics: [
      {
        label: "My job requests",
        value: formatCompactNumber(projects?.data?.length || 0),
        hint: "Requests you can create, publish and review"
      },
      {
        label: "Active gigs",
        value: formatCompactNumber(gigs?.data?.length || 0),
        hint: "Services connected to your account"
      },
      {
        label: "Available balance",
        value: formatCurrency(ledger?.wallet?.availableBalance, ledger?.wallet?.currency || "USD"),
        hint: "Wallet data from payment services"
      },
      {
        label: "Platform users",
        value: formatCompactNumber(dashboard.totalUsers),
        hint: "Administration data is visible to every signed-in user"
      },
      {
        label: "Conversations",
        value: formatCompactNumber(messages.length),
        hint: "All marketplace message threads"
      },
      {
        label: "Pending reviews",
        value: formatCompactNumber(reviewOpportunities.length),
        hint: "Completed work waiting for feedback"
      }
    ],
    cta: {
      label: "Post a new job request",
      href: "/app/jobs/new"
    }
  };
};

export default function RoleDashboardPage() {
  const user = useAuthStore((state) => state.session?.user);

  const dashboardQuery = useQuery({
    queryKey: ["dashboard", "unified", user?.id],
    queryFn: () => loadUnifiedDashboard(user),
    enabled: Boolean(user?.id)
  });

  if (dashboardQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-[32px] bg-white" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="h-32 animate-pulse rounded-[24px] bg-white" key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (dashboardQuery.isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-950">Dashboard unavailable</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Your unified workspace summary could not be loaded from live services.
        </p>
      </div>
    );
  }

  const content = dashboardQuery.data;

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          General user workspace
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
          {user.firstName}, your live marketplace summary is ready
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          This dashboard now pulls real data from all active backend modules without role-based
          restrictions.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 bg-white">
        {content.metrics.map((metric) => (
          <DashboardCard key={metric.label} {...metric} />
        ))}
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Next best action
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Continue from the highest-signal workflow
            </h2>
          </div>
          <Link
            className="inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 bg-white"
            to={content.cta.href}
          >
            {content.cta.label}
          </Link>
        </div>
      </section>
    </div>
  );
}
