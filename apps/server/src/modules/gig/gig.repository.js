import { BaseRepository } from "../../repositories/base.repository.js";
import { Gig } from "./gig.model.js";

class GigRepository extends BaseRepository {
  constructor() {
    super(Gig);
  }
}

export const gigRepository = new GigRepository();
