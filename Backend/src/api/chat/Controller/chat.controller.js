import {
  CreateConversationService,
  getRecentConversationRows,
} from "../Service/chat.service.js";

export async function CreateConversationController(req, res, next) {
  try {
    const result = await CreateConversationService(req.body);
    return res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getConversationController(req, res, next) {
  try {
    const result = await getRecentConversationRows(100);
    return res.status(200).json({
      success: true,
      message: "Conversation fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
