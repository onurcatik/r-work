import { useMutation, useQuery } from "@tanstack/react-query";
import { categoryApi } from "@/features/category/api.js";
import { queryClient } from "@/shared/api/query-client.js";

export const categoryKeys = {
  all: ["categories"],
  lists: () => [...categoryKeys.all, "list"],
  list: (filters = {}) => [
    ...categoryKeys.lists(),
    filters.type || "",
    filters.parentId || "",
    filters.isActive === undefined ? "default" : String(filters.isActive),
    filters.search || "",
    filters.manageView ? "manage" : "public"
  ],
  details: () => [...categoryKeys.all, "detail"],
  detail: (categoryId, manageView = false) => [
    ...categoryKeys.details(),
    categoryId,
    manageView ? "manage" : "public"
  ]
};

export function useCategories(filters = {}, options = {}) {
  return useQuery({
    queryKey: categoryKeys.list(filters),
    queryFn: () => categoryApi.list(filters),
    ...options
  });
}

export function useCreateCategory(options = {}) {
  return useMutation({
    mutationFn: categoryApi.create,
    onSuccess: async (...args) => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      await options.onSuccess?.(...args);
    },
    onError: options.onError
  });
}

export function useUpdateCategory(options = {}) {
  return useMutation({
    mutationFn: ({ categoryId, payload }) => categoryApi.update(categoryId, payload),
    onSuccess: async (data, variables, context) => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      await queryClient.invalidateQueries({
        queryKey: categoryKeys.detail(variables.categoryId, true)
      });
      await options.onSuccess?.(data, variables, context);
    },
    onError: options.onError
  });
}

export function useDeleteCategory(options = {}) {
  return useMutation({
    mutationFn: (categoryId) => categoryApi.archive(categoryId),
    onSuccess: async (data, variables, context) => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      await queryClient.invalidateQueries({
        queryKey: categoryKeys.detail(variables, true)
      });
      await options.onSuccess?.(data, variables, context);
    },
    onError: options.onError
  });
}
