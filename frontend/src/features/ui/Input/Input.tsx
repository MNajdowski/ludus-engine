import React, { InputHTMLAttributes, forwardRef } from "react";
import styles from "./Input.module.css";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  variant?: "default" | "ghost";
  onEnter?: () => void;
  onEscape?: () => void;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  variant = "default",
  onEnter,
  onEscape,
  className = "",
  ...props
}, ref) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && onEnter) {
      onEnter();
    } else if (e.key === "Escape" && onEscape) {
      onEscape();
    }
    if (props.onKeyDown) props.onKeyDown(e);
  };

  const inputClasses = [
    styles.input,
    variant === "ghost" ? styles.ghost : "",
    error ? styles.error : "",
    className
  ].join(" ").trim();

  return (
    <div className={styles.inputWrapper}>
      {label && <label className={styles.label}>{label}</label>}
      <input
        ref={ref}
        className={inputClasses}
        onKeyDown={handleKeyDown}
        {...props}
      />
      {error && <span className={styles.errorMessage}>{error}</span>}
    </div>
  );
});

Input.displayName = "Input";

export default Input;
