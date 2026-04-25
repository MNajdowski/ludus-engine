import React, { ReactNode } from 'react';
import styles from './Tile.module.css';

interface TileProps {
    children?: ReactNode;
    media?: ReactNode;
    actions?: ReactNode;
    onClick?: () => void;
    height?: number | string;
    mediaHeight?: number | string;
    overlaid?: boolean;
    className?: string;
    title?: string;
}

const Tile: React.FC<TileProps> = ({ 
    children, 
    media, 
    actions, 
    onClick, 
    height, 
    mediaHeight = '100%', 
    overlaid = false,
    className = "",
    title
}) => {
    const tileClasses = [
        styles.tile,
        onClick ? styles.interactive : "",
        className
    ].join(" ").trim();

    return (
        <div 
            className={tileClasses} 
            onClick={onClick}
            style={{ height }}
            title={title}
        >
            {media && (
                <div className={styles.mediaArea} style={{ height: mediaHeight }}>
                    {media}
                    {overlaid && <div className={styles.overlay} />}
                </div>
            )}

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

export default Tile;
