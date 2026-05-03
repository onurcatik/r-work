import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  archiveComment,
  createComment,
  listCommentsForEntity,
  updateComment
} from "./comment.service.js";

export const listCommentsHandler = asyncHandler(async (req, res) => {
  const comments = await listCommentsForEntity(
    req.validated.params.entityType,
    req.validated.params.entityId
  );

  res.status(200).json(
    apiResponse({
      message: "Comments loaded",
      data: comments
    })
  );
});

export const createCommentHandler = asyncHandler(async (req, res) => {
  const comment = await createComment(req.user, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Comment created",
      data: comment
    })
  );
});

export const updateCommentHandler = asyncHandler(async (req, res) => {
  const comment = await updateComment(
    req.user,
    req.validated.params.commentId,
    req.validated.body
  );

  res.status(200).json(
    apiResponse({
      message: "Comment updated",
      data: comment
    })
  );
});

export const archiveCommentHandler = asyncHandler(async (req, res) => {
  const comment = await archiveComment(req.user, req.validated.params.commentId);

  res.status(200).json(
    apiResponse({
      message: "Comment archived",
      data: comment
    })
  );
});
