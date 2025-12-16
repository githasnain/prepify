import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { ArrowLeft, ArrowRight, User } from 'lucide-react';

interface Question {
  id: string;
  text: string;
  difficulty: string;
  order: number;
  answer?: {
    answerText: string;
  };
}

interface Interview {
  id: string;
  candidate: {
    name: string;
    email: string;
    profile?: {
      careerField?: string;
      experienceLevel?: string;
    };
  };
  template?: {
    title: string;
  };
  questions: Question[];
}

const InterviewReview = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterview();
  }, [id]);

  const fetchInterview = async () => {
    try {
      const response = await api.get(`/interviews/${id}`);
      setInterview(response.data);
      const sortedQuestions = response.data.questions.sort((a: Question, b: Question) => a.order - b.order);
      setInterview({ ...response.data, questions: sortedQuestions });
    } catch (error) {
      console.error('Failed to fetch interview:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="glass-card text-center">
          <p className="text-xl mb-4">Interview not found</p>
          <button onClick={() => navigate('/interviewer/dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = interview.questions[currentIndex];
  const progress = ((currentIndex + 1) / interview.questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button
          onClick={() => navigate('/interviewer/dashboard')}
          className="mb-6 btn-secondary flex items-center space-x-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        {/* Candidate Info */}
        <div className="glass-card mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{interview.candidate.name}</h2>
              <p className="text-slate-600 dark:text-slate-400">{interview.candidate.email}</p>
              {interview.candidate.profile && (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {interview.candidate.profile.careerField} • {interview.candidate.profile.experienceLevel}
                </p>
              )}
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-semibold">{interview.template?.title || 'Interview'}</h3>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">
              Question {currentIndex + 1} of {interview.questions.length}
            </span>
          </div>
          <div className="w-full bg-white/10 dark:bg-white/5 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-600"
            />
          </div>
        </div>

        {/* Question & Answer */}
        <div className="glass-card mb-6">
          <div className="mb-4">
            <span
              className={`px-3 py-1 rounded-full text-xs ${
                currentQuestion.difficulty === 'Easy'
                  ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                  : currentQuestion.difficulty === 'Medium'
                  ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                  : 'bg-red-500/20 text-red-600 dark:text-red-400'
              }`}
            >
              {currentQuestion.difficulty}
            </span>
          </div>

          <h3 className="text-xl font-semibold mb-4">{currentQuestion.text}</h3>

          <div className="p-4 bg-white/5 dark:bg-white/5 rounded-lg">
            <p className="text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
              {currentQuestion.answer?.answerText || 'No answer provided'}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="btn-secondary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Previous</span>
          </button>

          {currentIndex === interview.questions.length - 1 ? (
            <button
              onClick={() => navigate(`/interviewer/feedback/${id}`)}
              className="btn-primary"
            >
              Provide Feedback
            </button>
          ) : (
            <button
              onClick={() => setCurrentIndex(Math.min(interview.questions.length - 1, currentIndex + 1))}
              className="btn-primary flex items-center space-x-2"
            >
              <span>Next</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default InterviewReview;

