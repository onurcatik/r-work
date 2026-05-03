import { BaseRepository } from "../../repositories/base.repository.js";
import { FileUpload } from "./file-upload.model.js";

class FileUploadRepository extends BaseRepository {
  constructor() {
    super(FileUpload);
  }
}

export const fileUploadRepository = new FileUploadRepository();
