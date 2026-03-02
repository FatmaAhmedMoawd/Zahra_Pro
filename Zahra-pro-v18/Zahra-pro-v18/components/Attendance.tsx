import React, { useState, useMemo, useEffect, useRef } from "react";
import { useVirtualizer } from '@tanstack/react-virtual';
import { useNavigate } from "react-router-dom";
import { useStore } from "../store";
import { useUiStore } from "../uiStore";
import {
  AttendanceRecord,
  AttendanceStatus,
  SubscriptionStatus,
  Session,
  Student,
  Subscription,
} from "../types";
import {
  generateId,
  toISODate,
  parseISODate,
  getSubscriptionStatus,
  formatWhatsAppUrl,
  printAttendanceSheet,
} from "../utils";
import {
  Check,
  X,
  AlertCircle,
  Users,
  LayoutGrid,
  CheckSquare,
  MessageCircle,
  BookOpen,
  PenTool,
  Save,
  Printer,
  Copy,
  History,
  ListChecks,
} from "lucide-react";
import { EmptyState } from "./ui/EmptyState";
import { DatePicker } from "./ui/DatePicker";
import { GroupSelector } from "./ui/GroupSelector";
import { GradeSelector } from "./ui/GradeSelector";
import { StudentListItem } from "./ui/StudentListItem";
import { PageHeader } from "./ui/PageHeader";

