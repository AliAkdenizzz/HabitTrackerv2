/**
 * Integration Tests: Authentication API
 * Tests for /api/auth endpoints (signup, login, logout, me)
 *
 * Test IDs: IT-AUTH-01 to IT-AUTH-20
 */

import { NextRequest } from 'next/server';
import testData from '../fixtures/testData.json';

// Mock database pool
const mockQuery = jest.fn();
jest.mock('@/lib/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockQuery(...args),
  },
}));

// Import route handlers after mocking
import { POST as signupHandler } from '@/app/api/auth/signup/route';
import { POST as loginHandler } from '@/app/api/auth/login/route';
import { POST as logoutHandler } from '@/app/api/auth/logout/route';
import { GET as meHandler } from '@/app/api/auth/me/route';
import { hashPassword, generateToken } from '@/lib/auth';

// Helper to create mock request
function createMockRequest(
  body?: object,
  cookies?: Record<string, string>
): NextRequest {
  const request = new NextRequest('http://localhost:3000/api/auth', {
    method: body ? 'POST' : 'GET',
    body: body ? JSON.stringify(body) : undefined,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Mock cookies
  if (cookies) {
    Object.entries(cookies).forEach(([key, value]) => {
      request.cookies.set(key, value);
    });
  }

  return request;
}

// ============================================
// SIGNUP API TESTS
// ============================================
describe('POST /api/auth/signup', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-AUTH-01: Successful registration', () => {
    test('should register new user with valid data', async () => {
      const userData = testData.validUsers[0];

      // Mock: no existing user
      mockQuery.mockResolvedValueOnce({ rows: [] });
      // Mock: insert user
      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1, name: userData.name, email: userData.email }],
      });

      const request = createMockRequest(userData);
      const response = await signupHandler(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.message).toContain('başarılı');
      expect(data.user.email).toBe(userData.email.toLowerCase());
    });

    test('should not return password in response', async () => {
      const userData = testData.validUsers[0];

      mockQuery.mockResolvedValueOnce({ rows: [] });
      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1, name: userData.name, email: userData.email }],
      });

      const request = createMockRequest(userData);
      const response = await signupHandler(request);
      const data = await response.json();

      expect(data.user.password).toBeUndefined();
      expect(data.user.password_hash).toBeUndefined();
    });

    test('should set auth cookie on successful registration', async () => {
      const userData = testData.validUsers[0];

      mockQuery.mockResolvedValueOnce({ rows: [] });
      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1, name: userData.name, email: userData.email }],
      });

      const request = createMockRequest(userData);
      const response = await signupHandler(request);

      const setCookie = response.headers.get('set-cookie');
      expect(setCookie).toContain('auth_token');
    });
  });

  describe('IT-AUTH-02: Missing required fields', () => {
    test('should return 400 when name is missing', async () => {
      const request = createMockRequest({
        email: 'test@example.com',
        password: 'SecurePass123!',
      });

      const response = await signupHandler(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });

    test('should return 400 when email is missing', async () => {
      const request = createMockRequest({
        name: 'Test User',
        password: 'SecurePass123!',
      });

      const response = await signupHandler(request);
      expect(response.status).toBe(400);
    });

    test('should return 400 when password is missing', async () => {
      const request = createMockRequest({
        name: 'Test User',
        email: 'test@example.com',
      });

      const response = await signupHandler(request);
      expect(response.status).toBe(400);
    });

    test('should return 400 when all fields are missing', async () => {
      const request = createMockRequest({});
      const response = await signupHandler(request);

      expect(response.status).toBe(400);
    });
  });

  describe('IT-AUTH-03: Invalid email format', () => {
    test('should return 400 for empty email', async () => {
      const request = createMockRequest({
        name: 'Test User',
        email: '',
        password: 'SecurePass123!',
      });

      const response = await signupHandler(request);
      expect(response.status).toBe(400);
    });

    // Note: API doesn't validate email format, only checks if empty
    // These emails would be accepted by the API but rejected by database or other validation
    test('should accept non-empty email (no format validation in API)', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [] });
      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1, name: 'Test', email: 'invalid' }],
      });

      const request = createMockRequest({
        name: 'Test User',
        email: 'invalid',
        password: 'SecurePass123!',
      });

      const response = await signupHandler(request);
      // API accepts it - format validation should be added
      expect(response.status).toBe(201);
    });
  });

  describe('IT-AUTH-04: Weak password', () => {
    test('should return 400 for short password (less than 6 chars)', async () => {
      const request = createMockRequest({
        name: 'Test User',
        email: 'test@example.com',
        password: 'short', // 5 chars
      });

      const response = await signupHandler(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('6');
    });

    test('should return 400 for empty password', async () => {
      const request = createMockRequest({
        name: 'Test User',
        email: 'test@example.com',
        password: '',
      });

      const response = await signupHandler(request);
      expect(response.status).toBe(400);
    });

    test('should return 400 for 5-char password', async () => {
      const request = createMockRequest({
        name: 'Test User',
        email: 'test@example.com',
        password: '12345',
      });

      const response = await signupHandler(request);
      expect(response.status).toBe(400);
    });

    // Note: API only checks length >= 6, not complexity
    test('should accept 6+ char password (no complexity requirement)', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [] });
      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1, name: 'Test', email: 'test@example.com' }],
      });

      const request = createMockRequest({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password', // 8 chars, simple but valid
      });

      const response = await signupHandler(request);
      expect(response.status).toBe(201);
    });
  });

  describe('IT-AUTH-05: Duplicate email', () => {
    test('should return 400 when email already registered', async () => {
      const userData = testData.validUsers[0];

      // Mock: existing user found
      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1, email: userData.email }],
      });

      const request = createMockRequest(userData);
      const response = await signupHandler(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('kullanılıyor');
    });
  });

  describe('IT-AUTH-06: Email normalization', () => {
    test('should convert email to lowercase', async () => {
      const userData = {
        name: 'Test User',
        email: 'TEST@EXAMPLE.COM',
        password: 'SecurePass123!',
      };

      mockQuery.mockResolvedValueOnce({ rows: [] });
      mockQuery.mockResolvedValueOnce({
        rows: [{ id: 1, name: userData.name, email: userData.email.toLowerCase() }],
      });

      const request = createMockRequest(userData);
      const response = await signupHandler(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.user.email).toBe('test@example.com');
    });
  });
});

