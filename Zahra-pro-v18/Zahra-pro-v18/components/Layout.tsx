import React, { useState, useMemo, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  GraduationCap,
  ClipboardCheck,
  Wallet,
  Settings,
  ScrollText,
  Search,
  X,
} from "lucide-react";
import { useStore } from "../store";
import { normalizeText, APP_VERSION } from "../utils";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
}) => {
  const { students, settings } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active tab based on current path
  const activeTab = useMemo(() => {
    const path = location.pathname.split('/')[1] || 'dashboard';
    return path;
  }, [location.pathname]);

  const setActiveTab = (tabId: string) => {
    void navigate(tabId === 'dashboard' ? '/' : `/${tabId}`);
  };

  // PREVENTIVE COMMENT: When adding a new nav item here, ensure you also add the corresponding route in App.tsx.
  // PREVENTIVE COMMENT: 'shortLabel' must be extremely concise to prevent truncation/overflow in the 7-item mobile bottom navigation bar.
  const navItems = [
    { id: "dashboard", label: "الرئيسية", shortLabel: "الرئيسية", icon: LayoutDashboard },
    { id: "directory", label: "الطلاب والمجموعات", shortLabel: "الطلاب", icon: Users },
    { id: "attendance", label: "الحضور والدروس", shortLabel: "الحضور", icon: ClipboardCheck },
    { id: "exams", label: "الامتحانات", shortLabel: "الامتحانات", icon: ScrollText },
    { id: "financials", label: "الماليات", shortLabel: "الماليات", icon: Wallet },
    { id: "reports", label: "التقارير", shortLabel: "التقارير", icon: BarChart3 },
    { id: "settings", label: "الإعدادات", shortLabel: "الإعدادات", icon: Settings },
  ];

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const term = normalizeText(searchQuery);
    const phoneTerm = term.replace(/\D/g, ""); // Extract digits for phone search

    return students
      .filter((s) => {
        // REGRESSION GUARD: Sanitize legacy student data (phones with dashes) during search comparison.
        // This ensures searching "010123" finds "010-123" created in previous versions.
        const sanitizedPhone = s.phone.replace(/\D/g, "");
        const sanitizedParentPhone = s.parentPhone.replace(/\D/g, "");

        return (
          normalizeText(s.name).includes(term) ||
          (phoneTerm.length > 3 && sanitizedPhone.includes(phoneTerm)) ||
          (phoneTerm.length > 3 && sanitizedParentPhone.includes(phoneTerm))
        );
      })
      .slice(0, 5); // Limit to 5 results
  }, [students, searchQuery]);

  const handleSearchResultClick = (studentId: string) => {
    void navigate(`/students/${studentId}`);
    setSearchQuery("");
    setIsSearchFocused(false);
  };

  return (
    <div className="h-screen bg-slate-50 flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Mobile Header */}
      <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between gap-3 shrink-0 z-20 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl text-white shadow-sm">
            <GraduationCap size={20} />
          </div>
          <h1 className="font-bold text-lg text-slate-900">{settings.appName}</h1>
        </div>
      </header>

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-[260px] bg-white border-e border-slate-200 flex-shrink-0 flex-col h-full z-30">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-md shadow-blue-600/20">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight text-slate-900">
              {settings.appName}
            </h1>
            <p className="text-slate-500 text-xs font-medium">
              {settings.teacherName}
            </p>
          </div>
        </div>

        <nav className="px-4 py-2 space-y-1.5 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 outline-none group
                  ${isActive
                    ? "bg-blue-50 text-blue-700 font-bold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                  }`}
              >
                <Icon
                  size={20}
                  className={`transition-transform duration-200 ${isActive ? "scale-110 text-blue-600" : "text-slate-400 group-hover:scale-110 group-hover:text-slate-600"}`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs text-slate-500 text-center">
            <p className="font-bold text-slate-700">إصدار رقم {APP_VERSION}</p>
            <p className="mt-1">صُمم خصيصاً للمعلمين</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col bg-slate-50 relative w-full">
        {/* Top Bar (Desktop & Mobile Unified Search Area) */}
        <div className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 md:px-8 md:py-4 flex justify-between items-center shrink-0 z-20">
          {/* Search Bar */}
          <div className="flex-1 max-w-xl relative" ref={searchRef}>
            <div className="relative group">
              <Search
                className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"
                size={18}
              />
              <input
                type="text"
                placeholder="ابحث عن طالب (الاسم أو الرقم)..."
                className="w-full bg-slate-100/80 border border-transparent rounded-full py-2.5 ps-10 pe-4 text-slate-900 text-sm font-medium placeholder-slate-500 focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchFocused(true);
                }}
                onFocus={() => setIsSearchFocused(true)}
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setIsSearchFocused(false);
                  }}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-slate-200/50 hover:bg-slate-200 rounded-full p-1 transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Search Results Dropdown */}
            {isSearchFocused && searchQuery && (
              <div className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 z-50">
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-slate-50">
                    {searchResults.map((student) => (
                      <button
                        key={student.id}
                        onClick={() => handleSearchResultClick(student.id)}
                        className="w-full p-3 flex items-center gap-3 hover:bg-slate-50 transition-colors text-start group"
                      >
                        <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm border border-blue-100">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                            {student.name}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                            <span className="bg-slate-100 px-1.5 py-0.5 rounded-md">
                              {student.grade}
                            </span>
                            <span>•</span>
                            <span className="font-mono">{student.phone}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center text-slate-500 text-sm">
                    لا توجد نتائج مطابقة
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile / Notifications Placeholder (Optional) */}
          <div className="hidden md:flex items-center gap-3 me-4">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-600/20 cursor-default border-2 border-white ring-2 ring-slate-100">
              م
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-10 scroll-smooth">
          <div className="max-w-7xl mx-auto w-full">{children}</div>
        </div>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav
        className="md:hidden bg-white/90 backdrop-blur-xl border-t border-slate-200 fixed bottom-0 inset-x-0 z-30 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]"
        role="navigation"
        aria-label="القائمة الرئيسية"
      >
        <div className="grid grid-cols-7 w-full px-1 py-1.5 pb-safe">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-all active:scale-95 outline-none min-h-[48px]
                  ${isActive
                    ? "text-blue-600 bg-blue-50 font-bold"
                    : "text-slate-400 hover:text-slate-700"
                  }`}
              >
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className={`transition-transform ${isActive ? "-translate-y-px" : ""}`}
                />
                <span className={`text-[9px] leading-tight truncate max-w-full px-0.5 ${isActive ? "font-bold" : "font-medium"}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
