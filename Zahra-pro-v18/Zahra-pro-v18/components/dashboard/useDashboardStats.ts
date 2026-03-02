import { useMemo } from "react";
import { useStore } from "../../store";
import {
  parseISODate,
  getArabicDayName,
  normalizeText,
  toISODate,
} from "../../utils";
import { SystemSettings as Settings } from "../../types";

export const useDashboardStats = (settings: Settings) => {
  const {
    students,
    subscriptions,
    payments,
    expenses,
    groups,
    attendance,
    sessions,
  } = useStore();

  // PREVENTIVE COMMENT: useMemo is critical here as this hook aggregates data from multiple large arrays.
  // Without it, every render of the Dashboard (e.g., on navigation or modal open) would trigger expensive recalculations.
  return useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayArabicName = getArabicDayName(today);

    // PREVENTIVE COMMENT: Text normalization is essential for Arabic search and comparison.
    // It handles variations in characters (e.g., 'أ' vs 'ا', 'ة' vs 'ه') to ensure accurate matching.
    const normalizedToday = normalizeText(todayArabicName);
    const todayISO = toISODate(today);

    const todayGroups = groups
      .filter((g) => {
        if (!g.days) return false;
        const normalizedDays = normalizeText(g.days);
        return normalizedDays.includes(normalizedToday);
      })
      .map((g) => {
        const session = sessions.find(
          (s) => s.groupId === g.id && s.date === todayISO,
        );
        return { ...g, session };
      });

    const activeStudents = new Set(
      subscriptions
        .filter((s) => {
          if (!s.isActive) return false;
          const endDate = parseISODate(s.endDate);
          return endDate >= today;
        })
        .map((s) => s.studentId),
    ).size;

    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    const currentMonthRevenue = payments
      .filter((p) => {
        const pDate = parseISODate(p.date);
        return (
          pDate.getMonth() === currentMonth &&
          pDate.getFullYear() === currentYear
        );
      })
      .reduce((acc, curr) => acc + curr.amount, 0);

    const currentMonthExpenses = expenses
      .filter((e) => {
        const eDate = parseISODate(e.date);
        return (
          eDate.getMonth() === currentMonth &&
          eDate.getFullYear() === currentYear
        );
      })
      .reduce((acc, curr) => acc + curr.amount, 0);

    const expiringSoon = subscriptions.filter((sub) => {
      if (!sub.isActive) return false;
      const endDate = parseISODate(sub.endDate);
      if (endDate < today) return false;
      const diffTime = endDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= settings.expiringSoonDays && diffDays >= 0;
    }).length;

    const netProfit = currentMonthRevenue - currentMonthExpenses;

    const absencesByStudent: Record<string, number> = {};
    attendance.forEach((a) => {
      if (a.status === "absent") {
        absencesByStudent[a.studentId] =
          (absencesByStudent[a.studentId] || 0) + 1;
      }
    });

    const debtByStudent: Record<string, number> = {};
    subscriptions.forEach((s) => {
      // REGRESSION GUARD: Check debt even if subscription is not active (cancelled/expired).
      // Debt is debt regardless of service status. Do not filter by isActive.
      if (s.totalAmount > s.paidAmount) {
        debtByStudent[s.studentId] =
          (debtByStudent[s.studentId] || 0) + (s.totalAmount - s.paidAmount);
      }
    });

    const studentsAtRisk = students
      .map((student) => {
        const debt = debtByStudent[student.id] || 0;
        const totalAbsences = absencesByStudent[student.id] || 0;

        if (
          debt > settings.riskDebtThreshold ||
          totalAbsences > settings.riskAbsenceThreshold
        ) {
          return {
            ...student,
            debt,
            totalAbsences,
            riskType: (
              debt > settings.riskDebtThreshold &&
                totalAbsences > settings.riskAbsenceThreshold
                ? "both"
                : debt > settings.riskDebtThreshold
                  ? "debt"
                  : "attendance"
            ) as "both" | "debt" | "attendance",
          };
        }
        return null;
      })
      .filter((s): s is NonNullable<typeof s> => s !== null)
      .sort((a, b) => b.debt - a.debt);

    // Calculate Attendance Rate Dynamically
    const totalAttendanceRecords = attendance.length;
    const presentRecords = attendance.filter(
      (a) => a.status === "present",
    ).length;
    const attendanceRate =
      totalAttendanceRecords > 0
        ? Math.round((presentRecords / totalAttendanceRecords) * 100)
        : 0;

    return {
      activeStudents,
      currentMonthRevenue,
      currentMonthExpenses,
      netProfit,
      expiringSoon,
      todayGroups,
      studentsAtRisk,
      attendanceRate,
    };
  }, [
    students,
    subscriptions,
    payments,
    expenses,
    groups,
    attendance,
    sessions,
    settings,
  ]);
};
