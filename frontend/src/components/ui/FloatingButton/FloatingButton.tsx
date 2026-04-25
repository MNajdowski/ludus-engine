import React, { ButtonHTMLAttributes } from 'react';
import styles from './FloatingButton.module.css';

interface FloatingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    icon: React.ReactNode;
    position?: 'topRight' | 'bottomRight' | 'bottomLeft';
}

const FloatingButton: React.FC<FloatingButtonProps> = ({ 
    icon, 
    position = 'bottomRight', 
    className = "", 
    ...props 
}) => {
    const combinedClasses = [
        styles.floatingButton,
        styles[position],
        className
    ].join(" ").trim();

    return (
        <button className={combinedClasses} {...props}>
            {icon}
        </button>
    );
};

export default FloatingButton;
