
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Student, Subscription, Payment, Subject, SubscriptionLog, AttendanceRecord, Group, Expense, Exam, ExamResult, Session, SystemSettings, BackupData } from './types';
import { generateId } from './utils';

interface AppState {
  students: Student[];
  groups: Group[];
  subscriptions: Subscription[];
  payments: Payment[];
  expenses: Expense[];
  attendance: AttendanceRecord[];
  exams: Exam[];
  examResults: ExamResult[];
  sessions: Session[];
  settings: SystemSettings;

  addStudent: (student: Student) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;

  addGroup: (group: Group) => void;
  updateGroup: (group: Group) => void;
  deleteGroup: (id: string) => void;

  addSubscription: (subscription: Subscription) => void;
  updateSubscription: (subscription: Subscription) => void;
  cancelSubscription: (id: string) => void;
  deleteSubscription: (id: string) => void;

  addPayment: (payment: Payment) => void;
  deletePayment: (id: string) => void;

  addExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;

  markAttendance: (record: AttendanceRecord) => void;
  markBatchAttendance: (records: AttendanceRecord[]) => void;

  addExam: (exam: Exam) => void;
  updateExam: (exam: Exam) => void;
  deleteExam: (id: string) => void;

  batchAddExamResults: (results: ExamResult[]) => void;
  deleteExamResult: (examId: string, studentId: string) => void;

  // NEW Session Actions
  addSession: (session: Session) => void;
  updateSession: (session: Session) => void;
  deleteSession: (id: string) => void;

  updateSettings: (settings: Partial<SystemSettings>) => void;
  restoreData: (data: Partial<BackupData>) => void;
}

const createLog = (action: SubscriptionLog['action'], details: string): SubscriptionLog => ({
  id: generateId(),
  date: new Date().toISOString(),
  action,
  details
});