export const Attendance: React.FC = () => {
  const {
    students,
    groups,
    attendance,
    subscriptions,
    markAttendance,
    markBatchAttendance,
    sessions,
    addSession,
    updateSession,
    settings,
  } = useStore();
  const { addToast, tempState, setTempState } = useUiStore();
  const navigate = useNavigate();

  const parentRef = useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<"daily" | "history">("daily");
  const [selectedDate, setSelectedDate] = useState(toISODate(new Date()));
  const [filterMode, setFilterMode] = useState<"group" | "grade">("group");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [selectedGrade, setSelectedGrade] = useState<string>("all");

  const [sessionTopic, setSessionTopic] = useState("");
  const [sessionHomework, setSessionHomework] = useState("");
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (tempState.targetGroupId) {
      setFilterMode("group");
      setSelectedGroupId(tempState.targetGroupId);
      setTempState({ targetGroupId: undefined });
    }
  }, [tempState, setTempState]);

  useEffect(() => {
    if (filterMode === "group" && selectedGroupId) {
      const existingSession = sessions.find(
        (s) => s.groupId === selectedGroupId && s.date === selectedDate,
      );
      if (existingSession) {
        setCurrentSessionId(existingSession.id);
        setSessionTopic(existingSession.topic);
        setSessionHomework(existingSession.homework || "");
      } else {
        setCurrentSessionId(null);
        setSessionTopic("");
        setSessionHomework("");
      }
    }
  }, [selectedGroupId, selectedDate, sessions, filterMode]);

  const filteredStudents = useMemo(() => {
    if (filterMode === "group") {
      if (!selectedGroupId) return [];
      return students.filter((s: Student) => s.groupId === selectedGroupId);
    } else {
      return students.filter(
        (student: Student) => selectedGrade === "all" || student.grade === (selectedGrade as unknown),
      );
    }
  }, [students, filterMode, selectedGroupId, selectedGrade]);

  const virtualizer = useVirtualizer({
    count: filteredStudents.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 88,
    overscan: 5,
  });

  const dayStats = useMemo(() => {
    const visibleStudentIds = filteredStudents.map((s: Student) => s.id);
    const records = attendance.filter(
      (a: AttendanceRecord) => a.date === selectedDate && visibleStudentIds.includes(a.studentId),
    );
    return {
      present: records.filter((a: AttendanceRecord) => a.status === "present").length,
      absent: records.filter((a: AttendanceRecord) => a.status === "absent").length,
      excused: records.filter((a: AttendanceRecord) => a.status === "excused").length,
      total: filteredStudents.length,
    };
  }, [attendance, selectedDate, filteredStudents]);

  const historyData = useMemo(() => {
    if (viewMode !== "history" || !selectedGroupId) return null;
    const groupAttendanceDates = new Set(
      attendance
        .filter((a: AttendanceRecord) => filteredStudents.some((s: Student) => s.id === a.studentId))
        .map((a: AttendanceRecord) => a.date),
    );
    const groupSessionDates = new Set(
      sessions.filter((s: Session) => s.groupId === selectedGroupId).map((s: Session) => s.date),
    );

    // AUDIT FIX: Use localeCompare for ISO date strings instead of Date object parsing.
    // This prevents timezone anomalies and improves sort performance.
    const allDates = Array.from(
      new Set([...groupAttendanceDates, ...groupSessionDates]),
    )
      .sort((a: string, b: string) => b.localeCompare(a))
      .slice(0, 5);
    return { dates: allDates };
  }, [viewMode, selectedGroupId, attendance, sessions, filteredStudents]);

  const contextMap = useMemo(() => {
    const map = new Map<
      string,
      { status: SubscriptionStatus | "none"; sub?: Subscription; totalAbsences: number }
    >();
    const subsByStudent = new Map<string, Subscription[]>();
    subscriptions.forEach((sub: Subscription) => {
      const current = subsByStudent.get(sub.studentId) || [];
      current.push(sub);
      subsByStudent.set(sub.studentId, current);
    });
    const absencesByStudent = new Map<string, number>();
    attendance.forEach((a: AttendanceRecord) => {
      if (a.status === "absent") {
        absencesByStudent.set(a.studentId, (absencesByStudent.get(a.studentId) || 0) + 1);
      }
    });

    students.forEach((student: Student) => {
      const studentSubs = subsByStudent.get(student.id) || [];
      const totalAbsences = absencesByStudent.get(student.id) || 0;
      let status: SubscriptionStatus | "none" = "none";
      let currentSub: Subscription | undefined = undefined;
      if (studentSubs.length > 0) {
        // AUDIT NOTE: ISO Dates allow safe string comparison
        studentSubs.sort((a: Subscription, b: Subscription) => b.endDate.localeCompare(a.endDate));
        currentSub = studentSubs[0];
        status = getSubscriptionStatus(currentSub, settings.expiringSoonDays);
      }
      map.set(student.id, { status, sub: currentSub, totalAbsences });
    });
    return map;
  }, [students, subscriptions, attendance, settings]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    markAttendance({ id: generateId(), studentId, date: selectedDate, status });
  };

  const handleMarkAllPresent = () => {
    if (filterMode !== "group" || !selectedGroupId) {
      addToast("لا يمكن التحضير الجماعي إلا داخل مجموعة محددة", "error");
      return;
    }
    if (filteredStudents.length === 0) return;
    const existingRecordStudentIds = new Set(
      attendance.filter((a: AttendanceRecord) => a.date === selectedDate).map((a: AttendanceRecord) => a.studentId),
    );
    const recordsToCreate: AttendanceRecord[] = filteredStudents
      .filter((student: Student) => !existingRecordStudentIds.has(student.id))
      .map((student: Student) => ({
        id: generateId(),
        studentId: student.id,
        date: selectedDate,
        status: "present",
      }));
    if (recordsToCreate.length === 0) {
      addToast("تم تسجيل حضور جميع الطلاب مسبقاً", "info");
      return;
    }
    markBatchAttendance(recordsToCreate);
    addToast(`تم تحضير ${recordsToCreate.length} طالب جديد`, "success");
  };

  const saveSessionDetails = () => {
    if (!selectedGroupId || !sessionTopic.trim()) {
      addToast("يرجى إدخال عنوان الدرس", "warning");
      return;
    }
    const sessionData: Session = {
      id: currentSessionId || generateId(),
      groupId: selectedGroupId,
      date: selectedDate,
      topic: sessionTopic,
      homework: sessionHomework,
    };
    if (currentSessionId) {
      updateSession(sessionData);
      addToast("تم تحديث تفاصيل الحصة", "success");
    } else {
      addSession(sessionData);
      setCurrentSessionId(sessionData.id);
      addToast("تم حفظ تفاصيل الحصة", "success");
    }
  };

  const getStudentStatus = (studentId: string): AttendanceStatus | null => {
    const record = attendance.find(
      (a: AttendanceRecord) => a.studentId === studentId && a.date === selectedDate,
    );
    return record ? record.status : null;
  };

  const getHistoricalStatus = (
    studentId: string,
    date: string,
  ): AttendanceStatus | null => {
    const record = attendance.find(
      (a: AttendanceRecord) => a.studentId === studentId && a.date === date,
    );
    return record ? record.status : null;
  };

  const sendAbsentNotification = (student: Student) => {
    const url = formatWhatsAppUrl(
      student.parentPhone,
      `مرحباً، نفيدكم علماً بأن الطالب (${student.name}) تغيب عن حصة ${student.subject} اليوم (${selectedDate}). يرجى المتابعة.`,
    );
    if (url) {
      window.open(url, "_blank");
    }
  };

  const handlePrintSheet = () => {
    const group = groups.find((g) => g.id === selectedGroupId);
    if (!group || filteredStudents.length === 0) {
      addToast("يرجى اختيار مجموعة تحتوي على طلاب", "warning");
      return;
    }
    const success = printAttendanceSheet(group, filteredStudents, settings.appName);
    if (!success) addToast("يرجى السماح للنوافذ المنبثقة", "error");
  };

  const handleCopySummary = () => {
    const group = groups.find((g) => g.id === selectedGroupId);
    if (!group || !sessionTopic) {
      addToast("يرجى اختيار مجموعة وتسجيل عنوان الدرس", "warning");
      return;
    }
    const summary = `📚 *ملخص الحصة - ${group.name}*\n📅 التاريخ: ${selectedDate}\n\n📌 *موضوع الدرس:*\n${sessionTopic}\n\n📝 *الواجب:*\n${sessionHomework || "لا يوجد واجب"}\n\nبالتوفيق للجميع!`;
    navigator.clipboard
      .writeText(summary)
      .then(() => {
        addToast("تم نسخ ملخص الحصة للحافظة", "success");
      })
      .catch(() => {
        addToast("فشل النسخ", "error");
      });
  };

  const actions = (
    <>
      {filteredStudents.length > 0 &&
        viewMode === "daily" &&
        filterMode === "group" &&
        selectedGroupId && (
          <button
            onClick={handleMarkAllPresent}
            className="bg-emerald-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-900/20 active:scale-95 font-bold text-sm min-h-[48px] w-full md:w-auto"
          >
            <CheckSquare size={20} />
            تحضير الباقي
          </button>
        )}
    </>
  );

  return (
    <div className="space-y-6 min-w-0 overflow-x-hidden">
      <PageHeader
        title="سجل الحضور والدروس"
        description="تسجيل الحضور اليومي ومتابعة الدروس"
        actions={actions}
      />

      <div className="bg-white p-3 sm:p-5 rounded-3xl shadow-sm border border-slate-200 space-y-4 sm:space-y-5 min-w-0 overflow-hidden">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="flex bg-slate-100/80 p-1 sm:p-1.5 rounded-2xl w-full md:w-auto self-start">
            <button
              onClick={() => setViewMode("daily")}
              className={`flex-1 md:w-36 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap ${viewMode === "daily" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <ListChecks size={16} className="sm:w-[18px] sm:h-[18px] shrink-0" strokeWidth={2} /> تسجيل يومي
            </button>
            <button
              onClick={() => {
                if (!selectedGroupId) {
                  addToast("يرجى اختيار مجموعة أولاً لعرض الأرشيف", "info");
                  setFilterMode("group");
                }
                setViewMode("history");
              }}
              className={`flex-1 md:w-36 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap ${viewMode === "history" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <History size={16} className="sm:w-[18px] sm:h-[18px] shrink-0" strokeWidth={2} /> <span className="sm:hidden">الأرشيف</span><span className="hidden sm:inline">أرشيف المجموعة</span>
            </button>
          </div>

          {viewMode === "daily" && (
            <DatePicker
              value={selectedDate}
              onChange={setSelectedDate}
              className="w-full md:w-auto"
            />
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          {viewMode === "daily" && (
            <div className="flex bg-slate-100/80 p-1 sm:p-1.5 rounded-2xl w-full md:w-auto shrink-0">
              <button
                onClick={() => setFilterMode("group")}
                className={`flex-1 md:w-28 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap ${filterMode === "group" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                <Users size={16} strokeWidth={2} className="shrink-0" /> مجموعات
              </button>
              <button
                onClick={() => setFilterMode("grade")}
                className={`flex-1 md:w-28 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap ${filterMode === "grade" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                <LayoutGrid size={16} strokeWidth={2} className="shrink-0" /> صفوف
              </button>
            </div>
          )}

          <div className="w-full min-w-0 overflow-hidden">
            {filterMode === "group" ? (
              <div className="flex gap-2 sm:gap-3">
                <GroupSelector
                  value={selectedGroupId}
                  onValueChange={(val: string) => {
                    setSelectedGroupId(val);
                    setFilterMode("group");
                  }}
                  className="flex-1 min-w-0"
                />
                {selectedGroupId && (
                  <button
                    onClick={handlePrintSheet}
                    className="bg-white text-slate-700 border border-slate-200 px-3 sm:px-4 py-2 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-50 hover:text-blue-600 transition-all font-bold text-sm shadow-sm shrink-0"
                    title="طباعة كشف غياب فارغ"
                  >
                    <Printer size={18} strokeWidth={2} />{" "}
                    <span className="hidden md:inline">كشف ورقي</span>
                  </button>
                )}
              </div>
            ) : (
              <GradeSelector
                value={selectedGrade}
                onValueChange={setSelectedGrade}
                includeAllOption={true}
              />
            )}
          </div>
        </div>
      </div>

      {viewMode === "daily" && filterMode === "group" && selectedGroupId && (
        <div className="bg-gradient-to-br from-indigo-50/50 to-blue-50/50 p-4 sm:p-6 rounded-3xl border border-blue-100/50 animate-in fade-in slide-in-from-top-2">
          <div className="flex flex-col md:flex-row gap-4 sm:gap-5 items-end">
            <div className="flex-1 w-full space-y-2">
              <label htmlFor="sessionTopic" className="text-xs sm:text-sm font-bold text-indigo-900 flex items-center gap-2">
                <BookOpen size={16} strokeWidth={2} className="shrink-0" /> عنوان الدرس / الموضوع
              </label>
              <input
                id="sessionTopic"
                type="text"
                placeholder="مثال: قانون نيوتن الثاني - حل تمارين"
                className="w-full p-3 sm:p-3.5 rounded-xl border border-blue-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none font-bold text-slate-800 placeholder-slate-400 transition-all bg-white text-sm"
                value={sessionTopic}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSessionTopic(e.target.value)}
              />
            </div>
            <div className="flex-1 w-full space-y-2">
              <label htmlFor="sessionHomework" className="text-xs sm:text-sm font-bold text-indigo-900 flex items-center gap-2">
                <PenTool size={16} strokeWidth={2} className="shrink-0" /> الواجب المنزلي
              </label>
              <input
                id="sessionHomework"
                type="text"
                placeholder="مثال: صفحة 45 (1-5)"
                className="w-full p-3 sm:p-3.5 rounded-xl border border-blue-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none font-medium text-slate-800 placeholder-slate-400 transition-all bg-white text-sm"
                value={sessionHomework}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSessionHomework(e.target.value)}
              />
            </div>
            <div className="flex gap-2 sm:gap-3 w-full md:w-auto">
              <button
                onClick={handleCopySummary}
                className="flex-1 md:flex-none p-3 sm:p-3.5 bg-white text-indigo-600 border border-indigo-200 rounded-xl font-bold hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 shadow-sm text-sm"
                title="نسخ ملخص الحصة لإرساله على واتساب"
              >
                <Copy size={18} strokeWidth={2} className="shrink-0" />
                <span className="md:hidden">نسخ</span>
              </button>
              <button
                onClick={saveSessionDetails}
                className="flex-[2] md:flex-none p-3 sm:p-3.5 bg-indigo-600 text-white rounded-xl font-bold shadow-md hover:shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95 text-sm"
              >
                <Save size={18} strokeWidth={2} className="shrink-0" />
                {currentSessionId ? "تحديث" : "حفظ"}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewMode === "daily" && (
        <div className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3 md:gap-4">
          <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
            <span className="text-emerald-600 font-bold text-xl md:text-3xl">
              {dayStats.present}
            </span>
            <span className="text-emerald-800 text-xs font-bold mt-1.5">
              حضور
            </span>
          </div>
          <div className="bg-red-50/50 border border-red-100 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
            <span className="text-red-600 font-bold text-xl md:text-3xl">
              {dayStats.absent}
            </span>
            <span className="text-red-800 text-xs font-bold mt-1.5">غياب</span>
          </div>
          <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
            <span className="text-amber-600 font-bold text-xl md:text-3xl">
              {dayStats.excused}
            </span>
            <span className="text-amber-800 text-xs font-bold mt-1.5">عذر</span>
          </div>
          <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
            <span className="text-blue-600 font-bold text-xl md:text-3xl">
              {dayStats.total}
            </span>
            <span className="text-blue-800 text-xs font-bold mt-1.5">
              الإجمالي
            </span>
          </div>
        </div>
      )}

      {viewMode === "daily" && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          {filteredStudents.length > 0 ? (
            <div
              ref={parentRef}
              className="divide-y divide-gray-100 overflow-y-auto max-h-[60vh] md:max-h-[70vh] min-h-[300px]"
            >
              <div
                style={{
                  height: `${virtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {virtualizer.getVirtualItems().map((virtualItem) => {
                  const student = filteredStudents[virtualItem.index];
                  const currentStatus = getStudentStatus(student.id);
                  const context = contextMap.get(student.id) || {
                    status: "none",
                    totalAbsences: 0,
                  };

                  return (
                    <div
                      key={virtualItem.key}
                      data-index={virtualItem.index}
                      ref={virtualizer.measureElement}
                      style={{
                        position: 'absolute',
                        top: 0,
                        insetInlineStart: 0,
                        width: '100%',
                        transform: `translateY(${virtualItem.start}px)`,
                      }}
                    >
                      <StudentListItem
                        student={student}
                        status={context.status}
                        totalAbsences={context.totalAbsences}
                        riskAbsenceThreshold={settings.riskAbsenceThreshold}
                        onClick={() => { void navigate(`/students/${student.id}`); }}
                        actions={
                          <>
                            {currentStatus === "absent" && (
                              <button
                                onClick={() => sendAbsentNotification(student)}
                                aria-label="إرسال إشعار غياب"
                                className="p-3 min-h-[44px] min-w-[44px] flex items-center justify-center bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-colors focus-visible:ring-2 focus-visible:ring-green-500 outline-none"
                                title="إرسال إشعار غياب لولي الأمر"
                              >
                                <MessageCircle size={20} />
                              </button>
                            )}
                            <div className="flex items-center bg-gray-100 p-1 rounded-xl flex-1 sm:flex-none">
                              <button
                                onClick={() =>
                                  handleStatusChange(student.id, "present")
                                }
                                aria-label="تسجيل حضور"
                                className={`flex-1 sm:flex-none flex min-h-[44px] items-center justify-center gap-1 px-4 py-2 rounded-lg text-sm font-bold transition-all focus-visible:ring-2 focus-visible:ring-emerald-500 outline-none ${currentStatus === "present" ? "bg-white text-emerald-700 shadow-sm" : "text-gray-700 hover:text-gray-900"}`}
                              >
                                <Check size={16} />
                                <span className="hidden sm:inline">حضور</span>
                              </button>
                              <button
                                onClick={() =>
                                  handleStatusChange(student.id, "excused")
                                }
                                aria-label="تسجيل عذر"
                                className={`flex-1 sm:flex-none flex min-h-[44px] items-center justify-center gap-1 px-4 py-2 rounded-lg text-sm font-bold transition-all focus-visible:ring-2 focus-visible:ring-amber-500 outline-none ${currentStatus === "excused" ? "bg-white text-amber-700 shadow-sm" : "text-gray-700 hover:text-gray-900"}`}
                              >
                                <AlertCircle size={16} />
                                <span className="hidden sm:inline">عذر</span>
                              </button>
                              <button
                                onClick={() =>
                                  handleStatusChange(student.id, "absent")
                                }
                                aria-label="تسجيل غياب"
                                className={`flex-1 sm:flex-none flex min-h-[44px] items-center justify-center gap-1 px-4 py-2 rounded-lg text-sm font-bold transition-all focus-visible:ring-2 focus-visible:ring-red-500 outline-none ${currentStatus === "absent" ? "bg-white text-red-700 shadow-sm" : "text-gray-700 hover:text-gray-900"}`}
                              >
                                <X size={16} />
                                <span className="hidden sm:inline">غياب</span>
                              </button>
                            </div>
                          </>
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Users}
              message={
                filterMode === "group" && !selectedGroupId
                  ? "يرجى اختيار مجموعة لعرض الطلاب"
                  : "لا يوجد طلاب مطابقين للاختيار الحالي"
              }
            />
          )}
        </div>
      )
      }

      {
        viewMode === "history" && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden animate-in fade-in">
            {!selectedGroupId ? (
              <EmptyState
                icon={Users}
                message="يرجى اختيار مجموعة لعرض الأرشيف"
              />
            ) : !historyData || historyData.dates.length === 0 ? (
              <EmptyState
                icon={History}
                message="لا توجد سجلات حضور سابقة لهذه المجموعة"
              />
            ) : (
              <div className="overflow-x-auto">
                <p className="text-xs text-slate-400 font-medium px-4 py-2 md:hidden flex items-center gap-1.5">
                  <span>←</span> مرر لعرض المزيد <span>→</span>
                </p>
                <table className="w-full text-end">
                  <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-200 text-xs">
                    <tr>
                      <th className="p-4 w-1/4 min-w-[150px]">الطالب</th>
                      {historyData.dates.map((date) => {
                        const session = sessions.find(
                          (s) => s.groupId === selectedGroupId && s.date === date,
                        );
                        return (
                          <th key={date} className="p-4 text-center min-w-[80px]">
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-gray-900">
                                {parseISODate(date).toLocaleDateString("ar-EG", {
                                  month: "numeric",
                                  day: "numeric",
                                })}
                              </span>
                              {session && (
                                <span
                                  className="text-[10px] text-blue-700 bg-blue-50 px-1.5 rounded"
                                  title={session.topic}
                                >
                                  درس
                                </span>
                              )}
                            </div>
                          </th>
                        );
                      })}
                      <th className="p-4 w-[100px] text-center">نسبة الحضور</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredStudents.map((student: Student) => {
                      let presentCount = 0;
                      let absentCount = 0;
                      historyData.dates.forEach((d: string) => {
                        const status = getHistoricalStatus(student.id, d);
                        if (status) {
                          if (status === "present") presentCount++;
                          if (status === "absent") absentCount++;
                        }
                      });
                      const totalRelevant = presentCount + absentCount;
                      const percentage =
                        totalRelevant > 0
                          ? Math.round((presentCount / totalRelevant) * 100)
                          : 0;

                      return (
                        <tr
                          key={student.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="p-4 font-bold text-gray-900 text-sm">
                            {student.name}
                          </td>
                          {historyData.dates.map((date) => {
                            const status = getHistoricalStatus(student.id, date);
                            return (
                              <td key={date} className="p-4 text-center">
                                <div className="flex justify-center">
                                  {status === "present" && (
                                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                                      <Check size={14} />
                                    </div>
                                  )}
                                  {status === "absent" && (
                                    <div className="w-6 h-6 rounded-full bg-red-100 text-red-700 flex items-center justify-center">
                                      <X size={14} />
                                    </div>
                                  )}
                                  {status === "excused" && (
                                    <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center">
                                      <AlertCircle size={14} />
                                    </div>
                                  )}
                                  {!status && (
                                    <div
                                      className="w-2 h-2 rounded-full bg-gray-200"
                                      title="لم يسجل"
                                    ></div>
                                  )}
                                </div>
                              </td>
                            );
                          })}
                          <td className="p-4 text-center">
                            {totalRelevant > 0 ? (
                              <span
                                className={`text-xs font-bold px-2 py-1 rounded-full ${percentage < 50 ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"}`}
                              >
                                {percentage}%
                              </span>
                            ) : (
                              <span className="text-xs text-gray-500 font-medium">
                                -
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )
      }
    </div >
  );
};
