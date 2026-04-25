import React, { ReactNode } from 'react';
import styles from './Layout.module.css';

interface ContainerProps {
    children: ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    className?: string;
}

export const Container: React.FC<ContainerProps> = ({ children, size = 'lg', className = "" }) => {
    return (
        <div className={`${styles.container} ${styles[size]} ${className}`}>
            {children}
        </div>
    );
};

interface StackProps {
    children: ReactNode;
    direction?: 'vertical' | 'horizontal';
    gap?: 1 | 2 | 3 | 4 | 6 | 8 | 12;
    align?: 'center' | 'start' | 'end';
    justify?: 'center' | 'start' | 'end' | 'between';
    className?: string;
    onClick?: (e: React.MouseEvent) => void;
}

export const Stack: React.FC<StackProps> = ({ 
    children, 
    direction = 'vertical', 
    gap = 2, 
    align, 
    justify, 
    className = "",
    onClick
}) => {
    const classes = [
        styles.stack,
        styles[direction],
        styles[`gap-${gap}`],
        align ? styles[`align-${align}`] : '',
        justify ? styles[`justify-${justify}`] : '',
        className
    ].join(' ').trim();

    return <div className={classes} onClick={onClick}>{children}</div>;
};

interface GridProps {
    children: ReactNode;
    minWidth?: number;
    gap?: number;
    className?: string;
}

export const Grid: React.FC<GridProps> = ({ children, minWidth = 280, gap = 32, className = "" }) => {
    return (
        <div 
            className={className}
            style={{ 
                display: 'grid', 
                gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))`,
                gap: `${gap}px`,
                width: '100%'
            }}
        >
            {children}
        </div>
    );
};
