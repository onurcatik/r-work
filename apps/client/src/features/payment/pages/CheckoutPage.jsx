import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { contractApi } from "@/features/contract/api.js";
import { gigApi } from "@/features/gig/api.js";
import { paymentApi } from "@/features/payment/api.js";
import { checkoutConfirmationSchema } from "@/features/payment/schemas.js";
import { queryClient } from "@/shared/api/query-client.js";
import {
  formatCurrency,
  formatDeliveryDays,
  getEntityId
} from "@/shared/lib/formatters.js";
import { useUiStore } from "@/state/ui-store.js";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pushToast = useUiStore((state) => state.pushToast);
  const contractId = searchParams.get("contractId") || "";
  const gigId = searchParams.get("gigId") || "";
  const packageTypeParam = searchParams.get("packageType") || "basic";

  const gigQuery = useQuery({
    queryKey: ["gig", "checkout", gigId],
    queryFn: () => gigApi.getById(gigId),
    enabled: Boolean(gigId)
  });

  const contractQuery = useQuery({
    queryKey: ["contract", "checkout", contractId],
    queryFn: () => contractApi.getById(contractId),
    enabled: Boolean(contractId)
  });

  const gig = gigQuery.data;
  const contract = contractQuery.data;
  const packageType = gig?.packages?.[packageTypeParam]
    ? packageTypeParam
    : ["basic", "standard", "premium"].find((key) => gig?.packages?.[key]) || "basic";
  const selectedPackage = gig?.packages?.[packageType];

  const {
    control,
    handleSubmit,
    register,
    setError,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(checkoutConfirmationSchema),
    defaultValues: {
      billingName: "",
      paymentMethod: "mock_card_4242",
      extraTitles: [],
      agreeToTerms: false
    }
  });

  const selectedExtras = watch("extraTitles");

  const summary = useMemo(() => {
    if (gig && selectedPackage) {
      const extras = (gig.extras || []).filter((extra) => selectedExtras.includes(extra.title));
      const extrasTotal = extras.reduce((total, extra) => total + Number(extra.price || 0), 0);
      const subtotal = Number(selectedPackage.price || 0);
      const total = Number((subtotal + extrasTotal).toFixed(2));

      return {
        subtotal,
        extras,
        extrasTotal,
        total,
        currency: "USD"
      };
    }

    const total = Number(contract?.budgetSnapshot?.amount || 0);

    return {
      subtotal: total,
      extras: [],
      extrasTotal: 0,
      total,
      currency: contract?.budgetSnapshot?.currency || "USD"
    };
  }, [contract?.budgetSnapshot?.amount, contract?.budgetSnapshot?.currency, gig, selectedExtras, selectedPackage]);

  const checkoutMutation = useMutation({
    mutationFn: async (values) => {
      if (gigId && gig) {
        return gigApi.purchase(gigId, {
          packageType,
          extraTitles: values.extraTitles
        });
      }

      if (contractId && contract) {
        return paymentApi.checkout({
          contractId,
          amount: Number(contract.budgetSnapshot?.amount || 0)
        });
      }

      throw new Error("A gig or contract is required for checkout");
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["gigs"] });
      queryClient.invalidateQueries({ queryKey: ["contract"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });

      const nextContractId =
        getEntityId(result?.contract) || getEntityId(contract) || contractId;

      pushToast({
        title: gigId ? "Order created" : "Payment authorized",
        description: gigId
          ? "Your gig order is now under contract and escrow protection."
          : "Funds are held in escrow and the contract can now continue.",
        tone: "success"
      });

      if (nextContractId) {
        navigate(`/app/contracts/${nextContractId}`);
      }
    },
    onError: (error) => {
      (error.details || []).forEach((detail) => {
        const field = detail.path?.split(".").at(-1);

        if (field && ["billingName", "paymentMethod", "extraTitles"].includes(field)) {
          setError(field, { type: "server", message: detail.message });
        }
      });

      pushToast({
        title: "Checkout failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const isLoading = gigQuery.isLoading || contractQuery.isLoading;
  const isError = gigQuery.isError || contractQuery.isError;
  const errorMessage = gigQuery.error?.message || contractQuery.error?.message;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-white" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="h-[420px] animate-pulse rounded-[32px] bg-white" />
          <div className="h-[420px] animate-pulse rounded-[32px] bg-white" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-950">Checkout unavailable</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">{errorMessage}</p>
      </div>
    );
  }

  const onSubmit = async (values) => {
    await checkoutMutation.mutateAsync(values);
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Secure checkout
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
          Escrow-backed service checkout
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Amount and order scope are read from live backend resources. Frontend URL values are
          only used to select the target gig package, not to finalize payment totals.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <form
          className="space-y-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Order target
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              {gig ? gig.title : contract?.title || "Checkout target"}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              {gig
                ? "This checkout starts a gig-backed contract and funds it through the existing payment flow."
                : "This checkout funds an existing contract and moves it from pending payment to active."}
            </p>
          </div>

          {gig && selectedPackage ? (
            <div className="rounded-[26px] bg-slate-50 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                    Selected package
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-950">
                    {packageType.toUpperCase()}
                  </p>
                </div>
                <p className="text-xl font-semibold text-slate-950">
                  {formatCurrency(selectedPackage.price)}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                <span>{formatDeliveryDays(selectedPackage.deliveryDays)}</span>
                <span>{selectedPackage.revisions || 0} revisions</span>
              </div>
            </div>
          ) : null}

          {gig?.extras?.length ? (
            <div>
              <p className="text-sm font-semibold text-slate-950">Optional extras</p>
              <div className="mt-4 space-y-3">
                {gig.extras.map((extra) => (
                  <label
                    className="flex items-start justify-between gap-4 rounded-[24px] border border-slate-200 p-4"
                    key={extra.title}
                  >
                    <div>
                      <p className="font-semibold text-slate-950">{extra.title}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {extra.description || "Optional add-on selected at checkout."}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-emerald-700">
                        {formatCurrency(extra.price)}
                      </span>
                      <Controller
                        control={control}
                        name="extraTitles"
                        render={({ field }) => (
                          <input
                            checked={field.value.includes(extra.title)}
                            className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                            onChange={(event) => {
                              const nextValue = event.target.checked
                                ? [...field.value, extra.title]
                                : field.value.filter((item) => item !== extra.title);
                              field.onChange(nextValue);
                            }}
                            type="checkbox"
                          />
                        )}
                      />
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Billing name</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="Company or buyer name"
                {...register("billingName")}
              />
              {errors.billingName ? (
                <span className="mt-2 block text-sm text-red-600">{errors.billingName.message}</span>
              ) : null}
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Payment method</span>
              <select
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
                {...register("paymentMethod")}
              >
                <option value="mock_card_4242">Visa ending 4242</option>
                <option value="mock_card_8801">Mastercard ending 8801</option>
              </select>
              {errors.paymentMethod ? (
                <span className="mt-2 block text-sm text-red-600">{errors.paymentMethod.message}</span>
              ) : null}
            </label>
          </div>

          <label className="flex items-start gap-3 rounded-[24px] bg-slate-50 p-4">
            <input
              className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              type="checkbox"
              {...register("agreeToTerms")}
            />
            <span className="text-sm leading-7 text-slate-600">
              I understand that payment is secured in escrow and released according to contract
              approval, revision and dispute policies.
            </span>
          </label>
          {errors.agreeToTerms ? (
            <span className="block text-sm text-red-600">{errors.agreeToTerms.message}</span>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={checkoutMutation.isPending || isSubmitting}
              type="submit"
            >
              {checkoutMutation.isPending ? "Processing..." : gig ? "Confirm order" : "Authorize payment"}
            </button>
            <Link
              className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              to={gig ? `/gigs/${gigId}` : `/app/contracts/${contractId}`}
            >
              Back
            </Link>
          </div>
        </form>

        <aside className="space-y-6">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Order summary
            </p>
            <div className="mt-5 space-y-4 text-sm text-slate-600">
              <div className="flex items-center justify-between gap-4">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-950">
                  {formatCurrency(summary.subtotal, summary.currency)}
                </span>
              </div>
              {summary.extras.length ? (
                <div className="space-y-2">
                  {summary.extras.map((extra) => (
                    <div className="flex items-center justify-between gap-4" key={extra.title}>
                      <span>{extra.title}</span>
                      <span className="font-semibold text-slate-950">
                        {formatCurrency(extra.price, summary.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <span>Total</span>
                <span className="text-xl font-semibold text-slate-950">
                  {formatCurrency(summary.total, summary.currency)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">
              Escrow and commission
            </p>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-600">
              <li>- Client payment is held securely before work begins.</li>
              <li>- Seller commission is applied server-side to payout calculations.</li>
              <li>- Delivery approval, revision and dispute states remain tied to the contract.</li>
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
}
