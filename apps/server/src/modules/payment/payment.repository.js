import { BaseRepository } from "../../repositories/base.repository.js";
import { Payment } from "./payment.model.js";
import { Wallet } from "./wallet.model.js";

class PaymentRepository extends BaseRepository {
  constructor() {
    super(Payment);
  }

  findWalletByUser(userId) {
    return Wallet.findOne({ user: userId });
  }

  async upsertWallet(userId, update, options = {}) {
    return Wallet.findOneAndUpdate(
      { user: userId },
      update,
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        session: options.session || null
      }
    );
  }
}

export const paymentRepository = new PaymentRepository();
