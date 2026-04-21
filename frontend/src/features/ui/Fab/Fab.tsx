import React, { ButtonHTMLAttributes } from 'react';
import styles from './Fab.module.css';

interface FabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    icon: React.ReactNode;
    position?: 'topRight' | 'bottomRight' | 'bottomLeft';
}

const Fab: React.FC<FabProps> = ({ 
    icon, 
    position = 'bottomRight', 
    className = "", 
    ...props 
}) => {
    const combinedClasses = [
        styles.fab,
        styles[position],
        className
    ].join(" ").trim();

    return (
        <button className={combinedClasses} {...props}>
            {icon}
        </button>
    );
};

export default Fab;
