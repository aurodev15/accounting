import React from "react";
import styles from "./Checkbox.module.css";

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  className?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  checked,
  onChange,
  id,
  className,
}) => {
  const checkboxId = id || `checkbox-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <label className={`${styles.checkboxContainer} ${className || ""}`} htmlFor={checkboxId}>
      <div className={styles.checkboxWrapper}>
        <input
          type="checkbox"
          id={checkboxId}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className={styles.checkboxInput}
        />
        <span className={`${styles.checkboxIndicator} ${checked ? styles.checked : ""}`}>
          {checked && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.checkIcon}
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </span>
      </div>
      <span className={styles.checkboxLabel}>{label}</span>
    </label>
  );
};

export default Checkbox;
