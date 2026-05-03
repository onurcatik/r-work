import { createServer } from "node:http";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { registerEventHandlers } from "./events/register-event-handlers.js";
import { registerJobHandlers } from "./jobs/register-job-handlers.js";
import { attachSocketServer } from "./sockets/index.js";

const bootstrap = async () => {
  const app = createApp();
  const httpServer = createServer(app);

  registerJobHandlers();
  registerEventHandlers();
  attachSocketServer(httpServer, env.clientUrl);

  httpServer.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(
        `Port ${env.port} is already in use on ${env.host}. Stop the existing backend process or run only the client with npm run dev:client.`
      );
      process.exit(1);
    }

    throw error;
  });

  httpServer.listen(env.port, env.host, () => {
    console.log(`Server listening on http://${env.host}:${env.port}`);
  });

  connectDatabase();
};

bootstrap();
