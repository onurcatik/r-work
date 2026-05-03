import { BaseRepository } from "../../repositories/base.repository.js";
import { Comment } from "./comment.model.js";

class CommentRepository extends BaseRepository {
  constructor() {
    super(Comment);
  }
}

export const commentRepository = new CommentRepository();
