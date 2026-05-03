import { BaseRepository } from "../../repositories/base.repository.js";
import { Project } from "./project.model.js";

class ProjectRepository extends BaseRepository {
  constructor() {
    super(Project);
  }
}

export const projectRepository = new ProjectRepository();
