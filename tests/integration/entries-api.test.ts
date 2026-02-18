/**
 * Integration Tests: Entries API
 * Tests for /api/entries endpoints (GET, POST, PUT)
 *
 * Test IDs: IT-ENTRY-01 to IT-ENTRY-20
 */

import { NextRequest } from 'next/server';
import testData from '../fixtures/testData.json';
import { generateToken } from '@/lib/auth';

// Mock database pool
const mockQuery = jest.fn();
jest.mock('@/lib/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockQuery(...args),
  },
}));

// Import route handlers after mocking
import { GET, POST, PUT } from '@/app/api/entries/route';

// Helper to create mock request
function createMockRequest(
  method: 'GET' | 'POST' | 'PUT',
  options: {
    body?: object;
    searchParams?: Record<string, string>;
    cookies?: Record<string, string>;
  } = {}
): NextRequest {
  const url = new URL('http://localhost:3000/api/entries');

  if (options.searchParams) {
    Object.entries(options.searchParams).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const request = new NextRequest(url, {
    method,
    body: options.body ? JSON.stringify(options.body) : undefined,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Mock cookies
  if (options.cookies) {
    Object.entries(options.cookies).forEach(([key, value]) => {
      request.cookies.set(key, value);
    });
  }

  return request;
}

// Generate valid auth token
function getValidToken() {
  return generateToken({
    id: 1,
    email: 'test@example.com',
    name: 'Test User',
  });
}

// ============================================
// GET ENTRY TESTS
// ============================================
describe('GET /api/entries', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-ENTRY-01: Get entry with valid date', () => {
    test('should return entry data for existing date', async () => {
      const token = getValidToken();
      const entryData = testData.validDailyEntry;

      mockQuery.mockResolvedValueOnce({
        rows: [{ data: entryData }],
      });

      const request = createMockRequest('GET', {
        searchParams: { date: '2025-01-26' },
        cookies: { auth_token: token },
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.data).toBeDefined();
      expect(data.data.sleep).toBeDefined();
      expect(data.data.book).toBeDefined();
    });

    test('should return null for non-existing date', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({ rows: [] });

      const request = createMockRequest('GET', {
        searchParams: { date: '2020-01-01' },
        cookies: { auth_token: token },
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.data).toBeNull();
    });
  });

  describe('IT-ENTRY-02: Get entry without authentication', () => {
    test('should return 401 without auth token', async () => {
      const request = createMockRequest('GET', {
        searchParams: { date: '2025-01-26' },
      });

      const response = await GET(request);
      expect(response.status).toBe(401);
    });

    test('should return 401 with invalid token', async () => {
      const request = createMockRequest('GET', {
        searchParams: { date: '2025-01-26' },
        cookies: { auth_token: 'invalid_token' },
      });

      const response = await GET(request);
      expect(response.status).toBe(401);
    });
  });

  describe('IT-ENTRY-03: Get entry without date parameter', () => {
    test('should return 400 when date is missing', async () => {
      const token = getValidToken();

      const request = createMockRequest('GET', {
        cookies: { auth_token: token },
      });

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('Date');
    });
  });

  describe('IT-ENTRY-04: Get entry database error', () => {
    test('should return 500 on database error', async () => {
      const token = getValidToken();

      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const request = createMockRequest('GET', {
        searchParams: { date: '2025-01-26' },
        cookies: { auth_token: token },
      });

      const response = await GET(request);
      expect(response.status).toBe(500);
    });
  });
});

// ============================================
// POST (SAVE) ENTRY TESTS
// ============================================
describe('POST /api/entries', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-ENTRY-05: Save entry with valid data', () => {
    test('should save entry successfully', async () => {
      const token = getValidToken();
      const entryData = testData.validDailyEntry;

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: entryData,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.message).toContain('successfully');
      expect(data.id).toBe(1);
    });

    test('should update existing entry (upsert)', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: testData.validDailyEntry,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      expect(response.status).toBe(200);

      // Verify upsert query was called
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('ON CONFLICT'),
        expect.any(Array)
      );
    });
  });

  describe('IT-ENTRY-06: Save entry without authentication', () => {
    test('should return 401 without auth token', async () => {
      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: testData.validDailyEntry,
        },
      });

      const response = await POST(request);
      expect(response.status).toBe(401);
    });
  });

  describe('IT-ENTRY-07: Save entry with missing fields', () => {
    test('should return 400 when date is missing', async () => {
      const token = getValidToken();

      const request = createMockRequest('POST', {
        body: {
          data: testData.validDailyEntry,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('Date');
    });

    test('should return 400 when data is missing', async () => {
      const token = getValidToken();

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('data');
    });
  });

  describe('IT-ENTRY-08: Save entry database error', () => {
    test('should return 500 on database error', async () => {
      const token = getValidToken();

      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: testData.validDailyEntry,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      expect(response.status).toBe(500);
    });
  });

  describe('IT-ENTRY-09: Save entry with complex data', () => {
    test('should save entry with all tracker data', async () => {
      const token = getValidToken();
      const complexEntry = {
        ...testData.validDailyEntry,
        book: {
          ...testData.validDailyEntry.book,
          sessions: [
            { id: '1', label: 'Yolculuk 1', minutes: 30 },
            { id: '2', label: 'Yolculuk 2', minutes: 45 },
            { id: '3', label: 'Kütüphane', minutes: 60 },
          ],
        },
        diet: {
          ...testData.validDailyEntry.diet,
          meals: [
            { id: 1, content: 'Kahvaltı', calories: 400, time: '08:00' },
            { id: 2, content: 'Öğle', calories: 600, time: '12:30' },
            { id: 3, content: 'Akşam', calories: 500, time: '19:00' },
          ],
        },
      };

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: complexEntry,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      expect(response.status).toBe(200);

      // Verify data was stringified
      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([
          1, // user_id
          '2025-01-26', // date
          expect.any(String), // JSON stringified data
        ])
      );
    });

    test('should handle Turkish characters in data', async () => {
      const token = getValidToken();
      const turkishEntry = {
        ...testData.validDailyEntry,
        routine: {
          ...testData.validDailyEntry.routine,
          sabah: { completed: true, note: 'Güzel bir sabah rutini geçirdim. Çok verimli!' },
          gece: { completed: true, note: 'Öğrendiklerimi gözden geçirdim.' },
        },
      };

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: turkishEntry,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
    });
  });
});

