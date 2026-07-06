import jwt from 'jsonwebtoken';

// Mock env before importing jwt utils
jest.mock('../config/env', () => ({
  env: {
    JWT_SECRET: 'test-jwt-secret',
    JWT_REFRESH_SECRET: 'test-refresh-secret',
    JWT_EXPIRE: '15m',
    JWT_REFRESH_EXPIRE: '7d',
  },
}));

import { generateAccessToken, generateRefreshToken, verifyAccessToken, verifyRefreshToken, generateVerificationToken, generateResetToken } from '../utils/jwt';

describe('JWT Utils', () => {
  const mockPayload = { id: 'user123', role: 'developer', email: 'test@example.com' };

  describe('generateAccessToken', () => {
    it('generates a valid JWT string', () => {
      const token = generateAccessToken(mockPayload);
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('includes payload data in token', () => {
      const token = generateAccessToken(mockPayload);
      const decoded = jwt.decode(token) as any;
      expect(decoded.id).toBe('user123');
      expect(decoded.role).toBe('developer');
      expect(decoded.email).toBe('test@example.com');
    });
  });

  describe('generateRefreshToken', () => {
    it('generates a valid JWT string', () => {
      const token = generateRefreshToken(mockPayload);
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('uses different secret than access token', () => {
      const accessToken = generateAccessToken(mockPayload);
      const refreshToken = generateRefreshToken(mockPayload);
      expect(accessToken).not.toBe(refreshToken);
    });
  });

  describe('verifyAccessToken', () => {
    it('verifies a valid access token', () => {
      const token = generateAccessToken(mockPayload);
      const decoded = verifyAccessToken(token);
      expect(decoded.id).toBe('user123');
      expect(decoded.role).toBe('developer');
    });

    it('throws for invalid token', () => {
      expect(() => verifyAccessToken('invalid-token')).toThrow();
    });

    it('throws for expired token', () => {
      const expiredToken = jwt.sign(mockPayload, 'test-jwt-secret', { expiresIn: '0s' });
      expect(() => verifyAccessToken(expiredToken)).toThrow();
    });
  });

  describe('verifyRefreshToken', () => {
    it('verifies a valid refresh token', () => {
      const token = generateRefreshToken(mockPayload);
      const decoded = verifyRefreshToken(token);
      expect(decoded.id).toBe('user123');
    });

    it('rejects access token when verifying as refresh token', () => {
      const accessToken = generateAccessToken(mockPayload);
      expect(() => verifyRefreshToken(accessToken)).toThrow();
    });
  });

  describe('generateVerificationToken', () => {
    it('generates a token with email-verification purpose', () => {
      const token = generateVerificationToken();
      const decoded = jwt.decode(token) as any;
      expect(decoded.purpose).toBe('email-verification');
    });
  });

  describe('generateResetToken', () => {
    it('generates a token with password-reset purpose', () => {
      const token = generateResetToken();
      const decoded = jwt.decode(token) as any;
      expect(decoded.purpose).toBe('password-reset');
    });
  });
});
