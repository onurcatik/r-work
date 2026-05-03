import multer from "multer";
import { env } from "../../config/env.js";
import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { createFileRecord } from "./file-upload.service.js";

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.fileUploadMaxBytes
  }
}).single("file");

export const uploadFileHandler = asyncHandler(async (req, res) => {
  const fileRecord = await createFileRecord(req.user.sub, req.file, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "File uploaded securely",
      data: fileRecord
    })
  );
});
