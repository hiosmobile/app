import { describe, it, expect } from 'vitest';

const calculateRewardProgress = (userPoints, goal = 100) => {
  const percentage = Math.min((userPoints / goal) * 100, 100);
  const pointsNeeded = Math.max(goal - userPoints, 0);
  return { percentage, pointsNeeded };
};

const decodeWeatherWidget = (code) => {
  if (code === 0) return 'Clear sky';
  if ([1, 2, 3].includes(code)) return 'Partly cloudy';
  if ([61, 63, 65].includes(code)) return 'Rain';
  return 'Unknown';
};

describe('HiRewards points calculations', () => {
  it('calculates 50% progress when user has 50 of 100 points', () => {
    const result = calculateRewardProgress(50, 100);
    expect(result.percentage).toBe(50);
    expect(result.pointsNeeded).toBe(50);
  });

  it('caps progress at 100% and floors pointsNeeded at 0 when over goal', () => {
    const result = calculateRewardProgress(150, 100);
    expect(result.percentage).toBe(100);
    expect(result.pointsNeeded).toBe(0);
  });

  it('handles zero points accurately', () => {
    const result = calculateRewardProgress(0, 100);
    expect(result.percentage).toBe(0);
    expect(result.pointsNeeded).toBe(100);
  });
});

describe('Open-Meteo weather code decoding', () => {
  it('maps code 0 to Clear sky', () => {
    expect(decodeWeatherWidget(0)).toBe('Clear sky');
  });

  it('maps rain codes to Rain', () => {
    expect(decodeWeatherWidget(61)).toBe('Rain');
  });

  it('falls back to Unknown for unrecognisable codes', () => {
    expect(decodeWeatherWidget(999)).toBe('Unknown');
  });
});
