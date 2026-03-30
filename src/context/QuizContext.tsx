import { createContext, useContext, useState, ReactNode } from 'react';
import type { YouTubeVideo, QuizQuestion } from '@/lib/types';

interface QuizContextType {
  video: YouTubeVideo | null;
  setVideo: (video: YouTubeVideo | null) => void;
  questions: QuizQuestion[];
  setQuestions: (questions: QuizQuestion[]) => void;
  isGenerating: boolean;
  setIsGenerating: (generating: boolean) => void;
  clearQuiz: () => void;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export function QuizProvider({ children }: { children: ReactNode }) {
  const [video, setVideo] = useState<YouTubeVideo | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const clearQuiz = () => {
    setVideo(null);
    setQuestions([]);
  };

  return (
    <QuizContext.Provider
      value={{
        video,
        setVideo,
        questions,
        setQuestions,
        isGenerating,
        setIsGenerating,
        clearQuiz,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
}