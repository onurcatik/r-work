import { Router } from "express";
import { authRoutes } from "../modules/auth/auth.routes.js";
import { auditLogRoutes } from "../modules/audit-log/audit-log.routes.js";
import { adminRoutes } from "../modules/admin/admin.routes.js";
import { categoryRoutes } from "../modules/category/category.routes.js";
import { commentRoutes } from "../modules/comment/comment.routes.js";
import { contractRoutes } from "../modules/contract/contract.routes.js";
import { disputeRoutes } from "../modules/dispute/dispute.routes.js";
import { fileUploadRoutes } from "../modules/file-upload/file-upload.routes.js";
import { gigRoutes } from "../modules/gig/gig.routes.js";
import { marketplaceRoutes } from "../modules/marketplace/marketplace.routes.js";
import { messageRoutes } from "../modules/message/message.routes.js";
import { notificationRoutes } from "../modules/notification/notification.routes.js";
import { paymentRoutes } from "../modules/payment/payment.routes.js";
import { profileRoutes } from "../modules/profile/profile.routes.js";
import { projectRoutes } from "../modules/project/project.routes.js";
import { proposalRoutes } from "../modules/proposal/proposal.routes.js";
import { reviewRoutes } from "../modules/review/review.routes.js";
import { searchRoutes } from "../modules/search/search.routes.js";
import { userRoutes } from "../modules/user/user.routes.js";
import { reportRoutes } from "../modules/admin/report.routes.js";
import { openApiDocument } from "../docs/openapi.js";
import { postmanCollection } from "../docs/postman-collection.js";
import { apiResponse } from "../utils/apiResponse.js";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json(
    apiResponse({
      message: "API is healthy",
      data: {
        version: "v1",
        docs: "/api/v1/docs"
      }
    })
  );
});

router.get("/docs", (req, res) => {
  res.status(200).json(
    apiResponse({
      message: "API documentation",
      data: {
        openApi: "/api/v1/docs/openapi.json",
        postman: "/api/v1/docs/postman.json"
      }
    })
  );
});
router.get("/docs/openapi.json", (req, res) => res.status(200).json(openApiDocument));
router.get("/docs/postman.json", (req, res) => res.status(200).json(postmanCollection));

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/profiles", profileRoutes);
router.use("/projects", projectRoutes);
router.use("/gigs", gigRoutes);
router.use("/proposals", proposalRoutes);
router.use("/contracts", contractRoutes);
router.use("/payments", paymentRoutes);
router.use("/messages", messageRoutes);
router.use("/notifications", notificationRoutes);
router.use("/reviews", reviewRoutes);
router.use("/disputes", disputeRoutes);
router.use("/categories", categoryRoutes);
router.use("/comments", commentRoutes);
router.use("/search", searchRoutes);
router.use("/reports", reportRoutes);
router.use("/uploads", fileUploadRoutes);
router.use("/audit-logs", auditLogRoutes);
router.use("/admin", adminRoutes);
router.use("/marketplace", marketplaceRoutes);

export const apiRoutes = router;