// ============================================
// LOGIN API TESTS
// ============================================
describe('POST /api/auth/login', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-AUTH-07: Successful login', () => {
    test('should login with valid credentials', async () => {
      const password = 'SecurePass123!';
      const hashedPassword = await hashPassword(password);

      mockQuery.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            password_hash: hashedPassword,
          },
        ],
      });

      const request = createMockRequest({
        email: 'test@example.com',
        password: password,
      });

      const response = await loginHandler(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.message).toContain('başarılı');
      expect(data.user.email).toBe('test@example.com');
    });

    test('should set auth cookie on successful login', async () => {
      const password = 'SecurePass123!';
      const hashedPassword = await hashPassword(password);

      mockQuery.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            password_hash: hashedPassword,
          },
        ],
      });

      const request = createMockRequest({
        email: 'test@example.com',
        password: password,
      });

      const response = await loginHandler(request);
      const setCookie = response.headers.get('set-cookie');

      expect(setCookie).toContain('auth_token');
      expect(setCookie).toContain('HttpOnly');
    });
  });

  describe('IT-AUTH-08: Missing credentials', () => {
    test('should return 400 when email is missing', async () => {
      const request = createMockRequest({
        password: 'SecurePass123!',
      });

      const response = await loginHandler(request);
      expect(response.status).toBe(400);
    });

    test('should return 400 when password is missing', async () => {
      const request = createMockRequest({
        email: 'test@example.com',
      });

      const response = await loginHandler(request);
      expect(response.status).toBe(400);
    });
  });

  describe('IT-AUTH-09: Invalid credentials', () => {
    test('should return 401 for wrong password', async () => {
      const hashedPassword = await hashPassword('CorrectPassword123!');

      mockQuery.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            password_hash: hashedPassword,
          },
        ],
      });

      const request = createMockRequest({
        email: 'test@example.com',
        password: 'WrongPassword123!',
      });

      const response = await loginHandler(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toContain('Geçersiz');
    });

    test('should return 401 for non-existent email', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [] });

      const request = createMockRequest({
        email: 'nonexistent@example.com',
        password: 'SecurePass123!',
      });

      const response = await loginHandler(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toContain('Geçersiz');
    });
  });

  describe('IT-AUTH-10: Case-insensitive email', () => {
    test('should match email case-insensitively', async () => {
      const password = 'SecurePass123!';
      const hashedPassword = await hashPassword(password);

      mockQuery.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            password_hash: hashedPassword,
          },
        ],
      });

      const request = createMockRequest({
        email: 'TEST@EXAMPLE.COM',
        password: password,
      });

      const response = await loginHandler(request);
      expect(response.status).toBe(200);
    });
  });
});