// ============================================
// PUT (LIST DATES) TESTS
// ============================================
describe('PUT /api/entries (List Dates)', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-ENTRY-10: Get all dates for user', () => {
    test('should return list of dates', async () => {
      const token = getValidToken();
      const dates = ['2025-01-26', '2025-01-25', '2025-01-24'];

      mockQuery.mockResolvedValueOnce({
        rows: dates.map((date) => ({ date })),
      });

      const request = createMockRequest('PUT', {
        cookies: { auth_token: token },
      });

      const response = await PUT(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.dates).toHaveLength(3);
      expect(data.dates).toEqual(dates);
    });

    test('should return empty array when no entries', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({ rows: [] });

      const request = createMockRequest('PUT', {
        cookies: { auth_token: token },
      });

      const response = await PUT(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.dates).toEqual([]);
    });

    test('should return dates sorted descending', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({
        rows: [
          { date: '2025-01-26' },
          { date: '2025-01-25' },
          { date: '2025-01-20' },
        ],
      });

      const request = createMockRequest('PUT', {
        cookies: { auth_token: token },
      });

      const response = await PUT(request);
      const data = await response.json();

      expect(data.dates[0]).toBe('2025-01-26');
      expect(data.dates[2]).toBe('2025-01-20');
    });
  });

  describe('IT-ENTRY-11: List dates without authentication', () => {
    test('should return 401 without auth token', async () => {
      const request = createMockRequest('PUT', {});
      const response = await PUT(request);

      expect(response.status).toBe(401);
    });
  });

  describe('IT-ENTRY-12: List dates database error', () => {
    test('should return 500 on database error', async () => {
      const token = getValidToken();

      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const request = createMockRequest('PUT', {
        cookies: { auth_token: token },
      });

      const response = await PUT(request);
      expect(response.status).toBe(500);
    });
  });
});

// ============================================
// DATA ISOLATION TESTS
// ============================================
describe('Data Isolation', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-ENTRY-13: User data isolation', () => {
    test('should only query for current user entries', async () => {
      const token = generateToken({
        id: 42,
        email: 'user42@test.com',
        name: 'User 42',
      });

      mockQuery.mockResolvedValueOnce({ rows: [] });

      const request = createMockRequest('GET', {
        searchParams: { date: '2025-01-26' },
        cookies: { auth_token: token },
      });

      await GET(request);

      // Verify user_id is passed to query
      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([42]) // user_id should be 42
      );
    });

    test('should save entry with correct user_id', async () => {
      const token = generateToken({
        id: 99,
        email: 'user99@test.com',
        name: 'User 99',
      });

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: testData.validDailyEntry,
        },
        cookies: { auth_token: token },
      });

      await POST(request);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([99]) // user_id should be 99
      );
    });
  });
});

