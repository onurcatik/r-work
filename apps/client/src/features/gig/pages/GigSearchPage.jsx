import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCategories } from "@/features/category/hooks.js";
import { CommentSection } from "@/features/comment/components/index.js";
import { gigApi } from "@/features/gig/api.js";
import { GigCard } from "@/features/marketplace/components/index.js";

function updateSearchParams(searchParams, setSearchParams, updates, resetPage = false) {
  const next = new URLSearchParams(searchParams);

  Object.entries(updates).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
  });

  if (resetPage) {
    next.set("page", "1");
  }

  setSearchParams(next);
}

function GigGridSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 9 }).map((_, index) => (
        <div className="h-[360px] animate-pulse rounded-[30px] bg-white" key={index} />
      ))}
    </div>
  );
}

export default function GigSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(
    () => ({
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "",
      freelancerId: searchParams.get("freelancerId") || "",
      priceMin: searchParams.get("priceMin") || "",
      priceMax: searchParams.get("priceMax") || "",
      deliveryDays: searchParams.get("deliveryDays") || "",
      ratingMin: searchParams.get("ratingMin") || "",
      sort: searchParams.get("sort") || "-orderCount",
      page: searchParams.get("page") || "1",
      limit: "12"
    }),
    [searchParams]
  );

  const categoriesQuery = useCategories({
    type: "general"
  });

  const gigsQuery = useQuery({
    queryKey: ["gigs", "list", filters],
    queryFn: () => gigApi.list(filters)
  });

  const gigs = gigsQuery.data?.data || [];
  const pagination = gigsQuery.data?.pagination;
  const selectedCategory = (categoriesQuery.data || []).find(
    (category) => category.name === filters.category || category.id === filters.category
  );
  const activeFilterChips = [
    filters.search && `Search: ${filters.search}`,
    filters.category && `Category: ${filters.category}`,
    filters.deliveryDays && `Delivery <= ${filters.deliveryDays} days`,
    filters.ratingMin && `Rating >= ${filters.ratingMin}`,
    filters.priceMin && `Min ${filters.priceMin}`,
    filters.priceMax && `Max ${filters.priceMax}`
  ].filter(Boolean);

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Gig marketplace
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
              Fiverr/Bionluk tarzı hizmet vitrini
            </h1>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Gig kartları, kategori filtreleri, teslim süresi ve rating filtreleri ile
              satış odaklı bir servis listeleme deneyimi.
            </p>
          </div>

          <form
            className="flex w-full max-w-xl gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              updateSearchParams(
                searchParams,
                setSearchParams,
                { search: formData.get("search") || "" },
                true
              );
            }}
          >
            <input
              className="h-14 flex-1 rounded-[20px] border border-slate-200 bg-slate-50 px-5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-300 focus:bg-white"
              defaultValue={filters.search}
              name="search"
              placeholder="Search services, skills or outcomes"
            />
            <button
              className="h-14 rounded-[20px] bg-slate-950 px-6 text-sm font-semibold text-white transition hover:bg-slate-800"
              type="submit"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="space-y-4 rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Filters
            </p>
            <h2 className="mt-2 text-lg font-semibold text-slate-950">Refine services</h2>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
            <select
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) =>
                updateSearchParams(
                  searchParams,
                  setSearchParams,
                  { category: event.target.value },
                  true
                )
              }
              value={filters.category}
            >
              <option value="">All categories</option>
              {(categoriesQuery.data || []).map((category) => (
                <option key={category.id || category._id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Min price</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
                onChange={(event) =>
                  updateSearchParams(
                    searchParams,
                    setSearchParams,
                    { priceMin: event.target.value },
                    true
                  )
                }
                placeholder="0"
                type="number"
                value={filters.priceMin}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Max price</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
                onChange={(event) =>
                  updateSearchParams(
                    searchParams,
                    setSearchParams,
                    { priceMax: event.target.value },
                    true
                  )
                }
                placeholder="2000"
                type="number"
                value={filters.priceMax}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Delivery speed</span>
            <select
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) =>
                updateSearchParams(
                  searchParams,
                  setSearchParams,
                  { deliveryDays: event.target.value },
                  true
                )
              }
              value={filters.deliveryDays}
            >
              <option value="">Any delivery</option>
              <option value="1">24 hours</option>
              <option value="3">Up to 3 days</option>
              <option value="7">Up to 1 week</option>
              <option value="14">Up to 2 weeks</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Minimum rating</span>
            <select
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) =>
                updateSearchParams(
                  searchParams,
                  setSearchParams,
                  { ratingMin: event.target.value },
                  true
                )
              }
              value={filters.ratingMin}
            >
              <option value="">Any rating</option>
              <option value="3.5">3.5+</option>
              <option value="4">4.0+</option>
              <option value="4.5">4.5+</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Sort by</span>
            <select
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) =>
                updateSearchParams(
                  searchParams,
                  setSearchParams,
                  { sort: event.target.value },
                  true
                )
              }
              value={filters.sort}
            >
              <option value="-orderCount">Most popular</option>
              <option value="-createdAt">Newest first</option>
              <option value="-ratingAverage">Best rated</option>
              <option value="packages.basic.price">Lowest starting price</option>
            </select>
          </label>

          <button
            className="w-full rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            onClick={() => setSearchParams(new URLSearchParams())}
            type="button"
          >
            Clear filters
          </button>
        </aside>

        <div className="space-y-5">
          <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  {pagination?.total || gigs.length} services found
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-slate-950">
                  {filters.freelancerId ? "Selected seller services" : "Ready-to-buy gigs"}
                </h2>
              </div>
              <Link className="text-sm font-semibold text-emerald-700" to="/freelancers">
                Browse freelancers
              </Link>
            </div>

            {activeFilterChips.length ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {activeFilterChips.map((chip) => (
                  <span
                    className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700"
                    key={chip}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {selectedCategory ? (
            <CommentSection
              description="Discuss this category, ask what belongs here, or leave marketplace taxonomy feedback."
              entityId={selectedCategory.id || selectedCategory._id}
              entityType="category"
              title={`${selectedCategory.name} category comments`}
            />
          ) : null}

          {gigsQuery.isLoading ? <GigGridSkeleton /> : null}

          {gigsQuery.isError ? (
            <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
              <p className="text-sm leading-7 text-slate-600">
                {gigsQuery.error.message}
              </p>
              <button
                className="mt-5 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                onClick={() => gigsQuery.refetch()}
                type="button"
              >
                Retry
              </button>
            </div>
          ) : null}

          {!gigsQuery.isLoading && !gigsQuery.isError && !gigs.length ? (
            <div className="rounded-[32px] border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
              <h3 className="text-xl font-semibold text-slate-950">No gigs matched these filters</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Farkli bir kategori, fiyat araligi veya rating filtresi deneyebilirsin.
              </p>
              <button
                className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                onClick={() => setSearchParams(new URLSearchParams())}
                type="button"
              >
                Reset search
              </button>
            </div>
          ) : null}

          {!gigsQuery.isLoading && !gigsQuery.isError && gigs.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {gigs.map((gig) => (
                <GigCard gig={gig} key={gig.id || gig._id} />
              ))}
            </div>
          ) : null}

          {!gigsQuery.isLoading && !gigsQuery.isError && pagination ? (
            <div className="flex items-center justify-between rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex gap-3">
                <button
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    updateSearchParams(
                      searchParams,
                      setSearchParams,
                      { page: String(Math.max(1, pagination.page - 1)) }
                    )
                  }
                  type="button"
                >
                  Previous
                </button>
                <button
                  className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    updateSearchParams(
                      searchParams,
                      setSearchParams,
                      { page: String(Math.min(pagination.totalPages, pagination.page + 1)) }
                    )
                  }
                  type="button"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
