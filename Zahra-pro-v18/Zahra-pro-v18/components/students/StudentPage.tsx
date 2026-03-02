import React, { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useStudentData } from "../../hooks/useStudentData";
import { StudentHeader } from "./dashboard/StudentHeader";
import { StudentOverview } from "./dashboard/StudentOverview";
import { StudentAcademic } from "./dashboard/StudentAcademic";
import { StudentFinancial } from "./dashboard/StudentFinancial";
import { Loader2, LayoutDashboard, BookOpen, Wallet, Settings } from "lucide-react";
import { useUiStore } from "../../uiStore";
import { StudentFormModal } from "./StudentFormModal";
import { useStore } from "../../store";

type TabId = "overview" | "academic" | "financial" | "settings";

export const StudentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { student, studentData, getSessionForDate } = useStudentData(id);
  const { students, groups } = useStore();
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    students.forEach((s) => {
      if (s.groupId) {
        counts[s.groupId] = (counts[s.groupId] || 0) + 1;
      }
    });
    return counts;
  }, [students]);

  if (!student || !studentData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
    { id: "academic", label: "أكاديمي", icon: BookOpen },
    { id: "financial", label: "مالي", icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <StudentHeader
        student={student}
        stats={studentData.stats}
        onEdit={() => setIsEditModalOpen(true)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs Navigation */}
        <div className="flex border-b border-slate-200 mb-4 sm:mb-6 print:hidden">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`flex flex-1 items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2.5 sm:py-3 border-b-2 transition-colors font-bold whitespace-nowrap text-sm sm:text-base
                  ${activeTab === tab.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                  }`}
              >
                <Icon size={16} className="sm:w-[18px] sm:h-[18px]" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
          {activeTab === "overview" && (
            <StudentOverview
              student={student}
              stats={studentData.stats}
              nextSession={studentData.nextSession}
              recentActivity={studentData.recentActivity}
            />
          )}
          {activeTab === "academic" && (
            <StudentAcademic
              exams={studentData.exams}
              attendance={studentData.attendance}
              chartData={studentData.chartData}
              getSessionForDate={getSessionForDate}
            />
          )}
          {activeTab === "financial" && (
            <StudentFinancial
              subscriptions={studentData.subs}
              payments={studentData.payments}
              stats={studentData.stats}
            />
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <StudentFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        editingStudent={student}
        groups={groups}
        groupCounts={groupCounts}
      />
    </div>
  );
};
