import { BaseRepository } from "../../repositories/base.repository.js";
import { Proposal } from "./proposal.model.js";

class ProposalRepository extends BaseRepository {
  constructor() {
    super(Proposal);
  }
}

export const proposalRepository = new ProposalRepository();
