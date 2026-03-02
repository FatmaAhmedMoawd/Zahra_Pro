
export enum GradeLevel {
  Primary4 = 'الصف الرابع الابتدائي',
  Primary5 = 'الصف الخامس الابتدائي',
  Primary6 = 'الصف السادس الابتدائي',
  Prep1 = 'الصف الأول الإعدادي',
  Prep2 = 'الصف الثاني الإعدادي',
  Prep3 = 'الصف الثالث الإعدادي',
  Sec1 = 'الصف الأول الثانوي',
  Sec2 = 'الصف الثاني الثانوي',
  Sec3 = 'الصف الثالث الثانوي',
}

export enum Subject {
  Science = 'علوم',
  Chemistry = 'كيمياء',
  Physics = 'فيزياء',
  Biology = 'أحياء',
}

export interface SystemSettings {
  appName: string;
  teacherName: string;
  teacherInitial: string;
  developerName: string;
  currency: string;
  countryCode: string;
  phoneRegex: string;
  riskDebtThreshold: number;
  riskAbsenceThreshold: number;
  attendanceAlertThreshold: number;
  expiringSoonDays: number;
}

export interface Group {
  id: string;
  name: string; // e.g., "مجموعة الأحد 5م"
  grade: GradeLevel;
  subject: Subject; // Linked subject for the group
  days: string; // e.g., "Sunday, Tuesday"
  time: string;
  location?: string; // e.g. "Center Name"
  maxStudents?: number;
}

export interface Student {
  id: string;
  name: string;
  phone: string;
  parentPhone: string;
  grade: GradeLevel;
  groupId?: string; // Link to Group. NOTE: If null, student is not currently assigned to a group.
  subject: Subject;
  notes?: string;
  joinedAt: string;
}

export enum SubscriptionStatus {
  Active = 'نشط',
  ExpiringSoon = 'ينتهي قريباً',
  Expired = 'منتهي',
  PendingPayment = 'بانتظار الدفع',
  Cancelled = 'ملغي',
}

export interface Payment {
  id: string;
  subscriptionId: string;
  amount: number;
  date: string;
  method: 'Cash' | 'VodafoneCash' | 'InstaPay';
  proofUrl?: string; // Data URL for the image
  notes?: string;
}

export enum ExpenseCategory {
  Rent = 'إيجار قاعة',
  Printing = 'طباعة مذكرات',
  Marketing = 'دعاية وإعلان',
  Salaries = 'رواتب مساعدين',
  Hospitality = 'ضيافة',
  Other = 'نثريات',
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
  notes?: string;
}

export interface SubscriptionLog {
  id: string;
  date: string;
  action: 'create' | 'update' | 'cancel' | 'payment' | 'renew';
  details: string;
}

export interface Subscription {
  id: string;
  studentId: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  paidAmount: number;
  isActive: boolean;
  logs: SubscriptionLog[];
}

export type SubscriptionWithDetails = Subscription & {
  student: Student;
  status: SubscriptionStatus;
  remainingAmount: number;
};

export type AttendanceStatus = 'present' | 'absent' | 'excused';

/**
 * Attendance Record
 * ARCHITECTURE NOTE: This record links a Student to a Date.
 * It does NOT strictly link to a Group ID to allow for students moving between groups
 * without losing their historical attendance data.
 */
export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note?: string;
}

// --- NEW ACADEMIC TYPES ---
export interface Exam {
  id: string;
  title: string; // e.g., "Quiz 1 - Forces"
  date: string;
  groupId: string; // Link to Group
  maxScore: number;
  passingScore: number;
}

export interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  score: number;
  notes?: string;
}

export interface StudentStats {
  totalSubs: number;
  totalPaid: number;
  balance: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  statusConfig: { label: string; color: string; icon?: any };
  attendanceRate: number;
  avgExamScore: number;
  groupName: string;
}

export interface StudentData {
  subs: SubscriptionWithDetails[];
  payments: Payment[];
  attendance: AttendanceRecord[];
  exams: (ExamResult & { exam?: Exam })[];
  chartData: { name: string; date: string; score: number }[];
  stats: StudentStats;
  group?: Group;
  nextSession: { date: string; time: string } | null;
  recentActivity: { type: string; date: string; title: string; details: string }[];
}

/**
 * Session (Lesson Log)
 * Represents the academic content taught to a specific group on a specific date.
 * Used to display "What we took today" in student profiles.
 */
export interface Session {
  id: string;
  groupId: string;
  date: string; // YYYY-MM-DD
  topic: string; // e.g. "Newton's First Law"
  homework?: string; // e.g. "Page 55, Ex 1-3"
  notes?: string;
}

// Data Shape for Import/Export validation
export interface BackupData {
  students: Student[];
  groups: Group[];
  subscriptions: Subscription[];
  payments: Payment[];
  expenses: Expense[];
  attendance: AttendanceRecord[];
  exams: Exam[];
  examResults: ExamResult[];
  sessions: Session[];
  timestamp: string;
  version: string;
  settings?: SystemSettings;
}
