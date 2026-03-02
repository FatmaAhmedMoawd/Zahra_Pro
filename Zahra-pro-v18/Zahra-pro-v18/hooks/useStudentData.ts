import { useMemo } from "react";
import { useStore } from "../store";
import {
  getSubscriptionStatus,
  parseISODate,
  toISODate,
  getNextDayOfWeek,
} from "../utils";
import { SubscriptionStatus, StudentData, StudentStats, Session } from "../types";
import { getStatusConfig } from "../components/ui/StatusBadge";

export const useStudentData = (studentId: string | undefined) => {
  const {
    students,
    groups,
    subscriptions,
    payments,
    attendance,
    exams,
    examResults,
    sessions,
    settings,
  } = useStore();

  const student = useMemo(
    () => students.find((s) => s.id === studentId),
    [students, studentId],
  );

  const studentGroup = useMemo(() => {
    if (!student?.groupId) return undefined;
    return groups.find((g) => g.id === student.groupId);
  }, [student, groups]);

  // Optimization Note:
  // We use granular useMemo hooks here to prevent unnecessary recalculations.
  // For example, adding an attendance record for Student B should not trigger a recalculation
  // of Student A's financial data.
  // When modifying these hooks, ensure you only include relevant dependencies in the dependency arrays.

  // Financial Data
  const financialData = useMemo(() => {
    if (!student) return { subs: [], payments: [], totalPaid: 0, totalDue: 0, statusConfig: getStatusConfig("new") };

    const studentSubs = subscriptions
      .filter((s) => s.studentId === student.id)
      .sort(
        (a, b) =>
          parseISODate(b.startDate).getTime() -
          parseISODate(a.startDate).getTime(),
      );

    const enrichedSubs = studentSubs.map((s) => ({
      ...s,
      student,
      remainingAmount: s.totalAmount - s.paidAmount,
      status: getSubscriptionStatus(s, settings.expiringSoonDays),
    }));

    const subIds = new Set(studentSubs.map((s) => s.id));
    const studentPayments = payments
      .filter((p) => subIds.has(p.subscriptionId))
      .sort(
        (a, b) =>
          parseISODate(b.date).getTime() - parseISODate(a.date).getTime(),
      );

    const totalPaid = studentPayments.reduce(
      (acc, curr) => acc + curr.amount,
      0,
    );

    const totalDue = enrichedSubs.reduce((acc, sub) => {
      if (sub.status === SubscriptionStatus.Cancelled) {
        return acc + sub.paidAmount;
      }
      return acc + sub.totalAmount;
    }, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activeCurrentSub = enrichedSubs.find((s) => {
      const start = parseISODate(s.startDate);
      const end = parseISODate(s.endDate);
      return s.isActive && today >= start && today <= end;
    });

    const displaySub: typeof enrichedSubs[0] | undefined = activeCurrentSub || enrichedSubs.at(0);
    const status: SubscriptionStatus | "new" = displaySub ? displaySub.status : "new";
    const statusConfig = getStatusConfig(status);

    return {
      subs: enrichedSubs,
      payments: studentPayments,
      totalPaid,
      totalDue,
      statusConfig
    };
  }, [student, subscriptions, payments, settings.expiringSoonDays]);

  // Academic Data
  const academicData = useMemo(() => {
    if (!student) return { attendance: [], exams: [], chartData: [], attendanceRate: 0, avgExamScore: 0 };

    const studentAttendance = attendance
      .filter((a) => a.studentId === student.id)
      .sort(
        (a, b) =>
          parseISODate(b.date).getTime() - parseISODate(a.date).getTime(),
      );

    const totalSessions = studentAttendance.length;
    const presentCount = studentAttendance.filter(
      (a) => a.status === "present",
    ).length;
    const attendanceRate =
      totalSessions > 0 ? Math.round((presentCount / totalSessions) * 100) : 0;

    const studentResults = examResults
      .filter((r) => r.studentId === student.id)
      .map((r) => {
        const exam = exams.find((e) => e.id === r.examId);
        return { ...r, exam };
      })
      .filter((r) => r.exam !== undefined)
    const validResults = studentResults as (typeof studentResults[0] & { exam: NonNullable<typeof studentResults[0]["exam"]> })[];
    validResults.sort(
      (a, b) =>
        new Date(b.exam.date).getTime() - new Date(a.exam.date).getTime(),
    );

    let avgExamScore = 0;
    if (validResults.length > 0) {
      const totalPerc = validResults.reduce(
        (acc, curr) => acc + curr.score / curr.exam.maxScore,
        0,
      );
      avgExamScore = Math.round((totalPerc / validResults.length) * 100);
    }

    const chartData = [...validResults]
      .sort(
        (a, b) =>
          new Date(a.exam.date).getTime() - new Date(b.exam.date).getTime(),
      )
      .map((r) => ({
        name: r.exam.title,
        date: r.exam.date,
        score: Math.round((r.score / r.exam.maxScore) * 100),
      }));

    return {
      attendance: studentAttendance,
      exams: studentResults,
      chartData,
      attendanceRate,
      avgExamScore
    };
  }, [student, attendance, exams, examResults]);

  // Next Session Logic
  const nextSession = useMemo(() => {
    if (!studentGroup) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Check for specifically scheduled sessions in the future
    const upcomingSession: typeof sessions[0] | undefined = sessions
      .filter(s => s.groupId === studentGroup.id && parseISODate(s.date) >= today)
      .sort((a, b) => parseISODate(a.date).getTime() - parseISODate(b.date).getTime()).at(0);

    if (upcomingSession) {
      return {
        date: upcomingSession.date,
        time: studentGroup.time
      };
    }

    // 2. Calculate next occurrence based on group days
    if (studentGroup.days) {
      // Split by comma or other separators if needed. Assuming comma for now based on types.ts comment
      const days = studentGroup.days.split(/,|،/).map(d => d.trim());
      let nextDate: Date | null = null;
      let minDiff = Infinity;

      for (const dayName of days) {
        const date = getNextDayOfWeek(dayName);
        if (date) {
          const diff = date.getTime() - today.getTime();
          if (diff < minDiff) {
            minDiff = diff;
            nextDate = date;
          }
        }
      }

      if (nextDate) {
        return {
          date: toISODate(nextDate),
          time: studentGroup.time
        };
      }
    }

    return null;
  }, [studentGroup, sessions]);

  // Recent Activity
  const recentActivity = useMemo(() => {
    if (!student) return [];

    return [
      ...financialData.payments.map(p => ({
        type: 'payment',
        date: p.date,
        title: 'دفع مصروفات',
        details: `تم دفع مبلغ ${p.amount} ج.م`
      })),
      ...academicData.attendance.map(a => ({
        type: 'attendance',
        date: a.date,
        title: a.status === 'present' ? 'حضور حصة' : 'غياب عن حصة',
        details: a.status === 'present' ? 'تم تسجيل الحضور' : 'تم تسجيل الغياب'
      })),
      ...academicData.exams.map(r => {
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        const safeExam = r.exam!;
        return {
          type: 'exam',
          date: safeExam.date,
          title: 'نتيجة امتحان',
          details: `حصل على ${r.score}/${safeExam.maxScore} في ${safeExam.title}`
        };
      })
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [student, financialData.payments, academicData.attendance, academicData.exams]);

  const studentData: StudentData | null = useMemo(() => {
    if (!student) return null;

    const stats: StudentStats = {
      totalSubs: financialData.subs.length,
      totalPaid: financialData.totalPaid,
      balance: financialData.totalDue - financialData.totalPaid,
      statusConfig: financialData.statusConfig,
      attendanceRate: academicData.attendanceRate,
      avgExamScore: academicData.avgExamScore,
      groupName: studentGroup ? studentGroup.name : "غير مسجل بمجموعة",
    };

    return {
      subs: financialData.subs,
      payments: financialData.payments,
      attendance: academicData.attendance,
      exams: academicData.exams,
      chartData: academicData.chartData,
      stats,
      group: studentGroup,
      nextSession,
      recentActivity
    };
  }, [student, studentGroup, financialData, academicData, nextSession, recentActivity]);

  const getSessionForDate = (date: string): Session | undefined => {
    if (!student?.groupId) return undefined;
    return sessions.find(
      (s) => s.date === date && s.groupId === student.groupId,
    );
  };

  return { student, studentData, getSessionForDate };
};
