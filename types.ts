import React from 'react';

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  STRATEGY = 'STRATEGY',
  TOOLKIT = 'TOOLKIT',
  PLANNER = 'PLANNER',
  CALENDAR = 'CALENDAR',
  ASSISTANT = 'ASSISTANT',
  PROFILE = 'PROFILE',
  SETTINGS = 'SETTINGS',
  BILLING = 'BILLING'
}

export interface NavItem {
  id: AppView;
  label: string;
  icon: React.ElementType;
}

export interface GeneratedContent {
  id: string;
  type: 'bio' | 'caption' | 'hashtags' | 'ideas';
  content: string;
  timestamp: number;
}

export interface SavedItem {
  id: string;
  type: string;
  content: string;
  timestamp: number;
  niche?: string;
}

export interface MediaItem {
  url: string;
  type: 'image' | 'video';
}

export interface BrandStrategy {
  niche: string;
  audience: string;
  goal: string;
  content: string; // The generated markdown
  lastUpdated: number;
}

export interface BrandMetrics {
    followers: number;
    reach: number;
    engagement: number;
    impressions: number;
}

export interface PostMetric {
  id: string;
  imageUrl: string;
  caption: string;
  likes: number;
  comments: number;
  saves: number;
  reach: number;
  date: string;
}

export interface BrandProfile {
  id: string;
  name: string;
  username: string;
  logoUrl: string;
  niche: string;
  strategy?: BrandStrategy; // Persisted strategy
  metrics?: BrandMetrics;
  topPosts?: PostMetric[];
}

export interface PlannerPost {
  id: string;
  brandId: string; // Links post to a specific brand
  imageUrl: string; // Acts as the cover image/video
  mediaType: 'image' | 'video' | 'carousel';
  carouselMedia?: MediaItem[]; // All media items for the carousel
  caption?: string;
  scheduledDate?: string;
}

export interface StrategyModule {
  id: string;
  title: string;
  category: 'Foundation' | 'Content' | 'Growth' | 'Monetization';
  content: string;
}

export interface AudienceData {
  gender: { name: string; value: number; color: string }[];
  age: { name: string; value: number }[];
  locations: { name: string; value: number }[];
}

export interface UserProfile {
  username: string;
  fullName: string;
  profilePic: string;
  followers: string;
  following: string;
  posts: number;
  bio?: string;
  website?: string;
  brands: BrandProfile[]; // User manages multiple brands
  analytics?: {
    followersGrowth: number;
    reachGrowth: number;
    engagementRate: number;
    engagementGrowth: number;
  };
}