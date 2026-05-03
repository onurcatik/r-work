import { apiResponse } from "../utils/apiResponse.js";

export const notFound = (req, res) => {
  res.status(404).json(
    apiResponse({
      success: false,
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      data: null,
      errors: [
        {
          code: "ROUTE_NOT_FOUND",
          message: `Route not found: ${req.method} ${req.originalUrl}`
        }
      ]
    })
  );
};
