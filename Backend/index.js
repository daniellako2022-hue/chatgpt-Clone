import 'dotenv/config'

import express from "express";
import db from "./db/db.config.js";
import { errorHandler } from "./src/middleware/error-handler.js";
import cors from "cors";

import mainRouter from "./src/api/main.routes.js";

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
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

    app.listen(44000, () => {
      console.log(`Server is running on port http://localhost:44000`);
    });
  } catch (error) {
    console.error("Error starting server:", error.message);
  }
}

startserver();
