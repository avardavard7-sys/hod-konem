export type UserRole = "student" | "parent" | "curator" | "admin";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  elo?: number;
  childAge?: number;
  ageGroup?: string;
  courseAccess: string[];
  achievements: string[];
  createdAt: Date;
  blocked?: boolean;
  adminNotes?: string;
  phone?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  ageGroup: string;
  level: "beginner" | "intermediate" | "advanced";
  topic: string;
  price: number;
  lessonsCount: number;
  published: boolean;
  createdAt: Date;
  modules: Module[];
  whatsappMessage?: string;
}

export interface Module {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  order: number;
  videoUrl?: string;
  content?: string;
  boardFen?: string;
  boardTask?: string;
  pgn?: string;
  attachments?: Attachment[];
  hasHomework?: boolean;
  homeworkDescription?: string;
}

export interface Attachment {
  name: string;
  url: string;
  type: string;
}

export interface Homework {
  id: string;
  lessonId: string;
  courseId: string;
  studentId: string;
  studentName: string;
  content: string;
  submittedAt: Date;
  status: "pending" | "reviewed" | "approved";
  curatorComment?: string;
  curatorVoiceUrl?: string;
}

export interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  userName: string;
  issuedAt: Date;
  pdfUrl: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  tags: string[];
  published: boolean;
  createdAt: Date;
  authorName: string;
}

export interface Review {
  id: string;
  name: string;
  text: string;
  photoUrl?: string;
  videoUrl?: string;
  rating: number;
  ageGroup?: string;
  published: boolean;
  createdAt: Date;
}

export interface Trainer {
  id: string;
  name: string;
  photoUrl: string;
  title: string;
  achievements: string[];
  description: string;
  order: number;
}

export interface Branch {
  id: string;
  city: string;
  address: string;
  phone?: string;
  schedule?: string;
}

export interface HomepageData {
  hero: {
    title: string;
    subtitle: string;
    mission: string;
    backgroundImage?: string;
    videoUrl?: string;
    ctaText: string;
    ctaLink: string;
  };
  stats: {
    years: number;
    branches: number;
    monthlyStudents: number;
    totalStudents: number;
    rankedStudents: number;
    champions: string;
  };
  pyramid: {
    brand: string;
    promise: string[];
    boundaries: string;
    values: string[];
    emotionalBenefits: string[];
    rationalBenefits: string[];
    reasonToBelieve: string[];
  };
  segments: AgeSegment[];
  problems: {
    current: Problem[];
    solutions: string[];
  };
  blocks: PageBlock[];
}

export interface AgeSegment {
  id: string;
  ageRange: string;
  title: string;
  parentGoals: string;
  childGoals: string;
  features: string;
  schoolRole: string;
  color: string;
  emoji: string;
}

export interface Problem {
  title: string;
  description: string;
}

export interface PageBlock {
  id: string;
  type: string;
  title?: string;
  content?: string;
  visible: boolean;
  order: number;
  data?: Record<string, unknown>;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  text: string;
  createdAt: Date;
  type: "community" | "personal";
  recipientId?: string;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  completedAt?: Date;
  score?: number;
}

export interface CourseProgress {
  courseId: string;
  userId: string;
  lessonsProgress: LessonProgress[];
  percentage: number;
  startedAt: Date;
  completedAt?: Date;
}
