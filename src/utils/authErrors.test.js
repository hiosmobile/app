import { describe, it, expect } from 'vitest';
import { getAuthErrorMessage } from './authErrors';

describe('Firebase auth error translation', () => {
  it('returns a readable message for invalid credentials', () => {
    const msg = getAuthErrorMessage('auth/invalid-credential');
    expect(msg).toBeTruthy();
    expect(typeof msg).toBe('string');
  });

  it('returns a readable message when email is already in use', () => {
    const msg = getAuthErrorMessage('auth/email-already-in-use');
    expect(msg.toLowerCase()).toContain('email');
  });

  it('handles unknown error codes gracefully with a fallback', () => {
    const msg = getAuthErrorMessage('auth/unknown-error-code');
    expect(msg).toBeTruthy();
  });
});
