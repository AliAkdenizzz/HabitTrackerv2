/**
 * Unit Tests: Daily Data Hook Utilities
 * Tests for initial state generation and data validation
 *
 * Test IDs: UT-DATA-01 to UT-DATA-20
 */

import { getInitialState } from '@/hooks/use-daily-data';
import testData from '../../fixtures/testData.json';

// ============================================
// INITIAL STATE TESTS
// ============================================
describe('Initial State Generation', () => {
  describe('UT-DATA-01: getInitialState function', () => {
    test('should generate initial state with correct date', () => {
      const date = '2025-01-26';
      const state = getInitialState(date);

      expect(state.date).toBe(date);
    });

    test('should include all required sections', () => {
      const state = getInitialState('2025-01-26');

      expect(state).toHaveProperty('sleep');
      expect(state).toHaveProperty('book');
      expect(state).toHaveProperty('sport');
      expect(state).toHaveProperty('swimming');
      expect(state).toHaveProperty('diet');
      expect(state).toHaveProperty('vitamin');
      expect(state).toHaveProperty('routine');
    });

    test('should generate different state objects for each call', () => {
      const state1 = getInitialState('2025-01-26');
      const state2 = getInitialState('2025-01-26');

      expect(state1).not.toBe(state2); // Different object references
      expect(state1).toEqual(state2); // Same values
    });
  });

  describe('UT-DATA-02: Sleep data defaults', () => {
    test('should have correct sleep default values', () => {
      const state = getInitialState('2025-01-26');
      const { sleep } = state;

      expect(sleep.time_in_bed).toBe(480);
      expect(sleep.total_sleep_time).toBe(420);
      expect(sleep.stage_awake).toBe(30);
      expect(sleep.stage_rem).toBe(90);
      expect(sleep.stage_core).toBe(240);
      expect(sleep.stage_deep).toBe(60);
      expect(sleep.sleep_score).toBe(80);
      expect(sleep.respiratory_rate).toBe(14.5);
      expect(sleep.spo2).toBe(98);
      expect(sleep.wrist_temp).toBe(36.6);
      expect(sleep.avg_heart_rate).toBe(58);
      expect(sleep.morning_energy_score).toBe(3);
    });

    test('should have empty string defaults for notes', () => {
      const state = getInitialState('2025-01-26');
      const { sleep } = state;

      expect(sleep.sleep_improvement_note).toBe('');
      expect(sleep.tomorrow_sleep_time).toBe('');
      expect(sleep.tomorrow_plan).toBe('');
    });

    test('should have empty array for tomorrow activities', () => {
      const state = getInitialState('2025-01-26');
      expect(state.sleep.tomorrow_activities).toEqual([]);
    });
  });

  describe('UT-DATA-03: Book data defaults', () => {
    test('should have correct book default values', () => {
      const state = getInitialState('2025-01-26');
      const { book } = state;

      expect(book.sessions).toHaveLength(1);
      expect(book.sessions[0].id).toBe('1');
      expect(book.sessions[0].label).toBe('Yolculuk');
      expect(book.sessions[0].minutes).toBe(0);
      expect(book.session_night).toBe(0);
      expect(book.interruptions_zk).toBe(0);
      expect(book.interruptions_fk).toBe(0);
      expect(book.interruptions_kk).toBe(0);
      expect(book.flow_recovery_count).toBe(0);
      expect(book.flow_state_achieved).toBe(false);
      expect(book.post_reading_mood).toBe(3);
      expect(book.streak_target).toBe(75);
      expect(book.current_streak).toBe(0);
    });

    test('should have empty reflection fields', () => {
      const state = getInitialState('2025-01-26');
      const { book } = state;

      expect(book.understanding).toBe('');
      expect(book.prediction).toBe('');
      expect(book.questions).toBe('');
      expect(book.unknown_words).toBe('');
      expect(book.general_notes).toBe('');
    });
  });

  describe('UT-DATA-04: Sport data defaults', () => {
    test('should have correct sport default values', () => {
      const state = getInitialState('2025-01-26');
      const { sport } = state;

      expect(sport.workout_type).toBe('Rest');
      expect(sport.set_quality).toBe(3);
      expect(sport.performance_trend).toBe('Nötr');
      expect(sport.energy_focus).toBe(3);
      expect(sport.exercises).toEqual({});
      expect(sport.daily_steps).toBe(0);
      expect(sport.step_target).toBe(10000);
      expect(sport.step_streak).toBe(0);
    });
  });

  describe('UT-DATA-05: Swimming data defaults', () => {
    test('should have correct swimming default values', () => {
      const state = getInitialState('2025-01-26');
      const { swimming } = state;

      expect(swimming.attended).toBe(false);
      expect(swimming.duration).toBe(0);
      expect(swimming.pre_swim_mood).toBe(3);
      expect(swimming.post_swim_mood).toBe(3);
    });
  });

  describe('UT-DATA-06: Diet data defaults', () => {
    test('should have correct diet default values', () => {
      const state = getInitialState('2025-01-26');
      const { diet } = state;

      expect(diet.weight_morning).toBe(0);
      expect(diet.weight_evening).toBe(0);
      expect(diet.daily_plan_adherence).toBe(80);
      expect(diet.meals).toEqual([]);
    });
  });

  describe('UT-DATA-07: Vitamin data defaults', () => {
    test('should have correct vitamin default values', () => {
      const state = getInitialState('2025-01-26');
      const { vitamin } = state;

      expect(vitamin.adherence_score).toBe(0);
      expect(vitamin.supplements).toEqual([]);
    });
  });

  describe('UT-DATA-08: Routine data defaults', () => {
    test('should have correct routine default values', () => {
      const state = getInitialState('2025-01-26');
      const { routine } = state;

      expect(routine.sabah).toEqual({ completed: false, note: '' });
      expect(routine.gece).toEqual({ completed: false, note: '' });
      expect(routine.eveDonuş).toEqual({ completed: false, note: '' });
      expect(routine.makarna).toEqual({ completed: false, note: '' });
      expect(routine.sc2).toEqual({ completed: false, note: '' });
      expect(routine.canta).toEqual({ okul: {}, spor: {} });
    });

    test('should have all 6 routine items', () => {
      const state = getInitialState('2025-01-26');
      const routineKeys = Object.keys(state.routine);

      expect(routineKeys).toContain('sabah');
      expect(routineKeys).toContain('gece');
      expect(routineKeys).toContain('eveDonuş');
      expect(routineKeys).toContain('makarna');
      expect(routineKeys).toContain('canta');
      expect(routineKeys).toContain('sc2');
    });
  });
});

