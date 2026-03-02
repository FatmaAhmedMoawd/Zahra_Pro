import React from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../store";
import { useUiStore } from "../uiStore";
import { useDashboardStats } from "./dashboard/useDashboardStats";
import { QuickActions } from "./dashboard/QuickActions";
import { FinancialSummary } from "./dashboard/FinancialSummary";
import { StatsGrid } from "./dashboard/StatsGrid";
import { TodaySchedule } from "./dashboard/TodaySchedule";
import { AtRiskStudents } from "./dashboard/AtRiskStudents";

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { students, settings } = useStore();
  const { setTempState } = useUiStore();

  const currentMonthName = new Date().toLocaleDateString("ar-EG", {
    month: "long",
  });
  const stats = useDashboardStats(settings);

  const handleGroupClick = (groupId: string) => {
    setTempState({ targetGroupId: groupId });
    void navigate("/attendance");
  };

  const handleQuickAction = (tab: string, action?: "create") => {
    if (action) setTempState({ action });

    if (tab === "subscriptions" || tab === "expenses") {
      setTempState({ targetTab: tab });
      void navigate("/financials");
    } else if (tab === "students" || tab === "groups") {
      setTempState({ targetTab: tab });
      void navigate("/directory");
    } else {
      void navigate(`/${tab}`);
    }
  };

  const onNavigateToGroups = () => {
    setTempState({ targetTab: "groups" });
    void navigate("/directory");
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      {/* Welcome & Quick Actions Section */}
      {/* PREVENTIVE COMMENT: The Dashboard is composed of specialized sub-components to improve readability.
          Each section (QuickActions, FinancialSummary, StatsGrid, etc.) is isolated in its own file.
          Data is aggregated via the useDashboardStats hook to keep this parent component clean. */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 space-y-8 min-w-0">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
              الرئيسية
            </h2>
            <p className="text-slate-500 text-sm md:text-base font-medium">
              أهلاً بك، إليك ملخص سريع لنشاط اليوم
            </p>
          </div>

          <QuickActions onAction={handleQuickAction} />
        </div>

        {/* Today's Stats Vertical Block */}
        <FinancialSummary
          currentMonthName={currentMonthName}
          netProfit={stats.netProfit}
          revenue={stats.currentMonthRevenue}
          expenses={stats.currentMonthExpenses}
          expiringSoon={stats.expiringSoon}
        />
      </div>

      {/* Main Stats Grid */}
      <StatsGrid
        activeStudents={stats.activeStudents}
        todayGroupsCount={stats.todayGroups.length}
        studentsAtRiskCount={stats.studentsAtRisk.length}
        attendanceRate={stats.attendanceRate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Today's Schedule - Takes 2 cols */}
        <TodaySchedule
          todayGroups={stats.todayGroups}
          students={students}
          onGroupClick={handleGroupClick}
          onNavigateToGroups={onNavigateToGroups}
        />

        {/* At Risk Students - Takes 1 col */}
        <AtRiskStudents
          studentsAtRisk={stats.studentsAtRisk}
          onStudentClick={(id) => { void navigate(`/students/${id}`); }}
        />
      </div>
    </div>
  );
};
