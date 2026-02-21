import { PlannerPost, UserProfile, SavedItem } from '../types';

const STORAGE_KEYS = {
  USER: 'reelflow_user_v1',
  POSTS: 'reelflow_posts_v1',
  SAVED_ITEMS: 'reelflow_saved_items_v1',
  THEME: 'reelflow_theme_v1'
};

export const storageService = {
  // User Profile
  getUser: (): UserProfile | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Failed to load user', e);
      return null;
    }
  },
  saveUser: (user: UserProfile) => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user', e);
    }
  },
  removeUser: () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
  },

  // Planner Posts
  getPosts: (): PlannerPost[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.POSTS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to load posts', e);
      return [];
    }
  },
  savePosts: (posts: PlannerPost[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    } catch (e) {
      console.error('Failed to save posts', e);
    }
  },

  // Saved AI Content
  getSavedItems: (): SavedItem[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SAVED_ITEMS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to load saved items', e);
      return [];
    }
  },
  saveSavedItems: (items: SavedItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_ITEMS, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save saved items', e);
    }
  },

  // Theme Preference
  getTheme: (): boolean => {
     return localStorage.getItem(STORAGE_KEYS.THEME) === 'dark';
  },
  saveTheme: (isDark: boolean) => {
    localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
  }
};