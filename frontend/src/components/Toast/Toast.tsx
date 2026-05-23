import { useState, useEffect, useCallback, useRef } from "react";
import {
  X,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Info,
  AlertTriangle,
} from "lucide-react";
import styles from "./Toast.module.css";

export interface ToastProps {
  show: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: "success" | "error" | "info" | "warning";
  duration?: number;
  timestamp?: number;
}

export default function Toast({
  show,
  onClose,
  title,
  message,
  type = "success",
  duration = 5000,
  timestamp,
}: ToastProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setIsExpanded(false);
      onClose();
    }, 300); // Animation duration
  }, [onClose]);

  useEffect(() => {
    if (show && duration > 0 && !isHovered) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [show, duration, handleClose, isHovered]);

  useEffect(() => {
    if (show && messageRef.current) {
      const { scrollHeight, clientHeight } = messageRef.current;
      setCanExpand(scrollHeight > clientHeight);
    }
  }, [show, message]);

  useEffect(() => {
    if (show && timestamp && containerRef.current) {
      const el = containerRef.current;
      el.classList.remove(styles.slideIn);
      void el.offsetHeight; // Force reflow
      el.classList.add(styles.slideIn);
    }
  }, [show, timestamp]);

  if (!show && !isClosing) return null;

  const Icon =
    type === "success"
      ? CheckCircle2
      : type === "error"
        ? XCircle
        : type === "warning"
          ? AlertTriangle
          : Info;

  return (
    <div
      ref={containerRef}
      className={`${styles.toastContainer} ${isClosing ? styles.slideOut : styles.slideIn}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`${styles.toast} ${styles[type]}`}>
        <div className={styles.header}>
          <div className={styles.headerMain}>
            <Icon className={styles.typeIcon} size={18} />
            <span className={styles.title}>{title}</span>
          </div>
          <button className={styles.closeButton} onClick={handleClose}>
            <X size={16} />
          </button>
        </div>

        <div
          className={`${styles.content} ${isExpanded ? styles.expanded : styles.collapsed}`}
        >
          <p ref={messageRef} className={styles.message}>{message}</p>
        </div>

        {canExpand && (
          <button
            className={styles.expandTrigger}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <>
                <span>Show less</span>
                <ChevronDown size={14} />
              </>
            ) : (
              <>
                <span>View details</span>
                <ChevronUp size={14} />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
