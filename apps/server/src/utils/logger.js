import { LOG_CHANNELS } from "../config/constants.js";

const serializeMeta = (meta) => {
  try {
    return JSON.stringify(meta);
  } catch {
    return String(meta);
  }
};

export const logger = {
  log(channel, message, meta = {}) {
    console.log(`[${channel}] ${message} ${serializeMeta(meta)}`);
  },
  request(message, meta) {
    this.log(LOG_CHANNELS.REQUEST, message, meta);
  },
  error(message, meta) {
    this.log(LOG_CHANNELS.ERROR, message, meta);
  },
  security(message, meta) {
    this.log(LOG_CHANNELS.SECURITY, message, meta);
  },
  payment(message, meta) {
    this.log(LOG_CHANNELS.PAYMENT, message, meta);
  },
  admin(message, meta) {
    this.log(LOG_CHANNELS.ADMIN, message, meta);
  }
};
