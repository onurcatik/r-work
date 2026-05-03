import { Link } from "react-router-dom";

export function CategoryCard({ category }) {
  const categoryName = category?.name || "General";
  const href = `/gigs?category=${encodeURIComponent(categoryName)}`;
  const visual = category?.icon || categoryName.slice(0, 2).toUpperCase();

  return (
    <Link
      className="group rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg"
      to={href}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-lg font-semibold text-emerald-700">
        {visual}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-950">{categoryName}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {category?.description || "Explore ready-to-buy freelance services in this category."}
      </p>
      <p className="mt-4 text-sm font-semibold text-emerald-700">Browse services</p>
    </Link>
  );
}
