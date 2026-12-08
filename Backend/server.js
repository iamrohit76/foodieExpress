
import dotenv from "dotenv";
import { createServer } from "node:http";
import mongoose from "mongoose";
import { Server } from "socket.io";
import app from "./app.js";
import connectDB from "./config/db.js";
import { isAllowedOrigin } from "./config/allowedOrigins.js";
import initializeTrackingSockets from "./services/trackingSocket.js";

dotenv.config();

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  },
});

app.set("io", io);
initializeTrackingSockets(io);

httpServer.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Stop the other server process or change PORT in .env.`
    );
  } else {
    console.error("Server Listen Error:", error.message);
  }
  process.exit(1);
});

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down server...`);
  try {
    await new Promise((resolve) => io.close(resolve));
    await new Promise((resolve, reject) => {
      if (!httpServer.listening) {
        resolve();
        return;
      }
      httpServer.close((err) => (err ? reject(err) : resolve()));
    });
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(0);
  } catch (error) {
    console.error("Shutdown Error:", error.message);
    process.exit(1);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Server Error:", error.message);
    process.exit(1);
  }
};

startServer();
