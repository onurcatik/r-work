import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDatabase = async () => {
  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log("MongoDB connected");

    const { backfillMarketplacePresenceFromProjects } = await import(
      "../modules/marketplace/marketplace-inventory.service.js"
    );
    const syncResult = await backfillMarketplacePresenceFromProjects();
    if (syncResult.scanned) {
      console.log(
        `Marketplace inventory synced from ${syncResult.synced}/${syncResult.scanned} published projects`
      );
    }
  } catch (error) {
    console.warn("MongoDB connection skipped:", error.message);
  }
};
