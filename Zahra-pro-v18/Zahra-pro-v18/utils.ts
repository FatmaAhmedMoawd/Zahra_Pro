
import { Subscription, SubscriptionStatus, Payment, Student, Group, Exam } from './types';

export const APP_VERSION = '2.5.1';

export const generateId = (): string => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (crypto?.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 11);
};

export const toISODate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const parseISODate = (dateStr: string): Date => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const normalizeText = (text: string): string => {
  if (!text) return "";
  return text
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase();
};

// NEW: Helper to get Arabic day name for schedule matching
export const getArabicDayName = (date: Date): string => {
  const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  return days[date.getDay()];
};

/**
 * Calculates the next occurrence of a specific day of the week.
 * Handles both English and Arabic day names.
 * If the target day is today, it returns the date for next week (adds 7 days),
 * assuming "Next Session" implies a future date.
 */
export const getNextDayOfWeek = (dayName: string): Date | null => {
  const arabicDays = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const englishDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  let dayIndex = arabicDays.indexOf(dayName.trim());
  if (dayIndex === -1) {
    dayIndex = englishDays.findIndex(d => d.toLowerCase() === dayName.trim().toLowerCase());
  }

  if (dayIndex === -1) return null;

  const date = new Date();
  const todayDay = date.getDay();

  let daysUntil = dayIndex - todayDay;
  if (daysUntil <= 0) {
    daysUntil += 7;
  }

  date.setDate(date.getDate() + daysUntil);
  return date;
};

/**
 * Formats a 24-hour time string (HH:mm) to 12-hour format with AM/PM.
 * Example: "20:00" -> "08:00 PM"
 */
export const formatTime = (time: string): string => {
  if (!time) return '';
  const [hoursStr, minutesStr] = time.split(':');
  let hours = parseInt(hoursStr, 10);
  const minutes = minutesStr;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
};

/**
 * Removes all non-digit characters from a phone string.
 * Used for sanitizing inputs before validation and storage.
 */
export const sanitizePhone = (phone: string): string => {
  return phone.replace(/\D/g, '');
};

/**
 * Validates Egyptian mobile numbers.
 * Must start with 010, 011, 012, or 015 and be followed by 8 digits.
 * Expects sanitized input (digits only).
 */
export const isValidEgyptianPhone = (phone: string): boolean => {
  const regex = /^01[0125][0-9]{8}$/;
  return regex.test(phone);
};

/**
 * REGRESSION PREVENTED: WhatsApp URL Formatting
 * Ensures Egyptian numbers are correctly formatted for the wa.me API.
 * - Removes non-digits.
 * - Handles '0' prefix (010...) -> 2010...
 * - Handles raw input (10...) -> 2010...
 * - Preserves existing country code (2010...) -> 2010...
 */
