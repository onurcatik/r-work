import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useFieldArray, useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { projectApi } from "@/features/project/api.js";
import { proposalApi } from "@/features/proposal/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import { formatCurrency } from "@/shared/lib/formatters.js";
import { useUiStore } from "@/state/ui-store.js";

const milestoneSchema = z.object({
  title: z.string().min(2, "Milestone title is required"),
  description: z.string().optional(),
  amount: z.string().min(1, "Milestone amount is required"),
  dueInDays: z.string().min(1, "Due day is required")
});

const proposalSchema = z.object({
  bidAmount: z.string().min(1, "Bid amount is required"),
  estimatedDuration: z.string().min(1, "Estimated duration is required"),
  coverLetter: z.string().min(40, "Cover letter should explain your approach clearly"),
  availabilityNote: z.string().min(5, "Add a short availability note"),
  revisionTerms: z.string().min(5, "Add revision terms"),
  attachments: z.string().optional(),
  milestones: z.array(milestoneSchema).min(1, "Add at least one milestone")
});

export default function ProposalCreatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pushToast = useUiStore((state) => state.pushToast);
  const projectId = searchParams.get("projectId") || "";
  const projectQuery = useQuery({
    queryKey: ["job", "detail", projectId],
    queryFn: () => projectApi.getById(projectId),
    enabled: Boolean(projectId)
  });

  const {
    control,
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(proposalSchema),
    defaultValues: {
      bidAmount: "",
      estimatedDuration: "14",
      coverLetter: "",
      availabilityNote: "Available to start this week",
      revisionTerms: "Two revision rounds included",
      attachments: "",
      milestones: [
        {
          title: "Discovery and planning",
          description: "Clarify scope, wireframes and delivery plan.",
          amount: "150",
          dueInDays: "3"
        },
        {
          title: "Build and QA",
          description: "Implementation, testing and final handoff.",
          amount: "350",
          dueInDays: "14"
        }
      ]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "milestones"
  });

  const values = watch();

  const createProposalMutation = useMutation({
    mutationFn: proposalApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job", "detail", projectId] });
      queryClient.invalidateQueries({ queryKey: ["proposals", "project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      pushToast({
        title: "Proposal submitted",
        description: "Your application is now attached to the live job workflow.",
        tone: "success"
      });
      navigate(`/jobs/${projectId}`);
    },
    onError: (error) => {
      const fieldMap = {
        price: "bidAmount",
        deliveryDays: "estimatedDuration",
        coverLetter: "coverLetter",
        availabilityNote: "availabilityNote",
        revisionTerms: "revisionTerms"
      };

      (error.details || []).forEach((detail) => {
        const rawField = detail.path?.split(".").at(-1);
        const field = fieldMap[rawField] || rawField;

        if (field) {
          setError(field, { type: "server", message: detail.message });
        }
      });

      pushToast({
        title: "Proposal failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const onSubmit = async (formValues) => {
    if (!projectId) {
      pushToast({
        title: "Job missing",
        description: "Open the apply form from a job detail screen.",
        tone: "warning"
      });
      return;
    }

    const attachments = formValues.attachments
      ? formValues.attachments
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

    await createProposalMutation.mutateAsync({
      projectId,
      price: Number(formValues.bidAmount),
      deliveryDays: Number(formValues.estimatedDuration),
      coverLetter: formValues.coverLetter,
      revisionTerms: formValues.revisionTerms,
      availabilityNote: formValues.availabilityNote,
      attachments,
      milestonePlan: formValues.milestones.map((milestone) => ({
        title: milestone.title,
        description: milestone.description,
        amount: Number(milestone.amount),
        dueDate: new Date(
          Date.now() + Number(milestone.dueInDays) * 24 * 60 * 60 * 1000
        ).toISOString()
      }))
    });
  };

  if (!projectId) {
    return (
      <div className="rounded-[32px] border border-amber-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Select a job before applying</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Open a public job detail page first, then use the apply action from that sidebar.
        </p>
        <Link className="mt-5 inline-flex text-sm font-semibold text-emerald-700" to="/jobs">
          Browse job requests
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Freelancer apply flow
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Submit your proposal</h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
              Cover letter, bid, estimated duration, milestones and attachment references are
              validated before the proposal enters the backend workflow.
            </p>
          </div>
          <Link className="text-sm font-semibold text-emerald-700" to={`/jobs/${projectId}`}>
            Back to job detail
          </Link>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <form
          className="space-y-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Bid amount</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="500"
                type="number"
                {...register("bidAmount")}
              />
              {errors.bidAmount ? <span className="mt-2 block text-sm text-red-600">{errors.bidAmount.message}</span> : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Estimated duration (days)</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                type="number"
                {...register("estimatedDuration")}
              />
              {errors.estimatedDuration ? <span className="mt-2 block text-sm text-red-600">{errors.estimatedDuration.message}</span> : null}
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">Cover letter</span>
              <textarea
                className="min-h-[180px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="Explain how you would approach this job, where you have solved similar work before, and how you will communicate during delivery."
                {...register("coverLetter")}
              />
              {errors.coverLetter ? <span className="mt-2 block text-sm text-red-600">{errors.coverLetter.message}</span> : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Availability note</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                {...register("availabilityNote")}
              />
              {errors.availabilityNote ? <span className="mt-2 block text-sm text-red-600">{errors.availabilityNote.message}</span> : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Revision terms</span>
              <input
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                {...register("revisionTerms")}
              />
              {errors.revisionTerms ? <span className="mt-2 block text-sm text-red-600">{errors.revisionTerms.message}</span> : null}
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">Attachment references</span>
              <textarea
                className="min-h-[120px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-300 focus:bg-white"
                placeholder="Paste one portfolio, Loom or file URL per line"
                {...register("attachments")}
              />
            </label>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Milestones</h2>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Split the job into clear checkpoints with budget and timeline.
                </p>
              </div>
              <button
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={() =>
                  append({
                    title: "",
                    description: "",
                    amount: "",
                    dueInDays: ""
                  })
                }
                type="button"
              >
                Add milestone
              </button>
            </div>

            <div className="space-y-4">
              {fields.map((field, index) => (
                <div className="rounded-[24px] bg-slate-50 p-4" key={field.id}>
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block md:col-span-2">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Title</span>
                      <input
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-emerald-300"
                        {...register(`milestones.${index}.title`)}
                      />
                      {errors.milestones?.[index]?.title ? (
                        <span className="mt-2 block text-sm text-red-600">
                          {errors.milestones[index].title.message}
                        </span>
                      ) : null}
                    </label>

                    <label className="block md:col-span-2">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Description</span>
                      <textarea
                        className="min-h-[100px] w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-300"
                        {...register(`milestones.${index}.description`)}
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Amount</span>
                      <input
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-emerald-300"
                        type="number"
                        {...register(`milestones.${index}.amount`)}
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Due in days</span>
                      <input
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-emerald-300"
                        type="number"
                        {...register(`milestones.${index}.dueInDays`)}
                      />
                    </label>
                  </div>

                  {fields.length > 1 ? (
                    <button
                      className="mt-4 text-sm font-semibold text-red-600"
                      onClick={() => remove(index)}
                      type="button"
                    >
                      Remove milestone
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <button
            className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
            disabled={createProposalMutation.isPending || isSubmitting}
            type="submit"
          >
            {createProposalMutation.isPending ? "Submitting..." : "Submit proposal"}
          </button>
        </form>

        <aside className="space-y-4">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Job context
            </p>
            {projectQuery.isLoading ? (
              <div className="mt-4 h-40 animate-pulse rounded-[24px] bg-slate-100" />
            ) : projectQuery.data ? (
              <>
                <h2 className="mt-3 text-2xl font-semibold text-slate-950">{projectQuery.data.title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {projectQuery.data.summary || projectQuery.data.description}
                </p>
                <div className="mt-5 rounded-[24px] bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Target budget</p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">
                    {projectQuery.data.budgetType === "fixed"
                      ? formatCurrency(projectQuery.data.fixedPrice || projectQuery.data.budgetRange?.min || 0)
                      : `${formatCurrency(projectQuery.data.hourlyMin || projectQuery.data.budgetRange?.min || 0)} - ${formatCurrency(projectQuery.data.hourlyMax || projectQuery.data.budgetRange?.max || 0)} / hr`}
                  </p>
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Job details could not be loaded, but you can still submit if the project id is valid.
              </p>
            )}
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Proposal preview
            </p>
            <div className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
              <p>
                Bid: <span className="font-semibold text-slate-950">{formatCurrency(values.bidAmount || 0)}</span>
              </p>
              <p>
                Duration: <span className="font-semibold text-slate-950">{values.estimatedDuration || 0} days</span>
              </p>
              <p>
                Milestones: <span className="font-semibold text-slate-950">{values.milestones?.length || 0}</span>
              </p>
              <p>
                Attachments: <span className="font-semibold text-slate-950">{values.attachments ? values.attachments.split("\n").filter(Boolean).length : 0}</span>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
