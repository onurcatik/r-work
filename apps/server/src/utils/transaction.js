import mongoose from "mongoose";

export const withTransaction = async (work) => {
  const hasConnection = mongoose.connection.readyState === 1;

  if (!hasConnection) {
    return work(null);
  }

  const session = await mongoose.startSession();

  try {
    let result = null;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};
