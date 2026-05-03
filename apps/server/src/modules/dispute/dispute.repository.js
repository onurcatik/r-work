import { BaseRepository } from "../../repositories/base.repository.js";
import { Dispute } from "./dispute.model.js";

class DisputeRepository extends BaseRepository {
  constructor() {
    super(Dispute);
  }
}

export const disputeRepository = new DisputeRepository();
