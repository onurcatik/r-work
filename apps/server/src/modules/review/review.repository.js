import { BaseRepository } from "../../repositories/base.repository.js";
import { Review } from "./review.model.js";

class ReviewRepository extends BaseRepository {
  constructor() {
    super(Review);
  }
}

export const reviewRepository = new ReviewRepository();
