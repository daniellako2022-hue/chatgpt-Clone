import 'dotenv/config'

import express from "express";
import db from "./db/db.config.js";
import { errorHandler } from "./src/middleware/error-handler.js";
import cors from "cors";

import mainRouter from "./src/api/main.routes.js";

const app = express();

const corsOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || corsOrigins.includes("*") || corsOrigins.includes(origin)) {
        cb(null, true);
      } else {
        cb(null, false);
      }
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/api/health", async (req, res) => {
  try {
    const conn = await db.getConnection();
    const [rows] = await conn.execute("SELECT 1 AS ok");
    conn.release();
    res.json({ success: true, data: { status: "ok", db: rows[0].ok === 1 } });
  } catch (err) {
    res.status(503).json({ success: false, error: err.message });
  }
});

app.use('/api', mainRouter);

app.use(errorHandler);

async function startserver() {
  try {
    const connection = await db.getConnection();
    console.log("Db connected");
    connection.release();

    const port = process.env.PORT || 44000;
    const server = app.listen(port, "0.0.0.0", () => {
      console.log(`Server is running on port ${port}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received, shutting down gracefully...`);
      server.close(async () => {
        try {
          await db.end();
          console.log("DB pool closed");
        } catch (e) {
          console.error("DB close error:", e.message);
        }
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 25000);
    };
    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    console.error("Error starting server:", error.message);
    setTimeout(() => process.exit(1), 2000);
  }
}

startserver();
