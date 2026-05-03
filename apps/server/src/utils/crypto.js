import crypto from "node:crypto";

export const createRawToken = () => crypto.randomBytes(24).toString("hex");

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");
