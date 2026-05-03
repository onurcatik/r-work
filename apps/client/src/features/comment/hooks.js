import { useMutation, useQuery } from "@tanstack/react-query";
import { commentApi } from "@/features/comment/api.js";
import { queryClient } from "@/shared/api/query-client.js";

export const commentKeys = {
  all: ["comments"],
  entity: (entityType, entityId) => [...commentKeys.all, entityType, entityId]
};

export function useComments({ entityType, entityId }, options = {}) {
  return useQuery({
    queryKey: commentKeys.entity(entityType, entityId),
    queryFn: () => commentApi.listByEntity({ entityType, entityId }),
    enabled: Boolean(entityType && entityId),
    ...options
  });
}

export function useCreateComment(options = {}) {
  return useMutation({
    mutationFn: commentApi.create,
    onSuccess: async (data, variables, context) => {
      await queryClient.invalidateQueries({
        queryKey: commentKeys.entity(variables.entityType, variables.entityId)
      });
      await options.onSuccess?.(data, variables, context);
    },
    onError: options.onError
  });
}

export function useUpdateComment(options = {}) {
  return useMutation({
    mutationFn: ({ commentId, payload }) => commentApi.update(commentId, payload),
    onSuccess: async (data, variables, context) => {
      if (variables.entityType && variables.entityId) {
        await queryClient.invalidateQueries({
          queryKey: commentKeys.entity(variables.entityType, variables.entityId)
        });
      } else {
        await queryClient.invalidateQueries({ queryKey: commentKeys.all });
      }
      await options.onSuccess?.(data, variables, context);
    },
    onError: options.onError
  });
}

export function useDeleteComment(options = {}) {
  return useMutation({
    mutationFn: ({ commentId }) => commentApi.remove(commentId),
    onSuccess: async (data, variables, context) => {
      if (variables.entityType && variables.entityId) {
        await queryClient.invalidateQueries({
          queryKey: commentKeys.entity(variables.entityType, variables.entityId)
        });
      } else {
        await queryClient.invalidateQueries({ queryKey: commentKeys.all });
      }
      await options.onSuccess?.(data, variables, context);
    },
    onError: options.onError
  });
}