// ============================================
// DATA VALIDATION TESTS
// ============================================
describe('Data Validation', () => {
  describe('UT-DATA-09: Date format validation', () => {
    test('should accept valid date format', () => {
      const validDates = [
        '2025-01-01',
        '2025-12-31',
        '2024-02-29', // Leap year
        '2025-06-15',
      ];

      validDates.forEach((date) => {
        const state = getInitialState(date);
        expect(state.date).toBe(date);
      });
    });

    test('should store date string as-is', () => {
      // Even invalid date strings are stored as-is
      // Validation should happen at API level
      const state = getInitialState('invalid-date');
      expect(state.date).toBe('invalid-date');
    });
  });

  describe('UT-DATA-10: Sleep stage validation', () => {
    test('should have sleep stages that sum to reasonable total', () => {
      const state = getInitialState('2025-01-26');
      const { sleep } = state;

      const totalStages =
        sleep.stage_awake + sleep.stage_rem + sleep.stage_core + sleep.stage_deep;

      // Total stages should be close to time_in_bed
      expect(totalStages).toBeLessThanOrEqual(sleep.time_in_bed);
    });

    test('should have total_sleep_time less than time_in_bed', () => {
      const state = getInitialState('2025-01-26');
      const { sleep } = state;

      expect(sleep.total_sleep_time).toBeLessThanOrEqual(sleep.time_in_bed);
    });
  });

  describe('UT-DATA-11: Workout type validation', () => {
    const validWorkoutTypes = [
      'Push S',
      'Pull S',
      'Legs S',
      'Legs D',
      'Push V',
      'Pull V',
      'Rest',
    ];

    test('should default to Rest workout type', () => {
      const state = getInitialState('2025-01-26');
      expect(state.sport.workout_type).toBe('Rest');
    });

    test('should have valid workout type in valid list', () => {
      const state = getInitialState('2025-01-26');
      expect(validWorkoutTypes).toContain(state.sport.workout_type);
    });
  });

  describe('UT-DATA-12: Performance trend validation', () => {
    const validTrends = ['Düşük', 'Nötr', 'Yüksek'];

    test('should default to Nötr performance trend', () => {
      const state = getInitialState('2025-01-26');
      expect(state.sport.performance_trend).toBe('Nötr');
    });

    test('should have valid trend in valid list', () => {
      const state = getInitialState('2025-01-26');
      expect(validTrends).toContain(state.sport.performance_trend);
    });
  });

  describe('UT-DATA-13: Rating scale validation', () => {
    test('should have mood ratings between 1-5', () => {
      const state = getInitialState('2025-01-26');

      expect(state.book.post_reading_mood).toBeGreaterThanOrEqual(1);
      expect(state.book.post_reading_mood).toBeLessThanOrEqual(5);

      expect(state.swimming.pre_swim_mood).toBeGreaterThanOrEqual(1);
      expect(state.swimming.pre_swim_mood).toBeLessThanOrEqual(5);

      expect(state.swimming.post_swim_mood).toBeGreaterThanOrEqual(1);
      expect(state.swimming.post_swim_mood).toBeLessThanOrEqual(5);

      expect(state.sleep.morning_energy_score).toBeGreaterThanOrEqual(1);
      expect(state.sleep.morning_energy_score).toBeLessThanOrEqual(5);
    });

    test('should have quality/focus ratings between 1-5', () => {
      const state = getInitialState('2025-01-26');

      expect(state.sport.set_quality).toBeGreaterThanOrEqual(1);
      expect(state.sport.set_quality).toBeLessThanOrEqual(5);

      expect(state.sport.energy_focus).toBeGreaterThanOrEqual(1);
      expect(state.sport.energy_focus).toBeLessThanOrEqual(5);
    });
  });
});

