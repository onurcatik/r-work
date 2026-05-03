import { BaseRepository } from "../../repositories/base.repository.js";
import { Profile } from "./profile.model.js";

class ProfileRepository extends BaseRepository {
  constructor() {
    super(Profile);
  }
}

export const profileRepository = new ProfileRepository();
