import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import styles from "./Modal.module.css";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
  contentClassName?: string;
  hasUnsavedChanges?: boolean;
  footer?: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  contentClassName = "",
  hasUnsavedChanges = false,
  footer,
}) => {
  const mouseDownTarget = useRef<EventTarget | null>(null);
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
    } else if (shouldRender) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, 200); // Match duration of exit transition
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isClosing) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, isClosing]);

  if (!shouldRender) return null;

  const handleMouseDown = (e: React.MouseEvent) => {
    mouseDownTarget.current = e.target;
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (
      mouseDownTarget.current === e.currentTarget &&
      e.target === e.currentTarget &&
      !isClosing
    ) {
      onClose();
    }
    mouseDownTarget.current = null;
  };

  const overlayClass = `${styles.modalOverlay} ${isClosing ? styles.isClosingOverlay : ""}`;
  const contentClass = `${styles.modalContent} ${styles[size]} card ${contentClassName} ${isClosing ? styles.isClosingContent : ""}`;

  return (
    <div
      className={overlayClass}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      <div className={contentClass}>
        <div className={styles.modalHeader}>
          <div className={styles.modalHeaderTitleSection}>
            {typeof title === "string" ? <h3>{title}</h3> : title}
          </div>
          <button
            type="button"
            className={styles.btnIcon}
            onClick={onClose}
            disabled={isClosing}
          >
            <X size={18} />
          </button>
        </div>
        <div className={styles.modalBody}>{children}</div>
        {footer && (
          <div className={styles.modalFooter}>
            {hasUnsavedChanges && (
              <div className={styles.unsavedIndicator}>
                <span className={styles.redDot} />
                <span>Unsaved Changes</span>
              </div>
            )}
            <div className={styles.footerButtons}>{footer}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
