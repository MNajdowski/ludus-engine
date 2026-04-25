import React, { ButtonHTMLAttributes } from "react";
import styles from "./IconButton.module.css";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    icon: React.ReactNode;
    variant?: "default" | "primary" | "danger";
    title?: string;
}

const IconButton: React.FC<IconButtonProps> = ({ 
    icon, 
    variant = "default", 
    className = "",
    ...props 
}) => {
    const combinedClasses = [
        styles.iconButton,
        styles[variant],
        className
    ].join(" ").trim();

    return (
        <button className={combinedClasses} {...props}>
            {icon}
        </button>
    );
};

export default IconButton;
