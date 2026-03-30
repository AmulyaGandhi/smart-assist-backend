export interface YouTubeVideo {
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
  duration: string;
  viewCount: string;
  publishedAt: string;
}

export interface TranscriptData {
  transcript: string;
  language: string;
  duration: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuizData {
  questions: QuizQuestion[];
  videoTitle: string;
}

export interface SearchRequest {
  topic: string;
  language: string;
}

export interface TranscriptRequest {
  videoId: string;
  language: string;
}

export interface QuizRequest {
  transcript: string;
  videoTitle: string;
  numQuestions?: number;
  difficulty?: 'progressive' | 'random';
}

export interface QuizResponse {
  questions: QuizQuestion[];
  videoTitle: string;
}

export interface ApiError {
  error: string;
  message: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
}