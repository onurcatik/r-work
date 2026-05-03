import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  categoryFormSchema,
  CATEGORY_TYPES,
  slugifyCategoryName
} from "@/features/category/schemas.js";
import { CommentSection } from "@/features/comment/components/index.js";
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory
} from "@/features/category/hooks.js";
import { truncateText } from "@/shared/lib/formatters.js";
import { useUiStore } from "@/state/ui-store.js";

const defaultValues = {
  name: "",
  slug: "",
  description: "",
  icon: "",
  imageUrl: "",
  parentId: "",
  type: "general",
  sortOrder: "0",
  isActive: true
};

function normalizeFormPayload(values) {
  return {
    name: values.name.trim(),
    ...(values.slug.trim() ? { slug: values.slug.trim() } : {}),
    ...(values.description.trim() ? { description: values.description.trim() } : {}),
    ...(values.icon.trim() ? { icon: values.icon.trim() } : {}),
    ...(values.imageUrl.trim() ? { imageUrl: values.imageUrl.trim() } : {}),
    parentId: values.parentId || null,
    type: values.type,
    sortOrder: Number(values.sortOrder || 0),
    isActive: Boolean(values.isActive)
  };
}

export default function CategoryManagementPage() {
  const pushToast = useUiStore((state) => state.pushToast);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [parentIdFilter, setParentIdFilter] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [commentCategory, setCommentCategory] = useState(null);
  const [submitError, setSubmitError] = useState("");
  const filters = useMemo(
    () => ({
      manageView: true,
      ...(search ? { search } : {}),
      ...(type ? { type } : {}),
      ...(statusFilter ? { isActive: statusFilter === "active" } : {}),
      ...(parentIdFilter ? { parentId: parentIdFilter } : {})
    }),
    [parentIdFilter, search, statusFilter, type]
  );

  const categoriesQuery = useCategories(filters);
  const parentCategoriesQuery = useCategories({
    manageView: true
  });
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(categoryFormSchema),
    defaultValues
  });

  const createMutation = useCreateCategory({
    onSuccess: () => {
      setSubmitError("");
      reset(defaultValues);
      setEditingCategory(null);
      pushToast({
        title: "Category created",
        description: "The taxonomy list was refreshed successfully.",
        tone: "success"
      });
    },
    onError: (error) => {
      setSubmitError(error.message);
    }
  });

  const updateMutation = useUpdateCategory({
    onSuccess: () => {
      setSubmitError("");
      reset(defaultValues);
      setEditingCategory(null);
      pushToast({
        title: "Category updated",
        description: "The category changes are now live.",
        tone: "success"
      });
    },
    onError: (error) => {
      setSubmitError(error.message);
    }
  });

  const deleteMutation = useDeleteCategory({
    onSuccess: () => {
      pushToast({
        title: "Category archived",
        description: "The category is now hidden from public listings.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Archive failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  useEffect(() => {
    if (!editingCategory) {
      reset(defaultValues);
      return;
    }

    reset({
      name: editingCategory.name || "",
      slug: editingCategory.slug || "",
      description: editingCategory.description || "",
      icon: editingCategory.icon || "",
      imageUrl: editingCategory.imageUrl || "",
      parentId: editingCategory.parentId?.id || editingCategory.parentId?._id || editingCategory.parentId || "",
      type: editingCategory.type || "general",
      sortOrder: String(editingCategory.sortOrder ?? 0),
      isActive: Boolean(editingCategory.isActive)
    });
  }, [editingCategory, reset]);

  const values = watch();
  const slugSuggestion = slugifyCategoryName(values.name);
  const categories = categoriesQuery.data || [];
  const parentCategories = (parentCategoriesQuery.data || []).filter(
    (category) =>
      category.isActive &&
      (!editingCategory || String(category.id) !== String(editingCategory.id))
  );

  const applyServerErrors = (error) => {
    const fieldErrors = error.fieldErrors || {};

    Object.entries(fieldErrors).forEach(([field, message]) => {
      setError(field, {
        type: "server",
        message
      });
    });
  };

  const onSubmit = async (values) => {
    setSubmitError("");
    const payload = normalizeFormPayload(values);

    try {
      if (editingCategory?.id) {
        await updateMutation.mutateAsync({
          categoryId: editingCategory.id,
          payload
        });
      } else {
        await createMutation.mutateAsync(payload);
      }
    } catch (error) {
      applyServerErrors(error);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Taxonomy control
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">Category management</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Gig vitrini, home page kategori bloklari ve job request filtreleri ayni taxonomy
          kaynagini kullanir. Bu ekran create, edit ve archive akisini tek yerden yonetir.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <aside className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                {editingCategory ? "Edit category" : "Create category"}
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                {editingCategory ? editingCategory.name : "New taxonomy record"}
              </h2>
            </div>
            {editingCategory ? (
              <button
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={() => {
                  setEditingCategory(null);
                  setSubmitError("");
                  reset(defaultValues);
                }}
                type="button"
              >
                Clear
              </button>
            ) : null}
          </div>

          {submitError ? (
            <div className="mt-5 rounded-[22px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {submitError}
            </div>
          ) : null}

          <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Name</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                {...register("name")}
              />
              {errors.name ? <span className="mt-2 block text-sm text-red-600">{errors.name.message}</span> : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Slug</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder={slugSuggestion || "auto-generated-from-name"}
                {...register("slug")}
              />
              <span className="mt-2 block text-xs text-slate-500">
                Suggested: {slugSuggestion || "waiting for a category name"}
              </span>
              {errors.slug ? <span className="mt-2 block text-sm text-red-600">{errors.slug.message}</span> : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Description</span>
              <textarea
                className="min-h-[100px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                {...register("description")}
              />
              {errors.description ? <span className="mt-2 block text-sm text-red-600">{errors.description.message}</span> : null}
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Icon</span>
                <input
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                  placeholder="Code2, Palette or emoji"
                  {...register("icon")}
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Image URL</span>
                <input
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                  {...register("imageUrl")}
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Type</span>
                <select
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                  {...register("type")}
                >
                  {CATEGORY_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Sort order</span>
                <input
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                  type="number"
                  {...register("sortOrder")}
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Parent category</span>
              <select
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                {...register("parentId")}
              >
                <option value="">No parent</option>
                {parentCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
              <input
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                type="checkbox"
                {...register("isActive")}
              />
              <span className="text-sm text-slate-700">Active in public listings</span>
            </label>

            <button
              className="w-full rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              disabled={
                isSubmitting ||
                createMutation.isPending ||
                updateMutation.isPending
              }
              type="submit"
            >
              {createMutation.isPending || updateMutation.isPending
                ? "Saving..."
                : editingCategory
                  ? "Update category"
                  : "Create category"}
            </button>
          </form>
        </aside>

        <div className="space-y-6">
          <section className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="grid gap-4 md:grid-cols-4">
              <label className="block md:col-span-2">
                <span className="mb-2 block text-sm font-medium text-slate-700">Search</span>
                <input
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Web development, marketing, ai..."
                  value={search}
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Type</span>
                <select
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                  onChange={(event) => setType(event.target.value)}
                  value={type}
                >
                  <option value="">All types</option>
                  {CATEGORY_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Status</span>
                <select
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                  onChange={(event) => setStatusFilter(event.target.value)}
                  value={statusFilter}
                >
                  <option value="">All</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>

              <label className="block md:col-span-2">
                <span className="mb-2 block text-sm font-medium text-slate-700">Parent filter</span>
                <select
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                  onChange={(event) => setParentIdFilter(event.target.value)}
                  value={parentIdFilter}
                >
                  <option value="">All parents</option>
                  {parentCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {categoriesQuery.isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div className="h-32 animate-pulse rounded-[28px] bg-white" key={index} />
              ))}
            </div>
          ) : null}

          {categoriesQuery.isError ? (
            <div className="rounded-[28px] border border-red-200 bg-white p-8 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-950">Category list unavailable</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{categoriesQuery.error.message}</p>
              <button
                className="mt-5 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                onClick={() => categoriesQuery.refetch()}
                type="button"
              >
                Retry
              </button>
            </div>
          ) : null}

          {!categoriesQuery.isLoading && !categoriesQuery.isError && !categories.length ? (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No categories matched the current filters.
            </div>
          ) : null}

          {!categoriesQuery.isLoading && !categoriesQuery.isError && categories.length ? (
            <div className="space-y-4">
              {categories.map((category) => (
                <article
                  className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
                  key={category.id}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-3xl">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                          {category.type}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${
                            category.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {category.isActive ? "active" : "inactive"}
                        </span>
                      </div>
                      <h2 className="mt-3 text-xl font-semibold text-slate-950">
                        {category.name}
                      </h2>
                      <p className="mt-2 text-sm text-slate-500">/{category.slug}</p>
                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {truncateText(category.description, 180) || "No description provided."}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                        <span>
                          Parent: {category.parentId?.name || "Top-level"}
                        </span>
                        <span>Sort: {category.sortOrder ?? 0}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        className="rounded-full border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                        onClick={() => setCommentCategory(category)}
                        type="button"
                      >
                        Comments
                      </button>
                      <button
                        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        onClick={() => {
                          setEditingCategory(category);
                          setSubmitError("");
                        }}
                        type="button"
                      >
                        Edit
                      </button>
                      <button
                        className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                          deleteMutation.mutate(category.id);
                        }}
                        type="button"
                      >
                        Archive
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {commentCategory ? (
            <CommentSection
              description="Use this category-level comment stream for taxonomy feedback and marketplace category notes."
              entityId={commentCategory.id || commentCategory._id}
              entityType="category"
              title={`${commentCategory.name} category comments`}
            />
          ) : null}
        </div>
      </section>
    </div>
  );
}
