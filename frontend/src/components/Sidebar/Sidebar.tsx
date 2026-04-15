import React, { useState, useEffect } from "react";
import styles from "./Sidebar.module.css";
import { OpenControllerProps } from "../../hooks/useOpenController";
import Button from "../Button/Button";

interface ResizeHandleProps {
  isResizing: boolean;
  setIsResizing: (newValue: boolean) => void;
}

interface SidebarProps {
  controller: OpenControllerProps;
  children: React.ReactNode;
}

const ResizeHandle: React.FC<ResizeHandleProps> = ({
  isResizing,
  setIsResizing,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      // Track hover via JS to bypass Android CSS :hover limitations
      onPointerEnter={(e) => e.pointerType !== "touch" && setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      className={`${styles.resizeHandle} ${isResizing ? styles.resizing : ""} ${
        isHovered ? styles.handleHovered : ""
      }`}
      style={{ touchAction: "none" }} // Crucial for pen dragging
    />
  );
};

const Sidebar: React.FC<SidebarProps> = ({ controller, children }) => {
  const [isResizing, setIsResizing] = useState(false);
  const [width, setWidth] = useState(250);
  const [showToggle, setShowToggle] = useState(false);

  // 1. Resize Logic
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!isResizing) return;

      let newWidth = e.clientX;
      if (newWidth < 100) newWidth = 100;
      if (newWidth > 600) newWidth = 600;

      setWidth(newWidth);
    };

    const handlePointerUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
      window.addEventListener("pointercancel", handlePointerUp);

      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    } else {
      document.body.style.cursor = "default";
      document.body.style.userSelect = "auto";
    }

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);

      document.body.style.cursor = "default";
      document.body.style.userSelect = "auto";
    };
  }, [isResizing]);

  // 2. Proximity Hover Logic
  useEffect(() => {
    let animationFrameId: number;
    const DISTANCE_THRESHOLD = 30;

    const handleProximity = (e: PointerEvent) => {
      // Ignore pure touch, allowing whatever string the Lenovo pen outputs to pass
      if (e.pointerType === "touch") return;

      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        const edgeX = controller.isOpen ? width : 0;
        const distance = Math.abs(e.clientX - edgeX);
        const isNear = distance < DISTANCE_THRESHOLD && !isResizing;

        setShowToggle((prev) => (prev !== isNear ? isNear : prev));
      });
    };

    window.addEventListener("pointermove", handleProximity);

    return () => {
      window.removeEventListener("pointermove", handleProximity);
      cancelAnimationFrame(animationFrameId);
    };
  }, [controller.isOpen, width, isResizing]);

  return (
    <div 
      className={styles.sidebarRoot}
      // pan-y prevents horizontal swipes from interrupting pen tracking, but keeps vertical scrolling
      style={{ touchAction: "pan-y" }} 
    >
      {controller.isOpen && (
        <>
          <aside
            className={styles.mainContainer}
            style={{ width: `${width}px` }}
          >
            {children}
          </aside>
          <ResizeHandle isResizing={isResizing} setIsResizing={setIsResizing} />
        </>
      )}
      <div
        className={`${styles.toggleContainer} ${
          showToggle ? styles.toggleVisible : styles.toggleHidden
        }`}
        style={{ left: controller.isOpen ? `${width}px` : "0px" }}
      >
        <Button
          text={controller.isOpen ? "<" : ">"}
          onClick={controller.handleToggle}
          size="x-small"
        />
      </div>
    </div>
  );
};

export default Sidebar;
