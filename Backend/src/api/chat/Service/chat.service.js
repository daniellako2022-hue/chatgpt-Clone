import db from "../../../../db/db.config.js";
import { GoogleGenerativeAI } from "@google/generative-ai";


const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";

if (!process.env.GEMINI_API_KEY) {
  console.error("ERROR: GEMINI_API_KEY is missing from environment variables.");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "dummy_key");

export const getRecentConversationRows = async (limit = 5) => {
  const normalizedLimit = Number.parseInt(limit, 10);
  const safeLimit =
    Number.isNaN(normalizedLimit) || normalizedLimit <= 0
      ? 20
      : normalizedLimit;

  const [rows] = await db.execute(
    "SELECT id, role, content, token_count, created_at FROM conversation ORDER BY id DESC LIMIT ?",
    [safeLimit],
  );

  return rows.reverse();
};

const generateAssistantAnswer = async ({ historyRows, question }) => {
  // Gemini requires alternating roles and MUST start with a 'user' message.
  const formattedHistory = [];
  let lastRole = null;

  for (const row of historyRows) {
    if (!row.content || !row.content.trim()) continue;

    const currentRole = row.role === "assistant" ? "model" : "user";

    // Ensure history starts with 'user' role
    if (formattedHistory.length === 0 && currentRole !== "user") continue;

    // Skip if the role is the same as the last one to prevent API errors
    if (currentRole !== lastRole) {
      formattedHistory.push({
        role: currentRole,
        parts: [{ text: row.content }],
      });
      lastRole = currentRole;
    }
  }

  // Standard Google Generative AI implementation
  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    systemInstruction:
      "You are a helpful assistant. You should answer the user's question in Amharic language.",
  });

  const chat = model.startChat({
    history: formattedHistory,
    generationConfig: {
      maxOutputTokens: 1024,
    },
  });

  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error(
        "GEMINI_API_KEY is not configured. Check your .env file.",
      );
    }

    const result = await chat.sendMessage(question);
    const response = result.response;

    // Handle potential safety block where text() might throw
    let text = "";
    try {
      text = response.text();
    } catch (e) {
      text = "I'm sorry, I cannot answer that due to safety guidelines.";
    }

    return {
      text: text || "I'm sorry, I couldn't generate a response.",
      totalTokens:
        response.usageMetadata?.totalTokenCount || response.totalTokens || 0,
    };
  } catch (error) {
    console.error("Gemini API Call Error:", error.message);
    throw new Error(`Gemini API failure: ${error.message}`);
  }
};
const getMessageById = async (messageId) => {
  const [rows] = await db.execute(
    "SELECT id, role, content, token_count, created_at FROM conversation WHERE id = ? LIMIT 1",
    [messageId],
  );
  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    role: rows[0].role,
    content: rows[0].content,
    tokenCount: Number(rows[0].token_count || 0),
    createdAt: rows[0].created_at,
  };
};

export async function CreateConversationService(input) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Handle both "question" (from App) and "message" (common in Postman)
    const question =
      typeof input === "string" ? input : input?.question || input?.message;

    // validation
    if (!question || typeof question !== "string" || !question.trim()) {
      const error = new Error("question or message is required");
      error.status = 400;
      throw error;
    }

    //get recent conversations
    const historyRows = await getRecentConversationRows(5);

    // Generate AI answer before committing to DB
    const { text, totalTokens } = await generateAssistantAnswer({
      historyRows,
      question,
    });

    // Insert user message
    const [result] = await connection.execute(
      "INSERT INTO conversation (role, content) VALUES ('user', ?)",
      [question],
    );

    // Insert assistant message
    const [assistantResult] = await connection.execute(
      "INSERT INTO conversation (role, content, token_count) VALUES (?, ?, ?)",
      ["assistant", text, totalTokens],
    );

    await connection.commit();

    const userConversation = await getMessageById(result.insertId);
    const assistantConversation = await getMessageById(
      assistantResult.insertId,
    );

    return {
      userConversation,
      assistantConversation,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
