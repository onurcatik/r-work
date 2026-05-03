import { BaseRepository } from "../../repositories/base.repository.js";
import { Contract } from "./contract.model.js";

class ContractRepository extends BaseRepository {
  constructor() {
    super(Contract);
  }
}

export const contractRepository = new ContractRepository();
