import React from 'react';
import styles from './Feedback.module.css';
import { AlertCircle } from 'lucide-react';

interface FeedbackProps {
    title?: string;
    message?: string;
    className?: string;
}

export const LoadingState: React.FC<FeedbackProps> = ({ 
    title = "Loading...", 
    message,
    className = ""
}) => {
    return (
        <div className={`${styles.container} ${className}`}>
            <div className={styles.spinner} />
            <h3 className={styles.title}>{title}</h3>
            {message && <p className={styles.message}>{message}</p>}
        </div>
    );
};

export const ErrorState: React.FC<FeedbackProps> = ({ 
    title = "Something went wrong", 
    message,
    className = ""
}) => {
    return (
        <div className={`${styles.container} ${className}`}>
            <AlertCircle size={32} className={styles.errorIcon} />
            <h3 className={styles.title}>{title}</h3>
            {message && <p className={styles.message}>{message}</p>}
        </div>
    );
};
