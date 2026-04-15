import React, { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

interface ButtonProps extends ButtonHTMLAttributes<HTMLElement> {
  text: string;
  variant?: "primary" | "seconday";
  size?: "x-small" | "small" | "medium" | "large" | "x-large";
  icon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  text,
  variant = "primary",
  size = "medium",
  ...props
}) => {
  return (
    <div
      className={styles.buttonContainer}
      style={{
        width: `var(--${size})`,
        height: `var(--${size})`,
        backgroundColor: `var(--button-color-${variant})`,
      }}
      {...props}
    >
      {text}
    </div>
  );
};

export default Button;
