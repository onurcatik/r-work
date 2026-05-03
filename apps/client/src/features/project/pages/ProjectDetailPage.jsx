import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ClientHistorySection } from "@/features/project/components/ClientHistorySection.jsx";
import { projectApi } from "@/features/project/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import {
  buildConversationId,
  formatCurrency,
  formatRelativeTime
} from "@/shared/lib/formatters.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";

function proposalRangeLabel(project) {
  return (
    project.proposalsRange?.label ||
    (project.proposalCount >= 20
      ? "20 to 50"
      : project.proposalCount >= 10
        ? "10 to 15"
        : "Less than 5")
  );
}

export default function ProjectDetailPage() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const user = useAuthStore((state) => state.session?.user);
  const pushToast = useUiStore((state) => state.pushToast);

  const projectQuery = useQuery({
    queryKey: ["job", "detail", projectId],
    queryFn: () => projectApi.getById(projectId),
    enabled: Boolean(projectId)
  });

  const savedJobsQuery = useQuery({
    queryKey: ["saved-items", "project"],
    queryFn: projectApi.listSavedJobs,
    enabled: Boolean(user)
  });

  useEffect(() => {
    if (!user || !projectId) {
      return;
    }

    projectApi.trackRecentView({
      searchType: "project",
      entityId: projectId,
      query: "",
      filters: {}
    }).catch(() => {});
  }, [projectId, user]);

  const saveMutation = useMutation({
    mutationFn: async ({ isSaved }) =>
      isSaved ? projectApi.unsaveJob(projectId) : projectApi.saveJob(projectId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["saved-items", "project"] });
      pushToast({
        title: variables.isSaved ? "Job removed" : "Job saved",
        description: variables.isSaved
          ? "This job was removed from your saved jobs."
          : "This job was added to your saved jobs.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Save failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const flagMutation = useMutation({
    mutationFn: (payload) => projectApi.flagJob(payload),
    onSuccess: () => {
      pushToast({
        title: "Job flagged",
        description: "Your report was submitted to moderation.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Flag failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  if (projectQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-[30px] bg-white" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-[760px] animate-pulse rounded-[32px] bg-white" />
          <div className="h-[560px] animate-pulse rounded-[32px] bg-white" />
        </div>
      </div>
    );
  }

  if (projectQuery.isError) {
    return (
      <div className="rounded-[30px] border border-red-200 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-950">Job detail unavailable</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">{projectQuery.error.message}</p>
      </div>
    );
  }

  const project = projectQuery.data;
  const isSaved = (savedJobsQuery.data || []).some(
    (item) => item.itemType === "project" && item.entityId === project.id && item.status === "active"
  );
  const canApply =
    Boolean(user);
  const messageHref = project.client?.id
    ? `/app/messages?conversationId=${encodeURIComponent(
        buildConversationId({
          buyerId: user?.id || "public",
          sellerId: project.client.id,
          gigId: `project-${project.id}`
        })
      )}&recipientId=${encodeURIComponent(project.client.id)}&projectId=${encodeURIComponent(
        project.id
      )}&sellerName=${encodeURIComponent(project.client.firstName || "Client")}`
    : "/app/messages";

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-3">
        <button
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          onClick={() => navigate(-1)}
          type="button"
        >
          Back
        </button>
        <Link
          className="text-sm font-semibold text-emerald-700"
          target="_blank"
          to={`/jobs/${project.id}`}
        >
          Open job in a new window
        </Link>
      </div>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <article className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Job request detail
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight text-slate-950">
              {project.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
              <span>{formatRelativeTime(project.publishedAt || project.createdAt)}</span>
              <span>
                {project.locationPreference?.isWorldwide
                  ? "Remote"
                  : project.locationPreference?.country || "Remote"}
              </span>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-[24px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Budget
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {project.budgetType === "fixed"
                    ? formatCurrency(project.fixedPrice || project.budgetRange?.min || 0)
                    : `${formatCurrency(project.hourlyMin || project.budgetRange?.min || 0)} - ${formatCurrency(project.hourlyMax || project.budgetRange?.max || 0)} / hr`}
                </p>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Experience
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950">{project.experienceLevel}</p>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Duration
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {project.projectDuration || `${project.deliveryDays || "?"} days`}
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Summary</h2>
            <p className="mt-4 text-sm leading-8 text-slate-600">
              {project.summary || project.description}
            </p>
          </article>

          <article className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Full description</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-600">
              {project.description}
            </p>
          </article>

          <article className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Requirements</h2>
                <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-600">
                  {(project.requirements || []).length ? (
                    project.requirements.map((item) => <li key={item}>- {item}</li>)
                  ) : (
                    <li>- Requirements were not explicitly listed.</li>
                  )}
                </ul>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Deliverables</h2>
                <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-600">
                  {(project.deliverables || []).length ? (
                    project.deliverables.map((item) => <li key={item}>- {item}</li>)
                  ) : (
                    <li>- Deliverables will be defined during the proposal phase.</li>
                  )}
                </ul>
              </div>
            </div>
          </article>

          <article className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Skills and expertise</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {(project.skills || []).map((skill) => (
                <span
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
                  key={skill}
                >
                  {skill}
                </span>
              ))}
            </div>
          </article>

          <article className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Activity on this job</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-[24px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Proposals
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {proposalRangeLabel(project)}
                </p>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Interviewing
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {project.activity?.interviewingCount || 0}
                </p>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Invites sent
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {project.activity?.invitesSentCount || project.invitedFreelancers?.length || 0}
                </p>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Unanswered invites
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {project.activity?.unansweredInvitesCount || 0}
                </p>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-4 md:col-span-2 xl:col-span-1">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Last viewed by client
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {project.activity?.lastViewedByClientAt
                    ? new Date(project.activity.lastViewedByClientAt).toLocaleString()
                    : "Not available"}
                </p>
              </div>
            </div>
          </article>
        </div>

        <aside className="space-y-6">
          <article className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="space-y-3">
              {canApply ? (
                <Link
                  className="block rounded-full bg-slate-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
                  to={`/app/proposals/new?projectId=${project.id}`}
                >
                  Apply now
                </Link>
              ) : !user ? (
                <Link
                  className="block rounded-full bg-slate-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
                  to="/auth/login"
                >
                  Login to apply
                </Link>
              ) : null}

              <button
                className={`w-full rounded-full border px-5 py-3 text-sm font-semibold transition ${
                  isSaved
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
                onClick={() => {
                  if (!user) {
                    navigate("/auth/login");
                    return;
                  }

                  saveMutation.mutate({ isSaved });
                }}
                type="button"
              >
                {isSaved ? "Saved job" : "Save job"}
              </button>

              <button
                className="w-full rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={() => {
                  if (!user) {
                    navigate("/auth/login");
                    return;
                  }

                  flagMutation.mutate({
                    entityId: project.id,
                    reason: "Inappropriate job request",
                    description: "Flagged from the job detail sidebar."
                  });
                }}
                type="button"
              >
                Flag as inappropriate
              </button>

              <Link
                className="block rounded-full border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                to={user ? messageHref : "/auth/login"}
              >
                Message client
              </Link>
            </div>

            <div className="mt-6 rounded-[24px] bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Connects
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-600">Required connects</span>
                <span className="text-sm font-semibold text-slate-950">{project.connectsRequired || 0}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-600">Available connects</span>
                <span className="text-sm font-semibold text-slate-950">{canApply ? 40 : 0}</span>
              </div>
            </div>
          </article>

          <article className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Client summary
            </p>
            <div className="mt-5 space-y-3 text-sm leading-7 text-slate-600">
              <p>
                Payment method:{" "}
                <span className="font-semibold text-slate-950">
                  {project.clientStats?.paymentVerified || project.clientSnapshot?.paymentVerified
                    ? "Verified"
                    : "Unverified"}
                </span>
              </p>
              <p>
                Phone verified:{" "}
                <span className="font-semibold text-slate-950">
                  {project.clientStats?.phoneVerified ? "Yes" : "No"}
                </span>
              </p>
              <p>
                Rating:{" "}
                <span className="font-semibold text-slate-950">
                  {Number(project.clientStats?.ratingAverage || project.clientSnapshot?.averageRating || 0).toFixed(1)} / 5
                </span>
              </p>
              <p>
                Reviews:{" "}
                <span className="font-semibold text-slate-950">
                  {project.clientStats?.reviewCount || project.clientSnapshot?.totalProjects || 0}
                </span>
              </p>
              <p>
                Country / city:{" "}
                <span className="font-semibold text-slate-950">
                  {project.clientStats?.country || "Remote"} {project.clientStats?.city ? `/ ${project.clientStats.city}` : ""}
                </span>
              </p>
              <p>
                Local time:{" "}
                <span className="font-semibold text-slate-950">{project.clientStats?.localTime || "Not shared"}</span>
              </p>
              <p>
                Hire rate:{" "}
                <span className="font-semibold text-slate-950">{project.clientStats?.hireRate || 0}%</span>
              </p>
              <p>
                Open jobs:{" "}
                <span className="font-semibold text-slate-950">{project.clientStats?.openJobs || 0}</span>
              </p>
              <p>
                Total spent:{" "}
                <span className="font-semibold text-slate-950">
                  {formatCurrency(project.clientStats?.totalSpent || project.clientSnapshot?.totalSpend || 0)}
                </span>
              </p>
              <p>
                Total hires:{" "}
                <span className="font-semibold text-slate-950">{project.clientStats?.totalHires || 0}</span>
              </p>
              <p>
                Active hires:{" "}
                <span className="font-semibold text-slate-950">{project.clientStats?.activeHires || 0}</span>
              </p>
              <p>
                Member since:{" "}
                <span className="font-semibold text-slate-950">
                  {project.clientStats?.memberSince
                    ? new Date(project.clientStats.memberSince).toLocaleDateString()
                    : "Unknown"}
                </span>
              </p>
            </div>
          </article>
        </aside>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-slate-50 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Client recent history
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Previous contracts and feedback
            </h2>
          </div>
          {user && String(project.client?.id) === String(user.id) ? (
            <Link
              className="text-sm font-semibold text-emerald-700"
              to={`/app/jobs/${project.id}/applications`}
            >
              Review proposals
            </Link>
          ) : null}
        </div>

        <div className="mt-6">
          <ClientHistorySection history={project.clientRecentHistory || []} />
        </div>
      </section>
    </div>
  );
}
