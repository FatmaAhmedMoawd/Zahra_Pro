import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../store";
import { useUiStore } from "../uiStore";
import {
  Subscription,
  SubscriptionStatus,
  SubscriptionWithDetails,
} from "../types";
import {
  toISODate,
  parseISODate,
  getSubscriptionStatus,
  normalizeText,
  formatWhatsAppUrl,
} from "../utils";
import {
  Plus,
  CreditCard,
  FileText,
  Edit2,
  History,
  RefreshCw,
  MessageCircle,
  Trash2,
  XCircle,
} from "lucide-react";
import { StatusBadge } from "./ui/StatusBadge";
import { EmptyState } from "./ui/EmptyState";
import { SearchInput } from "./ui/SearchInput";
import { GroupSelector } from "./ui/GroupSelector";

// Sub-components extracted to /components/subscriptions/ to improve maintainability
// PREVENTIVE COMMENT: When modifying these components, ensure you update the types in the respective files.
// Do not inline these components back into this file to avoid bloating.
import { MobileSubscriptionCard } from "./subscriptions/MobileSubscriptionCard";
import { SubscriptionModal } from "./subscriptions/SubscriptionModal";
import { PaymentModal } from "./subscriptions/PaymentModal";
import { HistoryModal } from "./subscriptions/HistoryModal";