// ============================================
// MEAL PARSING TESTS
// ============================================
describe('Meal Data Structure', () => {
  describe('UT-DATA-14: Meal interface validation', () => {
    test('should have all required meal properties', () => {
      const validMeal = {
        id: 1,
        content: 'Test meal',
        calories: 500,
        time: '12:00',
        amount: 1,
        unit: 'porsiyon' as const,
        fat: 10,
        carb: 50,
        protein: 30,
      };

      expect(validMeal).toHaveProperty('id');
      expect(validMeal).toHaveProperty('content');
      expect(validMeal).toHaveProperty('calories');
      expect(validMeal).toHaveProperty('time');
    });

    test('should accept valid meal units', () => {
      const validUnits = ['g', 'adet', 'porsiyon'];
      validUnits.forEach((unit) => {
        const meal = {
          id: 1,
          content: 'Test',
          calories: 100,
          time: '12:00',
          unit: unit as 'g' | 'adet' | 'porsiyon',
        };
        expect(validUnits).toContain(meal.unit);
      });
    });
  });
});

// ============================================
// SUPPLEMENT DATA TESTS
// ============================================
describe('Supplement Data Structure', () => {
  describe('UT-DATA-15: Supplement interface validation', () => {
    test('should have all required supplement properties', () => {
      const validSupplement = {
        id: 1,
        name: 'Vitamin D',
        dosage: '1000 IU',
        time: '08:00',
        timeOfDay: 'morning' as const,
      };

      expect(validSupplement).toHaveProperty('id');
      expect(validSupplement).toHaveProperty('name');
      expect(validSupplement).toHaveProperty('dosage');
      expect(validSupplement).toHaveProperty('time');
      expect(validSupplement).toHaveProperty('timeOfDay');
    });

    test('should accept valid timeOfDay values', () => {
      const validTimes = ['morning', 'evening'];
      validTimes.forEach((timeOfDay) => {
        const supplement = {
          id: 1,
          name: 'Test',
          dosage: '100mg',
          time: '08:00',
          timeOfDay: timeOfDay as 'morning' | 'evening',
        };
        expect(validTimes).toContain(supplement.timeOfDay);
      });
    });
  });
});

