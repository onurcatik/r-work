import mongoose from "mongoose";
import { WALLET_TRANSACTION_TYPES } from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const walletTransactionSchema = createBaseSchema(
  {
    wallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
      required: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null
    },
    contract: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contract",
      default: null
    },
    milestone: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    type: {
      type: String,
      enum: Object.values(WALLET_TRANSACTION_TYPES),
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: "USD"
    },
    previousBalance: {
      type: Number,
      default: 0
    },
    nextBalance: {
      type: Number,
      default: 0
    },
    description: String,
    source: String
  },
  {
    includeStatus: true,
    statusEnum: ["posted", "reversed"],
    defaultStatus: "posted"
  }
);

walletTransactionSchema.index({ wallet: 1, createdAt: -1 });
walletTransactionSchema.index({ user: 1, createdAt: -1 });
walletTransactionSchema.index({ payment: 1, createdAt: -1 });

export const WalletTransaction = mongoose.model(
  "WalletTransaction",
  walletTransactionSchema
);
