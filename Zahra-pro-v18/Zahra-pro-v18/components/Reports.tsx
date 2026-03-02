import React, { useState, useMemo } from "react";
import { useStore } from "../store";
import { parseISODate, toISODate } from "../utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import {
  Wallet,
  AlertCircle,
  Download,
  Filter,
  TrendingUp,
  Users,
  PieChart as PieChartIcon,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  TrendingDown,
} from "lucide-react";
import { PageHeader } from "./ui/PageHeader";

interface SummaryCardProps {
  title: string;
  value: string | number;
  subtext: string;
  icon: React.ElementType;
  colorClass: string;
  trend?: { value: number; isPositive: boolean };
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  colorClass,
  trend,
}) => (
  <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-between h-full transition-all hover:shadow-md hover:border-slate-300">
    <div className="flex justify-between items-start mb-5">
      <div
        className={`p-4 rounded-2xl ${colorClass} bg-opacity-10 text-opacity-100 shadow-sm`}
      >
        <Icon size={26} strokeWidth={2} />
      </div>
      {trend && (
        <div
          className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm ${trend.isPositive ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"}`}
        >
          {trend.isPositive ? (
            <ArrowUpRight size={14} strokeWidth={2.5} />
          ) : (
            <ArrowDownRight size={14} strokeWidth={2.5} />
          )}
          {Math.abs(trend.value)}%
        </div>
      )}
    </div>
    <div>
      <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1.5" dir="ltr">
        {value}
      </h4>
      <p className="text-slate-600 font-bold text-sm">{title}</p>
      <p className="text-xs text-slate-500 mt-2 font-medium">{subtext}</p>
    </div>
  </div>
);

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
];

