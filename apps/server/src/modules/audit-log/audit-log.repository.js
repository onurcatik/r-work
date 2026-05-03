import { BaseRepository } from "../../repositories/base.repository.js";
import { AuditLog } from "./audit-log.model.js";

class AuditLogRepository extends BaseRepository {
  constructor() {
    super(AuditLog);
  }
}

export const auditLogRepository = new AuditLogRepository();
