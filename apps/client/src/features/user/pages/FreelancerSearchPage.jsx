import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { FreelancerCard } from "@/features/marketplace/components/index.js";
import { profileApi } from "@/features/profile/api.js";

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

export default function FreelancerSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(
    () => ({
      search: searchParams.get("search") || "",
      skills: searchParams.get("skills") || "",
      location: searchParams.get("location") || "",
      priceMin: searchParams.get("priceMin") || "",
      priceMax: searchParams.get("priceMax") || "",
      ratingMin: searchParams.get("ratingMin") || "",
      sort: searchParams.get("sort") || "-ratingAverage",
      page: searchParams.get("page") || "1",
      limit: "12"
    }),
    [searchParams]
  );

  const profilesQuery = useQuery({
    queryKey: ["profiles", "list", filters],
    queryFn: () => profileApi.list(filters)
  });

  const profiles = profilesQuery.data?.data || [];
  const pagination = profilesQuery.data?.pagination;

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Freelancer marketplace
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
              Hizmet satan freelancerlari kesfet
            </h1>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Uzmanlik, skills, saatlik rate, rating ve profil guven sinyallerine gore seller
              listelerini filtrele.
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
              placeholder="Search by skill, title or seller name"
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
            <h2 className="mt-2 text-lg font-semibold text-slate-950">Refine freelancers</h2>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Skills</span>
            <input
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) =>
                updateSearchParams(
                  searchParams,
                  setSearchParams,
                  { skills: event.target.value },
                  true
                )
              }
              placeholder="React, SEO, Figma"
              value={filters.skills}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Location</span>
            <input
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) =>
                updateSearchParams(
                  searchParams,
                  setSearchParams,
                  { location: event.target.value },
                  true
                )
              }
              placeholder="Istanbul, Remote, Europe"
              value={filters.location}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Min rate</span>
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
                placeholder="20"
                type="number"
                value={filters.priceMin}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Max rate</span>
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
                placeholder="150"
                type="number"
                value={filters.priceMax}
              />
            </label>
          </div>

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
              <option value="-ratingAverage">Highest rated</option>
              <option value="-completedJobs">Most experienced</option>
              <option value="hourlyRate">Lowest rate</option>
              <option value="-createdAt">Newest profiles</option>
            </select>
          </label>
        </aside>

        <div className="space-y-5">
          <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              {pagination?.total || profiles.length} freelancer profiles
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-950">
              Seller-focused talent discovery
            </h2>
          </div>

          {profilesQuery.isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="h-[320px] animate-pulse rounded-[30px] bg-white" key={index} />
              ))}
            </div>
          ) : null}

          {profilesQuery.isError ? (
            <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
              <p className="text-sm leading-7 text-slate-600">
                {profilesQuery.error.message}
              </p>
              <button
                className="mt-5 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                onClick={() => profilesQuery.refetch()}
                type="button"
              >
                Retry
              </button>
            </div>
          ) : null}

          {!profilesQuery.isLoading && !profilesQuery.isError && !profiles.length ? (
            <div className="rounded-[32px] border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
              <h3 className="text-xl font-semibold text-slate-950">
                No freelancers matched these filters
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Skills, location or rate filtrelerini daha genis tutarak yeniden deneyebilirsin.
              </p>
            </div>
          ) : null}

          {!profilesQuery.isLoading && !profilesQuery.isError && profiles.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {profiles.map((profile) => (
                <FreelancerCard key={profile.id || profile._id} profile={profile} />
              ))}
            </div>
          ) : null}

          {!profilesQuery.isLoading && !profilesQuery.isError && pagination ? (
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
