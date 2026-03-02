import React, { useState, useMemo } from "react";
import { useStore } from "../../store";
import { useUiStore } from "../../uiStore";
import { SubscriptionWithDetails } from "../../types";
import { printReceipt } from "../../utils";
import { Banknote } from "lucide-react";
import { Modal } from "../ui/Modal";
import { PaymentListItem } from "../ui/PaymentListItem";
import { EmptyState } from "../ui/EmptyState";

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  historySub: SubscriptionWithDetails | null;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  historySub,
}) => {
  const { payments, deletePayment, subscriptions, settings } = useStore();
  const { addToast, openConfirm } = useUiStore();
  const [historyTab, setHistoryTab] = useState<"logs" | "payments">("payments");

  const liveHistorySub = useMemo(() => {
    if (!historySub) return null;
    // Find the subscription in the store to get the latest logs
    const currentSub = subscriptions.find((s) => s.id === historySub.id);
    if (!currentSub) return historySub;

    // Merge the store subscription with the student details from historySub
    return {
      ...currentSub,
      student: historySub.student,
      status: historySub.status, // Status might be stale but logs are what we care about here
      remainingAmount: currentSub.totalAmount - currentSub.paidAmount,
    } as SubscriptionWithDetails;
  }, [historySub, subscriptions]);

  const currentHistoryPayments = useMemo(() => {
    if (!liveHistorySub) return [];
    return payments
      .filter((p) => p.subscriptionId === liveHistorySub.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [liveHistorySub, payments]);

  const handleDeletePayment = (paymentId: string) => {
    openConfirm({
      title: "حذف دفعة مالية",
      message:
        "هل أنت متأكد من حذف هذه الدفعة؟ سيتم خصم المبلغ من الرصيد المدفوع للطالب.",
      variant: "danger",
      onConfirm: () => {
        deletePayment(paymentId);
        addToast("تم حذف الدفعة وتصحيح الرصيد", "success");
      },
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="سجل الاشتراك" size="lg">
      {liveHistorySub && (
        <>
          <div className="flex bg-slate-100/80 p-1.5 rounded-2xl mb-6">
            <button
              onClick={() => setHistoryTab("payments")}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${historyTab === "payments" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              المدفوعات
            </button>
            <button
              onClick={() => setHistoryTab("logs")}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${historyTab === "logs" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              السجلات
            </button>
          </div>

          {historyTab === "payments" ? (
            <div className="space-y-3">
              {currentHistoryPayments.length > 0 ? (
                currentHistoryPayments.map((pay) => (
                  <PaymentListItem
                    key={pay.id}
                    payment={pay}
                    onDelete={handleDeletePayment}
                    onPrint={(p) =>
                      printReceipt(p, liveHistorySub.student, liveHistorySub, settings.appName)
                    }
                    showActions={true}
                  />
                ))
              ) : (
                <EmptyState icon={Banknote} message="لا توجد مدفوعات مسجلة" />
              )}
            </div>
          ) : (
            <div className="space-y-4 relative before:absolute before:start-[19px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
              {(liveHistorySub.logs || [])
                .slice()
                .reverse()
                .map((log) => (
                  <div key={log.id} className="relative ps-8">
                    <div
                      className={`absolute start-4 top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white ${log.action === "create" ? "bg-blue-500" : log.action === "payment" ? "bg-emerald-500" : log.action === "cancel" ? "bg-red-500" : log.action === "update" ? "bg-amber-500" : "bg-purple-500"}`}
                    ></div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                      <p
                        className="text-xs text-slate-500 font-mono mb-1.5"
                        dir="ltr"
                      >
                        {new Date(log.date).toLocaleString("ar-EG")}
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        {log.details}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </>
      )}
    </Modal>
  );
};
