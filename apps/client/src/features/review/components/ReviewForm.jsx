import { formatName } from "@/shared/lib/formatters.js";
import { RatingInput } from "./RatingInput.jsx";
import { ReviewEmptyState } from "./ReviewEmptyState.jsx";

export function ReviewForm({ form, opportunity, isPending, onSubmit }) {
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setValue,
    watch
  } = form;

  if (!opportunity) {
    return (
      <ReviewEmptyState
        description="Pick a completed contract from the list to open the real backend-backed review form."
        title="Select a completed order"
      />
    );
  }

  const disabled = isSubmitting || isPending;

  return (
    <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="rounded-[24px] bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
          Reviewing
        </p>
        <p className="mt-2 font-semibold text-slate-950">
          {formatName(opportunity.counterparty)}
        </p>
        <p className="mt-1 text-sm text-slate-500">{opportunity.title}</p>
      </div>

      <RatingInput
        error={errors.rating?.message}
        label="Overall rating"
        onChange={(value) => setValue("rating", value, { shouldDirty: true, shouldValidate: true })}
        value={watch("rating")}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <RatingInput
          error={errors.skillRating?.message}
          helperText="Optional"
          label="Skill"
          onChange={(value) =>
            setValue("skillRating", value, { shouldDirty: true, shouldValidate: true })
          }
          value={watch("skillRating")}
        />
        <RatingInput
          error={errors.communicationRating?.message}
          helperText="Optional"
          label="Communication"
          onChange={(value) =>
            setValue("communicationRating", value, { shouldDirty: true, shouldValidate: true })
          }
          value={watch("communicationRating")}
        />
        <RatingInput
          error={errors.deliveryRating?.message}
          helperText="Optional"
          label="Delivery"
          onChange={(value) =>
            setValue("deliveryRating", value, { shouldDirty: true, shouldValidate: true })
          }
          value={watch("deliveryRating")}
        />
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-slate-700">Public review</span>
        <textarea
          className="min-h-[140px] w-full rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
          placeholder="Summarize delivery quality, communication and overall experience."
          {...register("comment")}
        />
        {errors.comment ? (
          <span className="mt-2 block text-sm text-red-600">{errors.comment.message}</span>
        ) : null}
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-slate-700">Private feedback</span>
        <textarea
          className="min-h-[110px] w-full rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
          placeholder="Optional internal feedback. This is never shown publicly."
          {...register("privateFeedback")}
        />
        {errors.privateFeedback ? (
          <span className="mt-2 block text-sm text-red-600">
            {errors.privateFeedback.message}
          </span>
        ) : null}
      </label>

      <div className="rounded-[22px] border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800">
        Reviews are allowed only after completed contracts. Duplicate submissions are blocked by
        the backend.
      </div>

      <button
        className="w-full rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
        disabled={disabled}
        type="submit"
      >
        {disabled ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}