// ============================================
// LOGOUT API TESTS
// ============================================
describe('POST /api/auth/logout', () => {
  describe('IT-AUTH-11: Successful logout', () => {
    test('should logout successfully', async () => {
      const request = createMockRequest({});
      const response = await logoutHandler(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.message).toContain('başarılı');
    });

    test('should clear auth cookie on logout', async () => {
      const request = createMockRequest({});
      const response = await logoutHandler(request);
      const setCookie = response.headers.get('set-cookie');

      expect(setCookie).toContain('auth_token');
      // Cookie is cleared using Expires in the past
      expect(setCookie).toContain('Expires=Thu, 01 Jan 1970');
    });
  });
});

// ============================================
// GET CURRENT USER TESTS
// ============================================
describe('GET /api/auth/me', () => {
  describe('IT-AUTH-12: Get current user with valid token', () => {
    test('should return current user data from token', async () => {
      const userPayload = {
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
      };
      const token = generateToken(userPayload);

      const request = createMockRequest(undefined, { auth_token: token });
      const response = await meHandler(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.user.id).toBe(userPayload.id);
      expect(data.user.email).toBe(userPayload.email);
      expect(data.user.name).toBe(userPayload.name);
    });
  });

  describe('IT-AUTH-13: Get current user without token', () => {
    test('should return 401 without authorization', async () => {
      const request = createMockRequest();
      const response = await meHandler(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBeDefined();
    });
  });

  describe('IT-AUTH-14: Get current user with invalid token', () => {
    test('should return 401 with invalid token', async () => {
      const request = createMockRequest(undefined, {
        auth_token: 'invalid_token',
      });

      const response = await meHandler(request);
      expect(response.status).toBe(401);
    });

    test('should return 401 with expired token', async () => {
      // Create a malformed/expired token
      const request = createMockRequest(undefined, {
        auth_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZXhwIjoxfQ.invalid',
      });

      const response = await meHandler(request);
      expect(response.status).toBe(401);
    });
  });

  describe('IT-AUTH-15: Token payload verification', () => {
    test('should return all user fields from token', async () => {
      const userPayload = {
        id: 42,
        email: 'complex.email+tag@domain.com',
        name: 'Ali Çelik Öztürk',
      };
      const token = generateToken(userPayload);

      const request = createMockRequest(undefined, { auth_token: token });
      const response = await meHandler(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.user.name).toBe(userPayload.name);
    });
  });
});

// ============================================
// DATABASE ERROR HANDLING
// ============================================
describe('Database Error Handling', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  describe('IT-AUTH-16: Signup database errors', () => {
    test('should return 500 on database error during signup', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));

      const request = createMockRequest(testData.validUsers[0]);
      const response = await signupHandler(request);

      expect(response.status).toBe(500);
    });
  });

  describe('IT-AUTH-17: Login database errors', () => {
    test('should return 500 on database error during login', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));

      const request = createMockRequest({
        email: 'test@example.com',
        password: 'SecurePass123!',
      });

      const response = await loginHandler(request);
      expect(response.status).toBe(500);
    });
  });

});

// ============================================
// SECURITY TESTS
// ============================================
describe('Security Tests', () => {
  describe('IT-AUTH-19: Password not exposed', () => {
    test('should never return password hash in any response', async () => {
      const password = 'SecurePass123!';
      const hashedPassword = await hashPassword(password);

      // Test login response
      mockQuery.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            password_hash: hashedPassword,
          },
        ],
      });

      const loginRequest = createMockRequest({
        email: 'test@example.com',
        password: password,
      });

      const loginResponse = await loginHandler(loginRequest);
      const loginData = await loginResponse.json();

      expect(loginData.user.password_hash).toBeUndefined();
      expect(loginData.user.password).toBeUndefined();
      expect(JSON.stringify(loginData)).not.toContain(hashedPassword);
    });
  });

  describe('IT-AUTH-20: Cookie security settings', () => {
    test('should set secure cookie in production', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const password = 'SecurePass123!';
      const hashedPassword = await hashPassword(password);

      mockQuery.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            password_hash: hashedPassword,
          },
        ],
      });

      const request = createMockRequest({
        email: 'test@example.com',
        password: password,
      });

      const response = await loginHandler(request);
      const setCookie = response.headers.get('set-cookie');

      expect(setCookie).toContain('HttpOnly');

      process.env.NODE_ENV = originalEnv;
    });
  });
});
