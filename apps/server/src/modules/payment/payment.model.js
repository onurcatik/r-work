import mongoose from "mongoose";
import {
  ESCROW_STATUSES,
  PAYMENT_PROVIDERS,
  PAYMENT_STATUSES
} from "../../config/constants.js";
import { createBaseSchema } from "../../models/schema.utils.js";

const paymentSchema = createBaseSchema(
  {
    contract: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contract",
      required: true,
      index: true
    },
    milestone: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    payer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    payee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    amount: Number,
    currency: {
      type: String,
      default: "USD"
    },
    platformCommission: Number,
    freelancerEarnings: Number,
    provider: {
      type: String,
      enum: Object.values(PAYMENT_PROVIDERS),
      default: PAYMENT_PROVIDERS.MOCK_STRIPE
    },
    providerReference: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    },
    providerPaymentId: String,
    providerPayoutId: String,
    escrowStatus: {
      type: String,
      enum: Object.values(ESCROW_STATUSES),
      default: ESCROW_STATUSES.NONE
    },
    refundStatus: String,
    payoutReference: String,
    history: {
      type: [
        {
          type: {
            type: String
          },
          note: String,
          at: Date,
          metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
          }
        }
      ],
      default: []
    }
  },
  {
    includeStatus: true,
    statusEnum: Object.values(PAYMENT_STATUSES),
    defaultStatus: PAYMENT_STATUSES.PENDING
  }
);

paymentSchema.pre("save", function syncPaymentActors(next) {
  if (!this.client) {
    this.client = this.payer;
  }

  if (!this.freelancer) {
    this.freelancer = this.payee;
  }

  next();
});

paymentSchema.index({ contract: 1, status: 1, createdAt: -1 });
paymentSchema.index({ freelancer: 1, status: 1, createdAt: -1 });
paymentSchema.index({ client: 1, status: 1, createdAt: -1 });

export const Payment = mongoose.model("Payment", paymentSchema);
