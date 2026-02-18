/**
 * Unit Tests: Authentication Library
 * Tests for password hashing, JWT token generation and verification
 *
 * Test IDs: UT-AUTH-01 to UT-AUTH-15
 */

import {
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  UserPayload,
} from '@/lib/auth';

// ============================================
// PASSWORD HASHING TESTS
// ============================================
describe('Password Hashing', () => {
  describe('UT-AUTH-01: hashPassword function', () => {
    test('should hash a password successfully', async () => {
      const password = 'SecurePass123!';
      const hashedPassword = await hashPassword(password);

      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(password);
      expect(hashedPassword.length).toBeGreaterThan(0);
    });

    test('should generate different hashes for same password', async () => {
      const password = 'SecurePass123!';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      expect(hash1).not.toBe(hash2); // Different salts should produce different hashes
    });

    test('should handle empty string password', async () => {
      const password = '';
      const hashedPassword = await hashPassword(password);

      expect(hashedPassword).toBeDefined();
      expect(hashedPassword.length).toBeGreaterThan(0);
    });

    test('should handle very long passwords', async () => {
      const password = 'a'.repeat(1000);
      const hashedPassword = await hashPassword(password);

      expect(hashedPassword).toBeDefined();
    });

    test('should handle special characters in password', async () => {
      const password = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
      const hashedPassword = await hashPassword(password);

      expect(hashedPassword).toBeDefined();
    });

    test('should handle unicode characters in password', async () => {
      const password = 'şifre123ğüöçı';
      const hashedPassword = await hashPassword(password);

      expect(hashedPassword).toBeDefined();
    });
  });

  describe('UT-AUTH-02: verifyPassword function', () => {
    test('should verify correct password', async () => {
      const password = 'SecurePass123!';
      const hashedPassword = await hashPassword(password);

      const isValid = await verifyPassword(password, hashedPassword);
      expect(isValid).toBe(true);
    });

    test('should reject incorrect password', async () => {
      const password = 'SecurePass123!';
      const wrongPassword = 'WrongPassword123!';
      const hashedPassword = await hashPassword(password);

      const isValid = await verifyPassword(wrongPassword, hashedPassword);
      expect(isValid).toBe(false);
    });

    test('should reject empty password against valid hash', async () => {
      const password = 'SecurePass123!';
      const hashedPassword = await hashPassword(password);

      const isValid = await verifyPassword('', hashedPassword);
      expect(isValid).toBe(false);
    });

    test('should handle case-sensitive passwords', async () => {
      const password = 'SecurePass123!';
      const hashedPassword = await hashPassword(password);

      const isValid1 = await verifyPassword('securepass123!', hashedPassword);
      const isValid2 = await verifyPassword('SECUREPASS123!', hashedPassword);

      expect(isValid1).toBe(false);
      expect(isValid2).toBe(false);
    });

    test('should verify password with special characters', async () => {
      const password = '!@#$%^&*()_+-=';
      const hashedPassword = await hashPassword(password);

      const isValid = await verifyPassword(password, hashedPassword);
      expect(isValid).toBe(true);
    });

    test('should verify password with unicode characters', async () => {
      const password = 'şifre123ğüöçı';
      const hashedPassword = await hashPassword(password);

      const isValid = await verifyPassword(password, hashedPassword);
      expect(isValid).toBe(true);
    });
  });
});

