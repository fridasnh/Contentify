import type {
  AppNotification,
  AudienceAnalysisResult,
  ContentRecommendationItem,
  PerformanceMetrics,
  StrategyEvaluationResult,
  StrategyResult,
  UserProfile,
} from '../types';
import {
  DEFAULT_EVALUATION,
  DEFAULT_METRICS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_RECOMMENDATIONS,
  DEFAULT_USER_PROFILE,
  SAMPLE_STRATEGY,
} from '../data/defaultData';

const KEYS = {
  strategies: 'contentify_strategies_v1',
  latestAudience: 'contentify_latest_audience_v1',
  recommendations: 'contentify_recommendations_v1',
  metrics: 'contentify_metrics_v1',
  evaluation: 'contentify_evaluation_v1',
  profile: 'contentify_profile_v1',
  notifications: 'contentify_notifications_v1',
  loggedIn: 'contentify_logged_in_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadStrategies(): StrategyResult[] {
  return readStorage<StrategyResult[]>(KEYS.strategies, [SAMPLE_STRATEGY]);
}

export function saveStrategies(list: StrategyResult[]): void {
  writeStorage(KEYS.strategies, list);
}

export function loadLatestAudience(): AudienceAnalysisResult | null {
  return readStorage<AudienceAnalysisResult | null>(KEYS.latestAudience, null);
}

export function saveLatestAudience(result: AudienceAnalysisResult | null): void {
  writeStorage(KEYS.latestAudience, result);
}

export function loadRecommendations(): ContentRecommendationItem[] {
  return readStorage<ContentRecommendationItem[]>(KEYS.recommendations, DEFAULT_RECOMMENDATIONS);
}

export function saveRecommendations(items: ContentRecommendationItem[]): void {
  writeStorage(KEYS.recommendations, items);
}

export function loadMetrics(): PerformanceMetrics {
  return readStorage<PerformanceMetrics>(KEYS.metrics, DEFAULT_METRICS);
}

export function saveMetrics(metrics: PerformanceMetrics): void {
  writeStorage(KEYS.metrics, metrics);
}

export function loadEvaluation(): StrategyEvaluationResult {
  return readStorage<StrategyEvaluationResult>(KEYS.evaluation, DEFAULT_EVALUATION);
}

export function saveEvaluation(evaluation: StrategyEvaluationResult): void {
  writeStorage(KEYS.evaluation, evaluation);
}

export function loadUserProfile(): UserProfile {
  return readStorage<UserProfile>(KEYS.profile, DEFAULT_USER_PROFILE);
}

export function saveUserProfile(profile: UserProfile): void {
  writeStorage(KEYS.profile, profile);
}

export function loadNotifications(): AppNotification[] {
  return readStorage<AppNotification[]>(KEYS.notifications, DEFAULT_NOTIFICATIONS);
}

export function saveNotifications(notifications: AppNotification[]): void {
  writeStorage(KEYS.notifications, notifications);
}

export function loadIsLoggedIn(): boolean {
  return readStorage<boolean>(KEYS.loggedIn, true);
}

export function saveIsLoggedIn(loggedIn: boolean): void {
  writeStorage(KEYS.loggedIn, loggedIn);
}
