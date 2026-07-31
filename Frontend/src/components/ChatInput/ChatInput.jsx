import React, { useState } from "react";
import { Plus, ArrowUp, Mic } from "lucide-react";
import styles from "./ChatInput.module.css";

export default function ChatInput({ handleSendMessage, isLoading }) {
  const [input, setInput] = useState(""); // Initialize with empty string

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return; // Prevent empty or multiple submissions

    handleSendMessage(input.trim()); // Call the prop function
    setInput(""); // Clear input after sending
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // Prevent new line in textarea
      handleSubmit(e); // Trigger form submission
    }
  };

  return (
    <div className={styles.container}>
      <form
        className={`${styles.form} ${isLoading ? styles.disabled : ""}`}
        onSubmit={handleSubmit}
      >
        <div className={styles.icon}>
          <Plus size={20} />
        </div>
        <input
          type="text"
          className={styles.input}
          placeholder="Ask anything"
          // placeholder="What are you working on?"
          value={input || ""}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
        {input?.trim() ? (
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isLoading}
          >
            <ArrowUp size={20} />
          </button>
        ) : (
          <div className={styles.icon}>
            <Mic size={20} />
          </div>
        )}
      </form>
    </div>
  );
}
