import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';
import { ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';

interface Question {
  id: string;
  text: string;
  difficulty: string;
  order: number;
  answer?: {
    answerText: string;
  };
}

const InterviewSession = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, [id]);

  const fetchQuestions = async () => {
    try {
      const response = await api.get(`/questions/interview/${id}`);
      const questionsData = response.data;
      setQuestions(questionsData.sort((a: Question, b: Question) => a.order - b.order));
      
      // Load existing answers
      const existingAnswers: Record<string, string> = {};
      questionsData.forEach((q: Question) => {
        if (q.answer) {
          existingAnswers[q.id] = q.answer.answerText;
        }
      });
      setAnswers(existingAnswers);
    } catch (error) {
      console.error('Failed to fetch questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const saveAnswer = async (questionId: string, answerText: string) => {
    try {
      await api.post('/answers', { questionId, answerText });
    } catch (error) {
      console.error('Failed to save answer:', error);
    }
  };

  const handleNext = () => {
    const currentQuestion = questions[currentIndex];
    if (currentQuestion && answers[currentQuestion.id]) {
      saveAnswer(currentQuestion.id, answers[currentQuestion.id]);
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    const currentQuestion = questions[currentIndex];
    if (currentQuestion && answers[currentQuestion.id]) {
      saveAnswer(currentQuestion.id, answers[currentQuestion.id]);
    }
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleComplete = async () => {
    setSubmitting(true);
    try {
      // Save current answer
      const currentQuestion = questions[currentIndex];
      if (currentQuestion && answers[currentQuestion.id]) {
        await saveAnswer(currentQuestion.id, answers[currentQuestion.id]);
      }

      // Save all answers
      for (const [questionId, answerText] of Object.entries(answers)) {
        if (answerText) {
          await saveAnswer(questionId, answerText);
        }
      }

      // Complete interview
      await api.patch(`/interviews/${id}/complete`);
      navigate(`/candidate/interview/${id}/summary`);
    } catch (error) {
      console.error('Failed to complete interview:', error);
      alert('Failed to complete interview');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading interview...</div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="glass-card text-center">
          <p className="text-xl mb-4">No questions found</p>
          <button onClick={() => navigate('/candidate/dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).filter((qId) => answers[qId]?.trim()).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-600 dark:text-slate-400">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {answeredCount} answered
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

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="glass-card mb-6"
        >
          <div className="flex items-center justify-between mb-4">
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

          <h2 className="text-2xl font-semibold mb-6">{currentQuestion.text}</h2>

          <textarea
            value={answers[currentQuestion.id] || ''}
            onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
            placeholder="Type your answer here..."
            className="w-full min-h-[200px] px-4 py-3 bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 resize-none"
          />
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="btn-secondary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Previous</span>
        </button>

        {currentIndex === questions.length - 1 ? (
          <button
            onClick={handleComplete}
            disabled={submitting}
            className="btn-primary flex items-center space-x-2"
          >
            <CheckCircle className="w-5 h-5" />
            <span>{submitting ? 'Submitting...' : 'Complete Interview'}</span>
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="btn-primary flex items-center space-x-2"
          >
            <span>Next</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default InterviewSession;

