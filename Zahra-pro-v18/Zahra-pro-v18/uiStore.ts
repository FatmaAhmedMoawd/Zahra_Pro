
import { create } from 'zustand';
import { generateId } from './utils';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface UiState {
  toasts: Toast[];
  addToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;

  confirmDialog: {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    variant: 'danger' | 'info';
  };
  openConfirm: (params: { title: string; message: string; onConfirm: () => void; variant?: 'danger' | 'info' }) => void;
  closeConfirm: () => void;

  // New: Temporary state for navigation parameters
  tempState: {
    targetGroupId?: string;
    action?: 'create' | 'grade'; // Added 'create' for opening modals
    targetTab?: string; // PREVENTIVE: Use this to navigate to a specific tab within a page to avoid hardcoded navigation paths
  };
  setTempState: (state: Partial<UiState['tempState']>) => void;
}

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  addToast: (message, type = 'success') => {
    const id = generateId();
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));

    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  confirmDialog: {
    isOpen: false,
    title: '',
    message: '',
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    onConfirm: () => { },
    variant: 'info'
  },
  openConfirm: ({ title, message, onConfirm, variant = 'info' }) => set({
    confirmDialog: { isOpen: true, title, message, onConfirm, variant }
  }),
  closeConfirm: () => set((state) => ({ confirmDialog: { ...state.confirmDialog, isOpen: false } })),

  tempState: {},
  setTempState: (newState) => set((state) => ({ tempState: { ...state.tempState, ...newState } })),
}));