// ============================================
// EDGE CASES
// ============================================
describe('Edge Cases', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-ENTRY-14: Empty data handling', () => {
    test('should handle entry with minimal data', async () => {
      const token = getValidToken();
      const minimalData = {
        date: '2025-01-26',
        sleep: {},
        book: {},
        sport: {},
        swimming: {},
        diet: {},
        vitamin: {},
        routine: {},
      };

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: minimalData,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
    });
  });

  describe('IT-ENTRY-15: Large data handling', () => {
    test('should handle entry with many meals', async () => {
      const token = getValidToken();
      const manyMeals = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        content: `Meal ${i + 1}`,
        calories: 200 + i * 10,
        time: `${8 + i}:00`,
      }));

      const largeEntry = {
        ...testData.validDailyEntry,
        diet: {
          ...testData.validDailyEntry.diet,
          meals: manyMeals,
        },
      };

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: largeEntry,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
    });

    test('should handle entry with many reading sessions', async () => {
      const token = getValidToken();
      const manySessions = Array.from({ length: 10 }, (_, i) => ({
        id: String(i + 1),
        label: `Okuma ${i + 1}`,
        minutes: 15 + i * 5,
      }));

      const largeEntry = {
        ...testData.validDailyEntry,
        book: {
          ...testData.validDailyEntry.book,
          sessions: manySessions,
        },
      };

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: largeEntry,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
    });
  });

  describe('IT-ENTRY-16: Special characters in notes', () => {
    test('should handle special characters and emojis', async () => {
      const token = getValidToken();
      const specialEntry = {
        ...testData.validDailyEntry,
        book: {
          ...testData.validDailyEntry.book,
          understanding: "Test with special chars: <>&\"'",
          general_notes: 'Notes with newlines:\nLine 1\nLine 2',
        },
      };

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: specialEntry,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
    });
  });

  describe('IT-ENTRY-17: Date boundary testing', () => {
    test('should handle first day of year', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({ rows: [] });

      const request = createMockRequest('GET', {
        searchParams: { date: '2025-01-01' },
        cookies: { auth_token: token },
      });

      const response = await GET(request);
      expect(response.status).toBe(200);
    });

    test('should handle last day of year', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({ rows: [] });

      const request = createMockRequest('GET', {
        searchParams: { date: '2025-12-31' },
        cookies: { auth_token: token },
      });

      const response = await GET(request);
      expect(response.status).toBe(200);
    });

    test('should handle leap year date', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({ rows: [] });

      const request = createMockRequest('GET', {
        searchParams: { date: '2024-02-29' },
        cookies: { auth_token: token },
      });

      const response = await GET(request);
      expect(response.status).toBe(200);
    });
  });
});

// ============================================
// CONCURRENT ACCESS TESTS
// ============================================
describe('Concurrent Access', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-ENTRY-18: Upsert conflict handling', () => {
    test('should handle concurrent saves with upsert', async () => {
      const token = getValidToken();

      // Simulate upsert behavior
      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: testData.validDailyEntry,
        },
        cookies: { auth_token: token },
      });

      const response = await POST(request);
      expect(response.status).toBe(200);

      // Verify upsert SQL is used
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('ON CONFLICT'),
        expect.any(Array)
      );
    });
  });
});

// ============================================
// QUERY VERIFICATION TESTS
// ============================================
describe('Query Verification', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-ENTRY-19: Correct SQL queries', () => {
    test('should use parameterized queries for GET', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({ rows: [] });

      const request = createMockRequest('GET', {
        searchParams: { date: '2025-01-26' },
        cookies: { auth_token: token },
      });

      await GET(request);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('$1'),
        expect.any(Array)
      );
    });

    test('should use parameterized queries for POST', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const request = createMockRequest('POST', {
        body: {
          date: '2025-01-26',
          data: testData.validDailyEntry,
        },
        cookies: { auth_token: token },
      });

      await POST(request);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('$1'),
        expect.any(Array)
      );
    });
  });

  describe('IT-ENTRY-20: Correct date ordering', () => {
    test('should order dates descending in PUT', async () => {
      const token = getValidToken();

      mockQuery.mockResolvedValueOnce({ rows: [] });

      const request = createMockRequest('PUT', {
        cookies: { auth_token: token },
      });

      await PUT(request);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY date DESC'),
        expect.any(Array)
      );
    });
  });
});
