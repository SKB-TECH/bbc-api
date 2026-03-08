export class GamificationProfileDto {
  id: string;
  userId: string;
  totalXp: number;
  level: number;
  xpForNextLevel: number;
  currentStreak: number;
  longestStreak: number;
  lastLoginDate?: Date;
  totalChallengesCompleted: number;
  referralCode?: string;
  referredCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export class ActivityEventDto {
  id: string;
  userProfileId: string;
  eventType: string;
  xpEarned: number;
  context?: string;
  createdAt: Date;
}

export class UserBadgeDto {
  id: string;
  badgeRuleId: string;
  name: string;
  description: string;
  iconUrl?: string;
  unlockedAt: Date;
}

export class LeaderboardEntryDto {
  rank: number;
  userId: string;
  fullName: string;
  avatarUrl?: string;
  totalXp: number;
  level: number;
  currentStreak: number;
}

export class ChallengeDto {
  id: string;
  churchId?: string;
  levelId?: string;
  title: string;
  description: string;
  objective: string;
  xpReward: number;
  startDate: Date;
  endDate: Date;
  maxParticipants?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class UserChallengeProgressDto {
  id: string;
  challengeId: string;
  progress: number;
  isCompleted: boolean;
  completedAt?: Date;
  challenge?: ChallengeDto;
}

export class ReferralDto {
  id: string;
  referralCode: string;
  status: string;
  xpReward: number;
  acceptedAt?: Date;
  createdAt: Date;
}

export class StreakHistoryDto {
  id: string;
  streakType: string;
  currentCount: number;
  longestCount: number;
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateChallengeDto {
  churchId?: string;
  levelId?: string;
  title: string;
  description: string;
  objective: string;
  xpReward: number;
  startDate: Date;
  endDate: Date;
  maxParticipants?: number;
}

export class UpdateChallengeDto {
  title?: string;
  description?: string;
  objective?: string;
  xpReward?: number;
  startDate?: Date;
  endDate?: Date;
  maxParticipants?: number;
  isActive?: boolean;
}

export class AcceptChallengeDto {
  challengeId: string;
}

export class GenerateReferralDto {
  expiryDays?: number;
}

export class AcceptReferralDto {
  referralCode: string;
}
