import path from "node:path";
import { env } from "../../config/env.js";
import { BusinessRuleError } from "../../utils/errors.js";
import { fileUploadRepository } from "./file-upload.repository.js";

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/zip"
];

const sanitizeFileName = (originalName) => {
  const extension = path.extname(originalName);
  const base = path.basename(originalName, extension).replace(/[^a-zA-Z0-9-_]/g, "-");
  return `${base}-${Date.now()}${extension}`;
};

export const validateUploadedFile = (file) => {
  if (!file) {
    throw new BusinessRuleError("File is required");
  }

  if (!allowedMimeTypes.includes(file.mimetype)) {
    throw new BusinessRuleError("File type is not allowed");
  }

  if (file.size > env.fileUploadMaxBytes) {
    throw new BusinessRuleError("File exceeds the size limit");
  }
};

export const createFileRecord = async (ownerId, file, payload) => {
  validateUploadedFile(file);

  const safeName = sanitizeFileName(file.originalname);

  return fileUploadRepository.create({
    owner: ownerId,
    purpose: payload.purpose,
    storageVisibility: payload.storageVisibility || "private",
    originalName: file.originalname,
    safeName,
    mimeType: file.mimetype,
    size: file.size,
    url: `/uploads/${safeName}`,
    malwareScanStatus: "pending"
  });
};
