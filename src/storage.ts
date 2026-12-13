import AsyncStorage from '@react-native-async-storage/async-storage';

const STATS_KEY = '@my-knowledge-test/player-stats-v1';
const QUESTION_CACHE_KEY = '@my-knowledge-test/opentdb-cache-v1';
const SEEN_QUESTIONS_KEY = '@my-knowledge-test/seen-questions-v1';

export type PlayerStats = {
  totalXp: number;
  highScore: number;
  questionsAnswered: number;
  correctAnswers: number;
  coins: number;
  hints: number;
  streak: number;
  streakFreezes: number;
  lastSessionDate: string | null;
  musicEnabled: boolean;
  voiceEnabled: boolean;
  soundEnabled: boolean;
  vip: boolean;
};

export const DEFAULT_STATS: PlayerStats = {
  totalXp: 0,
  highScore: 0,
  questionsAnswered: 0,
  correctAnswers: 0,
  coins: 0,
  hints: 3,
  streak: 0,
  streakFreezes: 0,
  lastSessionDate: null,
  musicEnabled: true,
  voiceEnabled: true,
  soundEnabled: true,
  vip: false,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function nonNegativeNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

export async function loadPlayerStats(): Promise<PlayerStats> {
  const raw = await AsyncStorage.getItem(STATS_KEY);
  if (!raw) return DEFAULT_STATS;
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value)) return DEFAULT_STATS;
  return {
    totalXp: nonNegativeNumber(value.totalXp, DEFAULT_STATS.totalXp),
    highScore: nonNegativeNumber(value.highScore, DEFAULT_STATS.highScore),
    questionsAnswered: nonNegativeNumber(value.questionsAnswered, DEFAULT_STATS.questionsAnswered),
    correctAnswers: nonNegativeNumber(value.correctAnswers, DEFAULT_STATS.correctAnswers),
    coins: nonNegativeNumber(value.coins, DEFAULT_STATS.coins),
    hints: nonNegativeNumber(value.hints, DEFAULT_STATS.hints),
    streak: nonNegativeNumber(value.streak, DEFAULT_STATS.streak),
    streakFreezes: nonNegativeNumber(value.streakFreezes, DEFAULT_STATS.streakFreezes),
    lastSessionDate: typeof value.lastSessionDate === 'string' ? value.lastSessionDate : null,
    musicEnabled: typeof value.musicEnabled === 'boolean' ? value.musicEnabled : DEFAULT_STATS.musicEnabled,
    voiceEnabled: typeof value.voiceEnabled === 'boolean' ? value.voiceEnabled : DEFAULT_STATS.voiceEnabled,
    soundEnabled: typeof value.soundEnabled === 'boolean' ? value.soundEnabled : DEFAULT_STATS.soundEnabled,
    vip: typeof value.vip === 'boolean' ? value.vip : DEFAULT_STATS.vip,
  };
}

export async function savePlayerStats(stats: PlayerStats): Promise<void> {
  await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function localCalendarDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function calendarDayNumber(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return Math.floor(date.getTime() / 86_400_000);
}

export function completeDailyStreak(stats: PlayerStats, today = localCalendarDate()): PlayerStats {
  if (stats.lastSessionDate === today) return stats;
  const previousDay = stats.lastSessionDate ? calendarDayNumber(stats.lastSessionDate) : null;
  const currentDay = calendarDayNumber(today);
  const gap = previousDay !== null && currentDay !== null ? currentDay - previousDay : null;

  if (gap === 1) {
    return { ...stats, streak: stats.streak + 1, lastSessionDate: today };
  }
  if (gap === 2 && stats.streakFreezes > 0) {
    return {
      ...stats,
      streak: stats.streak + 1,
      streakFreezes: stats.streakFreezes - 1,
      lastSessionDate: today,
    };
  }
  return { ...stats, streak: 1, lastSessionDate: today };
}

export async function resetPlayerData(): Promise<void> {
  await AsyncStorage.multiRemove([STATS_KEY, QUESTION_CACHE_KEY, SEEN_QUESTIONS_KEY]);
}
