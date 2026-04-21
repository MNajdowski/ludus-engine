import React, { ReactNode, ElementType } from 'react';
import styles from './Typography.module.css';

interface BaseProps {
    children: ReactNode;
    className?: string;
    center?: boolean;
    mono?: boolean;
    bold?: boolean;
    italic?: boolean;
}

interface HeadingProps extends BaseProps {
    level?: 1 | 2 | 3 | 4;
}

export const Heading: React.FC<HeadingProps> = ({ 
    children, 
    level = 1, 
    className = "",
    center,
    mono,
    bold,
    italic
}) => {
    const Tag = `h${level}` as ElementType;
    const classes = [
        styles.heading,
        styles[`h${level}`],
        center ? styles.center : "",
        mono ? styles.mono : "",
        bold ? styles.bold : "",
        italic ? styles.italic : "",
        className
    ].join(" ").trim();
    
    return <Tag className={classes}>{children}</Tag>;
};

interface TextProps extends BaseProps {
    size?: 'xs' | 'sm' | 'base' | 'lg';
    variant?: 'main' | 'muted' | 'inverse' | 'accent' | 'danger';
}

export const Text: React.FC<TextProps> = ({ 
    children, 
    size = 'base', 
    variant = 'main',
    className = "",
    center,
    mono,
    bold,
    italic
}) => {
    const classes = [
        styles.text,
        styles[size],
        styles[variant],
        center ? styles.center : "",
        mono ? styles.mono : "",
        bold ? styles.bold : "",
        italic ? styles.italic : "",
        className
    ].join(" ").trim();
    
    return <p className={classes}>{children}</p>;
};

export const Label: React.FC<BaseProps> = ({ 
    children, 
    className = "",
    center,
    mono,
    bold,
    italic
}) => {
    const classes = [
        styles.label,
        center ? styles.center : "",
        mono ? styles.mono : "",
        bold ? styles.bold : "",
        italic ? styles.italic : "",
        className
    ].join(" ").trim();
    
    return <span className={classes}>{children}</span>;
};
