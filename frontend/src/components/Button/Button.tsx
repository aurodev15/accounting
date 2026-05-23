import React, { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "action" | "outline" | "danger" | "icon" | "icon-danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = "outline",
  size = "md",
  type = "button", // Default to "button" as requested
  className = "",
  children,
  ...props
}) => {
  const buttonClass = `${styles.btn} ${styles[variant]} ${styles[size]} ${className}`;

  return (
    <button type={type} className={buttonClass} {...props}>
      {children}
    </button>
  );
};

export default Button;
