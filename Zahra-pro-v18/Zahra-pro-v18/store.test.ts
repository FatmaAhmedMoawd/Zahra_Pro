
import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './store';
import { Subject, Group, Student, Exam, Session, GradeLevel } from './types';

describe('useStore', () => {
  beforeEach(() => {
    useStore.setState({
      students: [],
      groups: [],
      subscriptions: [],
      payments: [],
      expenses: [],
      attendance: [],
      exams: [],
      examResults: [],
      sessions: [],
      settings: {
        appName: "Test App",
        teacherName: "Test Teacher",
        teacherInitial: "T",
        developerName: "Test Dev",
        currency: "EGP",
        countryCode: "+20",
        phoneRegex: "^01[0125][0-9]{8}$",
        riskDebtThreshold: 200,
        riskAbsenceThreshold: 3,
        attendanceAlertThreshold: 70,
        expiringSoonDays: 5
      }
    });
  });

  describe('restoreData', () => {
    it('should unlink students from non-existent groups', () => {
      const data = {
        groups: [{ id: 'g1', name: 'Group 1', subject: Subject.Science }],
        students: [
          { id: 's1', name: 'Student 1', groupId: 'g1', subject: Subject.Science },
          { id: 's2', name: 'Student 2', groupId: 'g2', subject: Subject.Science } // g2 does not exist
        ]
      };

      // Intentionally partial objects simulate real-world backup files that may be missing fields.
      // The restoreData function is designed to handle and sanitize such inputs.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      useStore.getState().restoreData(data as any);
      const { students } = useStore.getState();

      expect(students.find(s => s.id === 's1')?.groupId).toBe('g1');
      expect(students.find(s => s.id === 's2')?.groupId).toBeUndefined();
    });

    it('should default missing subjects to Science', () => {
      const data = {
        groups: [{ id: 'g1', name: 'Group 1' }], // Missing subject
        students: [{ id: 's1', name: 'Student 1' }] // Missing subject
      };

      // Intentionally partial objects to test subject defaulting migration.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      useStore.getState().restoreData(data as any);
      const { groups, students } = useStore.getState();

      expect(groups[0].subject).toBe(Subject.Science);
      expect(students[0].subject).toBe(Subject.Science);
    });
  });

  describe('deleteGroup', () => {
    it('should unlink students but not delete them', () => {
      const group: Group = { id: 'g1', name: 'Group 1', subject: Subject.Science, days: 'Mon', time: '10:00', grade: GradeLevel.Prep1 };
      const student: Student = { id: 's1', name: 'Student 1', groupId: 'g1', subject: Subject.Science, phone: '01000000000', parentPhone: '01000000000', grade: GradeLevel.Prep1, joinedAt: '2023-01-01' };

      useStore.getState().addGroup(group);
      useStore.getState().addStudent(student);

      useStore.getState().deleteGroup('g1');
      const { groups, students } = useStore.getState();

      expect(groups).toHaveLength(0);
      expect(students).toHaveLength(1);
      expect(students[0].groupId).toBeUndefined();
    });

    it('should delete associated exams and sessions', () => {
      const group: Group = { id: 'g1', name: 'Group 1', subject: Subject.Science, days: 'Mon', time: '10:00', grade: GradeLevel.Prep1 };
      const exam: Exam = { id: 'e1', groupId: 'g1', title: 'Exam 1', date: '2023-01-01', maxScore: 100, passingScore: 50 };
      const session: Session = { id: 'sess1', groupId: 'g1', date: '2023-01-01', topic: 'Intro' };

      useStore.getState().addGroup(group);
      useStore.getState().addExam(exam);
      useStore.getState().addSession(session);

      useStore.getState().deleteGroup('g1');
      const { exams, sessions } = useStore.getState();

      expect(exams).toHaveLength(0);
      expect(sessions).toHaveLength(0);
    });
  });
});
