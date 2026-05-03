import { parseListQuery, buildPaginationMeta } from "../../utils/query.js";
import { userRepository } from "./user.repository.js";

export const listUsers = async (query) => {
  const listQuery = parseListQuery(query);
  const filter = {};

  const [items, total] = await Promise.all([
    userRepository.list(filter, listQuery, { searchFields: ["firstName", "lastName", "email"] }),
    userRepository.count(filter)
  ]);

  return {
    items: items.map((user) => ({
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: "user",
      originalRole: user.role,
      accountStatus: user.accountStatus
    })),
    pagination: buildPaginationMeta({
      total,
      page: listQuery.page,
      limit: listQuery.limit
    })
  };
};
