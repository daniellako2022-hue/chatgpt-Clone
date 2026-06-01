import { User, Bot } from "lucide-react";
import styles from "./ChatMessage.module.css";
import ReactMarkdown from "react-markdown";

const ChatMessage = ({ role, content }) => {
  return (
    <div className={`${styles.message} ${styles[role]}`}>
      <div className={`${styles.avatar} ${styles[role]}`}>
        {role === "user" ? (
          <User size={18} color="white" />
        ) : (
          <Bot size={18} color="white" />
        )}
      </div>
      <div className={`${styles.content} ${styles.markdownBody}`}>
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
};

export default ChatMessage;
