import React from "react";
import styles from "./ContextMenu.module.css";
import { Point } from "../../../types";

interface ContextMenuOption {
  label: string;
  action: () => void;
  variant?: "danger";
}

interface ContextMenuProps {
  mousePosition: Point;
  options: ContextMenuOption[];
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({
  mousePosition,
  options,
  onClose,
}) => {
  return (
    <div
      className={styles.menu}
      style={{ top: `${mousePosition.y}px`, left: `${mousePosition.x}px` }}
      onClick={(e) => e.stopPropagation()}
    >
      {options.map((option) => (
        <div
          key={option.label}
          className={`${styles.menuItem} ${option.variant === "danger" ? styles.danger : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            option.action();
            onClose();
          }}
        >
          {option.label}
        </div>
      ))}
    </div>
  );
};

export default ContextMenu;