export const Subscriptions: React.FC = () => {
  const {
    students,
    subscriptions,
    cancelSubscription,
    deleteSubscription,
    settings,
  } = useStore();
  const { addToast, openConfirm, tempState, setTempState } = useUiStore();
  const navigate = useNavigate();
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [historySub, setHistorySub] = useState<SubscriptionWithDetails | null>(
    null,
  );
  const [renewDefaults, setRenewDefaults] = useState<{
    studentId: string;
    amount: number;
    startDate: string;
    endDate: string;
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");



  const closePayModal = () => {
    setIsPayModalOpen(false);
    setSelectedSubId(null);
  };

  const enrichedSubscriptions = useMemo(() => {
    const list = subscriptions
      .map((sub) => {
        const student = students.find((s) => s.id === sub.studentId);
        if (!student) return null;
        return {
          ...sub,
          student,
          status: getSubscriptionStatus(sub, settings.expiringSoonDays),
          remainingAmount: sub.totalAmount - sub.paidAmount,
        };
      })
      .filter((item): item is SubscriptionWithDetails => Boolean(item));

    list.sort((a, b) => {
      const priority = {
        [SubscriptionStatus.ExpiringSoon]: 1,
        [SubscriptionStatus.PendingPayment]: 2,
        [SubscriptionStatus.Active]: 3,
        [SubscriptionStatus.Expired]: 4,
        [SubscriptionStatus.Cancelled]: 5,
      };
      return priority[a.status] - priority[b.status];
    });
    return list;
  }, [students, subscriptions, settings]);

  const filteredSubscriptions = useMemo(() => {
    const term = normalizeText(searchTerm);
    return enrichedSubscriptions.filter((sub) => {
      // PREVENTIVE COMMENT: Ensure search matches against normalized text to handle Arabic characters correctly.
      const matchesSearch =
        normalizeText(sub.student.name).includes(term) ||
        sub.student.phone.includes(term);
      // PREVENTIVE COMMENT: The 'all' option must bypass the group filter to show all records.
      const matchesGroup =
        selectedGroupId === "all" || sub.student.groupId === selectedGroupId;
      return matchesSearch && matchesGroup;
    });
  }, [enrichedSubscriptions, searchTerm, selectedGroupId]);

  const openSubModal = (sub?: Subscription) => {
    setEditingSub(sub || null);
    setRenewDefaults(null);
    setIsSubModalOpen(true);
  };

  useEffect(() => {
    if (tempState.action === "create") {
      openSubModal();
      setTempState({ action: undefined });
    }
  }, [tempState, setTempState]);

  const openRenewModal = (sub: Subscription) => {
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

  const openHistoryModal = (sub: SubscriptionWithDetails) => {
    setHistorySub(sub);
    setIsHistoryModalOpen(true);
  };

  const handleCancel = (subId: string) => {
    openConfirm({
      title: "إلغاء الاشتراك",
      message:
        "هل أنت متأكد من إلغاء هذا الاشتراك؟ سيتوقف النظام عن إرسال تنبيهات له.",
      variant: "danger",
      onConfirm: () => {
        cancelSubscription(subId);
        addToast("تم إلغاء الاشتراك بنجاح", "info");
      },
    });
  };

  const handleDelete = (subId: string) => {
    openConfirm({
      title: "حذف الاشتراك نهائياً",
      message:
        "تحذير: سيتم حذف هذا الاشتراك وجميع المدفوعات المتعلقة به نهائياً.",
      variant: "danger",
      onConfirm: () => {
        deleteSubscription(subId);
        addToast("تم حذف الاشتراك وسجلاته بنجاح", "success");
      },
    });
  };

  const handlePay = (subId: string) => {
    setSelectedSubId(subId);
    setIsPayModalOpen(true);
  };

  const handleReminder = (sub: SubscriptionWithDetails) => {
    const message = `مرحباً، نود تذكيركم بموعد تجديد اشتراك الطالب (${sub.student.name}) الذي ينتهي في ${sub.endDate}. المبلغ المستحق: ${sub.remainingAmount} ج.م.`;
    const url = formatWhatsAppUrl(sub.student.parentPhone, message);
    if (url) window.open(url, "_blank");
  };

  const actions = (
    <button
      onClick={() => openSubModal()}
      className="w-full md:w-auto bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-md hover:shadow-lg active:scale-95 font-bold text-sm min-h-[48px]"
    >
      <Plus size={20} strokeWidth={2} />
      اشتراك جديد
    </button>
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      {/* PREVENTIVE COMMENT: Always use flex-col on mobile and sm:flex-row to prevent title/action overlap. */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="text-xl font-bold text-slate-800">سجل الاشتراكات</h2>
        {actions}
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <SearchInput
            placeholder="بحث باسم الطالب أو رقم الهاتف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full md:w-64 shrink-0">
          {/* PREVENTIVE COMMENT: includeAllOption={true} is required to allow users to clear the group filter */}
          <GroupSelector
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            includeAllOption={true}
            required
          />
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden bg-white rounded-3xl shadow-sm border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full text-start">
            <thead className="bg-slate-50/80 text-slate-700 font-bold text-sm border-b border-slate-200">
              <tr>
                <th className="p-5 w-1/4">الطالب</th>
                <th className="p-5">الفترة</th>
                <th className="p-5">الحالة</th>
                <th className="p-5">الماليات</th>
                <th className="p-5 w-[220px]">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSubscriptions.map((sub) => (
                <tr
                  key={sub.id}
                  className="hover:bg-slate-50/50 transition-colors group"
                >
                  <td className="p-5">
                    <div
                      className={`font-bold text-lg cursor-pointer hover:text-blue-600 transition-colors ${sub.status === SubscriptionStatus.Cancelled ? "text-slate-400 line-through" : "text-slate-900"}`}
                      onClick={() => navigate(`/students/${sub.studentId}`)}
                    >
                      {sub.student.name}
                    </div>
                    <div className="text-xs font-bold text-slate-600 bg-slate-100 inline-block px-2.5 py-1 rounded-lg mt-1.5 border border-slate-200/60">
                      {sub.student.grade}
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="flex flex-col gap-1.5 text-sm text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-6 text-slate-500 text-xs font-bold">
                          من:
                        </span>{" "}
                        <span className="font-mono text-slate-700 font-bold">
                          {sub.startDate}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-6 text-slate-500 text-xs font-bold">
                          إلى:
                        </span>{" "}
                        <span className="font-mono text-slate-700 font-bold">
                          {sub.endDate}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="p-5">
                    <StatusBadge status={sub.status} />
                  </td>
                  <td className="p-5">
                    <div className="space-y-2">
                      <div className="text-sm text-slate-600 flex justify-between w-32 items-center">
                        <span className="font-bold text-slate-500 text-xs">
                          الإجمالي:
                        </span>{" "}
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                          {sub.totalAmount}
                        </span>
                      </div>
                      <div
                        className={`text-sm font-bold flex justify-between w-32 items-center ${sub.remainingAmount > 0 ? "text-red-600" : "text-emerald-600"}`}
                      >
                        <span className="text-slate-500 font-bold text-xs">
                          المتبقي:
                        </span>{" "}
                        <span
                          className={`font-mono px-2 py-0.5 rounded-md ${sub.remainingAmount > 0 ? "bg-red-50" : "bg-emerald-50"}`}
                        >
                          {sub.remainingAmount}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="flex gap-2 opacity-80 group-hover:opacity-100 transition-opacity flex-wrap">
                      {/* Actions */}
                      <button
                        onClick={() => handleReminder(sub)}
                        aria-label="تذكير"
                        className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm focus:ring-2 focus:ring-emerald-500"
                        title="تذكير"
                      >
                        <MessageCircle size={18} strokeWidth={2} />
                      </button>
                      {sub.remainingAmount > 0 && sub.isActive && (
                        <button
                          onClick={() => handlePay(sub.id)}
                          aria-label="تسجيل دفعة"
                          className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm focus:ring-2 focus:ring-blue-500"
                          title="تسجيل دفعة"
                        >
                          <CreditCard size={18} strokeWidth={2} />
                        </button>
                      )}
                      {(sub.status === SubscriptionStatus.Expired ||
                        sub.status === SubscriptionStatus.ExpiringSoon ||
                        sub.status === SubscriptionStatus.Cancelled) && (
                          <button
                            onClick={() => openRenewModal(sub)}
                            aria-label="تجديد الاشتراك"
                            className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm focus:ring-2 focus:ring-emerald-500"
                            title="تجديد الاشتراك"
                          >
                            <RefreshCw size={18} strokeWidth={2} />
                          </button>
                        )}
                      <button
                        onClick={() => openHistoryModal(sub)}
                        aria-label="المدفوعات والسجلات"
                        className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-violet-50 text-violet-600 rounded-xl hover:bg-violet-600 hover:text-white transition-all shadow-sm focus:ring-2 focus:ring-violet-500"
                        title="المدفوعات والسجلات"
                      >
                        <History size={18} strokeWidth={2} />
                      </button>
                      <button
                        onClick={() => openSubModal(sub)}
                        aria-label="تعديل الاشتراك"
                        className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 hover:text-slate-800 transition-all focus:ring-2 focus:ring-slate-400"
                        title="تعديل الاشتراك"
                      >
                        <Edit2 size={18} strokeWidth={2} />
                      </button>
                      {sub.isActive ? (
                        <button
                          onClick={() => handleCancel(sub.id)}
                          aria-label="إلغاء (تعطيل)"
                          className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-amber-50 text-amber-700 rounded-xl hover:bg-amber-100 hover:text-amber-800 transition-all focus:ring-2 focus:ring-amber-400"
                          title="إلغاء (تعطيل)"
                        >
                          <XCircle size={18} strokeWidth={2} />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleDelete(sub.id)}
                          aria-label="حذف نهائي"
                          className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-red-50 text-red-600 rounded-xl hover:bg-red-100 hover:text-red-700 transition-all focus:ring-2 focus:ring-red-400"
                          title="حذف نهائي"
                        >
                          <Trash2 size={18} strokeWidth={2} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards List */}
      <div className="md:hidden space-y-4 pb-20">
        {filteredSubscriptions.map((sub) => (
          <MobileSubscriptionCard
            key={sub.id}
            sub={sub}
            onReminder={handleReminder}
            onPay={handlePay}
            onHistory={openHistoryModal}
            onRenew={openRenewModal}
            onEdit={openSubModal}
            onOpenProfile={(id) => navigate(`/students/${id}`)}
          />
        ))}
        {filteredSubscriptions.length === 0 && (
          <EmptyState icon={FileText} message="لا توجد اشتراكات" />
        )}
      </div>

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
