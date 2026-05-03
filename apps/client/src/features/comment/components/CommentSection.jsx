import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { commentFormSchema } from "@/features/comment/schemas.js";
import {
  useComments,
  useCreateComment,
  useDeleteComment,
  useUpdateComment
} from "@/features/comment/hooks.js";
import { formatName, getEntityId, getInitials } from "@/shared/lib/formatters.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";

const defaultValues = {
  body: ""
};

function formatCommentDate(value) {
  if (!value) {
    return "Recently";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

function CommentForm({ onSubmit, isPending, submitLabel = "Create comment", initialValue = "" }) {
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
    setError
  } = useForm({
    resolver: zodResolver(commentFormSchema),
    defaultValues: {
      body: initialValue
    }
  });

  const submit = async (values) => {
    try {
      await onSubmit(values, {
        setError
      });
      reset(defaultValues);
    } catch {
      // Parent mutation maps API errors and toast feedback.
    }
  };

  const disabled = isSubmitting || isPending;

  return (
    <form className="space-y-3" onSubmit={handleSubmit(submit)}>
      <textarea
        className="min-h-[110px] w-full rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-900 outline-none focus:border-emerald-300 focus:bg-white"
        placeholder="Write a helpful comment for this marketplace item..."
        {...register("body")}
      />
      {errors.body ? (
        <span className="block text-sm text-red-600">{errors.body.message}</span>
      ) : null}
      <button
        className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        disabled={disabled}
        type="submit"
      >
        {disabled ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

function CommentCard({
  comment,
  canManage,
  entityType,
  entityId,
  onUpdate,
  onDelete,
  updatePending,
  deletePending
}) {
  const [isEditing, setIsEditing] = useState(false);
  const authorName = formatName(comment.author);

  return (
    <article className="rounded-[24px] border border-slate-200 bg-white p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
          {getInitials(authorName) || "U"}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-950">{authorName}</p>
              <p className="mt-1 text-xs text-slate-400">{formatCommentDate(comment.createdAt)}</p>
            </div>
            {canManage ? (
              <div className="flex gap-2">
                <button
                  className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                  onClick={() => setIsEditing((value) => !value)}
                  type="button"
                >
                  {isEditing ? "Cancel" : "Edit"}
                </button>
                <button
                  className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                  disabled={deletePending}
                  onClick={() =>
                    onDelete({
                      commentId: getEntityId(comment),
                      entityType,
                      entityId
                    })
                  }
                  type="button"
                >
                  Delete
                </button>
              </div>
            ) : null}
          </div>

          {isEditing ? (
            <div className="mt-4">
              <CommentForm
                initialValue={comment.body}
                isPending={updatePending}
                onSubmit={async (values, helpers) => {
                  await onUpdate(
                    {
                      commentId: getEntityId(comment),
                      entityType,
                      entityId,
                      payload: values
                    },
                    helpers
                  );
                  setIsEditing(false);
                }}
                submitLabel="Update comment"
              />
            </div>
          ) : (
            <p className="mt-3 text-sm leading-7 text-slate-600">{comment.body}</p>
          )}
        </div>
      </div>
    </article>
  );
}

export function CommentSection({
  entityType,
  entityId,
  title = "Community comments",
  description = "Ask a question or leave a public comment for this marketplace item."
}) {
  const user = useAuthStore((state) => state.session?.user);
  const pushToast = useUiStore((state) => state.pushToast);
  const commentsQuery = useComments({ entityType, entityId });
  const createMutation = useCreateComment({
    onSuccess: () => {
      pushToast({
        title: "Comment created",
        description: "Your comment is now visible on this page.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Comment failed",
        description: error.message,
        tone: "danger"
      });
    }
  });
  const updateMutation = useUpdateComment({
    onSuccess: () => {
      pushToast({
        title: "Comment updated",
        description: "Your comment changes were saved.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Update failed",
        description: error.message,
        tone: "danger"
      });
    }
  });
  const deleteMutation = useDeleteComment({
    onSuccess: () => {
      pushToast({
        title: "Comment deleted",
        description: "The comment was archived safely.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Delete failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const comments = commentsQuery.data || [];
  const currentUserId = user?.id || user?._id;

  const createComment = async (values, helpers) => {
    try {
      await createMutation.mutateAsync({
        entityType,
        entityId,
        body: values.body
      });
    } catch (error) {
      Object.entries(error.fieldErrors || {}).forEach(([field, message]) => {
        if (field === "body") {
          helpers.setError(field, { type: "server", message });
        }
      });
      throw error;
    }
  };

  const updateComment = async (variables, helpers) => {
    try {
      await updateMutation.mutateAsync(variables);
    } catch (error) {
      Object.entries(error.fieldErrors || {}).forEach(([field, message]) => {
        if (field === "body") {
          helpers.setError(field, { type: "server", message });
        }
      });
      throw error;
    }
  };

  return (
    <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
            Comments
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">{description}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">
          {comments.length.toLocaleString()} comments
        </span>
      </div>

      <div className="mt-6">
        {user ? (
          <CommentForm isPending={createMutation.isPending} onSubmit={createComment} />
        ) : (
          <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
            <p>Yorum yapmak için giriş yapmalısın. Public kullanıcılar yorumları okuyabilir.</p>
            <Link
              className="mt-4 inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              to="/auth/login"
            >
              Login to comment
            </Link>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {commentsQuery.isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div className="h-28 animate-pulse rounded-[24px] bg-slate-50" key={index} />
          ))
        ) : null}

        {commentsQuery.isError ? (
          <div className="rounded-[24px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <p>{commentsQuery.error.message}</p>
            <button
              className="mt-4 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              onClick={() => commentsQuery.refetch()}
              type="button"
            >
              Retry
            </button>
          </div>
        ) : null}

        {!commentsQuery.isLoading && !commentsQuery.isError && !comments.length ? (
          <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
            Henüz comment yok. İlk yorumu oluşturarak bu alanı başlatabilirsin.
          </div>
        ) : null}

        {!commentsQuery.isLoading && !commentsQuery.isError
          ? comments.map((comment) => {
              const authorId = getEntityId(comment.author);
              const canManage = currentUserId && String(authorId) === String(currentUserId);

              return (
                <CommentCard
                  canManage={canManage}
                  comment={comment}
                  deletePending={deleteMutation.isPending}
                  entityId={entityId}
                  entityType={entityType}
                  key={getEntityId(comment)}
                  onDelete={(variables) => deleteMutation.mutate(variables)}
                  onUpdate={updateComment}
                  updatePending={updateMutation.isPending}
                />
              );
            })
          : null}
      </div>
    </section>
  );
}
