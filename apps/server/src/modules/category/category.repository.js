import { BaseRepository } from "../../repositories/base.repository.js";
import { Category } from "./category.model.js";

class CategoryRepository extends BaseRepository {
  constructor() {
    super(Category);
  }
}

export const categoryRepository = new CategoryRepository();
