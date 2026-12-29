import { format, getDayOfYear, getYear, parseISO, subDays } from 'date-fns';
import type { MeditationEntry, YearlyMeditationLog } from '../types';

// In the first days of January the 7-day calendar, "This Week" and the backfill
// window still reach into last year's document.
export const yearsToLoad = (today: Date): number[] => {
  return [...new Set([getYear(subDays(today, 6)), getYear(today)])];
};

export const yearlyLogKey = (dateString: string): { year: number; dayOfYear: number } => {
  const date = parseISO(dateString); // new Date(dateString) would be UTC, the previous day in the Americas
  return { year: getYear(date), dayOfYear: getDayOfYear(date) };
};

export const entriesFromYearlyLog = (year: number, log: YearlyMeditationLog): MeditationEntry[] => {
  return Object.entries(log).flatMap(([userId, days]) =>
    Object.entries(days).map(([dayOfYear, hours]) => ({
      id: `${year}-${userId}-${dayOfYear}`,
      userId,
      date: format(new Date(year, 0, Number(dayOfYear)), 'yyyy-MM-dd'),
      totalMinutes: Math.round(hours * 60), // stored as fractional hours: 95 / 60 * 60 !== 95
    }))
  );
};
