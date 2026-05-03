const ratingValues = [1, 2, 3, 4, 5];

export function RatingInput({ label, value = 0, onChange, error, helperText }) {
  const numericValue = Number(value || 0);

  return (
    <fieldset>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <legend className="text-sm font-medium text-slate-700">{label}</legend>
        {helperText ? <span className="text-xs text-slate-400">{helperText}</span> : null}
      </div>
      <div className="mt-2 flex gap-2">
        {ratingValues.map((rating) => {
          const selected = rating <= numericValue;

          return (
            <button
              aria-label={`${label}: ${rating} star${rating === 1 ? "" : "s"}`}
              className={`flex h-11 w-11 items-center justify-center rounded-2xl border text-lg font-semibold transition ${
                selected
                  ? "border-amber-200 bg-amber-50 text-amber-600"
                  : "border-slate-200 bg-slate-50 text-slate-300 hover:border-amber-200 hover:text-amber-500"
              }`}
              key={rating}
              onClick={() => onChange(rating)}
              type="button"
            >
              ★
            </button>
          );
        })}
      </div>
      {error ? <span className="mt-2 block text-sm text-red-600">{error}</span> : null}
    </fieldset>
  );
}
