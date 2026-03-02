import React, { useMemo } from "react";
import { useStore } from "../../store";
import { useUiStore } from "../../uiStore";
import { Subscription, Payment, SubscriptionStatus } from "../../types";
import { toISODate, parseISODate } from "../../utils";
import { ArrowUpRight, ArrowDownLeft, Calendar, User, CreditCard, Trash2 } from "lucide-react";

interface Transaction {
  id: string;
  type: "charge" | "credit";
  date: string;
  amount: number;
  studentName: string;
  studentId: string;
  details: string;
  status?: string;
  originalId: string; // ID of the payment or subscription
}

export const TransactionLedger: React.FC = () => {
  const { subscriptions, payments, students, deletePayment } = useStore();
  const { openConfirm, addToast } = useUiStore();

  const transactions = useMemo(() => {
    const list: Transaction[] = [];

    // Add Subscriptions (Charges)
    subscriptions.forEach((sub) => {
      const student = students.find((s) => s.id === sub.studentId);
      if (!student) return;

      list.push({
        id: `charge-${sub.id}`,
        originalId: sub.id,
        type: "charge",
        date: sub.startDate,
        amount: sub.totalAmount,
        studentName: student.name,
        studentId: student.id,
        details: `اشتراك جديد (${sub.startDate} - ${sub.endDate})`,
        status: sub.isActive ? "نشط" : "غير نشط",
      });
    });

    // Add Payments (Credits)
    payments.forEach((payment) => {
      const sub = subscriptions.find((s) => s.id === payment.subscriptionId);
      if (!sub) return;
      const student = students.find((s) => s.id === sub.studentId);
      if (!student) return;

      list.push({
        id: `credit-${payment.id}`,
        originalId: payment.id,
        type: "credit",
        date: payment.date,
        amount: payment.amount,
        studentName: student.name,
        studentId: student.id,
        details: `دفعة (${payment.method === "VodafoneCash" ? "فودافون كاش" : payment.method === "InstaPay" ? "إنستا باي" : "نقدي"})`,
      });
    });

    // Sort by date descending
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [subscriptions, payments, students]);

  const handleDeletePayment = (paymentId: string) => {
    openConfirm({
      title: "حذف الدفعة",
      message: "هل أنت متأكد من حذف هذه الدفعة؟ سيتم تعديل رصيد الاشتراك.",
      variant: "danger",
      onConfirm: () => {
        deletePayment(paymentId);
        addToast("تم حذف الدفعة بنجاح", "success");
      },
    });
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <CreditCard size={20} className="text-blue-600" />
          سجل المعاملات المالية
        </h3>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
          {transactions.length} عملية
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-start">
          <thead className="bg-slate-50/80 text-slate-500 font-medium text-xs border-b border-slate-200">
            <tr>
              <th className="p-4 text-start w-32">التاريخ</th>
              <th className="p-4 text-start">الطالب</th>
              <th className="p-4 text-start">نوع العملية</th>
              <th className="p-4 text-start">التفاصيل</th>
              <th className="p-4 text-end">المبلغ</th>
              <th className="p-4 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="p-4 text-sm font-mono text-slate-600">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-slate-400" />
                    {tx.date}
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-bold">
                      {tx.studentName.charAt(0)}
                    </div>
                    <span className="font-bold text-slate-800 text-sm">{tx.studentName}</span>
                  </div>
                </td>
                <td className="p-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${tx.type === "credit"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        : "bg-amber-50 text-amber-700 border border-amber-100"
                      }`}
                  >
                    {tx.type === "credit" ? (
                      <>
                        <ArrowDownLeft size={14} />
                        إيداع (دفع)
                      </>
                    ) : (
                      <>
                        <ArrowUpRight size={14} />
                        استحقاق (اشتراك)
                      </>
                    )}
                  </span>
                </td>
                <td className="p-4 text-sm text-slate-600">
                  {tx.details}
                </td>
                <td className="p-4 text-end">
                  <span
                    className={`font-mono font-bold text-sm ${tx.type === "credit" ? "text-emerald-600" : "text-amber-600"
                      }`}
                  >
                    {tx.type === "credit" ? "+" : "-"} {tx.amount.toLocaleString()} ج.م
                  </span>
                </td>
                <td className="p-4">
                  {tx.type === "credit" && (
                    <button
                      onClick={() => handleDeletePayment(tx.originalId)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="حذف الدفعة"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  لا توجد معاملات مسجلة حتى الآن
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
