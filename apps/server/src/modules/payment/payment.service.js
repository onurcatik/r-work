import crypto from "node:crypto";
import {
  AUDIT_ACTIONS,
  DOMAIN_EVENTS,
  ESCROW_STATUSES,
  LOG_CHANNELS,
  PAYMENT_PROVIDERS,
  PAYMENT_STATUSES
} from "../../config/constants.js";
import { eventBus } from "../../events/event-bus.js";
import { PaymentError, PermissionError } from "../../utils/errors.js";
import { withTransaction } from "../../utils/transaction.js";
import { recordAuditLog } from "../audit-log/audit-log.service.js";
import { createNotification } from "../notification/notification.service.js";
import { contractRepository } from "../contract/contract.repository.js";
import { Payment } from "./payment.model.js";
import { paymentRepository } from "./payment.repository.js";
import { WalletTransaction } from "./wallet-transaction.model.js";

const commissionRate = 0.1;

const createWalletTransaction = async ({
  walletId,
  userId,
  paymentId,
  contractId,
  milestoneId = null,
  type,
  amount,
  previousBalance,
  nextBalance,
  description
}, options = {}) =>
  WalletTransaction.create(
    [
      {
        wallet: walletId,
        user: userId,
        payment: paymentId,
        contract: contractId,
        milestone: milestoneId,
        type,
        amount,
        previousBalance,
        nextBalance,
        description,
        source: "marketplace_payment",
        status: "posted"
      }
    ],
    {
      session: options.session || null
    }
  );

export const checkoutPayment = async (payerId, payload) =>
  withTransaction(async (session) => {
    const contract = await contractRepository.findById(payload.contractId);

    if (!contract) {
      throw new PaymentError("Contract not found for payment");
    }

    if (String(contract.client) !== String(payerId)) {
      throw new PermissionError("Only the client can fund this contract");
    }

    const platformCommission = Number((payload.amount * commissionRate).toFixed(2));
    const freelancerEarnings = Number((payload.amount - platformCommission).toFixed(2));

    const payment = await paymentRepository.create(
      {
        contract: payload.contractId,
        milestone: payload.milestoneId || null,
        payer: payerId,
        payee: contract.freelancer,
        client: contract.client,
        freelancer: contract.freelancer,
        amount: payload.amount,
        currency: contract.budgetSnapshot?.currency || "USD",
        platformCommission,
        freelancerEarnings,
        status: PAYMENT_STATUSES.ESCROWED,
        escrowStatus: ESCROW_STATUSES.HELD,
        provider: PAYMENT_PROVIDERS.MOCK_STRIPE,
        providerReference: `pi_${crypto.randomUUID()}`
      },
      { session }
    );

    await contractRepository.updateById(
      payload.contractId,
      {
        status: contract.status === "pending_payment" ? "active" : contract.status,
        paymentStatus: PAYMENT_STATUSES.ESCROWED,
        startedAt: contract.startedAt || new Date(),
        $push: {
          stateHistory: {
            status: contract.status === "pending_payment" ? "active" : contract.status,
            changedBy: payerId,
            changedAt: new Date(),
            note: "Escrow funded"
          }
        }
      },
      { session }
    );

    const currentWallet = await paymentRepository.findWalletByUser(contract.freelancer);
    const updatedWallet = await paymentRepository.upsertWallet(
      contract.freelancer,
      {
        $inc: {
          pendingBalance: freelancerEarnings
        }
      },
      { session }
    );

    await createWalletTransaction(
      {
        walletId: updatedWallet._id,
        userId: contract.freelancer,
        paymentId: payment._id,
        contractId: payload.contractId,
        milestoneId: payload.milestoneId || null,
        type: "escrow_credit",
        amount: freelancerEarnings,
        previousBalance: currentWallet?.pendingBalance || 0,
        nextBalance: (currentWallet?.pendingBalance || 0) + freelancerEarnings,
        description: "Escrow funded for contract"
      },
      { session }
    );

    await recordAuditLog(
      {
        actor: payerId,
        action: AUDIT_ACTIONS.PAYMENT_UPDATED,
        channel: LOG_CHANNELS.PAYMENT,
        resourceType: "payment",
        resourceId: payment._id.toString(),
        meta: {
          amount: payload.amount,
          status: PAYMENT_STATUSES.ESCROWED
        }
      },
      { session }
    );

    await createNotification({
      user: contract.freelancer,
      type: "payment_updated",
      title: "Escrow funded",
      body: "A contract was funded and is ready to start.",
      channels: ["in_app", "email"],
      entityType: "contract",
      entityId: payload.contractId
    });

    return payment;
  });

