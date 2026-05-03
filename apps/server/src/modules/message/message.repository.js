import { BaseRepository } from "../../repositories/base.repository.js";
import { Message } from "./message.model.js";

class MessageRepository extends BaseRepository {
  constructor() {
    super(Message);
  }
}

export const messageRepository = new MessageRepository();
