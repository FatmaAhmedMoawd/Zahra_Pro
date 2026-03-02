import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  bodyClassName?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = "md",
  bodyClassName = "p-6 bg-white",
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidths = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    "2xl": "max-w-6xl",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            onClose();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="إغلاق النافذة"
      />
      <div
        className={`relative w-full ${maxWidths[size]} bg-white rounded-t-[2rem] sm:rounded-3xl shadow-2xl flex flex-col h-[90vh] sm:h-auto sm:max-h-[85vh] animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300 ease-out`}
      >
        <div className="p-6 border-b border-slate-100 bg-white rounded-t-[2rem] sm:rounded-t-3xl flex justify-between items-start sm:items-center sticky top-0 z-10 shrink-0">
          <div className="font-bold text-xl text-slate-900 flex-1">{title}</div>
          <button
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="text-slate-400 hover:text-slate-700 p-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors ms-4 bg-slate-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className={`overflow-y-auto flex-1 ${bodyClassName}`}>
          {children}
        </div>

        {footer && (
          <div className="p-5 border-t border-slate-100 bg-slate-50/80 rounded-b-none sm:rounded-b-3xl flex gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
