export interface User {
  id: string;
  email: string;
  username: string;
  avatarUrl: string;
  currentLanguage: 'english' | 'japanese' | 'korean';
  preferences: Record<string, any>;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  language: 'english' | 'japanese' | 'korean';
  level: 'beginner' | 'elementary' | 'intermediate' | 'advanced';
  duration: number;
  lessonCount: number;
  thumbnailUrl: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  order: number;
  type: 'video' | 'reading' | 'interactive';
  exercises: Exercise[];
}

export interface Exercise {
  id: string;
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening';
  data: any;
  difficulty: number;
}

export interface UserProgress {
  id: string;
  userId: string;
  courseId: string;
  completedLessons: number;
  totalTime: number;
  correctAnswers: number;
  totalAnswers: number;
  lastStudied: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: string;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  earnedAt: string;
}

export interface CommunityPost {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  title: string;
  content: string;
  language: string;
  likes: number;
  comments: number;
  createdAt: string;
}

export const mockUser: User = {
  id: '1',
  email: 'demo@example.com',
  username: 'LanguageLearner',
  avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop',
  currentLanguage: 'english',
  preferences: {
    notifications: true,
    dailyGoal: 30,
  },
  createdAt: '2024-01-01T00:00:00Z',
};

export const mockCourses: Course[] = [
  {
    id: '1',
    title: 'English for Beginners',
    description: 'Start your English journey with basic vocabulary and grammar.',
    language: 'english',
    level: 'beginner',
    duration: 600,
    lessonCount: 20,
    thumbnailUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400&h=250&fit=crop',
    lessons: [
      {
        id: 'l1',
        title: 'Greetings and Introductions',
        content: 'Learn basic greetings and how to introduce yourself.',
        order: 1,
        type: 'interactive',
        exercises: [],
      },
    ],
  },
  {
    id: '2',
    title: 'Japanese N5 Level',
    description: 'Prepare for JLPT N5 with essential Japanese grammar and vocabulary.',
    language: 'japanese',
    level: 'elementary',
    duration: 900,
    lessonCount: 30,
    thumbnailUrl: 'https://images.unsplash.com/photo-1528164344705-47542687000d?w=400&h=250&fit=crop',
    lessons: [
      {
        id: 'l1',
        title: 'Hiragana Basics',
        content: 'Master the fundamental Hiragana characters.',
        order: 1,
        type: 'reading',
        exercises: [],
      },
    ],
  },
  {
    id: '3',
    title: 'Korean for Travelers',
    description: 'Essential Korean phrases and expressions for traveling in Korea.',
    language: 'korean',
    level: 'beginner',
    duration: 450,
    lessonCount: 15,
    thumbnailUrl: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=400&h=250&fit=crop',
    lessons: [
      {
        id: 'l1',
        title: 'Hangul Essentials',
        content: 'Learn the Korean alphabet and basic pronunciation.',
        order: 1,
        type: 'video',
        exercises: [],
      },
    ],
  },
  {
    id: '4',
    title: 'Business English',
    description: 'Professional English for workplace communication.',
    language: 'english',
    level: 'intermediate',
    duration: 720,
    lessonCount: 24,
    thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=250&fit=crop',
    lessons: [],
  },
];

export const mockUserProgress: UserProgress[] = [
  {
    id: '1',
    userId: '1',
    courseId: '1',
    completedLessons: 8,
    totalTime: 360,
    correctAnswers: 45,
    totalAnswers: 50,
    lastStudied: '2024-05-20T15:30:00Z',
  },
  {
    id: '2',
    userId: '1',
    courseId: '2',
    completedLessons: 3,
    totalTime: 120,
    correctAnswers: 18,
    totalAnswers: 22,
    lastStudied: '2024-05-19T10:15:00Z',
  },
];

export const mockAchievements: Achievement[] = [
  {
    id: '1',
    name: 'First Steps',
    description: 'Complete your first lesson',
    icon: 'Star',
    condition: 'complete_1_lesson',
  },
  {
    id: '2',
    name: 'Quick Learner',
    description: 'Complete 5 lessons in one day',
    icon: 'Zap',
    condition: 'complete_5_lessons_day',
  },
  {
    id: '3',
    name: 'Polyglot',
    description: 'Start learning a second language',
    icon: 'Globe',
    condition: 'learn_2_languages',
  },
];

export const mockUserAchievements: UserAchievement[] = [
  {
    id: '1',
    userId: '1',
    achievementId: '1',
    earnedAt: '2024-05-15T09:00:00Z',
  },
];

export const mockCommunityPosts: CommunityPost[] = [
  {
    id: '1',
    userId: '2',
    username: 'JapaneseFan',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    title: 'Best resources for learning Kanji?',
    content: 'I\'m looking for effective ways to learn Kanji. Any recommendations?',
    language: 'japanese',
    likes: 24,
    comments: 8,
    createdAt: '2024-05-22T14:30:00Z',
  },
  {
    id: '2',
    userId: '3',
    username: 'KoreanDream',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    title: 'My 6-month progress update',
    content: 'Just wanted to share my progress after 6 months of learning Korean!',
    language: 'korean',
    likes: 42,
    comments: 15,
    createdAt: '2024-05-21T08:45:00Z',
  },
];

export const mockVocabulary = [
  { word: 'Hello', translation: 'こんにちは', pronunciation: 'Konnichiwa' },
  { word: 'Thank you', translation: 'ありがとう', pronunciation: 'Arigatou' },
  { word: 'Good morning', translation: 'おはよう', pronunciation: 'Ohayou' },
  { word: 'Goodbye', translation: 'さようなら', pronunciation: 'Sayonara' },
  { word: 'Please', translation: 'おねがいします', pronunciation: 'Onegaishimasu' },
];

export const mockGrammarQuestions = [
  {
    question: 'Choose the correct sentence:',
    options: [
      'She go to school every day.',
      'She goes to school every day.',
      'She going to school every day.',
      'She is go to school every day.',
    ],
    correct: 1,
  },
  {
    question: 'Which is the past tense of "eat"?',
    options: ['eated', 'eats', 'ate', 'eating'],
    correct: 2,
  },
];
