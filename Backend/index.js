import 'dotenv/config'

import express from "express";
import db from "./db/db.config.js";
import { errorHandler } from "./src/middleware/error-handler.js";
import cors from "cors";

import mainRouter from "./src/api/main.routes.js";

const app = express();
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
app.use('/api',mainRouter);

//final error middleware for error handling
app.use(errorHandler);



async function startserver() {
  try {
    const connection = await db.getConnection();
    console.log("Db connected");
    connection.release(); // Release connection back to pool

    const port = process.env.PORT || 44000;
    app.listen(port, "0.0.0.0", () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error.message);
  }
}

startserver();
