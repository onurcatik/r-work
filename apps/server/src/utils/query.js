export const parseListQuery = (query = {}) => {
  const page = Math.max(Number(query.page || 1), 1);
  const limit = Math.min(Math.max(Number(query.limit || 10), 1), 100);
  const sort = query.sort || "-createdAt";
  const search = query.search || "";
  const fields = query.fields ? String(query.fields).split(",") : null;
  const filters = Object.fromEntries(
    Object.entries(query).filter(([key]) =>
      !["page", "limit", "sort", "search", "fields"].includes(key)
    )
  );

  return {
    page,
    limit,
    sort,
    search,
    fields,
    filters,
    skip: (page - 1) * limit
  };
};

export const buildPaginationMeta = ({ total, page, limit }) => ({
  total,
  page,
  limit,
  totalPages: Math.max(Math.ceil(total / limit), 1)
});
