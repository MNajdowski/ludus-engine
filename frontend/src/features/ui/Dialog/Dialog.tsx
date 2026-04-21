import React from 'react';
import Modal from '../Modal/Modal';
import styles from './Dialog.module.css';
import Button from '../Button/Button';
import { AlertCircle, HelpCircle, Info } from 'lucide-react';

interface DialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm?: () => void;
    title: string;
    message: string;
    type?: 'info' | 'confirm' | 'danger';
    confirmLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
}

const Dialog: React.FC<DialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    type = 'info',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    loading = false
}) => {
    const getIcon = () => {
        switch (type) {
            case 'danger': return <AlertCircle size={24} />;
            case 'confirm': return <HelpCircle size={24} />;
            default: return <Info size={24} />;
        }
    };

    const iconClass = type === 'danger' ? styles.iconDanger : styles.iconInfo;

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="sm">
            <div className={styles.dialog}>
                <div className={styles.header}>
                    <div className={`${styles.icon} ${iconClass}`}>
                        {getIcon()}
                    </div>
                    <div className={styles.titleArea}>
                        <h2 className={styles.title}>{title}</h2>
                        <p className={styles.message}>{message}</p>
                    </div>
                </div>

                <div className={styles.footer}>
                    {type !== 'info' && (
                        <Button variant="ghost" onClick={onClose} disabled={loading}>
                            {cancelLabel}
                        </Button>
                    )}
                    <Button 
                        variant={type === 'danger' ? 'danger' : 'primary'} 
                        onClick={onConfirm || onClose}
                        disabled={loading}
                    >
                        {loading ? 'Processing...' : confirmLabel}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default Dialog;
