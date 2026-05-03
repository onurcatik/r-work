import { BaseRepository } from "../../repositories/base.repository.js";
import { User } from "./user.model.js";

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  findByEmail(email) {
    return this.model.findOne({ email: email.toLowerCase() });
  }
}

export const userRepository = new UserRepository();
