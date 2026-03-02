import React from "react";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
  className = "",
}) => {
  return (
    <div
      className={`py-16 px-6 text-center text-slate-700 bg-white rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center shadow-sm ${className}`}
    >
      <div className="bg-slate-50 p-4 rounded-full mb-5">
        <Icon size={40} className="text-slate-400" strokeWidth={1.5} />
      </div>
      {title && (
        <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
      )}
      <p className="font-medium text-slate-500 mb-6 max-w-sm">{message}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="text-sm font-bold text-blue-700 bg-blue-50 px-6 py-2.5 rounded-xl hover:bg-blue-100 transition-colors shadow-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
