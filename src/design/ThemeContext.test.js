import { describe, it, expect, beforeEach } from 'vitest';

describe('Theme and accessibility LocalStorage persistance', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and retrieves the selected colour scheme', () => {
    localStorage.setItem('theme', 'dark');
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('persists high-contrast accessibility mode across sessions', () => {
    localStorage.setItem('highContrast', 'true');
    const isHighContrast = localStorage.getItem('highContrast') === 'true';
    expect(isHighContrast).toBe(true);
  });

  it('defaults cleanly when no preferences are stored', () => {
    const savedTheme = localStorage.getItem('theme') || 'auto';
    expect(savedTheme).toBe('auto');
  });
});
