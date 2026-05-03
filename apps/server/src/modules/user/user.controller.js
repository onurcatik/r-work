import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { listUsers } from "./user.service.js";

export const listUsersHandler = asyncHandler(async (req, res) => {
  const result = await listUsers(req.validated.query || {});

  res.status(200).json(
    apiResponse({
      message: "Users loaded",
      data: result.items,
      pagination: result.pagination
    })
  );
});