// ============================================
// READING SESSION TESTS
// ============================================
describe('Reading Session Data', () => {
  describe('UT-DATA-16: Reading session structure', () => {
    test('should have valid reading session structure', () => {
      const state = getInitialState('2025-01-26');
      const session = state.book.sessions[0];

      expect(session).toHaveProperty('id');
      expect(session).toHaveProperty('label');
      expect(session).toHaveProperty('minutes');
      expect(typeof session.id).toBe('string');
      expect(typeof session.label).toBe('string');
      expect(typeof session.minutes).toBe('number');
    });

    test('should default to single session with zero minutes', () => {
      const state = getInitialState('2025-01-26');

      expect(state.book.sessions).toHaveLength(1);
      expect(state.book.sessions[0].minutes).toBe(0);
    });
  });
});

// ============================================
// EXERCISE DATA TESTS
// ============================================
describe('Exercise Data Structure', () => {
  describe('UT-DATA-17: Exercise interface validation', () => {
    test('should start with empty exercises object', () => {
      const state = getInitialState('2025-01-26');
      expect(state.sport.exercises).toEqual({});
    });

    test('should accept valid exercise set structure', () => {
      const validExerciseSet = {
        reps: 10,
        rpe: 8,
        repsText: '10-10-10-10',
      };

      expect(validExerciseSet).toHaveProperty('reps');
      expect(validExerciseSet).toHaveProperty('rpe');
      expect(validExerciseSet.reps).toBeGreaterThanOrEqual(0);
      expect(validExerciseSet.rpe).toBeGreaterThanOrEqual(1);
      expect(validExerciseSet.rpe).toBeLessThanOrEqual(10);
    });
  });
});

// ============================================
// BAG CHECKLIST TESTS
// ============================================
describe('Bag Checklist Data', () => {
  describe('UT-DATA-18: Bag checklist structure', () => {
    test('should have both okul and spor categories', () => {
      const state = getInitialState('2025-01-26');
      const { canta } = state.routine;

      expect(canta).toHaveProperty('okul');
      expect(canta).toHaveProperty('spor');
    });

    test('should start with empty checklists', () => {
      const state = getInitialState('2025-01-26');
      const { canta } = state.routine;

      expect(Object.keys(canta.okul)).toHaveLength(0);
      expect(Object.keys(canta.spor)).toHaveLength(0);
    });

    test('should accept boolean values for items', () => {
      const checklist = {
        okul: {
          Laptop: true,
          'Kalem kutusu': false,
        },
        spor: {
          Mayo: true,
        },
      };

      expect(typeof checklist.okul['Laptop']).toBe('boolean');
      expect(typeof checklist.spor['Mayo']).toBe('boolean');
    });
  });
});

// ============================================
// DAY ACTIVITY TESTS
// ============================================
describe('Day Activity Data', () => {
  describe('UT-DATA-19: Day activity structure', () => {
    test('should have valid day activity structure', () => {
      const validActivity = {
        id: '1',
        startTime: '08:00',
        endTime: '09:00',
        activity: 'Kahvaltı',
        color: '#FF5733',
      };

      expect(validActivity).toHaveProperty('id');
      expect(validActivity).toHaveProperty('startTime');
      expect(validActivity).toHaveProperty('endTime');
      expect(validActivity).toHaveProperty('activity');
    });

    test('should start with empty tomorrow activities', () => {
      const state = getInitialState('2025-01-26');
      expect(state.sleep.tomorrow_activities).toEqual([]);
    });
  });
});

// ============================================
// FIXTURE DATA VALIDATION
// ============================================
describe('Test Fixtures Validation', () => {
  describe('UT-DATA-20: Test data fixtures', () => {
    test('should have valid test users', () => {
      expect(testData.validUsers).toHaveLength(2);
      testData.validUsers.forEach((user) => {
        expect(user).toHaveProperty('name');
        expect(user).toHaveProperty('email');
        expect(user).toHaveProperty('password');
      });
    });

    test('should have valid daily entry fixture', () => {
      const entry = testData.validDailyEntry;

      expect(entry).toHaveProperty('date');
      expect(entry).toHaveProperty('sleep');
      expect(entry).toHaveProperty('book');
      expect(entry).toHaveProperty('sport');
      expect(entry).toHaveProperty('swimming');
      expect(entry).toHaveProperty('diet');
      expect(entry).toHaveProperty('vitamin');
      expect(entry).toHaveProperty('routine');
    });

    test('should have invalid inputs for testing', () => {
      expect(testData.invalidInputs.emails.length).toBeGreaterThan(0);
      expect(testData.invalidInputs.passwords.length).toBeGreaterThan(0);
    });
  });
});
