import { apiResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  approveContract,
  cancelContract,
  completeContract,
  getContractById,
  requestRevision,
  submitDelivery
} from "./contract.service.js";

export const getContractHandler = asyncHandler(async (req, res) => {
  const contract = await getContractById(req.validated.params.contractId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Contract loaded",
      data: contract
    })
  );
});

export const submitDeliveryHandler = asyncHandler(async (req, res) => {
  const contract = await submitDelivery(
    req.validated.params.contractId,
    req.user.sub,
    req.validated.body
  );

  res.status(200).json(
    apiResponse({
      message: "Delivery submitted",
      data: contract
    })
  );
});

export const requestRevisionHandler = asyncHandler(async (req, res) => {
  const contract = await requestRevision(
    req.validated.params.contractId,
    req.user.sub,
    req.validated.body
  );

  res.status(200).json(
    apiResponse({
      message: "Revision requested",
      data: contract
    })
  );
});

export const approveContractHandler = asyncHandler(async (req, res) => {
  const contract = await approveContract(
    req.validated.params.contractId,
    req.user.sub,
    req.validated.body
  );

  res.status(200).json(
    apiResponse({
      message: "Contract approved",
      data: contract
    })
  );
});

export const completeContractHandler = asyncHandler(async (req, res) => {
  const contract = await completeContract(req.validated.params.contractId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Contract completed",
      data: contract
    })
  );
});

export const cancelContractHandler = asyncHandler(async (req, res) => {
  const contract = await cancelContract(req.validated.params.contractId, req.user.sub);

  res.status(200).json(
    apiResponse({
      message: "Contract cancelled",
      data: contract
    })
  );
});
