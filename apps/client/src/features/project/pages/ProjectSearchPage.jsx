import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useCategories } from "@/features/category/hooks.js";
import { JobRequestCard } from "@/features/project/components/JobRequestCard.jsx";
import { projectApi } from "@/features/project/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";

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

export default function ProjectSearchPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.session?.user);
  const pushToast = useUiStore((state) => state.pushToast);
  const [searchParams, setSearchParams] = useSearchParams();
  const [hiddenJobIds, setHiddenJobIds] = useState([]);
  const filters = useMemo(
    () => ({
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "",
      budgetType: searchParams.get("budgetType") || "",
      experienceLevel: searchParams.get("experienceLevel") || "",
      paymentVerified: searchParams.get("paymentVerified") || "",
      location: searchParams.get("location") || "",
      remote: searchParams.get("remote") || "",
      priceMin: searchParams.get("priceMin") || "",
      priceMax: searchParams.get("priceMax") || "",
      page: searchParams.get("page") || "1",
      limit: "10",
      sort: searchParams.get("sort") || "-publishedAt"
    }),
    [searchParams]
  );

  const jobsQuery = useQuery({
    queryKey: ["jobs", "feed", filters, user?.role || "public"],
    queryFn: () => projectApi.list(filters)
  });

  const categoriesQuery = useCategories({
    type: "general"
  });

  const savedJobsQuery = useQuery({
    queryKey: ["saved-items", "project"],
    queryFn: projectApi.listSavedJobs,
    enabled: Boolean(user)
  });

  const saveMutation = useMutation({
    mutationFn: async ({ projectId, isSaved }) =>
      isSaved ? projectApi.unsaveJob(projectId) : projectApi.saveJob(projectId),
    onMutate: async ({ projectId, isSaved }) => {
      await queryClient.cancelQueries({ queryKey: ["saved-items", "project"] });
      const previous = queryClient.getQueryData(["saved-items", "project"]);

      queryClient.setQueryData(["saved-items", "project"], (current = []) => {
        if (isSaved) {
          return current.filter(
            (item) => !(item.itemType === "project" && item.entityId === projectId)
          );
        }

        return [...current, { itemType: "project", entityId: projectId, status: "active" }];
      });

      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["saved-items", "project"], context.previous);
      }

      pushToast({
        title: "Save failed",
        description: error.message,
        tone: "danger"
      });
    },
    onSuccess: (_data, variables) => {
      pushToast({
        title: variables.isSaved ? "Job removed" : "Job saved",
        description: variables.isSaved
          ? "This job was removed from your saved list."
          : "This job was added to your saved list.",
        tone: "success"
      });
    }
  });

  const savedIds = new Set(
    (savedJobsQuery.data || [])
      .filter((item) => item.itemType === "project" && item.status === "active")
      .map((item) => item.entityId)
  );

  const visibleJobs = (jobsQuery.data?.data || []).filter(
    (project) => !hiddenJobIds.includes(project.id)
  );
  const pagination = jobsQuery.data?.pagination;

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Special job requests
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
              Upwork-benzeri ikincil job feed
            </h1>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Gig-first mimari korunurken, ozel is talepleri Upwork benzeri bilgi yogunlugu ve
              basvuru akisiyla ikinci bir pazar alani olarak konumlandi.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {user ? (
              <Link
                className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                to="/app/jobs/new"
              >
                Post a job request
              </Link>
            ) : null}
            <Link
              className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              to="/gigs"
            >
              Browse gig services
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="space-y-4 rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
          <form
            className="space-y-4"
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
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Keyword search</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
                defaultValue={filters.search}
                name="search"
                placeholder="HTML task tracker, AI chatbot..."
              />
            </label>
            <button
              className="w-full rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              type="submit"
            >
              Search jobs
            </button>
          </form>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
            <select
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) => updateSearchParams(searchParams, setSearchParams, { category: event.target.value }, true)}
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

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Budget type</span>
            <select
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) => updateSearchParams(searchParams, setSearchParams, { budgetType: event.target.value }, true)}
              value={filters.budgetType}
            >
              <option value="">Any budget type</option>
              <option value="fixed">Fixed price</option>
              <option value="hourly">Hourly</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Min budget</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
                onChange={(event) => updateSearchParams(searchParams, setSearchParams, { priceMin: event.target.value }, true)}
                type="number"
                value={filters.priceMin}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Max budget</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
                onChange={(event) => updateSearchParams(searchParams, setSearchParams, { priceMax: event.target.value }, true)}
                type="number"
                value={filters.priceMax}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Experience level</span>
            <select
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) => updateSearchParams(searchParams, setSearchParams, { experienceLevel: event.target.value }, true)}
              value={filters.experienceLevel}
            >
              <option value="">Any level</option>
              <option value="entry">Entry</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Client payment</span>
            <select
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) => updateSearchParams(searchParams, setSearchParams, { paymentVerified: event.target.value }, true)}
              value={filters.paymentVerified}
            >
              <option value="">Any</option>
              <option value="true">Verified only</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Location</span>
            <input
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
              onChange={(event) => updateSearchParams(searchParams, setSearchParams, { location: event.target.value }, true)}
              placeholder="United States, UK, Remote"
              value={filters.location}
            />
          </label>

          <label className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
            <input
              checked={filters.remote === "true"}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              onChange={(event) =>
                updateSearchParams(searchParams, setSearchParams, { remote: event.target.checked ? "true" : "" }, true)
              }
              type="checkbox"
            />
            <span className="text-sm text-slate-700">Remote only</span>
          </label>
        </aside>

        <div className="space-y-5">
          <div className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">{pagination?.total || visibleJobs.length} jobs found</p>
                <h2 className="mt-1 text-2xl font-semibold text-slate-950">Job requests feed</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(filters)
                  .filter(([key, value]) => !["page", "limit", "sort"].includes(key) && value)
                  .map(([key, value]) => (
                    <span
                      className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700"
                      key={key}
                    >
                      {key}: {value}
                    </span>
                  ))}
              </div>
            </div>
          </div>

          {jobsQuery.isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div className="h-[310px] animate-pulse rounded-[30px] bg-white" key={index} />
              ))}
            </div>
          ) : null}

          {jobsQuery.isError ? (
            <div className="rounded-[30px] border border-red-200 bg-white p-8 shadow-sm">
              <p className="text-sm leading-7 text-slate-600">{jobsQuery.error.message}</p>
              <button
                className="mt-5 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                onClick={() => jobsQuery.refetch()}
                type="button"
              >
                Retry
              </button>
            </div>
          ) : null}

          {!jobsQuery.isLoading && !jobsQuery.isError && !visibleJobs.length ? (
            <div className="rounded-[30px] border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No job requests matched these filters.
            </div>
          ) : null}

          {!jobsQuery.isLoading && !jobsQuery.isError && visibleJobs.length ? (
            <div className="space-y-4">
              {visibleJobs.map((project) => (
                <JobRequestCard
                  isSaved={savedIds.has(project.id)}
                  key={project.id}
                  onHide={(item) => {
                    setHiddenJobIds((current) => [...current, item.id]);
                    pushToast({
                      title: "Job hidden",
                      description: "This job was removed from the current feed view.",
                      tone: "success"
                    });
                  }}
                  onToggleSave={(item) => {
                    if (!user) {
                      navigate("/auth/login");
                      return;
                    }

                    saveMutation.mutate({
                      projectId: item.id,
                      isSaved: savedIds.has(item.id)
                    });
                  }}
                  project={project}
                />
              ))}
            </div>
          ) : null}

          {!jobsQuery.isLoading && !jobsQuery.isError && pagination ? (
            <div className="flex items-center justify-between rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex gap-3">
                <button
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  disabled={pagination.page <= 1}
                  onClick={() => updateSearchParams(searchParams, setSearchParams, { page: pagination.page - 1 })}
                  type="button"
                >
                  Previous
                </button>
                <button
                  className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateSearchParams(searchParams, setSearchParams, { page: pagination.page + 1 })}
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
