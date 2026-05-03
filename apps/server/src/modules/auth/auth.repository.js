import { BaseRepository } from "../../repositories/base.repository.js";
import { Session } from "./session.model.js";

class AuthRepository extends BaseRepository {
  constructor() {
    super(Session);
  }

  findValidSession(sessionId) {
    return this.model.findOne({ sessionId, isValid: true });
  }

  invalidateSession(sessionId) {
    return this.model.findOneAndUpdate(
      { sessionId },
      { isValid: false, lastActiveAt: new Date() },
      { new: true }
    );
  }

  invalidateUserSessions(userId) {
    return this.model.updateMany(
      { user: userId, isValid: true },
      { isValid: false, lastActiveAt: new Date() }
    );
  }
}

export const authRepository = new AuthRepository();
