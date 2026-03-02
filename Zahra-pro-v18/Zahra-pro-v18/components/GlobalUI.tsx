import React from "react";
import { useUiStore, ToastType, Toast } from "../uiStore";
import { X, CheckCircle, AlertTriangle, Info, AlertCircle } from "lucide-react";

const ToastIcon = ({ type }: { type: ToastType }) => {
  switch (type) {
    case "success":
      return <CheckCircle className="text-emerald-500" size={24} />;
    case "error":
      return <AlertCircle className="text-red-500" size={24} />;
    case "warning":
      return <AlertTriangle className="text-amber-500" size={24} />;
    default:
      return <Info className="text-blue-500" size={24} />;
  }
};

interface ToastItemProps extends Toast {
  onDismiss: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({
  id,
  message,
  type,
  onDismiss,
}) => (
  <div
    className={`
    flex items-start gap-3 p-4 rounded-2xl shadow-xl shadow-slate-200/50 border w-full max-w-sm transform transition-all duration-300 animate-in slide-in-from-top-5 fade-in
    ${type === "success" ? "bg-white border-emerald-100" : ""}
    ${type === "error" ? "bg-white border-red-100" : ""}
    ${type === "warning" ? "bg-white border-amber-100" : ""}
    ${type === "info" ? "bg-white border-blue-100" : ""}
  `}
  >
    <div className="shrink-0 mt-0.5">
      <ToastIcon type={type} />
    </div>
    <p className="flex-1 text-sm font-bold text-slate-800 leading-tight pt-1">
      {message}
    </p>
    <button
      onClick={() => onDismiss(id)}
      className="text-slate-400 hover:text-slate-600 transition-colors p-1 -m-1 rounded-full hover:bg-slate-50 min-h-[32px] min-w-[32px] flex items-center justify-center"
      aria-label="إغلاق التنبيه"
    >
      <X size={18} />
    </button>
  </div>
);

export const GlobalUI = () => {
  const { toasts, removeToast, confirmDialog, closeConfirm } = useUiStore();

  return (
    <>
      {/* Toast Container - Top Center for better mobile visibility without covering nav */}
      <div className="fixed top-4 inset-inline-0 z-[150] flex flex-col items-center gap-3 px-4 pointer-events-none">
        <div className="pointer-events-auto flex flex-col gap-3 w-full max-w-sm">
          {toasts.map((toast) => (
            <ToastItem key={toast.id} {...toast} onDismiss={removeToast} />
          ))}
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] sm:rounded-3xl shadow-2xl w-full max-w-sm p-8 transform scale-100 animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300 ease-out">
            <h3 className="text-xl font-bold text-slate-900 mb-3">
              {confirmDialog.title}
            </h3>
            <p className="text-slate-600 mb-8 leading-relaxed font-medium">
              {confirmDialog.message}
            </p>
            <div className="flex flex-col sm:flex-row justify-end gap-3">
              <button
                onClick={closeConfirm}
                className="w-full sm:w-auto px-6 py-3 text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 font-bold transition-colors min-h-[48px]"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  confirmDialog.onConfirm();
                  closeConfirm();
                }}
                className={`w-full sm:w-auto px-6 py-3 text-white rounded-xl font-bold transition-colors shadow-lg min-h-[48px]
                  ${confirmDialog.variant === "danger" ? "bg-red-600 hover:bg-red-700 shadow-red-600/20" : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"}
                `}
              >
                تأكيد
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
