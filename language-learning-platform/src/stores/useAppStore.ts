import { create } from 'zustand';
import { User, Course, UserProgress, Achievement, UserAchievement, CommunityPost, mockUser, mockCourses, mockUserProgress, mockAchievements, mockUserAchievements, mockCommunityPosts } from '../utils/mockData';

interface AppState {
  user: User | null;
  courses: Course[];
  userProgress: UserProgress[];
  achievements: Achievement[];
  userAchievements: UserAchievement[];
  communityPosts: CommunityPost[];
  isLoggedIn: boolean;
  currentLanguage: 'english' | 'japanese' | 'korean';
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, username: string) => Promise<boolean>;
  logout: () => void;
  setCurrentLanguage: (lang: 'english' | 'japanese' | 'korean') => void;
  updateProgress: (courseId: string, completed: boolean) => void;
  likePost: (postId: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: mockUser,
  courses: mockCourses,
  userProgress: mockUserProgress,
  achievements: mockAchievements,
  userAchievements: mockUserAchievements,
  communityPosts: mockCommunityPosts,
  isLoggedIn: true,
  currentLanguage: 'english',

  login: async (_email: string, _password: string) => {
    // Mock login
    await new Promise(resolve => setTimeout(resolve, 500));
    set({ isLoggedIn: true, user: mockUser });
    return true;
  },

  register: async (email: string, _password: string, username: string) => {
    // Mock register
    await new Promise(resolve => setTimeout(resolve, 500));
    const newUser = { ...mockUser, email, username };
    set({ isLoggedIn: true, user: newUser });
    return true;
  },

  logout: () => {
    set({ isLoggedIn: false, user: null });
  },

  setCurrentLanguage: (lang) => {
    set((state) => ({
      currentLanguage: lang,
      user: state.user ? { ...state.user, currentLanguage: lang } : null,
    }));
  },

  updateProgress: (courseId: string, completed: boolean) => {
    set((state) => {
      const progress = state.userProgress.find(p => p.courseId === courseId);
      if (progress) {
        const updatedProgress = state.userProgress.map(p => {
          if (p.courseId === courseId) {
            return {
              ...p,
              completedLessons: completed ? p.completedLessons + 1 : p.completedLessons,
              totalTime: p.totalTime + 10,
            };
          }
          return p;
        });
        return { userProgress: updatedProgress };
      }
      return state;
    });
  },

  likePost: (postId: string) => {
    set((state) => ({
      communityPosts: state.communityPosts.map(post =>
        post.id === postId ? { ...post, likes: post.likes + 1 } : post
      ),
    }));
  },
}));
