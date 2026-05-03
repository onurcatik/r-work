import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  checkoutPayment,
  getWalletLedger,
  handlePaymentWebhook
} from "./payment.service.js";

export const checkoutHandler = asyncHandler(async (req, res) => {
  const payment = await checkoutPayment(req.user.sub, req.validated.body);

  res.status(201).json(
    apiResponse({
      message: "Payment authorized and held in escrow",
      data: payment
    })
  );
});

export const webhookHandler = asyncHandler(async (req, res) => {
  const payment = await handlePaymentWebhook(
    req.validated.body,
    req.headers["x-provider-signature"]
  );

  res.status(200).json(
    apiResponse({
      message: "Webhook processed",
      data: payment
    })
  );
});

export const ledgerHandler = asyncHandler(async (req, res) => {
  const ledger = await getWalletLedger(req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Wallet ledger loaded",
      data: ledger
    })
  );
});
