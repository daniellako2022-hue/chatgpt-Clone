import Sidebar from "./components/Sidebar/Sidebar";
import ChatHeader from "./components/ChatHeader/ChatHeader";
import MessageList from "./components/MessageList/MessageList";
import ChatInput from "./components/ChatInput/ChatInput";
import { useEffect, useState, useRef } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

function App() {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/chat/conversation`);
      if (response.data.success) {
        // Support both flat arrays and objects with a conversations property
        const fetchedData = response.data.data;
        setConversations(
          Array.isArray(fetchedData)
            ? fetchedData
            : fetchedData?.conversations || [],
        );
      }
    } catch (error) {
      console.error("Error fetching conversations:", error);
    }
  };

  const handleSendMessage = async (question) => {
    // Optimistically add user message
    const tempQuestion = {
      id: Date.now(),
      role: "user",
      content: question.trim(),
    };
    setConversations((prev) => [
      ...(Array.isArray(prev) ? prev : []),
      tempQuestion,
    ]);
    setIsLoading(true);

    try {
      const response = await axios.post(
        // Use API_BASE_URL
        `${API_BASE_URL}/chat/conversation`,
        {
          question: question,
        },
      );
      if (response.data.success) {
        const { userConversation, assistantConversation } = response.data.data;
        // Replace temp message with real ones
        setConversations((prev) => {
          const filtered = (Array.isArray(prev) ? prev : []).filter(
            (msg) => msg.id !== tempQuestion.id,
          );
          return [...filtered, userConversation, assistantConversation];
        });
      }
    } catch (error) {
      console.error("Error posting conversation:", error);

      // Handle rate limiting (429) specifically for better user feedback
      const errorMessage =
        error.response?.status === 429
          ? "⚠️ The AI is receiving too many requests. Please wait a minute before trying again."
          : error.response?.data?.message ||
            "There was an error generating a response.";

      // Add error message to chat
      const errorConversation = {
        id: Date.now() + 1,
        role: "assistant",
        content: errorMessage,
        isError: true, // This enables the red border/background styling
      };

      setConversations((prev) => [
        ...(Array.isArray(prev) ? prev : []),
        errorConversation,
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <Sidebar />

      <main className="chat">
        <ChatHeader />

        <MessageList
          conversations={conversations}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
        />

        <ChatInput
          handleSendMessage={handleSendMessage} // Prop name matches
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}

export default App;