export const Reports: React.FC = () => {
  const { payments, subscriptions, students, expenses } = useStore();

  // Date Range State
  // REGRESSION FIX: Use toISODate to ensure local date string is used.
  // toISOString() converts to UTC, which can shift the date to the previous day in Egypt (UTC+2/3).
  const [dateRange, setDateRange] = useState({
    start: toISODate(
      new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    ),
    end: toISODate(
      new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
    ),
  });

  // Filtered Data
  const filteredData = useMemo(() => {
    // Use parseISODate to ensure we work with Local Time 00:00:00 and avoid timezone shifts
    const start = parseISODate(dateRange.start);
    const end = parseISODate(dateRange.end);
    // Set end date to end of day
    end.setHours(23, 59, 59, 999);

    const filteredPayments = payments.filter((p) => {
      const d = parseISODate(p.date);
      return d >= start && d <= end;
    });

    const filteredExpenses = expenses.filter((e) => {
      const d = parseISODate(e.date);
      return d >= start && d <= end;
    });

    const filteredSubs = subscriptions.filter((s) => {
      const subStart = parseISODate(s.startDate);
      const subEnd = parseISODate(s.endDate);
      // Include if subscription overlaps with range
      return subStart <= end && subEnd >= start;
    });

    return { filteredPayments, filteredExpenses, filteredSubs, start, end };
  }, [payments, subscriptions, expenses, dateRange]);

  // Financial Metrics
  const metrics = useMemo(() => {
    const totalRevenue = filteredData.filteredPayments.reduce(
      (acc, p) => acc + p.amount,
      0,
    );
    const totalExpenses = filteredData.filteredExpenses.reduce(
      (acc, e) => acc + e.amount,
      0,
    );
    const netProfit = totalRevenue - totalExpenses;

    // Global Debts (Always show current total debts regardless of date range for actionable insights)
    // REGRESSION GUARD: Removed `isActive` check. Debt is debt regardless of subscription status.
    const currentDebts = subscriptions.reduce(
      (acc, s) => acc + Math.max(0, s.totalAmount - s.paidAmount),
      0,
    );

    const activeStudentsInRange = new Set(
      filteredData.filteredSubs.map((s) => s.studentId),
    ).size;

    return {
      totalRevenue,
      totalExpenses,
      netProfit,
      currentDebts,
      activeStudentsInRange,
    };
  }, [filteredData, subscriptions]);

  // Chart Data: Revenue Over Time
  const revenueTrendData = useMemo(() => {
    const data: Record<string, number> = {};
    filteredData.filteredPayments.forEach((p) => {
      const dateKey = p.date; // YYYY-MM-DD
      data[dateKey] = (data[dateKey] || 0) + p.amount;
    });

    return Object.entries(data)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((item) => ({
        ...item,
        displayDate: parseISODate(item.date).toLocaleDateString("ar-EG", {
          month: "short",
          day: "numeric",
        }),
      }));
  }, [filteredData.filteredPayments]);

  // Chart Data: Revenue by Grade
  const revenueByGrade = useMemo(() => {
    const map: Record<string, number> = {};
    filteredData.filteredPayments.forEach((p) => {
      const sub = subscriptions.find((s) => s.id === p.subscriptionId);
      const student = students.find((s) => s.id === sub?.studentId);
      if (student) {
        map[student.grade] = (map[student.grade] || 0) + p.amount;
      }
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData.filteredPayments, subscriptions, students]);

  // Chart Data: Revenue by Subject
  const revenueBySubject = useMemo(() => {
    const map: Record<string, number> = {};
    filteredData.filteredPayments.forEach((p) => {
      const sub = subscriptions.find((s) => s.id === p.subscriptionId);
      const student = students.find((s) => s.id === sub?.studentId);
      if (student) {
        map[student.subject] = (map[student.subject] || 0) + p.amount;
      }
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredData.filteredPayments, subscriptions, students]);

  // Top Debtors List
  const topDebtors = useMemo(() => {
    const debtorMap = new Map<
      string,
      { name: string; phone: string; amount: number; grade: string }
    >();

    subscriptions.forEach((sub) => {
      // REGRESSION GUARD: Include cancelled subs in debtors list if they owe money
      if (sub.paidAmount < sub.totalAmount) {
        const debt = sub.totalAmount - sub.paidAmount;
        const student = students.find((s) => s.id === sub.studentId);
        if (student) {
          const current = debtorMap.get(student.id) || {
            name: student.name,
            phone: student.parentPhone,
            amount: 0,
            grade: student.grade,
          };
          current.amount += debt;
          debtorMap.set(student.id, current);
        }
      }
    });

    return Array.from(debtorMap.values())
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5); // Top 5
  }, [subscriptions, students]);

  const handleExport = () => {
    const rows = filteredData.filteredPayments.map((p) => {
      const sub = subscriptions.find((s) => s.id === p.subscriptionId);
      const student = students.find((s) => s.id === sub?.studentId);
      return [
        p.date,
        student?.name || "غير معروف",
        student?.grade || "-",
        student?.subject || "-",
        p.amount,
        p.method,
        p.notes || "-",
      ].join(",");
    });

    const headers = [
      "التاريخ",
      "الطالب",
      "الصف",
      "المادة",
      "المبلغ",
      "طريقة الدفع",
      "ملاحظات",
    ];
    const csvContent = "\uFEFF" + headers.join(",") + "\n" + rows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `تقرير_مالي_${dateRange.start}_${dateRange.end}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const actions = (
    <button
      onClick={handleExport}
      className="px-6 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 min-h-[48px] shadow-md hover:shadow-lg active:scale-95"
    >
      <Download size={20} strokeWidth={2} />
      تصدير البيانات
    </button>
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 min-w-0 overflow-x-hidden">
      <PageHeader
        title="التحليلات والتقارير"
        description="نظرة شاملة على الأداء المالي والتعليمي"
        actions={actions}
      />

      {/* Date Filter Card */}
      <div className="bg-white p-5 md:p-6 rounded-3xl shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-6">
          <div className="flex items-center gap-2.5 text-slate-700 font-bold shrink-0">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Filter size={20} strokeWidth={2} />
            </div>
            <span>تصفية الفترة:</span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 w-full sm:w-auto">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) =>
                setDateRange((prev) => ({ ...prev, start: e.target.value }))
              }
              className="w-full sm:flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 min-h-[48px] text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-mono"
            />
            <span className="text-slate-400 font-bold text-center hidden sm:block">-</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) =>
                setDateRange((prev) => ({ ...prev, end: e.target.value }))
              }
              className="w-full sm:flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 min-h-[48px] text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-mono"
            />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <SummaryCard
          title="صافي الربح"
          value={`${metrics.netProfit.toLocaleString()} ج.م`}
          subtext="الدخل - المصروفات"
          icon={Wallet}
          colorClass={
            metrics.netProfit >= 0
              ? "bg-emerald-100 text-emerald-600"
              : "bg-red-100 text-red-600"
          }
        />
        <SummaryCard
          title="الإيرادات"
          value={`${metrics.totalRevenue.toLocaleString()} ج.م`}
          subtext="إجمالي التحصيلات"
          icon={TrendingUp}
          colorClass="bg-blue-100 text-blue-600"
        />
        <SummaryCard
          title="المصروفات"
          value={`${metrics.totalExpenses.toLocaleString()} ج.م`}
          subtext="التكاليف التشغيلية"
          icon={TrendingDown}
          colorClass="bg-red-100 text-red-600"
        />
        <SummaryCard
          title="الديون المستحقة"
          value={`${metrics.currentDebts.toLocaleString()} ج.م`}
          subtext="مبالغ غير محصلة"
          icon={AlertCircle}
          colorClass="bg-amber-100 text-amber-600"
        />
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend Area Chart */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200 lg:col-span-2 min-w-0 overflow-hidden">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-4 sm:mb-6 flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <TrendingUp size={20} strokeWidth={2} />
            </div>
            النمو المالي خلال الفترة
          </h3>
          <div className="h-[300px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="displayDate"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue by Subject Pie Chart */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200 min-w-0 overflow-hidden">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 flex items-center gap-2.5">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <PieChartIcon size={20} strokeWidth={2} />
            </div>
            توزيع الدخل حسب المادة
          </h3>
          <div className="h-[300px] w-full relative" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={revenueBySubject}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {revenueBySubject.map((_entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      strokeWidth={0}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#64748b",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {revenueBySubject.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-medium">
                لا توجد بيانات
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Secondary Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue By Grade */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200 min-w-0 overflow-hidden">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-4 sm:mb-6 flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Users size={20} strokeWidth={2} />
            </div>
            الأداء المالي حسب الصف الدراسي
          </h3>
          <div className="h-[300px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={revenueByGrade}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={true}
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  width={100}
                  tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
                />
                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{
                    borderRadius: "16px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                    direction: "rtl",
                  }}
                />
                <Bar
                  dataKey="value"
                  fill="#10b981"
                  radius={[0, 6, 6, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Debtors List */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
              <div className="p-2 bg-red-50 text-red-600 rounded-xl">
                <AlertCircle size={20} strokeWidth={2} />
              </div>
              أكبر المديونيات
            </h3>
            <span className="text-xs bg-red-50 text-red-700 px-2.5 py-1 rounded-md font-bold border border-red-100 shadow-sm">
              أولوية التحصيل
            </span>
          </div>

          <div className="flex-1 overflow-hidden">
            {topDebtors.length > 0 ? (
              <div className="space-y-3">
                {topDebtors.map((debtor, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-sm hover:border-slate-200 transition-all group"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 font-bold shadow-sm">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                          {debtor.name}
                        </p>
                        <p className="text-xs font-medium text-slate-500 mt-0.5">
                          {debtor.grade}
                        </p>
                      </div>
                    </div>
                    <div className="text-end">
                      <p className="text-red-600 font-bold text-sm">
                        {debtor.amount} ج.م
                      </p>
                      <a
                        href={`https://wa.me/2${debtor.phone}`}
                        target="_blank"
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1 justify-end mt-1 transition-colors"
                      >
                        تواصل <ArrowUpRight size={12} strokeWidth={2.5} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <CheckCircle2
                  size={48}
                  className="mb-3 text-emerald-200"
                  strokeWidth={1.5}
                />
                <p className="text-sm font-medium">لا توجد مديونيات حالياً</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
