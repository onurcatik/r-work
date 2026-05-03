import { BaseRepository } from "../../repositories/base.repository.js";
import { AdminSetting } from "./admin-setting.model.js";

class AdminRepository extends BaseRepository {
  constructor() {
    super(AdminSetting);
  }
}

export const adminRepository = new AdminRepository();
