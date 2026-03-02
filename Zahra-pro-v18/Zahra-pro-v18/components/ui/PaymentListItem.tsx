import React from "react";
import { Payment } from "../../types";
import { Smartphone, Building, Banknote, FileText, Trash2 } from "lucide-react";

interface PaymentListItemProps {
  payment: Payment;
  onDelete?: (id: string) => void;
  onPrint?: (payment: Payment) => void;
  showActions?: boolean;
}

export const PaymentListItem: React.FC<PaymentListItemProps> = ({
  payment,
  onDelete,
  onPrint,
  showActions = false,
}) => {
  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between hover:bg-gray-50/50 transition-colors">
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            payment.method === "VodafoneCash"
              ? "bg-red-50 text-red-700"
              : payment.method === "InstaPay"
                ? "bg-purple-50 text-purple-700"
                : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {payment.method === "VodafoneCash" && <Smartphone size={20} />}
          {payment.method === "InstaPay" && <Building size={20} />}
          {payment.method === "Cash" && <Banknote size={20} />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="font-bold text-gray-900">{payment.amount} ج.م</p>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                payment.method === "VodafoneCash"
                  ? "bg-red-50 text-red-700"
                  : payment.method === "InstaPay"
                    ? "bg-purple-50 text-purple-700"
                    : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {payment.method === "VodafoneCash"
                ? "فودافون"
                : payment.method === "InstaPay"
                  ? "إنستا باي"
                  : "نقدي"}
            </span>
          </div>
          <p className="text-xs text-gray-600 font-mono mt-0.5" dir="ltr">
            {payment.date}
          </p>
        </div>
      </div>
      <div className="flex gap-2 shrink-0">
        {payment.proofUrl && (
          <a
            href={payment.proofUrl}
            target="_blank"
            rel="noreferrer"
            className="p-2 text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
            title="عرض الإيصال"
          >
            <FileText size={18} />
          </a>
        )}
        {showActions && onPrint && (
          <button
            onClick={() => onPrint(payment)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="طباعة الإيصال"
          >
            <Banknote size={18} />
          </button>
        )}
        {showActions && onDelete && (
          <button
            onClick={() => onDelete(payment.id)}
            className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            title="حذف الدفعة"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </div>
  );
};
