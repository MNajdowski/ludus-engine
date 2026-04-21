import { create } from "zustand";

interface UIStore {
    error: {
        title: string;
        message: string;
    } | null;
    confirm: {
        title: string;
        message: string;
        onConfirm: () => void;
        type?: 'confirm' | 'danger';
        confirmLabel?: string;
    } | null;
    setError: (title: string, message: string) => void;
    clearError: () => void;
    showConfirm: (title: string, message: string, onConfirm: () => void, type?: 'confirm' | 'danger', confirmLabel?: string) => void;
    closeConfirm: () => void;
}

const useUIStore = create<UIStore>((set) => ({
    error: null,
    confirm: null,
    setError: (title, message) => set({ error: { title, message } }),
    clearError: () => set({ error: null }),
    showConfirm: (title, message, onConfirm, type = 'confirm', confirmLabel) => 
        set({ confirm: { title, message, onConfirm, type, confirmLabel } }),
    closeConfirm: () => set({ confirm: null }),
}));

export default useUIStore;
