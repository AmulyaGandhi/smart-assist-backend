import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuiz } from '@/context/QuizContext';
import { useAuth } from '@/context/AuthContext';
import { searchService, transcriptService, quizService } from '@/services/api';
import type { YouTubeVideo } from '@/lib/types';

export default function Home() {
  const navigate = useNavigate();
  const { setVideo, setQuestions, setIsGenerating, isGenerating, clearQuiz } = useQuiz();
  const { user, logout } = useAuth();
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
  const [error, setError] = useState('');
  const [showAbout, setShowAbout] = useState(false);
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState('en');

  const handleSearch = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic');
      return;
    }

    setError('');
    try {
      const video = await searchService.searchVideos(topic, language);
      setSelectedVideo(video);
      setError('');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to find video';
      setError(message);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!selectedVideo) return;

    setIsGenerating(true);
    setError('');

    try {
      const transcriptData = await transcriptService.getTranscript(selectedVideo.videoId, language);
      const quizData = await quizService.generateQuiz(transcriptData.transcript, selectedVideo.title);
      
      setVideo(selectedVideo);
      setQuestions(quizData.questions);
      navigate('/quiz');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate quiz';
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLogout = () => {
    logout();
    clearQuiz();
    navigate('/login');
  };

  const clearVideo = () => {
    setSelectedVideo(null);
    setTopic('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            Smart Assist
          </h1>
          {user && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {user.name}</span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-gray-500 hover:text-gray-900 transition"
              >
                Logout
              </button>
            </div>
          )}
          {!user && (
            <Link
              to="/login"
              className="text-sm font-medium text-gray-500 hover:text-gray-900 transition"
            >
              Login
            </Link>
          )}
          <button
            onClick={() => setShowAbout(!showAbout)}
            className="text-sm font-medium text-gray-500 hover:text-gray-900 transition flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            About
          </button>
        </div>
      </header>

      {showAbout && (
        <div className="border-b border-gray-200 bg-white">
          <div className="max-w-5xl mx-auto px-6 py-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About Smart Assist</h2>
            <p className="text-gray-600 mb-6">
              Smart Assist is an AI-powered educational tool designed to transform passive classroom time into engaging learning experiences.
            </p>
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-blue-50 rounded-xl p-5">
                <h3 className="font-semibold text-gray-900 mb-2">Leverage Existing Technology</h3>
                <p className="text-sm text-gray-600">
                  Schools already have TVs, projectors, and WiFi in classrooms and labs. We make them interactive learning tools.
                </p>
              </div>
              <div className="bg-indigo-50 rounded-xl p-5">
                <h3 className="font-semibold text-gray-900 mb-2">Engage Every Student</h3>
                <p className="text-sm text-gray-600">
                  Interactive video quizzes keep students involved, turning passive viewing into active learning.
                </p>
              </div>
              <div className="bg-green-50 rounded-xl p-5">
                <h3 className="font-semibold text-gray-900 mb-2">Instant Assessments</h3>
                <p className="text-sm text-gray-600">
                  AI generates quizzes from any educational video. No manual question writing needed.
                </p>
              </div>
              <div className="bg-purple-50 rounded-xl p-5">
                <h3 className="font-semibold text-gray-900 mb-2">18 Indian Languages</h3>
                <p className="text-sm text-gray-600">
                  Content in English, Hindi, Tamil, Telugu, and more—making learning accessible in local languages.
                </p>
              </div>
            </div>
            <p className="text-gray-600 text-sm border-t border-gray-200 pt-4">
              <strong>How it works:</strong> Teachers enter a topic → Smart Assist finds the best educational video → Extracts the transcript → 
              AI generates a 10-question progressive quiz → Students answer one at a time with timed responses.
            </p>
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-6 py-12">
        {!selectedVideo ? (
          <>
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                What would you like to teach today?
              </h2>
              <p className="text-xl text-gray-500 max-w-2xl mx-auto">
                Enter any topic and we'll find the best educational video and create an interactive quiz for your students.
              </p>
            </div>

            <div className="w-full max-w-lg mx-auto">
              <div className="relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl opacity-75 blur-sm"></div>
                <div className="relative bg-white rounded-2xl shadow-xl p-8">
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="topic" className="block text-sm font-medium text-gray-500 uppercase tracking-wide">
                        What do you want to teach?
                      </label>
                      <input
                        type="text"
                        id="topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        placeholder="e.g., Photosynthesis, Acids & Bases, History"
                        className="w-full px-5 py-4 text-lg bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-400"
                      />
                    </div>

                    <div>
                      <label htmlFor="language" className="block text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Language
                      </label>
                      <select
                        id="language"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full px-5 py-4 text-lg bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all"
                      >
                        <option value="en">English</option>
                        <option value="hi">Hindi (हिन्दी)</option>
                        <option value="ta">Tamil (தமிழ்)</option>
                        <option value="te">Telugu (తెలుగు)</option>
                        <option value="kn">Kannada (ಕನ್ನಡ)</option>
                        <option value="ml">Malayalam (മലയാളം)</option>
                        <option value="mr">Marathi (मराठी)</option>
                        <option value="gu">Gujarati (ગુજરાતી)</option>
                        <option value="pa">Punjabi (ਪੰਜਾਬੀ)</option>
                        <option value="bn">Bengali (বাংলা)</option>
                      </select>
                    </div>

                    <button
                      onClick={handleSearch}
                      disabled={!topic.trim()}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-3"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      Find Video
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="max-w-lg mx-auto mt-4">
                <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-xl">
                  {error}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-6">
            <button
              onClick={clearVideo}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-700 transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Search another topic
            </button>
            
            <VideoPreviewCard 
              video={selectedVideo} 
              onGenerateQuiz={handleGenerateQuiz} 
              isGenerating={isGenerating} 
            />
            
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-xl">
                {error}
              </div>
            )}
          </div>
        )}
      </main>
      
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <p className="text-center text-sm text-gray-400">
            Smart Assist — Making every classroom interactive
          </p>
        </div>
      </footer>
    </div>
  );
}

function VideoPreviewCard({ video, onGenerateQuiz, isGenerating }: { video: YouTubeVideo; onGenerateQuiz: () => void; isGenerating: boolean }) {
  const formatDuration = (duration: string) => {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return duration;
    
    const hours = parseInt(match[1]) || 0;
    const minutes = parseInt(match[2]) || 0;
    const seconds = parseInt(match[3]) || 0;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatViews = (viewCount: string) => {
    const count = parseInt(viewCount) || 0;
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return `${count}`;
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="relative aspect-video group">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 right-3 bg-black/75 text-white text-sm px-2.5 py-1 rounded-md backdrop-blur-sm">
            {formatDuration(video.duration)}
          </div>
        </div>
        
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2 leading-snug">
            {video.title}
          </h3>
          
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
              </svg>
              {video.channelTitle}
            </span>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <span>{formatViews(video.viewCount)} views</span>
          </div>
          
          <p className="text-gray-500 text-sm mb-6 line-clamp-2">
            {video.description}
          </p>
          
          <button
            onClick={onGenerateQuiz}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-4 px-6 rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-3"
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Generating quiz from video...</span>
              </>
            ) : (
              <>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span>Generate Interactive Quiz</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}