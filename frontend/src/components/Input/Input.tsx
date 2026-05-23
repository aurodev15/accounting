import React, { InputHTMLAttributes } from "react";
import styles from "./Input.module.css";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
  suffix?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  containerClassName = "",
  className = "",
  id,
  type = "text",
  suffix,
  ...props
}) => {
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);

  return (
    <div className={`form-group ${containerClassName}`}>
      {label && <label htmlFor={inputId}>{label}</label>}
      <div className={styles.inputWrapper}>
        <input
          type={type}
          id={inputId}
          className={`${styles.input} ${error ? styles.inputError : ""} ${suffix ? styles.inputWithSuffix : ""} ${className}`}
          {...props}
        />
        {suffix && <div className={styles.suffixWrapper}>{suffix}</div>}
      </div>
      {error && <span className={styles.errorMessage}>{error}</span>}
    </div>
  );
};

export default Input;
