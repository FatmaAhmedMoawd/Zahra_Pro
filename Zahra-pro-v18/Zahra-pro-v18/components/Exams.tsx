import React, { useState, useMemo, useEffect } from "react";
import { useStore } from "../store";
import { useUiStore } from "../uiStore";
import {
  generateId,
  toISODate,
  printExamGradesheet,
  normalizeText,
} from "../utils";
import { Exam, ExamResult, GradeLevel, Subject } from "../types";
import {
  ScrollText,
  Plus,
  Calculator,
  Calendar,
  Users,
  Edit2,
  Trash2,
  Printer,
} from "lucide-react";
import { Modal } from "./ui/Modal";
import { EmptyState } from "./ui/EmptyState";
import { SearchInput } from "./ui/SearchInput";
import { GroupSelector } from "./ui/GroupSelector";
import { GradingModal } from "./exams/GradingModal";
import { PageHeader } from "./ui/PageHeader";

export const Exams: React.FC = () => {
  const {
    exams,
    groups,
    students,
    examResults,
    settings,
    addExam,
    updateExam,
    deleteExam,
    batchAddExamResults,
    deleteExamResult,
  } = useStore();
  const { addToast, openConfirm, tempState, setTempState } = useUiStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGradingOpen, setIsGradingOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [activeExamForGrading, setActiveExamForGrading] = useState<Exam | null>(
    null,
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");

  useEffect(() => {
    if (tempState.action === "create") {
      setEditingExam(null);
      setIsModalOpen(true);
      setTempState({ action: undefined });
    }
  }, [tempState, setTempState]);

  const filteredExams = useMemo(() => {
    const term = normalizeText(searchTerm);
    return exams
      .filter((e) => {
        // PREVENTIVE COMMENT: Ensure search matches against normalized text to handle Arabic characters correctly.
        const matchesSearch = normalizeText(e.title).includes(term);
        // PREVENTIVE COMMENT: The 'all' option must bypass the group filter to show all records.
        const matchesGroup =
          selectedGroupId === "all" || e.groupId === selectedGroupId;
        return matchesSearch && matchesGroup;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [exams, searchTerm, selectedGroupId]);

  const stats = useMemo(() => {
    const totalExams = exams.length;
    const totalResults = examResults.length;
    let avgScore = 0;
    const examMap = new Map<string, Exam>(exams.map((e) => [e.id, e]));

    if (totalResults > 0) {
      let sumPercentages = 0;
      let validResultsCount = 0;
      examResults.forEach((r) => {
        const exam = examMap.get(r.examId);
        if (exam && exam.maxScore > 0) {
          sumPercentages += r.score / exam.maxScore;
          validResultsCount++;
        }
      });
      if (validResultsCount > 0) {
        avgScore = Math.round((sumPercentages / validResultsCount) * 100);
      }
    }
    return { totalExams, avgScore };
  }, [exams, examResults]);

  const handleExamSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const examData: Exam = {
      id: editingExam ? editingExam.id : generateId(),
      title: formData.get("title") as string,
      date: formData.get("date") as string,
      groupId: formData.get("groupId") as string,
      maxScore: Number(formData.get("maxScore")),
      passingScore: Number(formData.get("passingScore")),
    };

    if (editingExam) {
      updateExam(examData);
      addToast("تم تعديل الامتحان بنجاح", "success");
    } else {
      addExam(examData);
      addToast("تم إضافة الامتحان بنجاح", "success");
    }
    setIsModalOpen(false);
    setEditingExam(null);
  };

  const handleDelete = (exam: Exam) => {
    openConfirm({
      title: "حذف الامتحان",
      message:
        "هل أنت متأكد من حذف هذا الامتحان؟ سيتم حذف جميع الدرجات المرتبطة به.",
      variant: "danger",
      onConfirm: () => {
        deleteExam(exam.id);
        addToast("تم حذف الامتحان والدرجات", "success");
      },
    });
  };

  const handlePrint = (exam: Exam) => {
    let group = groups.find((g) => g.id === exam.groupId);
    if (!group) {
      group = {
        id: "deleted",
        name: "مجموعة محذوفة",
        grade: GradeLevel.Sec1, // Default value
        subject: Subject.Physics, // Default value
        days: "",
        time: "",
      };
    }
    const groupStudents = students
      .filter((s) => s.groupId === exam.groupId)
      .sort((a, b) => a.name.localeCompare(b.name));
    if (groupStudents.length === 0)
      addToast("لا يوجد طلاب في هذه المجموعة، سيتم طباعة كشف فارغ", "warning");
    const success = printExamGradesheet(exam, group, groupStudents, settings.appName);
    if (!success)
      addToast("يرجى السماح للنوافذ المنبثقة لطباعة الكشف", "error");
  };

  const openGrading = (exam: Exam) => {
    setActiveExamForGrading(exam);
    setIsGradingOpen(true);
  };

  const handleSaveGrades = (exam: Exam, values: Record<string, string>) => {
    const hasErrors = Object.values(values).some((val) => {
      const num = Number(val);
      return val !== "" && (isNaN(num) || num < 0 || num > exam.maxScore);
    });
    if (hasErrors) {
      addToast("يرجى تصحيح الدرجات غير الصالحة قبل الحفظ", "error");
      return;
    }

    const newResults: ExamResult[] = [];
    const studentsToDelete: string[] = [];
    const existingResultsMap = new Map<string, ExamResult>();
    examResults
      .filter((r) => r.examId === exam.id)
      .forEach((r) => existingResultsMap.set(r.studentId, r));

    const currentMembers = students.filter((s) => s.groupId === exam.groupId);
    const resultsForExam = examResults.filter((r) => r.examId === exam.id);
    const studentIdsWithResults = new Set(
      resultsForExam.map((r) => r.studentId),
    );
    const orphanedStudents = students.filter(
      (s) => studentIdsWithResults.has(s.id) && s.groupId !== exam.groupId,
    );
    const studentsInGroup = [...currentMembers, ...orphanedStudents];

    studentsInGroup.forEach((student) => {
      const val = values[student.id];
      if (typeof val === "undefined") return;
      if (val.trim() === "") {
        studentsToDelete.push(student.id);
      } else {
        const score = Number(val);
        if (!isNaN(score)) {
          const existingResult = existingResultsMap.get(student.id);
          newResults.push({
            id: existingResult ? existingResult.id : generateId(),
            examId: exam.id,
            studentId: student.id,
            score,
          });
        }
      }
    });

    if (newResults.length > 0) batchAddExamResults(newResults);
    studentsToDelete.forEach((studentId) => {
      deleteExamResult(exam.id, studentId);
    });
    addToast("تم حفظ الدرجات بنجاح", "success");
    setIsGradingOpen(false);
  };

  const actions = (
    <button
      onClick={() => {
        setEditingExam(null);
        setIsModalOpen(true);
      }}
      className="w-full md:w-auto bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-md hover:shadow-lg active:scale-95 font-bold text-sm min-h-[48px]"
    >
      <Plus size={20} strokeWidth={2} />
      امتحان جديد
    </button>
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 min-w-0 overflow-x-hidden">
      <PageHeader
        title="الامتحانات والتقييمات"
        description="إدارة الامتحانات ورصد الدرجات"
        actions={actions}
      />

      <div className="grid grid-cols-2 gap-4 md:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-blue-200 transition-colors">
          <p className="text-slate-500 font-medium text-sm mb-1.5">
            عدد الامتحانات
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {stats.totalExams}
          </h3>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-emerald-200 transition-colors">
          <p className="text-slate-500 font-medium text-sm mb-1.5">
            متوسط الأداء العام
          </p>
          <h3
            className={`text-2xl sm:text-3xl font-extrabold ${stats.avgScore >= 50 ? "text-emerald-600" : "text-red-600"}`}
          >
            %{stats.avgScore}
          </h3>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <SearchInput
              placeholder="بحث عن امتحان..."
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

        <div className="divide-y divide-slate-100">
          {filteredExams.map((exam) => {
            const group = groups.find((g) => g.id === exam.groupId);
            const gradedCount = examResults.filter(
              (r) => r.examId === exam.id,
            ).length;
            const totalStudents = students.filter(
              (s) => s.groupId === exam.groupId,
            ).length;

            return (
              <div
                key={exam.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:bg-slate-50/50 transition-colors group"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3.5 mb-2">
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl shadow-sm border border-blue-100/50">
                      <ScrollText size={22} strokeWidth={2} />
                    </div>
                    <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-700 transition-colors">
                      {exam.title}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-600 mt-3 ms-0 sm:ms-14">
                    <div className="flex items-center gap-1.5">
                      <Calendar
                        size={16}
                        className="text-slate-400"
                        strokeWidth={2}
                      />
                      <span className="font-mono font-medium">{exam.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users
                        size={16}
                        className="text-slate-400"
                        strokeWidth={2}
                      />
                      <span className="font-medium">
                        {group?.name || "مجموعة محذوفة"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calculator
                        size={16}
                        className="text-slate-400"
                        strokeWidth={2}
                      />
                      <span className="font-medium">
                        الدرجة العظمى:{" "}
                        <span className="font-bold text-slate-900">
                          {exam.maxScore}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-5 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <div className="flex-1 md:flex-none text-center px-4">
                    <span className="block text-xs text-slate-500 font-bold mb-1.5">
                      تم التصحيح
                    </span>
                    <div className="flex items-center gap-2.5">
                      <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{
                            width: `${totalStudents > 0 ? (gradedCount / totalStudents) * 100 : 0}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-700 font-mono">
                        {gradedCount}/{totalStudents}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 shrink-0 flex-wrap">
                    <button
                      onClick={() => handlePrint(exam)}
                      aria-label="طباعة كشف درجات"
                      className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:ring-offset-2"
                      title="طباعة كشف درجات فارغ"
                    >
                      <Printer size={18} strokeWidth={2} />
                    </button>
                    <button
                      onClick={() => openGrading(exam)}
                      className="px-5 py-2.5 min-h-[44px] bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 shadow-sm hover:shadow-md transition-all active:scale-95 focus-visible:ring-2 focus-visible:ring-emerald-500/30 focus-visible:ring-offset-2"
                    >
                      رصد الدرجات
                    </button>
                    <button
                      onClick={() => {
                        setEditingExam(exam);
                        setIsModalOpen(true);
                      }}
                      aria-label="تعديل الامتحان"
                      className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-blue-700 hover:bg-blue-50 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:ring-offset-2"
                    >
                      <Edit2 size={18} strokeWidth={2} />
                    </button>
                    <button
                      onClick={() => handleDelete(exam)}
                      aria-label="حذف الامتحان"
                      className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-red-500/30 focus-visible:ring-offset-2"
                    >
                      <Trash2 size={18} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {filteredExams.length === 0 && (
            <EmptyState icon={ScrollText} message="لا توجد امتحانات مسجلة" />
          )}
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingExam ? "تعديل امتحان" : "امتحان جديد"}
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-4 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              form="examForm"
              className="flex-[2] px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20"
            >
              حفظ
            </button>
          </>
        }
      >
        <form id="examForm" onSubmit={handleExamSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="examTitle" className="block text-sm font-bold text-gray-900">
              عنوان الامتحان
            </label>
            <input
              id="examTitle"
              name="title"
              required
              defaultValue={editingExam?.title}
              type="text"
              placeholder="مثال: امتحان شامل الوحدة الأولى"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none transition-all placeholder-gray-600"
            />
          </div>
          <GroupSelector
            name="groupId"
            required
            defaultValue={editingExam?.groupId}
            label="المجموعة"
          />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="examMaxScore" className="block text-sm font-bold text-gray-900">
                الدرجة العظمى
              </label>
              <input
                id="examMaxScore"
                name="maxScore"
                required
                defaultValue={editingExam?.maxScore}
                type="number"
                min="1"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none font-bold text-gray-900"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="examPassingScore" className="block text-sm font-bold text-gray-900">
                درجة النجاح
              </label>
              <input
                id="examPassingScore"
                name="passingScore"
                required
                defaultValue={editingExam?.passingScore}
                type="number"
                min="1"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none font-bold text-gray-900"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="examDate" className="block text-sm font-bold text-gray-900">
              التاريخ
            </label>
            <input
              id="examDate"
              name="date"
              required
              type="date"
              defaultValue={editingExam?.date || toISODate(new Date())}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none font-mono text-sm font-bold text-gray-900"
            />
          </div>
        </form>
      </Modal>

      <GradingModal
        isOpen={isGradingOpen}
        onClose={() => setIsGradingOpen(false)}
        exam={activeExamForGrading}
        students={students}
        examResults={examResults}
        onSave={handleSaveGrades}
      />
    </div>
  );
};
