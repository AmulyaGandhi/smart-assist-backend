import axios from 'axios';
import type { 
  YouTubeVideo, 
  TranscriptData, 
  QuizResponse, 
  SearchRequest, 
  TranscriptRequest, 
  QuizRequest,
  AuthResponse,
  User 
} from '@/lib/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/api/auth/login', { email, password });
    return response.data;
  },

  register: async (name: string, email: string, password: string, role: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/api/auth/register', { name, email, password, role });
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/api/auth/me');
    return response.data;
  },
};

export const searchService = {
  searchVideos: async (topic: string, language: string): Promise<YouTubeVideo> => {
    const response = await api.post<YouTubeVideo>('/api/search', { topic, language });
    return response.data;
  },
};

export const transcriptService = {
  getTranscript: async (videoId: string, language: string): Promise<TranscriptData> => {
    const response = await api.post<TranscriptData>('/api/transcript', { videoId, language });
    return response.data;
  },
};

export const quizService = {
  generateQuiz: async (transcript: string, videoTitle: string, numQuestions?: number): Promise<QuizResponse> => {
    const response = await api.post<QuizResponse>('/api/quiz', { transcript, videoTitle, numQuestions });
    return response.data;
  },
};

export default api;