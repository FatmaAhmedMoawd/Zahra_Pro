import { describe, it, expect } from 'vitest';
import { normalizeText, sanitizePhone, isValidEgyptianPhone, formatWhatsAppUrl, getSubscriptionStatus, toISODate, parseISODate, getArabicDayName, formatTime } from './utils';
import { Subscription, SubscriptionStatus } from './types';

describe('utils', () => {
  describe('Date Helpers', () => {
    it('toISODate formats date correctly', () => {
      const date = new Date(2023, 0, 1); // Jan 1, 2023
      expect(toISODate(date)).toBe('2023-01-01');
    });

    it('parseISODate parses date string correctly', () => {
      const date = parseISODate('2023-01-01');
      expect(date.getFullYear()).toBe(2023);
      expect(date.getMonth()).toBe(0); // Jan is 0
      expect(date.getDate()).toBe(1);
    });

    it('getArabicDayName returns correct day name', () => {
      const sunday = new Date(2023, 0, 1); // Jan 1, 2023 was a Sunday
      expect(getArabicDayName(sunday)).toBe('الأحد');
      
      const monday = new Date(2023, 0, 2);
      expect(getArabicDayName(monday)).toBe('الاثنين');
    });

    it('formatTime formats 24h to 12h correctly', () => {
      expect(formatTime('20:00')).toBe('08:00 PM');
      expect(formatTime('08:00')).toBe('08:00 AM');
      expect(formatTime('12:00')).toBe('12:00 PM');
      expect(formatTime('00:00')).toBe('12:00 AM');
      expect(formatTime('15:30')).toBe('03:30 PM');
      expect(formatTime('')).toBe('');
    });
  });

  describe('normalizeText', () => {
    it('normalizes arabic text', () => {
      expect(normalizeText('أحمد')).toBe('احمد');
      expect(normalizeText('مدرسة')).toBe('مدرسه');
      expect(normalizeText('منى')).toBe('مني');
    });

    it('handles empty string', () => {
      expect(normalizeText('')).toBe('');
    });
  });

  describe('sanitizePhone', () => {
    it('removes non-digits', () => {
      expect(sanitizePhone('010-1234-5678')).toBe('01012345678');
      expect(sanitizePhone('(010) 1234 5678')).toBe('01012345678');
    });
  });

  describe('isValidEgyptianPhone', () => {
    it('validates correct numbers', () => {
      expect(isValidEgyptianPhone('01012345678')).toBe(true);
      expect(isValidEgyptianPhone('01112345678')).toBe(true);
      expect(isValidEgyptianPhone('01212345678')).toBe(true);
      expect(isValidEgyptianPhone('01512345678')).toBe(true);
    });

    it('invalidates incorrect numbers', () => {
      expect(isValidEgyptianPhone('01312345678')).toBe(false); // Wrong prefix
      expect(isValidEgyptianPhone('0101234567')).toBe(false); // Too short
      expect(isValidEgyptianPhone('010123456789')).toBe(false); // Too long
      expect(isValidEgyptianPhone('12345678901')).toBe(false); // Doesn't start with 01
    });
  });

  describe('formatWhatsAppUrl', () => {
    it('formats egyptian numbers', () => {
      expect(formatWhatsAppUrl('01012345678')).toBe('https://wa.me/201012345678');
      expect(formatWhatsAppUrl('1012345678')).toBe('https://wa.me/201012345678');
      expect(formatWhatsAppUrl('201012345678')).toBe('https://wa.me/201012345678');
    });

    it('adds message if provided', () => {
      expect(formatWhatsAppUrl('01012345678', 'hello')).toBe('https://wa.me/201012345678?text=hello');
    });
  });

  describe('getSubscriptionStatus', () => {
    const baseSub: Subscription = {
      id: '1',
      studentId: '1',
      startDate: '2023-01-01',
      endDate: '2023-02-01',
      totalAmount: 100,
      paidAmount: 100,
      isActive: true,
      logs: []
    };

    it('returns Cancelled if isActive is false', () => {
      expect(getSubscriptionStatus({ ...baseSub, isActive: false })).toBe(SubscriptionStatus.Cancelled);
    });

    it('returns PendingPayment if paidAmount < totalAmount', () => {
      expect(getSubscriptionStatus({ ...baseSub, paidAmount: 50 })).toBe(SubscriptionStatus.PendingPayment);
    });

    it('returns Expired if endDate is in the past', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const endDate = toISODate(pastDate);
      expect(getSubscriptionStatus({ ...baseSub, endDate })).toBe(SubscriptionStatus.Expired);
    });

    it('returns ExpiringSoon if endDate is within threshold', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 2);
      const endDate = toISODate(futureDate);
      expect(getSubscriptionStatus({ ...baseSub, endDate }, 5)).toBe(SubscriptionStatus.ExpiringSoon);
    });

    it('returns Active if endDate is far in future', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const endDate = toISODate(futureDate);
      expect(getSubscriptionStatus({ ...baseSub, endDate }, 5)).toBe(SubscriptionStatus.Active);
    });
  });
});
