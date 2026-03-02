import React, { useRef } from "react";
import { useStore } from "../store";
import { useUiStore } from "../uiStore";
import {
  Download,
  Upload,
  Trash2,
  Database,
  ShieldCheck,
  AlertTriangle,
  Sliders,
} from "lucide-react";
import { BackupData } from "../types";
import { APP_VERSION } from "../utils";
import { PageHeader } from "./ui/PageHeader";

export const Settings: React.FC = () => {
  const store = useStore();
  const { addToast, openConfirm } = useUiStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data: BackupData = {
      students: store.students,
      groups: store.groups,
      subscriptions: store.subscriptions,
      payments: store.payments,
      expenses: store.expenses,
      attendance: store.attendance,
      exams: store.exams,
      examResults: store.examResults,
      sessions: store.sessions,
      settings: store.settings,
      timestamp: new Date().toISOString(),
      version: APP_VERSION,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `al-moallim-backup-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast("تم تحميل نسخة احتياطية بنجاح", "success");
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string) as Partial<BackupData>;

        // Basic validation
        if (!Array.isArray(data.students) || !Array.isArray(data.payments)) {
          throw new Error("Invalid backup format");
        }

        openConfirm({
          title: "استعادة البيانات",
          message: `هل أنت متأكد من استعادة النسخة الاحتياطية؟ سيتم استبدال جميع البيانات الحالية ببيانات النسخة المؤرخة في ${new Date(data.timestamp || Date.now()).toLocaleDateString("ar-EG")}.`,
          variant: "danger",
          onConfirm: () => {
            store.restoreData(data);
            addToast("تم استعادة البيانات بنجاح", "success");
          },
        });
      } catch (error) {
        console.error(error);
        addToast("ملف النسخة الاحتياطية غير صالح", "error");
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = ""; // Reset
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    openConfirm({
      title: "حذف جميع البيانات",
      message:
        "تحذير شديد: سيتم حذف جميع الطلاب، الاشتراكات، والمدفوعات نهائياً. لا يمكن التراجع عن هذا الإجراء.",
      variant: "danger",
      onConfirm: () => {
        // We pass empty arrays to restoreData to clear everything
        store.restoreData({
          students: [],
          groups: [],
          subscriptions: [],
          payments: [],
          expenses: [],
          attendance: [],
          exams: [],
          examResults: [],
          sessions: [],
        });
        addToast("تم تصفير النظام بنجاح", "info");
      },
    });
  };

  const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    // PREVENTIVE COMMENT: Settings include both text fields (appName, teacherName) and number fields (thresholds).
    // Always check input type before coercing to Number to avoid storing NaN.
    store.updateSettings({ [name]: type === 'number' ? Number(value) : value });
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 min-w-0 overflow-x-hidden">
      <PageHeader
        title="الإعدادات"
        description="إدارة البيانات وإعدادات النظام"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* System Configuration */}
        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl shadow-sm border border-indigo-100/50">
              <Sliders size={26} strokeWidth={2} />
            </div>
            <div>
              <h3 className="font-bold text-xl text-slate-900">
                إعدادات النظام
              </h3>
              <p className="text-sm font-medium text-slate-500 mt-0.5">
                تخصيص بيانات التطبيق وقواعد التنبيهات
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="appName" className="text-sm font-bold text-slate-700">
                اسم التطبيق
              </label>
              <input
                id="appName"
                type="text"
                name="appName"
                value={store.settings.appName}
                onChange={handleSettingsChange}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-slate-900 transition-all"
              />
              <p className="text-xs font-medium text-slate-500">
                الاسم الذي يظهر في شريط التنقل وعنوان المتصفح.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="teacherName" className="text-sm font-bold text-slate-700">
                اسم المعلم / العنوان
              </label>
              <input
                id="teacherName"
                type="text"
                name="teacherName"
                value={store.settings.teacherName}
                onChange={handleSettingsChange}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-slate-900 transition-all"
              />
              <p className="text-xs font-medium text-slate-500">
                يظهر كعنوان فرعي تحت اسم التطبيق في القائمة الجانبية.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="riskDebtThreshold" className="text-sm font-bold text-slate-700">
                حد المديونية الخطر (ج.م)
              </label>
              <input
                id="riskDebtThreshold"
                type="number"
                name="riskDebtThreshold"
                value={store.settings.riskDebtThreshold}
                onChange={handleSettingsChange}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-slate-900 transition-all"
              />
              <p className="text-xs font-medium text-slate-500">
                سيتم تمييز الطالب كـ "في خطر" إذا تجاوزت ديونه هذا المبلغ.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="riskAbsenceThreshold" className="text-sm font-bold text-slate-700">
                حد الغياب الخطر (حصة)
              </label>
              <input
                id="riskAbsenceThreshold"
                type="number"
                name="riskAbsenceThreshold"
                value={store.settings.riskAbsenceThreshold}
                onChange={handleSettingsChange}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-slate-900 transition-all"
              />
              <p className="text-xs font-medium text-slate-500">
                عدد الحصص التي بعدها يعتبر الطالب كثير الغياب.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="expiringSoonDays" className="text-sm font-bold text-slate-700">
                تنبيه انتهاء الاشتراك (أيام)
              </label>
              <input
                id="expiringSoonDays"
                type="number"
                name="expiringSoonDays"
                value={store.settings.expiringSoonDays}
                onChange={handleSettingsChange}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-slate-900 transition-all"
              />
              <p className="text-xs font-medium text-slate-500">
                عدد الأيام قبل انتهاء الاشتراك لبدء التنبيه.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="attendanceAlertThreshold" className="text-sm font-bold text-slate-700">
                تنبيه انخفاض نسبة الحضور (%)
              </label>
              <input
                id="attendanceAlertThreshold"
                type="number"
                name="attendanceAlertThreshold"
                value={store.settings.attendanceAlertThreshold}
                onChange={handleSettingsChange}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-slate-900 transition-all"
              />
              <p className="text-xs font-medium text-slate-500">
                النسبة المئوية التي تحتها يظهر تنبيه في ملف الطالب.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Backup Section */}
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl shadow-sm border border-blue-100/50">
                <Database size={26} strokeWidth={2} />
              </div>
              <div>
                <h3 className="font-bold text-xl text-slate-900">
                  النسخ الاحتياطي
                </h3>
                <p className="text-sm font-medium text-slate-500 mt-0.5">
                  حفظ واسترجاع البيانات
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <button
                onClick={handleExport}
                className="w-full flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:bg-white hover:border-blue-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:border-blue-100 group-hover:bg-blue-50 transition-colors">
                    <Download
                      className="text-slate-500 group-hover:text-blue-600 transition-colors"
                      size={22}
                      strokeWidth={2}
                    />
                  </div>
                  <div className="text-start">
                    <p className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                      تصدير البيانات
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      حفظ نسخة كاملة على جهازك
                    </p>
                  </div>
                </div>
              </button>

              <button
                onClick={handleImportClick}
                className="w-full flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:bg-white hover:border-emerald-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:border-emerald-100 group-hover:bg-emerald-50 transition-colors">
                    <Upload
                      className="text-slate-500 group-hover:text-emerald-600 transition-colors"
                      size={22}
                      strokeWidth={2}
                    />
                  </div>
                  <div className="text-start">
                    <p className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                      استعادة البيانات
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      استرجاع نسخة محفوظة سابقاً
                    </p>
                  </div>
                </div>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".json"
                onChange={handleFileChange}
              />
            </div>

            <div className="mt-6 flex items-start gap-3 p-4 bg-blue-50/50 rounded-2xl text-sm text-blue-800 border border-blue-100/50">
              <ShieldCheck
                size={20}
                className="shrink-0 mt-0.5"
                strokeWidth={2}
              />
              <p className="font-medium leading-relaxed">
                بياناتك محفوظة محلياً على هذا الجهاز. يوصى بعمل نسخة احتياطية
                أسبوعياً لتجنب فقدان البيانات.
              </p>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-red-100">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3.5 bg-red-50 text-red-600 rounded-2xl shadow-sm border border-red-100/50">
                <AlertTriangle size={26} strokeWidth={2} />
              </div>
              <div>
                <h3 className="font-bold text-xl text-slate-900">
                  منطقة الخطر
                </h3>
                <p className="text-sm font-medium text-slate-500 mt-0.5">
                  إجراءات لا يمكن التراجع عنها
                </p>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="w-full flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-2xl hover:bg-red-600 hover:text-white hover:shadow-md hover:shadow-red-600/20 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-white rounded-xl shadow-sm border border-red-100 group-hover:border-red-500 group-hover:bg-red-500 transition-colors">
                  <Trash2
                    className="text-red-500 group-hover:text-white transition-colors"
                    size={22}
                    strokeWidth={2}
                  />
                </div>
                <div className="text-start">
                  <p className="font-bold text-red-700 group-hover:text-white transition-colors">
                    تصفير النظام بالكامل
                  </p>
                  <p className="text-xs font-medium text-red-600/80 group-hover:text-red-100 mt-0.5 transition-colors">
                    حذف جميع الطلاب والبيانات
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div >
  );
};
