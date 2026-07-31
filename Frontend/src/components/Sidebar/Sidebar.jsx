import {
  MessageSquare,
  Search,
  Image as ImageIcon,
  LayoutGrid,
  Microscope,
  Code2,
  FolderKanban,
  PanelLeftClose,
} from "lucide-react";
import styles from "./Sidebar.module.css";

const NAV_ITEMS = [
  { icon: MessageSquare, label: "New chat" },
  { icon: Search, label: "Search chats" },
  { icon: ImageIcon, label: "Images" },
  { icon: LayoutGrid, label: "Apps" },
  { icon: Microscope, label: "Deep research" },
  { icon: Code2, label: "Codex" },
  { icon: FolderKanban, label: "Projects" },
];

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.logo}>
          <button className={styles.iconBtn} aria-label="Toggle Sidebar">
            <PanelLeftClose size={20} />
          </button>
        </div>
        <button className={styles.iconBtn}>
          <MessageSquare size={20} />
        </button>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map((item) => (
          <a key={item.label} href="#" className={styles.item}>
            <item.icon size={18} />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
}
