import React, { useMemo, useState } from "react";
import { useStore } from "../../store";
import { useUiStore } from "../../uiStore";
import { Subscription, SubscriptionStatus, SubscriptionWithDetails } from "../../types";
import { getSubscriptionStatus, toISODate, parseISODate, formatWhatsAppUrl } from "../../utils";
import { useNavigate } from "react-router-dom";
import {
  User,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Plus,
  CreditCard,
  RefreshCw,
  History,
  Edit2,
  XCircle,
  MessageCircle,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { SubscriptionModal } from "../subscriptions/SubscriptionModal";
import { PaymentModal } from "../subscriptions/PaymentModal";
import { HistoryModal } from "../subscriptions/HistoryModal";

export const ActiveSubscriptions: React.FC = () => {
  const { subscriptions, students, settings, cancelSubscription } = useStore();
  const { addToast, openConfirm } = useUiStore();
  const navigate = useNavigate();

  // UI State
  const [showAll, setShowAll] = useState(false);

  // Modal States
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [historySub, setHistorySub] = useState<SubscriptionWithDetails | null>(null);
  const [renewDefaults, setRenewDefaults] = useState<{
    studentId: string;
    amount: number;
    startDate: string;
    endDate: string;
  } | null>(null);

  const activeSubs = useMemo(() => {
    return subscriptions
      .map((sub) => {
        const student = students.find((s) => s.id === sub.studentId);
        if (!student) return null;
        const status = getSubscriptionStatus(sub, settings.expiringSoonDays);
        return { ...sub, student, status, remainingAmount: sub.totalAmount - sub.paidAmount };
      })
      .filter((item): item is SubscriptionWithDetails =>
        Boolean(item) && (item!.status === SubscriptionStatus.Active || item!.status === SubscriptionStatus.ExpiringSoon || item!.status === SubscriptionStatus.PendingPayment)
      )
      .sort((a, b) => {
        if (b.remainingAmount !== a.remainingAmount) return b.remainingAmount - a.remainingAmount;
        return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
      });
  }, [subscriptions, students, settings]);

  const displayedSubs = showAll ? activeSubs : activeSubs.slice(0, 6);

  // Handlers
  const openSubModal = (sub?: Subscription) => {
    setEditingSub(sub || null);
    setRenewDefaults(null);
    setIsSubModalOpen(true);
  };

  const openRenewModal = (e: React.MouseEvent, sub: Subscription) => {
    e.stopPropagation();
    const prevEndDate = parseISODate(sub.endDate);
    const newStartDate = new Date(prevEndDate);
    newStartDate.setDate(prevEndDate.getDate() + 1);
    const newEndDate = new Date(newStartDate);
    newEndDate.setMonth(newStartDate.getMonth() + 1);

    setRenewDefaults({
      studentId: sub.studentId,
      amount: sub.totalAmount,
      startDate: toISODate(newStartDate),
      endDate: toISODate(newEndDate),
    });
    setEditingSub(null);
    setIsSubModalOpen(true);
  };

  const handlePay = (e: React.MouseEvent, subId: string) => {
    e.stopPropagation();
    setSelectedSubId(subId);
    setIsPayModalOpen(true);
  };

  const openHistoryModal = (e: React.MouseEvent, sub: SubscriptionWithDetails) => {
    e.stopPropagation();
    setHistorySub(sub);
    setIsHistoryModalOpen(true);
  };

  const handleCancel = (e: React.MouseEvent, subId: string) => {
    e.stopPropagation();
    openConfirm({
      title: "إلغاء الاشتراك",
      message: "هل أنت متأكد من إلغاء هذا الاشتراك؟",
      variant: "danger",
      onConfirm: () => {
        cancelSubscription(subId);
        addToast("تم إلغاء الاشتراك بنجاح", "info");
      },
    });
  };

  const handleReminder = (e: React.MouseEvent, sub: SubscriptionWithDetails) => {
    e.stopPropagation();
    const message = `مرحباً، نود تذكيركم بموعد تجديد اشتراك الطالب (${sub.student.name}) الذي ينتهي في ${sub.endDate}. المبلغ المستحق: ${sub.remainingAmount} ج.م.`;
    const url = formatWhatsAppUrl(sub.student.parentPhone, message);
    if (url) window.open(url, "_blank");
  };

  const closePayModal = () => {
    setIsPayModalOpen(false);
    setSelectedSubId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center px-2">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <CheckCircle2 size={20} className="text-emerald-600" />
          الاشتراكات النشطة
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
            {activeSubs.length} اشتراك
          </span>
          <button
            onClick={() => openSubModal()}
            className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus size={14} strokeWidth={3} />
            اشتراك جديد
          </button>
        </div>
      </div>

      {activeSubs.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="text-slate-800 font-bold mb-1">لا توجد اشتراكات نشطة</h3>
          <p className="text-slate-500 text-sm mb-4">قم بإضافة اشتراكات جديدة للطلاب لمتابعتها هنا</p>
          <button
            onClick={() => openSubModal()}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm inline-flex items-center gap-2"
          >
            <Plus size={18} />
            إضافة اشتراك
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedSubs.map((sub) => (
            <div
              key={sub.id}
              onClick={() => navigate(`/students/${sub.studentId}`)}
              className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className={`absolute top-0 end-0 w-1 h-full ${sub.remainingAmount > 0 ? "bg-amber-400" : "bg-emerald-400"
                }`} />

              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    {sub.student.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-700 transition-colors line-clamp-1">
                      {sub.student.name}
                    </h4>
                    <span className="text-xs text-slate-500 font-medium">
                      {sub.student.grade}
                    </span>
                  </div>
                </div>
                {sub.remainingAmount > 0 && (
                  <span className="bg-amber-50 text-amber-700 text-xs font-bold px-2 py-1 rounded-lg border border-amber-100 flex items-center gap-1 whitespace-nowrap">
                    <AlertCircle size={12} />
                    متبقي {sub.remainingAmount}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 p-2 rounded-xl border border-slate-100 mb-3">
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-slate-400" />
                  <span>ينتهي: <span className="font-mono font-bold text-slate-700">{sub.endDate}</span></span>
                </div>
                <div className="font-mono font-bold text-slate-700">
                  {sub.paidAmount} / {sub.totalAmount} ج.م
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2 pt-1 border-t border-slate-50">
                <button
                  onClick={(e) => handleReminder(e, sub)}
                  className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  title="تذكير واتساب"
                >
                  <MessageCircle size={16} />
                </button>
                {sub.remainingAmount > 0 && (
                  <button
                    onClick={(e) => handlePay(e, sub.id)}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="تسجيل دفعة"
                  >
                    <CreditCard size={16} />
                  </button>
                )}
                <button
                  onClick={(e) => openRenewModal(e, sub)}
                  className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  title="تجديد"
                >
                  <RefreshCw size={16} />
                </button>
                <button
                  onClick={(e) => openHistoryModal(e, sub)}
                  className="p-1.5 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                  title="السجل"
                >
                  <History size={16} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); openSubModal(sub); }}
                  className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                  title="تعديل"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={(e) => handleCancel(e, sub.id)}
                  className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors [LOGICAL_PLACEHOLDER]-auto"
                  title="إلغاء"
                >
                  <XCircle size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeSubs.length > 6 && (
        <div className="text-center">
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-sm text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
          >
            {showAll ? (
              <>
                <ChevronUp size={16} />
                عرض أقل
              </>
            ) : (
              <>
                <ChevronDown size={16} />
                عرض المزيد ({activeSubs.length - 6})
              </>
            )}
          </button>
        </div>
      )}

      {/* Modals */}
      <SubscriptionModal
        isOpen={isSubModalOpen}
        onClose={() => setIsSubModalOpen(false)}
        editingSub={editingSub}
        renewDefaults={renewDefaults}
      />

      <PaymentModal
        isOpen={isPayModalOpen}
        onClose={closePayModal}
        selectedSubId={selectedSubId}
      />

      <HistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        historySub={historySub}
      />
    </div>
  );
};