const initialGroups: Group[] = [];
const initialStudents: Student[] = [];
const initialSubscriptions: Subscription[] = [];
const initialPayments: Payment[] = [];
const initialExpenses: Expense[] = [];
const initialAttendance: AttendanceRecord[] = [];
const initialExams: Exam[] = [];
const initialResults: ExamResult[] = [];
const initialSessions: Session[] = [];
const initialSettings: SystemSettings = {
  appName: "Zahra Pro",
  teacherName: "الأستاذ",
  teacherInitial: "أ",
  developerName: "المطور",
  currency: "ج.م",
  countryCode: "+20",
  phoneRegex: "^01[0125][0-9]{8}$",
  riskDebtThreshold: 200,
  riskAbsenceThreshold: 3,
  attendanceAlertThreshold: 70,
  expiringSoonDays: 5
};

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      students: initialStudents,
      groups: initialGroups,
      subscriptions: initialSubscriptions,
      payments: initialPayments,
      expenses: initialExpenses,
      attendance: initialAttendance,
      exams: initialExams,
      examResults: initialResults,
      sessions: initialSessions,
      settings: initialSettings,

      restoreData: (data) => set(() => {
        let restoredGroups = Array.isArray(data.groups) ? data.groups : [];

        // MIGRATION: Ensure all groups have a subject and location (optional)
        restoredGroups = restoredGroups.map((g: Partial<Group>) => ({
          ...g,
          subject: g.subject || Subject.Science, // Default to Science if missing
          location: g.location || undefined
        }) as Group);

        const validGroupIds = new Set(restoredGroups.map((g: Group) => g.id));

        // REGRESSION GUARD: Referential Integrity Check
        // Do not remove this block. It ensures that when restoring backup data,
        // we don't end up with orphans (students pointing to non-existent groups).

        // 1. Unlink students from groups that no longer exist AND backfill missing subjects
        const sanitizedStudents = (Array.isArray(data.students) ? data.students : []).map((s: Partial<Student>) => ({
          ...s,
          subject: s.subject || Subject.Science, // REGRESSION FIX: Ensure subject exists
          groupId: (s.groupId && validGroupIds.has(s.groupId)) ? s.groupId : undefined
        }) as Student);

        // 2. Remove sessions linked to groups that no longer exist (Dead Code Cleanup)
        const sanitizedSessions = (Array.isArray(data.sessions) ? data.sessions : []).filter((s: Session) =>
          validGroupIds.has(s.groupId)
        );

        // 3. Remove exams linked to groups that no longer exist
        const sanitizedExams = (Array.isArray(data.exams) ? data.exams : []).filter((e: Exam) =>
          validGroupIds.has(e.groupId)
        );
        const validExamIds = new Set(sanitizedExams.map((e: Exam) => e.id));

        // 4. Remove results linked to exams that no longer exist
        const sanitizedResults = (Array.isArray(data.examResults) ? data.examResults : []).filter((r: ExamResult) =>
          validExamIds.has(r.examId)
        );

        return {
          students: sanitizedStudents,
          groups: restoredGroups,
          subscriptions: Array.isArray(data.subscriptions) ? data.subscriptions : [],
          payments: Array.isArray(data.payments) ? data.payments : [],
          expenses: Array.isArray(data.expenses) ? data.expenses : [],
          attendance: Array.isArray(data.attendance) ? data.attendance : [],
          exams: sanitizedExams,
          examResults: sanitizedResults,
          sessions: sanitizedSessions,
          settings: data.settings || initialSettings
        };
      }),

      addStudent: (student) => set((state) => ({ students: [...state.students, student] })),

      updateStudent: (updatedStudent) => set((state) => ({
        students: state.students.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
      })),

      deleteStudent: (id) => set((state) => {
        // REGRESSION GUARD: Order is important. Calculate IDs before deletion.
        const studentSubIds = state.subscriptions
          .filter(sub => sub.studentId === id)
          .map(sub => sub.id);

        return {
          students: state.students.filter((s) => s.id !== id),
          subscriptions: state.subscriptions.filter(sub => sub.studentId !== id),
          payments: state.payments.filter(p => !studentSubIds.includes(p.subscriptionId)),
          attendance: state.attendance.filter(a => a.studentId !== id),
          examResults: state.examResults.filter(r => r.studentId !== id)
        };
      }),

      addGroup: (group) => set((state) => ({ groups: [...state.groups, group] })),

      updateGroup: (updatedGroup) => set((state) => ({
        groups: state.groups.map((g) => (g.id === updatedGroup.id ? updatedGroup : g))
      })),

      deleteGroup: (id) => set((state) => {
        const groupExamIds = state.exams.filter(e => e.groupId === id).map(e => e.id);

        return {
          groups: state.groups.filter((g) => g.id !== id),
          // REGRESSION GUARD: Soft Delete - Disconnect students, do NOT delete them.
          students: state.students.map(s => s.groupId === id ? { ...s, groupId: undefined } : s),
          // SAFETY: Delete sessions associated with this group to prevent orphaned academic logs
          sessions: state.sessions.filter(s => s.groupId !== id),
          // SAFETY: Delete exams and results associated with this group
          exams: state.exams.filter(e => e.groupId !== id),
          examResults: state.examResults.filter(r => !groupExamIds.includes(r.examId))
        };
      }),

      addSubscription: (subscription) => set((state) => {
        if (subscription.logs.length === 0) {
          subscription.logs = [createLog('create', 'تم إنشاء الاشتراك جديد')];
        }
        return { subscriptions: [...state.subscriptions, subscription] };
      }),

      updateSubscription: (updatedSub) => set((state) => {
        const oldSub = state.subscriptions.find(s => s.id === updatedSub.id);
        if (!oldSub) return state;

        const logs = [...oldSub.logs];
        const changes: string[] = [];

        if (oldSub.totalAmount !== updatedSub.totalAmount) {
          changes.push(`تعديل القيمة من ${oldSub.totalAmount} إلى ${updatedSub.totalAmount}`);
        }
        if (oldSub.startDate !== updatedSub.startDate) {
          changes.push(`تعديل البدء من ${oldSub.startDate} إلى ${updatedSub.startDate}`);
        }
        if (oldSub.endDate !== updatedSub.endDate) {
          changes.push(`تعديل الانتهاء من ${oldSub.endDate} إلى ${updatedSub.endDate}`);
        }

        if (changes.length > 0) {
          logs.push(createLog('update', changes.join('، ')));
        }

        return {
          subscriptions: state.subscriptions.map((s) =>
            s.id === updatedSub.id ? { ...updatedSub, logs } : s
          )
        };
      }),

      cancelSubscription: (id) => set((state) => ({
        subscriptions: state.subscriptions.map((s) => {
          if (s.id === id) {
            return {
              ...s,
              isActive: false,
              logs: [...s.logs, createLog('cancel', 'تم إلغاء الاشتراك')]
            };
          }
          return s;
        })
      })),

      deleteSubscription: (id) => set((state) => ({
        subscriptions: state.subscriptions.filter(s => s.id !== id),
        payments: state.payments.filter(p => p.subscriptionId !== id)
      })),

      addPayment: (payment) => set((state) => {
        const subIndex = state.subscriptions.findIndex(s => s.id === payment.subscriptionId);
        const newSubscriptions = [...state.subscriptions];

        if (subIndex >= 0) {
          const sub = newSubscriptions[subIndex];
          const newPaidAmount = sub.paidAmount + payment.amount;
          const logs = [...sub.logs, createLog('payment', `دفع مبلغ ${payment.amount} ج.م (${payment.method === 'VodafoneCash' ? 'فودافون كاش' : payment.method === 'InstaPay' ? 'إنستا باي' : 'نقدي'})`)];

          newSubscriptions[subIndex] = {
            ...sub,
            paidAmount: newPaidAmount,
            logs
          };
        }

        return {
          payments: [...state.payments, payment],
          subscriptions: newSubscriptions
        };
      }),

      deletePayment: (id) => set((state) => {
        const payment = state.payments.find(p => p.id === id);
        if (!payment) return state;

        const subIndex = state.subscriptions.findIndex(s => s.id === payment.subscriptionId);
        const newSubscriptions = [...state.subscriptions];

        if (subIndex >= 0) {
          const sub = newSubscriptions[subIndex];
          const newPaidAmount = Math.max(0, sub.paidAmount - payment.amount);
          const logs = [...sub.logs, createLog('update', `تم حذف دفعة بقيمة ${payment.amount} ج.م وتصحيح الرصيد`)];

          newSubscriptions[subIndex] = {
            ...sub,
            paidAmount: newPaidAmount,
            logs
          };
        }

        return {
          payments: state.payments.filter(p => p.id !== id),
          subscriptions: newSubscriptions
        };
      }),

      addExpense: (expense) => set((state) => ({
        expenses: [...state.expenses, expense]
      })),

      deleteExpense: (id) => set((state) => ({
        expenses: state.expenses.filter(e => e.id !== id)
      })),

      markAttendance: (record) => set((state) => {
        const existingIndex = state.attendance.findIndex(a => a.studentId === record.studentId && a.date === record.date);
        if (existingIndex >= 0) {
          const newAttendance = [...state.attendance];
          newAttendance[existingIndex] = { ...record, id: newAttendance[existingIndex].id };
          return { attendance: newAttendance };
        }
        return { attendance: [...state.attendance, record] };
      }),

      markBatchAttendance: (records) => set((state) => {
        const recordKeys = new Set(records.map(r => `${r.studentId}_${r.date}`));
        const filteredAttendance = state.attendance.filter(a => !recordKeys.has(`${a.studentId}_${a.date}`));
        return {
          attendance: [...filteredAttendance, ...records]
        };
      }),

      addExam: (exam) => set((state) => ({ exams: [...state.exams, exam] })),

      updateExam: (updatedExam) => set((state) => ({
        exams: state.exams.map(e => e.id === updatedExam.id ? updatedExam : e)
      })),

      deleteExam: (id) => set((state) => ({
        exams: state.exams.filter(e => e.id !== id),
        examResults: state.examResults.filter(r => r.examId !== id)
      })),

      batchAddExamResults: (results) => set((state) => {
        const keys = new Set(results.map(r => `${r.examId}_${r.studentId}`));
        const filtered = state.examResults.filter(r => !keys.has(`${r.examId}_${r.studentId}`));
        return { examResults: [...filtered, ...results] };
      }),

      deleteExamResult: (examId, studentId) => set((state) => ({
        examResults: state.examResults.filter(r => !(r.examId === examId && r.studentId === studentId))
      })),

      // Session Actions
      addSession: (session) => set((state) => ({ sessions: [...state.sessions, session] })),
      updateSession: (updatedSession) => set((state) => ({
        sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s)
      })),
      deleteSession: (id) => set((state) => ({
        sessions: state.sessions.filter(s => s.id !== id)
      })),

      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),
    }),
    {
      name: 'zahra-pro-storage',
      partialize: (state) => ({
        students: state.students,
        groups: state.groups,
        subscriptions: state.subscriptions,
        payments: state.payments,
        expenses: state.expenses,
        attendance: state.attendance,
        exams: state.exams,
        examResults: state.examResults,
        sessions: state.sessions,
        settings: state.settings
      }),
    }
  )
);