export const formatWhatsAppUrl = (phone: string, message?: string): string | null => {
  if (!phone) return null;
  let cleanPhone = sanitizePhone(phone);

  // Standardize Egyptian numbers
  if (cleanPhone.startsWith('0')) cleanPhone = cleanPhone.substring(1);
  if (!cleanPhone.startsWith('20')) cleanPhone = '20' + cleanPhone;

  const url = `https://wa.me/${cleanPhone}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
};

export const resizeAndCompressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

/**
 * CRITICAL BUSINESS LOGIC - REGRESSION GUARD
 * ----------------------------------------
 * Logic Priority Rule:
 * 1. Cancelled (isActive: false) -> Status: Cancelled
 * 2. Pending Payment (paid < total) -> Status: PendingPayment
 *    -> MUST be checked before Expiration. Debt tracking is higher priority than time tracking.
 * 3. Expired (endDate < today) -> Status: Expired
 * 4. Expiring Soon (endDate <= today + threshold) -> Status: ExpiringSoon
 * 5. Active -> Status: Active
 * 
 * DO NOT CHANGE ORDER WITHOUT VALIDATION.
 */
export const getSubscriptionStatus = (sub: Subscription, expiringThreshold = 5): SubscriptionStatus => {
  if (!sub.isActive) return SubscriptionStatus.Cancelled;

  // Fix: Prioritize debt over expiration. If a student owes money, that is the primary status.
  if (sub.paidAmount < sub.totalAmount) return SubscriptionStatus.PendingPayment;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const endDate = parseISODate(sub.endDate);
  const diffTime = endDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return SubscriptionStatus.Expired;
  if (diffDays <= expiringThreshold) return SubscriptionStatus.ExpiringSoon;

  return SubscriptionStatus.Active;
};

export const printReceipt = (payment: Payment, student: Student, sub: Subscription, appName = 'Zahra Pro'): boolean => {
  const printWindow = window.open('', '_blank', 'width=400,height=600');
  if (!printWindow) return false;

  const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>إيصال دفع - ${student.name}</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Cairo', sans-serif; padding: 20px; text-align: center; border: 2px solid #000; margin: 10px; }
          .header { margin-bottom: 20px; border-bottom: 2px dashed #000; padding-bottom: 15px; }
          .title { font-size: 24px; font-weight: bold; margin: 0; }
          .subtitle { font-size: 14px; color: #555; }
          .content { text-align: right; margin: 20px 0; }
          .row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 16px; border-bottom: 1px solid #eee; padding-bottom: 5px; }
          .label { font-weight: bold; }
          .value { font-family: monospace; font-size: 18px; }
          .total { font-size: 24px; font-weight: bold; margin-top: 20px; border-top: 2px dashed #000; padding-top: 10px; }
          .footer { margin-top: 30px; font-size: 12px; color: #777; }
          @media print {
            body { border: none; margin: 0; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">${appName}</h1>
          <p class="subtitle">إيصال استلام نقدية</p>
        </div>
        <div class="content">
          <div class="row">
            <span class="label">التاريخ:</span>
            <span class="value">${payment.date}</span>
          </div>
          <div class="row">
            <span class="label">اسم الطالب:</span>
            <span class="value" style="font-family: 'Cairo'">${student.name}</span>
          </div>
          <div class="row">
            <span class="label">الصف:</span>
            <span class="value" style="font-family: 'Cairo'">${student.grade}</span>
          </div>
           <div class="row">
            <span class="label">عن فترة:</span>
            <span class="value" style="font-size:14px">${sub.startDate} إلى ${sub.endDate}</span>
          </div>
          <div class="row">
            <span class="label">طريقة الدفع:</span>
            <span class="value" style="font-family: 'Cairo'">${payment.method === 'VodafoneCash' ? 'فودافون كاش' : payment.method === 'InstaPay' ? 'إنستا باي' : 'نقدي'}</span>
          </div>
        </div>
        <div class="total">
          المبلغ: ${payment.amount} ج.م
        </div>
        <div class="footer">
          تم الإصدار آلياً بواسطة نظام ${appName}
          <br>
          رقم الإيصال: ${payment.id.substring(0, 8)}
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

  // eslint-disable-next-line @typescript-eslint/no-deprecated
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  return true;
};

// NEW: Function to print exam gradesheet
export const printExamGradesheet = (exam: Exam, group: Group, students: Student[], appName = 'Zahra Pro'): boolean => {
  const printWindow = window.open('', '_blank', 'width=800,height=1000');
  if (!printWindow) return false;

  const rows = students.map((s, index) => `
        <tr>
            <td>${index + 1}</td>
            <td style="text-align: right; padding-right: 15px;">${s.name}</td>
            <td>${s.phone}</td>
            <td></td>
            <td></td>
        </tr>
    `).join('');

  const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>كشف رصد درجات - ${exam.title}</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Cairo', sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
          h1 { margin: 0 0 10px 0; font-size: 24px; }
          .info { display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; margin-bottom: 20px; }
          table { w-full; border-collapse: collapse; width: 100%; margin-top: 20px; }
          th, td { border: 1px solid #000; padding: 10px; text-align: center; }
          th { background-color: #f0f0f0; }
          .footer { margin-top: 40px; font-size: 12px; text-align: left; }
          @media print {
            body { padding: 0; }
            th { background-color: #eee !important; -webkit-print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>كشف رصد درجات الامتحان</h1>
          <p>${exam.title}</p>
        </div>
        <div class="info">
           <span>المجموعة: ${group.name}</span>
           <span>التاريخ: ${exam.date}</span>
           <span>الدرجة العظمى: ${exam.maxScore}</span>
        </div>
        <table>
            <thead>
                <tr>
                    <th style="width: 50px;">#</th>
                    <th>اسم الطالب</th>
                    <th style="width: 120px;">رقم الهاتف</th>
                    <th style="width: 100px;">الدرجة</th>
                    <th style="width: 150px;">ملاحظات</th>
                </tr>
            </thead>
            <tbody>
                ${rows}
            </tbody>
        </table>
        <div class="footer">
           تم الإصدار بواسطة نظام ${appName}
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

  // eslint-disable-next-line @typescript-eslint/no-deprecated
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  return true;
}

// NEW: Function to print empty attendance sheet
export const printAttendanceSheet = (group: Group, students: Student[], appName = 'Zahra Pro'): boolean => {
  const printWindow = window.open('', '_blank', 'width=800,height=1000');
  if (!printWindow) return false;

  // Create 4 empty columns for dates
  const dateColumns = Array(4).fill('<th style="width: 80px;">التاريخ:<br>/</th>').join('');
  const emptyCells = Array(4).fill('<td></td>').join('');

  const rows = students.map((s, index) => `
        <tr>
            <td>${index + 1}</td>
            <td style="text-align: right; padding-right: 15px;">${s.name}</td>
            <td style="font-family: monospace;">${s.phone}</td>
            ${emptyCells}
            <td></td>
        </tr>
    `).join('');

  const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>كشف حضور - ${group.name}</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Cairo', sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 15px; }
          h1 { margin: 0 0 5px 0; font-size: 22px; }
          .subtitle { margin: 0; font-size: 16px; color: #555; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
          th, td { border: 1px solid #000; padding: 8px; text-align: center; }
          th { background-color: #f0f0f0; height: 40px; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .footer { margin-top: 30px; font-size: 10px; text-align: left; color: #777; }
          @media print {
            body { padding: 0; }
            th { background-color: #eee !important; -webkit-print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>كشف متابعة حضور وغياب</h1>
          <p class="subtitle">المجموعة: ${group.name} | الصف: ${group.grade}</p>
        </div>
        <table>
            <thead>
                <tr>
                    <th style="width: 40px;">#</th>
                    <th>اسم الطالب</th>
                    <th style="width: 100px;">رقم الهاتف</th>
                    ${dateColumns}
                    <th>ملاحظات</th>
                </tr>
            </thead>
            <tbody>
                ${rows}
            </tbody>
        </table>
        <div class="footer">
           تم الإصدار بواسطة نظام ${appName}
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

  // eslint-disable-next-line @typescript-eslint/no-deprecated
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  return true;
};