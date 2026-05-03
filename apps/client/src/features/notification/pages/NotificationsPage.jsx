import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { notificationApi } from "@/features/notification/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import { formatRelativeTime } from "@/shared/lib/formatters.js";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "payment", label: "Payments" },
  { key: "delivery", label: "Delivery" },
  { key: "proposal", label: "Proposals" },
  { key: "system", label: "System" }
];

export default function NotificationsPage() {
  const [activeFilter, setActiveFilter] = useState("all");

  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: notificationApi.list
  });

  const markReadMutation = useMutation({
    mutationFn: notificationApi.markRead,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });

  const notifications = notificationsQuery.data || [];
  const visibleNotifications = useMemo(() => {
    if (activeFilter === "all") {
      return notifications;
    }

    return notifications.filter((item) => item.type?.includes(activeFilter));
  }, [activeFilter, notifications]);

  if (notificationsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-[32px] bg-white" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="h-24 animate-pulse rounded-[24px] bg-white" key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (notificationsQuery.isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-950">Notifications unavailable</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          The in-app notification feed could not be loaded from the backend.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Notification center
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
          Proposal, payment, delivery and system alerts
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          This feed now reflects backend notification records instead of a static demo list.
        </p>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-3">
          {FILTERS.map((filter) => (
            <button
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeFilter === filter.key
                  ? "bg-slate-950 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
              key={filter.key}
              onClick={() => setActiveFilter(filter.key)}
              type="button"
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {visibleNotifications.length ? (
            visibleNotifications.map((item) => (
              <div
                className="rounded-[24px] border border-slate-200 p-4"
                key={item.id || item._id}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-semibold text-slate-950">{item.title}</p>
                      {!item.isRead ? (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                          New
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm leading-7 text-slate-600">{item.body}</p>
                    <p className="mt-3 text-xs text-slate-400">
                      {item.type} | {formatRelativeTime(item.createdAt)}
                    </p>
                  </div>
                  {!item.isRead ? (
                    <button
                      className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={markReadMutation.isPending}
                      onClick={() => markReadMutation.mutate(item.id || item._id)}
                      type="button"
                    >
                      Mark as read
                    </button>
                  ) : null}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
              No notifications match this filter right now.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
