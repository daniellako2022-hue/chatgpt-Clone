import express from "express";
import { CreateConversationController, getConversationController } from "./Controller/chat.controller.js";
const chatRouter = express.Router();

// /API/CHAT/CONVERSATION/
chatRouter.post("/conversation",CreateConversationController);
chatRouter.get("/conversation",getConversationController);


export default chatRouter;