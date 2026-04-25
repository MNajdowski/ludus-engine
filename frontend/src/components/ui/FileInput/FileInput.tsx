import React, { useRef, useState, DragEvent } from 'react';
import styles from './FileInput.module.css';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface FileInputProps {
    onFileSelect: (file: File | null) => void;
    accept?: string;
    label?: string;
}

const FileInput: React.FC<FileInputProps> = ({ 
    onFileSelect, 
    accept = "image/*",
    label = "Upload File"
}) => {
    const [dragActive, setDragActive] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = (file: File | null) => {
        if (!file) {
            setPreview(null);
            onFileSelect(null);
            return;
        }

        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        } else {
            setPreview(null);
        }

        onFileSelect(file);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        handleFile(file);
    };

    const handleDrag = (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0] || null;
        handleFile(file);
    };

    const onButtonClick = () => {
        inputRef.current?.click();
    };

    const clearFile = (e: React.MouseEvent) => {
        e.stopPropagation();
        handleFile(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    return (
        <div className={styles.fileInputContainer}>
            <div 
                className={`${styles.dropzone} ${dragActive ? styles.dragActive : ""}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={onButtonClick}
            >
                <input
                    ref={inputRef}
                    type="file"
                    className={styles.hiddenInput}
                    accept={accept}
                    onChange={handleChange}
                />

                {preview ? (
                    <div className={styles.previewContainer}>
                        <img src={preview} alt="Preview" className={styles.preview} />
                        <button className={styles.removeButton} onClick={clearFile}>
                            <X size={14} />
                        </button>
                    </div>
                ) : (
                    <>
                        <div className={styles.icon}>
                            <Upload size={24} />
                        </div>
                        <div className={styles.text}>{label}</div>
                        <div className={styles.text} style={{ opacity: 0.5, fontSize: '10px' }}>
                            Drag and drop or click to browse
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default FileInput;
