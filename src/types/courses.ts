
export type CourseAccessType = 'free' | 'paid' | 'locked';

export interface Course {
  id: string;
  title: string;
  description?: string | null;
  cover_image?: string | null;
  checkout_url?: string | null;
  access_type: CourseAccessType;
  created_at: string;
  updated_at: string;
  user_id: string;
}

// Fixed field names and removed 'order' (should be 'position')
export interface CourseModule {
  id: string;
  title: string;
  description?: string | null;
  position: number;
  course_id: string;
  created_at: string;
  updated_at: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  description?: string | null;
  content?: string | null;
  content_type: 'video' | 'text' | 'pdf';
  video_url?: string | null;
  pdf_url?: string | null;
  position: number;
  module_id: string;
  created_at: string;
  updated_at: string;
  release_days?: number | null;
  custom_buttons?: CustomButton[];
  caption?: string | null;
}

// Optionally, CustomButton is not strictly needed for core builds
export interface CustomButton {
  id: string;
  label: string;
  url: string;
  icon?: string;
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link';
}

export interface CourseEnrollment {
  id: string;
  course_id: string;
  user_id: string;
  enrolled_at: string;
}

export interface LessonProgress {
  id: string;
  lesson_id: string;
  user_id: string;
  completed: boolean;
  last_position?: number | null;
  updated_at: string;
}
