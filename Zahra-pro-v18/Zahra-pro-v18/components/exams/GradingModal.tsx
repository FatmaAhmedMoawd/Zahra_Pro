import React, { useState, useMemo, useRef } from "react";
import { Modal } from "../ui/Modal";
import { EmptyState } from "../ui/EmptyState";
import { StudentListItem } from "../ui/StudentListItem";
import {
  Users,
  Filter,
  AlertCircle,
  CheckCircle2,
  Ban,
  MessageCircle,
  Save,
} from "lucide-react";
import { Exam, ExamResult, Student } from "../../types";
import { formatWhatsAppUrl } from "../../utils";

interface GradingModalProps {
  isOpen: boolean;
  onClose: () => void;
  exam: Exam | null;
  students: Student[];
  examResults: ExamResult[];
  onSave: (exam: Exam, gradingValues: Record<string, string>) => void;
}

export const GradingModal: React.FC<GradingModalProps> = ({
  isOpen,
  onClose,
  exam,
  students,
  examResults,
  onSave,
}) => {
  const [gradingValues, setGradingValues] = useState<Record<string, string>>(
    {},
  );
  const [gradingFilter, setGradingFilter] = useState<
    "all" | "graded" | "ungraded" | "failed"
  >("all");
  const itemsRef = useRef<Map<string, HTMLInputElement>>(new Map());

  // Initialize grading values when modal opens or exam changes
  React.useEffect(() => {
    if (exam && isOpen) {
      const currentGrades: Record<string, string> = {};
      examResults
        .filter((r) => r.examId === exam.id)
        .forEach((r) => {
          currentGrades[r.studentId] = r.score.toString();
        });
      setGradingValues(currentGrades);
      setGradingFilter("all");
    }
  }, [exam, isOpen, examResults]);

  const studentsInExamGroup = useMemo(() => {
    if (!exam) return [];
    const currentMembers = students.filter((s) => s.groupId === exam.groupId);
    const resultsForExam = examResults.filter((r) => r.examId === exam.id);
    const studentIdsWithResults = new Set(
      resultsForExam.map((r) => r.studentId),
    );
    const orphanedStudents = students.filter(
      (s) => studentIdsWithResults.has(s.id) && s.groupId !== exam.groupId,
    );
    return [...currentMembers, ...orphanedStudents].sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [students, exam, examResults]);

  const filteredGradingStudents = useMemo(() => {
    if (!exam) return [];
    return studentsInExamGroup.filter((student) => {
      const val = gradingValues[student.id];
      const hasScore = val !== undefined && val !== "";
      const score = Number(val);
      if (gradingFilter === "graded") return hasScore;
      if (gradingFilter === "ungraded") return !hasScore;
      if (gradingFilter === "failed")
        return hasScore && score < exam.passingScore;
      return true;
    });
  }, [studentsInExamGroup, gradingValues, gradingFilter, exam]);

  const gradingStats = useMemo(() => {
    if (!exam) return null;
    const validScores: number[] = [];
    studentsInExamGroup.forEach((student) => {
      const val = gradingValues[student.id];
      if (val !== undefined && val.trim() !== "" && !isNaN(Number(val)))
        validScores.push(Number(val));
    });
    const count = validScores.length;
    if (count === 0) return { avg: 0, max: 0, min: 0, count: 0, passing: 0 };
    const sum = validScores.reduce((a, b) => a + b, 0);
    return {
      avg: Math.round((sum / count) * 10) / 10,
      max: Math.max(...validScores),
      min: Math.min(...validScores),
      count,
      passing: validScores.filter((s) => s >= exam.passingScore).length,
    };
  }, [gradingValues, exam, studentsInExamGroup]);

  const handleGradeChange = (studentId: string, val: string) => {
    if (val.length > 4) return;
    setGradingValues((prev) => ({ ...prev, [studentId]: val }));
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter" || e.key === "ArrowDown") {
      e.preventDefault();
      const nextStudent = filteredGradingStudents[index + 1];
      if (nextStudent) itemsRef.current.get(nextStudent.id)?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevStudent = filteredGradingStudents[index - 1];
      if (prevStudent) itemsRef.current.get(prevStudent.id)?.focus();
    }
  };

  const sendResultToParent = (student: Student, score: number) => {
    if (!exam) return;
    const max = exam.maxScore;
    const percentage = (score / max) * 100;
    let rating = "ممتاز";
    if (percentage < 50) rating = "ضعيف - يحتاج متابعة";
    else if (percentage < 65) rating = "مقبول";
    else if (percentage < 85) rating = "جيد جداً";
    const message = `مرحباً، نتيجة امتحان (${exam.title}) للطالب (${student.name}):\nالدرجة: ${score} من ${max}\nالتقييم: ${rating}`;
    const url = formatWhatsAppUrl(student.parentPhone, message);
    if (url) window.open(url, "_blank");
  };

  const handleSave = () => {
    if (exam) {
      // PREVENTIVE COMMENT: This function saves all grades at once (batch update).
      // It handles both creating new results and updating existing ones.
      // It assumes the parent component (Exams.tsx) handles the actual API calls via onSave.
      onSave(exam, gradingValues);
    }
  };

  if (!exam) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex flex-col md:flex-row md:items-center justify-between w-full gap-2">
          <div>
            <span className="block font-bold text-xl text-gray-900">
              {exam.title}
            </span>
            <span className="text-sm text-gray-600 font-medium">
              الدرجة العظمى:{" "}
              <span className="font-mono text-blue-700 font-bold">
                {exam.maxScore}
              </span>{" "}
              | درجة النجاح:{" "}
              <span className="font-mono text-emerald-700 font-bold">
                {exam.passingScore}
              </span>
            </span>
          </div>
          <div className="flex gap-2 bg-gray-50 p-1.5 rounded-xl border border-gray-200 self-start md:self-center">
            <div className="px-3 py-1 bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col items-center min-w-[70px]">
              <span className="text-[10px] font-bold text-gray-500">
                تم رصده
              </span>
              <span className="text-sm font-bold text-gray-900">
                {gradingStats?.count}
              </span>
            </div>
            <div className="px-3 py-1 bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col items-center min-w-[70px]">
              <span className="text-[10px] font-bold text-gray-500">متوسط</span>
              <span className="text-sm font-bold text-blue-700">
                {gradingStats?.avg}
              </span>
            </div>
            <div className="px-3 py-1 bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col items-center min-w-[70px]">
              <span className="text-[10px] font-bold text-gray-500">ناجح</span>
              <span className="text-sm font-bold text-emerald-700">
                {gradingStats?.passing}
              </span>
            </div>
          </div>
        </div>
      }
      size="xl"
      bodyClassName="p-0 flex flex-col bg-gray-100"
      footer={
        <div className="flex justify-between items-center w-full">
          <div className="text-xs text-gray-600 font-medium">
            {gradingStats?.count} من {studentsInExamGroup.length} طلاب تم رصدهم
          </div>
          <button
            onClick={handleSave}
            className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20 flex items-center gap-2 transform active:scale-95 transition-all"
          >
            <Save size={20} /> حفظ وإنهاء
          </button>
        </div>
      }
    >
      <div className="bg-gray-50 p-3 border-b border-gray-200 flex flex-col gap-3 sticky top-0 z-20 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
            <button
              onClick={() => setGradingFilter("all")}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${gradingFilter === "all" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              الكل
            </button>
            <button
              onClick={() => setGradingFilter("ungraded")}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${gradingFilter === "ungraded" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              غير مرصود
            </button>
            <button
              onClick={() => setGradingFilter("failed")}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${gradingFilter === "failed" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              راسبين
            </button>
          </div>
          <div className="text-xs text-gray-500 font-medium hidden sm:block">
            <span className="bg-white border border-gray-200 px-2 py-1 rounded shadow-sm">
              ⏎ Enter للانتقال للطالب التالي
            </span>
          </div>
        </div>
        <div className="hidden sm:grid grid-cols-12 text-gray-500 text-[10px] font-bold uppercase tracking-wider px-4">
          <div className="col-span-5">الطالب</div>
          <div className="col-span-7 flex justify-end gap-12 pe-4">
            <div className="text-center">الدرجة</div>
            <div className="text-center">الحالة</div>
            <div className="text-center">إجراءات</div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {studentsInExamGroup.length === 0 ? (
          <EmptyState icon={Users} message="لا يوجد طلاب في هذه المجموعة" />
        ) : filteredGradingStudents.length === 0 ? (
          <EmptyState
            icon={Filter}
            message="لا توجد نتائج تطابق الفلتر المختار"
          />
        ) : (
          <div className="bg-white shadow-sm min-w-[600px] sm:min-w-0">
            <div className="divide-y divide-gray-100">
              {filteredGradingStudents.map((student, index) => {
                const val = gradingValues[student.id] || "";
                const numVal = Number(val);
                const hasScore = val !== "";
                const isPassing =
                  hasScore && !isNaN(numVal) && numVal >= exam.passingScore;
                const isInvalid =
                  hasScore &&
                  !isNaN(numVal) &&
                  (numVal > exam.maxScore || numVal < 0);
                const isOrphan = student.groupId !== exam.groupId;
                return (
                  <StudentListItem
                    key={student.id}
                    student={student}
                    groupName={isOrphan ? "منقول" : undefined}
                    actions={
                      <>
                        <div className="flex justify-center">
                          <input
                            ref={(el) => {
                              if (el) itemsRef.current.set(student.id, el);
                              else itemsRef.current.delete(student.id);
                            }}
                            type="number"
                            value={val}
                            onChange={(e) =>
                              handleGradeChange(student.id, e.target.value)
                            }
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            placeholder="-"
                            min="0"
                            max={exam.maxScore}
                            className={`w-24 text-center py-2 border-2 rounded-lg outline-none font-bold text-lg transition-all focus:ring-4 focus:ring-opacity-20 placeholder-gray-500 ${isInvalid ? "border-red-500 focus:border-red-600 focus:ring-red-500 bg-white text-red-600" : hasScore ? "border-blue-200 focus:border-blue-500 focus:ring-blue-500 bg-white text-gray-900" : "border-gray-200 focus:border-blue-500 focus:ring-blue-500 bg-gray-50"}`}
                          />
                        </div>
                        <div className="flex justify-center min-w-[80px]">
                          {isInvalid ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-md">
                              <AlertCircle size={12} /> خطأ
                            </span>
                          ) : hasScore ? (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md ${isPassing ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}
                            >
                              {isPassing ? (
                                <CheckCircle2 size={12} />
                              ) : (
                                <Ban size={12} />
                              )}
                              {isPassing ? "ناجح" : "راسب"}
                            </span>
                          ) : (
                            <span className="text-gray-500 text-xs font-medium">
                              -
                            </span>
                          )}
                        </div>
                        <div className="flex justify-center gap-2">
                          {hasScore && !isInvalid && (
                            <button
                              onClick={() =>
                                sendResultToParent(student, numVal)
                              }
                              className="p-2 text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors border border-green-200"
                              title="إرسال النتيجة عبر واتساب"
                            >
                              <MessageCircle size={16} />
                            </button>
                          )}
                        </div>
                      </>
                    }
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
