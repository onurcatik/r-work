import { cn } from "@/shared/lib/cn.js";
import { formatCurrency, formatDeliveryDays } from "@/shared/lib/formatters.js";

const packageOrder = ["basic", "standard", "premium"];

export function PackageSelector({ packages, selectedPackage, onChange }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {packageOrder.map((packageKey) => {
        const pkg = packages?.[packageKey];

        if (!pkg) {
          return null;
        }

        const isActive = selectedPackage === packageKey;

        return (
          <button
            className={cn(
              "rounded-[28px] border p-5 text-left transition",
              isActive
                ? "border-emerald-500 bg-emerald-50 shadow-lg shadow-emerald-500/10"
                : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
            )}
            key={packageKey}
            onClick={() => onChange(packageKey)}
            type="button"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  {packageKey}
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-950">
                  {formatCurrency(pkg.price)}
                </h3>
              </div>
              {isActive ? (
                <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-white">
                  Selected
                </span>
              ) : null}
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              {pkg.description || "Clear scope, polished delivery and marketplace-safe packaging."}
            </p>

            <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-600">
              <span>{formatDeliveryDays(pkg.deliveryDays)}</span>
              <span>{pkg.revisions || 0} revisions</span>
            </div>

            <ul className="mt-5 space-y-2 text-sm text-slate-600">
              {(pkg.featureList || []).slice(0, 5).map((feature) => (
                <li key={feature}>- {feature}</li>
              ))}
            </ul>
          </button>
        );
      })}
    </div>
  );
}
