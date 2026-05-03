import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { adminApi } from "@/features/admin/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import { useUiStore } from "@/state/ui-store.js";

const DEFAULT_SETTINGS = [
  {
    key: "commission.defaultRate",
    scope: "system",
    value: 0.1,
    description: "Default platform commission percentage."
  },
  {
    key: "payout.processingDays",
    scope: "system",
    value: 7,
    description: "How long payouts remain pending before release."
  },
  {
    key: "security.requireIdentityVerification",
    scope: "user",
    value: true,
    description: "Whether identity verification is mandatory before withdrawals."
  }
];

function toDisplayValue(value) {
  return JSON.stringify(value ?? "", null, 2);
}

function normalizeScopeLabel(scope) {
  return scope === "admin" || scope === "super_admin" ? "user" : scope;
}

export default function PlatformSettingsPage() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [drafts, setDrafts] = useState({});
  const [activeScope, setActiveScope] = useState("all");

  const settingsQuery = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: adminApi.listSettings
  });

  const saveMutation = useMutation({
    mutationFn: adminApi.updateSetting,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
      pushToast({
        title: "Setting saved",
        description: "Platform configuration was persisted successfully.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Save failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const settings = useMemo(() => {
    const existing = new Map((settingsQuery.data || []).map((setting) => [setting.key, setting]));

    return DEFAULT_SETTINGS.map((fallback) => existing.get(fallback.key) || fallback).concat(
      (settingsQuery.data || []).filter(
        (setting) => !DEFAULT_SETTINGS.some((fallback) => fallback.key === setting.key)
      )
    );
  }, [settingsQuery.data]);

  const visibleSettings = settings.filter((setting) =>
    activeScope === "all" ? true : normalizeScopeLabel(setting.scope) === activeScope
  );

  const parseDraftValue = (rawValue) => {
    try {
      return JSON.parse(rawValue);
    } catch {
      return rawValue;
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Platform settings
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
          Critical marketplace configuration
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Commission, payout ve security gibi ayarlar artik backend admin settings endpoint'i
          uzerinden okunur. Role-based kisitlar gecici olarak kaldirildigi icin oturum acan genel
          kullanici bu ayarlari okuyup guncelleyebilir.
        </p>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-3">
          {["all", "system", "user"].map((scope) => (
            <button
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeScope === scope
                  ? "bg-slate-950 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
              key={scope}
              onClick={() => setActiveScope(scope)}
              type="button"
            >
              {scope === "all" ? "All scopes" : scope}
            </button>
          ))}
        </div>
      </section>

      {settingsQuery.isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="h-44 animate-pulse rounded-[28px] bg-white" key={index} />
          ))}
        </div>
      ) : settingsQuery.isError ? (
        <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-950">Settings unavailable</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Platform settings could not be loaded from the backend.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleSettings.length ? (
            visibleSettings.map((setting) => {
              const draftValue = drafts[setting.key] ?? toDisplayValue(setting.value);

              return (
                <div
                  className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
                  key={setting.key}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{setting.key}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {setting.description || "No description available for this setting."}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">
                      {normalizeScopeLabel(setting.scope)}
                    </span>
                  </div>

                  <textarea
                    className="mt-4 min-h-[120px] w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
                    disabled={saveMutation.isPending}
                    onChange={(event) =>
                      setDrafts((current) => ({
                        ...current,
                        [setting.key]: event.target.value
                      }))
                    }
                    value={draftValue}
                  />

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                      disabled={saveMutation.isPending}
                      onClick={() =>
                        saveMutation.mutate({
                          key: setting.key,
                          scope: normalizeScopeLabel(setting.scope),
                          value: parseDraftValue(draftValue)
                        })
                      }
                      type="button"
                    >
                      {saveMutation.isPending ? "Saving..." : "Save setting"}
                    </button>
                    <p className="text-sm text-slate-500">
                      Role locks are disabled for now; unified users can manage this setting.
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-500">
              No platform settings are registered for this scope yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
