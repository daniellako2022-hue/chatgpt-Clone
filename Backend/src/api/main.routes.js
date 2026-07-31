import express from "express";
import chatRouter from "./chat/chat.routes.js";


const mainRouter = express.Router();

// /API/CHAT/

mainRouter.use("/chat",chatRouter);


export default mainRouter;
