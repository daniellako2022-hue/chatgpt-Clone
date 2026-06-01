import React from "react";
import { User, Bot } from "lucide-react"; // Import the icons here
import styles from "./MessageList.module.css"; // Assuming you have a CSS module for MessageList

export default function MessageList({
  conversations,
  isLoading,
  messagesEndRef,
}) {
  return (
    <div className={styles.messageList}>
      {conversations.length === 0 ? (
        <div className={styles.empty}>What are you working on?</div>
      ) : (
        <>
          {conversations.map((msg) => (
            <div
              key={msg.id}
              className={`${styles.message} ${styles[msg.role]} ${
                msg.isError ? styles.error : ""
              }`}
            >
              <div className={styles.avatar}>
                {msg.role === "user" || msg.role === "human" ? (
                  <User size={20} />
                ) : (
                  <Bot size={20} />
                )}
              </div>
              <div className={styles.content}>{msg.content}</div>
            </div>
          ))}
          {isLoading && (
            <div className={`${styles.message} ${styles.assistant}`}>
              <div className={`${styles.avatar} ${styles.typingAvatar}`}>
                <Bot size={20} />
              </div>
              <div className={`${styles.content} ${styles.typing}`}>
                Typing...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </>
      )}
    </div>
  );
}
