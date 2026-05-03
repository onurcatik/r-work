import { BaseRepository } from "../../repositories/base.repository.js";
import { Report } from "./report.model.js";

class ReportRepository extends BaseRepository {
  constructor() {
    super(Report);
  }
}

export const reportRepository = new ReportRepository();
