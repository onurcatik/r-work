import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useCategories } from "@/features/category/hooks.js";
import { projectApi } from "@/features/project/api.js";
import { jobRequestSchema } from "@/features/project/schemas.js";
import { queryClient } from "@/shared/api/query-client.js";
import { formatCurrency } from "@/shared/lib/formatters.js";
import { useUiStore } from "@/state/ui-store.js";

export default function JobRequestCreatePage() {
  const navigate = useNavigate();
  const pushToast = useUiStore((state) => state.pushToast);
  const categoriesQuery = useCategories({
    sort: "sortOrder name"
  });
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(jobRequestSchema),
    defaultValues: {
      title: "",
      summary: "",
      description: "",
      category: "Web Development",
      skills: "HTML, CSS, JavaScript",
      budgetType: "fixed",
      fixedPrice: "250",
      hourlyMin: "",
      hourlyMax: "",
      experienceLevel: "intermediate",
      country: "",
      deliveryDays: "7",
      requirements: "",
      deliverables: "",
      connectsRequired: "8"
    }
  });

  const values = watch();
  const budgetType = watch("budgetType");
  const categoryOptions = useMemo(
    () =>
      (categoriesQuery.data || []).filter(
        (category) =>
          category.isActive !== false &&
          ["general", "job", "service", "project", "global"].includes(category.type || "general")
      ),
    [categoriesQuery.data]
  );

  useEffect(() => {
    if (!categoryOptions.length) {
      return;
    }

    const currentCategory = values.category;
    const exists = categoryOptions.some((category) => category.name === currentCategory);

    if (!exists) {
      setValue("category", categoryOptions[0].name, {
        shouldDirty: false,
        shouldValidate: true
      });
    }
  }, [categoryOptions, setValue, values.category]);

  const applyServerErrors = (error) => {
    if (error.fieldErrors) {
      Object.entries(error.fieldErrors).forEach(([field, message]) => {
        setError(field, {
          type: "server",
          message
        });
      });
      return;
    }

    (error.details || []).forEach((detail) => {
      const field = detail.path?.split(".").at(-1);

      if (field) {
        setError(field, {
          type: "server",
          message: detail.message
        });
      }
    });
  };

  const createMutation = useMutation({
    mutationFn: projectApi.create,
    onError: (error) => {
      applyServerErrors(error);
      pushToast({
        title: "Job request failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const publishMutation = useMutation({
    mutationFn: projectApi.publish,
    onError: (error) => {
      applyServerErrors(error);
      pushToast({
        title: "Publish failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const submitWithMode = (mode) =>
    handleSubmit(async (formValues) => {
      try {
        const project = await createMutation.mutateAsync({
          title: formValues.title,
          summary: formValues.summary,
          description: formValues.description,
          category: formValues.category,
          skills: formValues.skills.split(",").map((item) => item.trim()).filter(Boolean),
          requirements: formValues.requirements
            ? formValues.requirements.split("\n").map((item) => item.trim()).filter(Boolean)
            : [],
          deliverables: formValues.deliverables
            ? formValues.deliverables.split("\n").map((item) => item.trim()).filter(Boolean)
            : [],
          budgetType: formValues.budgetType,
          fixedPrice: formValues.fixedPrice ? Number(formValues.fixedPrice) : undefined,
          hourlyMin: formValues.hourlyMin ? Number(formValues.hourlyMin) : undefined,
          hourlyMax: formValues.hourlyMax ? Number(formValues.hourlyMax) : undefined,
          experienceLevel: formValues.experienceLevel,
          deliveryDays: formValues.deliveryDays ? Number(formValues.deliveryDays) : undefined,
          connectsRequired: formValues.connectsRequired ? Number(formValues.connectsRequired) : 0,
          locationPreference: {
            country: formValues.country || "",
            isWorldwide: !formValues.country
          },
          status: "draft"
        });

        const publishedResult =
          mode === "open"
            ? await publishMutation.mutateAsync(project.id || project._id)
            : null;
        const publishedProject = publishedResult?.project || publishedResult;

        queryClient.invalidateQueries({ queryKey: ["jobs"] });
        queryClient.invalidateQueries({ queryKey: ["projects"] });
        queryClient.invalidateQueries({ queryKey: ["home"] });
        queryClient.invalidateQueries({ queryKey: ["categories"] });
        pushToast({
          title: mode === "open" ? "Job published" : "Draft saved",
          description:
            mode === "open"
              ? "Your job request is now live in the public job feed."
              : "Your draft was saved to the client workspace.",
          tone: "success"
        });
        navigate(mode === "open" ? `/jobs/${publishedProject?.id || publishedProject?._id || project.id || project._id}` : "/app/jobs");
      } catch {
        // Mutation onError handlers map validation fields and show the toast.
      }
    });

  const previewBudget =
    budgetType === "fixed"
      ? formatCurrency(values.fixedPrice || 0)
      : `${formatCurrency(values.hourlyMin || 0)} - ${formatCurrency(values.hourlyMax || 0)} / hr`;

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Client workflow
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Create a job request</h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
              Taslagi kaydet, sag panelde onizlemeyi kontrol et ve istersen ayni formdan dogrudan
              yayina al.
            </p>
          </div>
          <Link className="text-sm font-semibold text-emerald-700" to="/app/jobs">
            Back to my job requests
          </Link>
        </div>
      </section>

      <form className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="space-y-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">Job title</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="Need a frontend developer for a task tracker app"
                {...register("title")}
              />
              {errors.title ? <span className="mt-2 block text-sm text-red-600">{errors.title.message}</span> : null}
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">Summary</span>
              <textarea
                className="min-h-[90px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="Short, clear summary for freelancers scanning the feed."
                {...register("summary")}
              />
              {errors.summary ? <span className="mt-2 block text-sm text-red-600">{errors.summary.message}</span> : null}
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">Full description</span>
              <textarea
                className="min-h-[220px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="Describe the job, stack, constraints, deliverables and handoff expectations."
                {...register("description")}
              />
              {errors.description ? <span className="mt-2 block text-sm text-red-600">{errors.description.message}</span> : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
              <select
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                {...register("category")}
              >
                {categoryOptions.length ? (
                  categoryOptions.map((category) => (
                    <option key={category.id || category._id} value={category.name}>
                      {category.name}
                    </option>
                  ))
                ) : (
                  <option value="Web Development">Web Development</option>
                )}
              </select>
              {errors.category ? <span className="mt-2 block text-sm text-red-600">{errors.category.message}</span> : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Skills</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="React, Node.js, MongoDB"
                {...register("skills")}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Budget type</span>
              <select
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                {...register("budgetType")}
              >
                <option value="fixed">Fixed price</option>
                <option value="hourly">Hourly</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Experience level</span>
              <select
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                {...register("experienceLevel")}
              >
                <option value="entry">Entry</option>
                <option value="intermediate">Intermediate</option>
                <option value="expert">Expert</option>
              </select>
            </label>

            {budgetType === "fixed" ? (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Fixed budget</span>
                <input
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                  type="number"
                  {...register("fixedPrice")}
                />
                {errors.fixedPrice ? <span className="mt-2 block text-sm text-red-600">{errors.fixedPrice.message}</span> : null}
              </label>
            ) : (
              <>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Hourly min</span>
                  <input
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                    type="number"
                    {...register("hourlyMin")}
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Hourly max</span>
                  <input
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                    type="number"
                    {...register("hourlyMax")}
                  />
                </label>
              </>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Country or location</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="United States, UK or leave blank for remote"
                {...register("country")}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Delivery days</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                type="number"
                {...register("deliveryDays")}
              />
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">Requirements</span>
              <textarea
                className="min-h-[120px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="One requirement per line"
                {...register("requirements")}
              />
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">Deliverables</span>
              <textarea
                className="min-h-[120px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="One deliverable per line"
                {...register("deliverables")}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Required connects</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                type="number"
                {...register("connectsRequired")}
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6">
            <button
              className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              disabled={createMutation.isPending || publishMutation.isPending || isSubmitting}
              onClick={() => submitWithMode("draft")()}
              type="button"
            >
              {createMutation.isPending ? "Saving..." : "Save draft"}
            </button>
            <button
              className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              disabled={createMutation.isPending || publishMutation.isPending || isSubmitting}
              onClick={() => submitWithMode("open")()}
              type="button"
            >
              {createMutation.isPending || publishMutation.isPending ? "Publishing..." : "Publish job"}
            </button>
          </div>
        </section>

        <aside className="space-y-4 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Live preview
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              {values.title || "Your job title will appear here"}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              {values.summary || "Add a concise summary so freelancers can scan the feed quickly."}
            </p>
          </div>

          <div className="rounded-[24px] bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Budget preview
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{previewBudget}</p>
            <p className="mt-2 text-sm text-slate-500">
              {values.experienceLevel} · {values.country || "Remote"}
            </p>
          </div>

          <div className="rounded-[24px] bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Skills
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {values.skills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean)
                .map((skill) => (
                  <span
                    className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600"
                    key={skill}
                  >
                    {skill}
                  </span>
                ))}
            </div>
          </div>

          <div className="rounded-[24px] bg-slate-950 p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
              Publish checklist
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-7 text-slate-200">
              <li>Minimum 10-word description quality check</li>
              <li>Budget validation and category matching</li>
              <li>Spam and safety filters before going live</li>
            </ul>
          </div>
        </aside>
      </form>
    </div>
  );
}
