export type NavTab =
  | 'beranda'
  | 'analisis'
  | 'strategi'
  | 'rekomendasi'
  | 'laporan'
  | 'profil';

export interface AudienceFormInput {
  ageRange: string;
  gender: string;
  location: string;
  occupation: string;
  interests: string[];
  customInterest: string;
  habits: string;
  platforms: string[];
}

export interface DemographicSegment {
  label: string;
  percentage: number;
  description: string;
}

export interface InterestScore {
  topic: string;
  affinity: number; // 0 - 100
}

export interface OptimalTimeSlot {
  platform: string;
  bestDays: string;
  bestHours: string;
  reason: string;
}

export interface AudienceAnalysisResult {
  id: string;
  createdAt: string;
  input: AudienceFormInput;
  isEstimate: boolean;
  estimationNote: string;
  personaTitle: string;
  characteristicsSummary: string;
  keyTraits: string[];
  demographicSegments: DemographicSegment[];
  interestScores: InterestScore[];
  behaviorSummary: string;
  needsAndPainPoints: {
    need: string;
    painPoint: string;
    contentAngle: string;
  }[];
  recommendedContentTypes: {
    type: string;
    format: string;
    fitReason: string;
  }[];
  recommendedPostingTimes: OptimalTimeSlot[];
}

export interface StrategyFormInput {
  brandName: string;
  category: string;
  goal: string;
  targetAudience: string;
  platforms: string[];
  communicationStyle: string;
  planningPeriod: string;
  focusTopic?: string;
}

export interface ContentIdeaItem {
  title: string;
  hook: string;
  description: string;
  relevanceReason: string;
  recommendedPlatform: string;
  cta: string;
}

export interface PlatformFormatRecommendation {
  platform: string;
  formats: string[];
  frequencyPerWeek: string;
  executionTip: string;
}

export interface CalendarEntry {
  dayLabel: string;
  dateLabel: string;
  theme: string;
  contentType: string;
  platform: string;
  goal: string;
  hookIdea: string;
}

export interface CaptionExample {
  topicTitle: string;
  platform: string;
  captionText: string;
  hashtags: string[];
  cta: string;
}

export interface StrategyResult {
  id: string;
  createdAt: string;
  updatedAt?: string;
  input: StrategyFormInput;
  summary: string;
  contentIdeas: ContentIdeaItem[];
  formatRecommendations: PlatformFormatRecommendation[];
  communicationStrategy: {
    toneOfVoice: string;
    coreMessage: string;
    communicationApproach: string;
    attentionHooks: string[];
  };
  contentCalendar: CalendarEntry[];
  captionRecommendations: CaptionExample[];
  ctaRecommendations: {
    ideaTitle: string;
    ctaText: string;
    placementTip: string;
  }[];
}

export interface ContentRecommendationItem {
  id: string;
  topic: string;
  ideaTitle: string;
  format: string;
  platform: string;
  whyItFits: string;
  hookExample: string;
  trendRelevance: string;
}

export interface PerformanceMetrics {
  strategyId: string;
  publishedCount: number;
  totalEngagement: number;
  reach: number;
  impression: number;
  growthPercentage: number;
  weeklyTrend: {
    label: string;
    engagement: number;
    reach: number;
  }[];
  formatBreakdown: {
    format: string;
    engagementRate: number;
    postsCount: number;
  }[];
}

export interface StrategyEvaluationResult {
  bestPerformingContent: string;
  mostPopularFormat: string;
  strengths: string[];
  improvementRecommendations: string[];
  nextContentSuggestions: string[];
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  niche: string;
  avatarId: string;
  settings: {
    scheduleReminders: boolean;
    autoEstimateMode: boolean;
    compactCards: boolean;
  };
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timeLabel: string;
  read: boolean;
  targetTab?: NavTab;
}
