import React, { useState, useEffect } from "react";
import styles from './Tooltip.module.css';

interface TooltipProps {
  text: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

const Tooltip: React.FC<TooltipProps> = ({
  text,
  children,
  position = "top",
}) => {
  const [show, setShow] = useState(false);
  const [timer, setTimer] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [timer]);

  const handleMouseEnter = () => {
    const id = window.setTimeout(() => {
      setShow(true);
    },500); // 1 second delay
    setTimer(id as unknown as number);
  };

  const handleMouseLeave = () => {
    if (timer) {
      window.clearTimeout(timer);
      setTimer(null);
    }
    setShow(false);
  };

  return (
    <div
      className={styles.tooltipContainer}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {show && text && (
        <div className={`${styles.tooltip} ${styles[position]}`}>
          {text}
          <div
            className={`${styles.arrow} ${styles[`arrow-${position}`]}`}
          ></div>
        </div>
      )}
    </div>
  );
};

export default Tooltip;