export const releaseContractEscrow = async (contractId, { actorId = null, milestoneId = null } = {}) =>
  withTransaction(async (session) => {
    const contract = await contractRepository.findById(contractId);

    if (!contract) {
      throw new PaymentError("Contract not found");
    }

    const paymentFilter = {
      contract: contractId,
      status: PAYMENT_STATUSES.ESCROWED
    };

    if (milestoneId) {
      paymentFilter.milestone = milestoneId;
    }

    const payments = await Payment.find(paymentFilter).session(session);

    if (!payments.length) {
      throw new PaymentError("No escrowed payments found for release");
    }

    const wallet = await paymentRepository.findWalletByUser(contract.freelancer);

    for (const payment of payments) {
      const previousPending = wallet?.pendingBalance || 0;
      const previousAvailable = wallet?.availableBalance || 0;

      await paymentRepository.updateById(
        payment._id,
        {
          status: PAYMENT_STATUSES.RELEASED,
          escrowStatus: ESCROW_STATUSES.RELEASED,
          $push: {
            history: {
              type: "release",
              note: "Escrow released after approval",
              at: new Date()
            }
          }
        },
        { session }
      );

      const updatedWallet = await paymentRepository.upsertWallet(
        contract.freelancer,
        {
          $inc: {
            pendingBalance: -payment.freelancerEarnings,
            availableBalance: payment.freelancerEarnings,
            totalEarnings: payment.freelancerEarnings
          }
        },
        { session }
      );

      await createWalletTransaction(
        {
          walletId: updatedWallet._id,
          userId: contract.freelancer,
          paymentId: payment._id,
          contractId,
          milestoneId,
          type: "escrow_release",
          amount: payment.freelancerEarnings,
          previousBalance: previousAvailable,
          nextBalance: previousAvailable + payment.freelancerEarnings,
          description: "Escrow released to freelancer wallet"
        },
        { session }
      );

      if (wallet) {
        wallet.pendingBalance = previousPending - payment.freelancerEarnings;
        wallet.availableBalance = previousAvailable + payment.freelancerEarnings;
      }
    }

    await contractRepository.updateById(
      contractId,
      {
        paymentStatus: PAYMENT_STATUSES.RELEASED
      },
      { session }
    );

    await recordAuditLog(
      {
        actor: actorId,
        action: AUDIT_ACTIONS.PAYMENT_UPDATED,
        channel: LOG_CHANNELS.PAYMENT,
        resourceType: "contract",
        resourceId: contractId,
        meta: {
          stage: "escrow_released",
          paymentCount: payments.length
        }
      },
      { session }
    );

    return payments;
  });

export const handlePaymentWebhook = async (payload, signature) => {
  if (signature !== "mock-signature") {
    throw new PaymentError("Webhook signature is invalid");
  }

  const payment = await paymentRepository.findOne({
    $or: [
      { _id: payload.paymentId || null },
      { providerReference: payload.providerReference || null }
    ]
  });

  if (!payment) {
    throw new PaymentError("Payment not found");
  }

  let nextStatus = payment.status;
  let escrowStatus = payment.escrowStatus;

  if (payload.eventType === "payment_succeeded") {
    nextStatus = PAYMENT_STATUSES.RELEASED;
    escrowStatus = ESCROW_STATUSES.RELEASED;
  }

  if (payload.eventType === "payment_failed") {
    nextStatus = PAYMENT_STATUSES.FAILED;
  }

  if (payload.eventType === "refund") {
    nextStatus = PAYMENT_STATUSES.REFUNDED;
    escrowStatus = ESCROW_STATUSES.REFUNDED;
  }

  if (payload.eventType === "chargeback") {
    nextStatus = PAYMENT_STATUSES.CHARGEBACK;
  }

  if (payload.eventType === "payout") {
    nextStatus = PAYMENT_STATUSES.PAYOUT_COMPLETED;
    await paymentRepository.upsertWallet(payment.payee, {
      $inc: {
        availableBalance: -payment.freelancerEarnings,
        withdrawnBalance: payment.freelancerEarnings
      }
    });
  }

  const updated = await paymentRepository.updateById(payment._id, {
    status: nextStatus,
    escrowStatus,
    $push: {
      history: {
        type: payload.eventType,
        note: `Webhook processed for ${payload.eventType}`,
        at: new Date()
      }
    }
  });

  eventBus.emit(DOMAIN_EVENTS.PAYMENT_SUCCEEDED, {
    paymentId: updated._id.toString(),
    userIds: [updated.payer.toString(), updated.payee.toString()]
  });

  return updated;
};

export const getWalletLedger = async (userId) => {
  const wallet = await paymentRepository.findWalletByUser(userId);
  const payments = await paymentRepository.list(
    {
      $or: [{ payer: userId }, { payee: userId }]
    },
    { sort: "-createdAt", limit: 20, skip: 0 }
  );

  return {
    wallet,
    payments
  };
};