// ============================================
// JWT TOKEN TESTS
// ============================================
describe('JWT Token Management', () => {
  const validPayload: UserPayload = {
    id: 1,
    email: 'test@example.com',
    name: 'Test User',
  };

  describe('UT-AUTH-03: generateToken function', () => {
    test('should generate a valid JWT token', () => {
      const token = generateToken(validPayload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3); // JWT has 3 parts
    });

    test('should generate different tokens for different payloads', () => {
      const payload1: UserPayload = { id: 1, email: 'user1@test.com', name: 'User 1' };
      const payload2: UserPayload = { id: 2, email: 'user2@test.com', name: 'User 2' };

      const token1 = generateToken(payload1);
      const token2 = generateToken(payload2);

      expect(token1).not.toBe(token2);
    });

    test('should include payload data in token', () => {
      const token = generateToken(validPayload);
      const decoded = verifyToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded?.id).toBe(validPayload.id);
      expect(decoded?.email).toBe(validPayload.email);
      expect(decoded?.name).toBe(validPayload.name);
    });
  });

  describe('UT-AUTH-04: verifyToken function', () => {
    test('should verify a valid token', () => {
      const token = generateToken(validPayload);
      const decoded = verifyToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded?.id).toBe(validPayload.id);
      expect(decoded?.email).toBe(validPayload.email);
    });

    test('should return null for invalid token', () => {
      const decoded = verifyToken('invalid.token.here');
      expect(decoded).toBeNull();
    });

    test('should return null for empty token', () => {
      const decoded = verifyToken('');
      expect(decoded).toBeNull();
    });

    test('should return null for malformed token', () => {
      const decoded1 = verifyToken('not-a-jwt');
      const decoded2 = verifyToken('only.two.parts.not.three');
      const decoded3 = verifyToken('a.b');

      expect(decoded1).toBeNull();
      expect(decoded2).toBeNull();
      expect(decoded3).toBeNull();
    });

    test('should return null for tampered token', () => {
      const token = generateToken(validPayload);
      // Tamper with the token by changing a character
      const tamperedToken = token.slice(0, -1) + 'X';

      const decoded = verifyToken(tamperedToken);
      expect(decoded).toBeNull();
    });
  });

  describe('UT-AUTH-05: Token payload integrity', () => {
    test('should preserve all payload fields', () => {
      const payload: UserPayload = {
        id: 12345,
        email: 'complex.email+tag@sub.domain.com',
        name: 'Test Üser With Spëcial Çharacters',
      };

      const token = generateToken(payload);
      const decoded = verifyToken(token);

      expect(decoded?.id).toBe(payload.id);
      expect(decoded?.email).toBe(payload.email);
      expect(decoded?.name).toBe(payload.name);
    });

    test('should handle Turkish characters in name', () => {
      const payload: UserPayload = {
        id: 1,
        email: 'ali@test.com',
        name: 'Ali Öztürk Çelik Şahin Ünal Ğüneş İşler',
      };

      const token = generateToken(payload);
      const decoded = verifyToken(token);

      expect(decoded?.name).toBe(payload.name);
    });
  });
});

// ============================================
// EDGE CASES
// ============================================
describe('Edge Cases', () => {
  describe('UT-AUTH-06: Boundary conditions', () => {
    test('should handle minimum valid payload', () => {
      const minPayload: UserPayload = {
        id: 0,
        email: 'a@b.c',
        name: '',
      };

      const token = generateToken(minPayload);
      const decoded = verifyToken(token);

      expect(decoded?.id).toBe(0);
      expect(decoded?.email).toBe('a@b.c');
      expect(decoded?.name).toBe('');
    });

    test('should handle large user ID', () => {
      const payload: UserPayload = {
        id: Number.MAX_SAFE_INTEGER,
        email: 'test@test.com',
        name: 'Test',
      };

      const token = generateToken(payload);
      const decoded = verifyToken(token);

      expect(decoded?.id).toBe(Number.MAX_SAFE_INTEGER);
    });

    test('should handle very long email', () => {
      const longEmail = 'a'.repeat(200) + '@' + 'b'.repeat(200) + '.com';
      const payload: UserPayload = {
        id: 1,
        email: longEmail,
        name: 'Test',
      };

      const token = generateToken(payload);
      const decoded = verifyToken(token);

      expect(decoded?.email).toBe(longEmail);
    });

    test('should handle very long name', () => {
      const longName = 'A'.repeat(500);
      const payload: UserPayload = {
        id: 1,
        email: 'test@test.com',
        name: longName,
      };

      const token = generateToken(payload);
      const decoded = verifyToken(token);

      expect(decoded?.name).toBe(longName);
    });
  });
});
