import React, { ReactNode } from 'react';
import styles from './Card.module.css';

interface CardProps {
    children?: ReactNode;
    media?: ReactNode;
    actions?: ReactNode;
    onClick?: () => void;
    height?: number | string;
    mediaHeight?: number | string;
    overlaid?: boolean;
    className?: string;
}

const Card: React.FC<CardProps> = ({ 
    children, 
    media, 
    actions, 
    onClick, 
    height, 
    mediaHeight = '100%', 
    overlaid = false,
    className = ""
}) => {
    const cardClasses = [
        styles.card,
        onClick ? styles.interactive : "",
        className
    ].join(" ").trim();

    return (
        <div 
            className={cardClasses} 
            onClick={onClick}
            style={{ height }}
        >
            <div className={styles.mediaArea} style={{ height: mediaHeight }}>
                {media}
                {overlaid && <div className={styles.overlay} />}
            </div>

            {actions && (
                <div className={styles.actions} onClick={e => e.stopPropagation()}>
                    {actions}
                </div>
            )}

            {children && (
                <div className={overlaid ? styles.overlaidContent : styles.content}>
                    {children}
                </div>
            )}
        </div>
    );
};

export default Card;
