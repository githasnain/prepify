import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { CheckCircle, TrendingUp, MessageSquare, ArrowLeft } from 'lucide-react';

interface Feedback {
  communicationScore: number;
  technicalScore: number;
  confidenceScore: number;
  overallScore: number;
  comments: string;
  strengths: string[];
  improvements: string[];
}

interface Interview {
  id: string;
  status: string;
  createdAt: string;
  template?: {
    title: string;
  };
  feedback?: Feedback;
  questions: Array<{
    id: string;
    text: string;
    answer?: {
      answerText: string;
    };
  }>;
}

const InterviewSummary = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterview();
  }, [id]);

  const fetchInterview = async () => {
    try {
      const response = await api.get(`/interviews/${id}`);
      setInterview(response.data);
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
          <button onClick={() => navigate('/candidate/dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const feedback = interview.feedback;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button
          onClick={() => navigate('/candidate/dashboard')}
          className="mb-6 btn-secondary flex items-center space-x-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="glass-card mb-6 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Interview Completed!</h1>
          <p className="text-slate-600 dark:text-slate-400">
            {interview.template?.title || 'Interview'} - {new Date(interview.createdAt).toLocaleDateString()}
          </p>
        </div>

        {feedback ? (
          <>
            {/* Scores */}
            <div className="grid md:grid-cols-4 gap-4 mb-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card text-center"
              >
                <TrendingUp className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-sm text-slate-600 dark:text-slate-400">Overall Score</p>
                <p className="text-3xl font-bold">{feedback.overallScore.toFixed(1)}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="glass-card text-center"
              >
                <MessageSquare className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-slate-600 dark:text-slate-400">Communication</p>
                <p className="text-3xl font-bold">{feedback.communicationScore}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="glass-card text-center"
              >
                <CheckCircle className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <p className="text-sm text-slate-600 dark:text-slate-400">Technical</p>
                <p className="text-3xl font-bold">{feedback.technicalScore}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="glass-card text-center"
              >
                <TrendingUp className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <p className="text-sm text-slate-600 dark:text-slate-400">Confidence</p>
                <p className="text-3xl font-bold">{feedback.confidenceScore}</p>
              </motion.div>
            </div>

            {/* Feedback */}
            <div className="glass-card mb-6">
              <h2 className="text-2xl font-bold mb-4">Feedback</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6 whitespace-pre-wrap">
                {feedback.comments}
              </p>

              {feedback.strengths.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2 text-green-600 dark:text-green-400">
                    Strengths
                  </h3>
                  <ul className="list-disc list-inside space-y-1">
                    {feedback.strengths.map((strength, index) => (
                      <li key={index} className="text-slate-600 dark:text-slate-400">
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {feedback.improvements.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-yellow-600 dark:text-yellow-400">
                    Areas for Improvement
                  </h3>
                  <ul className="list-disc list-inside space-y-1">
                    {feedback.improvements.map((improvement, index) => (
                      <li key={index} className="text-slate-600 dark:text-slate-400">
                        {improvement}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="glass-card text-center">
            <p className="text-xl mb-4">Waiting for feedback...</p>
            <p className="text-slate-600 dark:text-slate-400">
              Your interview has been submitted. An interviewer will review it soon.
            </p>
          </div>
        )}

        {/* Answers Review */}
        <div className="glass-card">
          <h2 className="text-2xl font-bold mb-4">Your Answers</h2>
          <div className="space-y-6">
            {interview.questions.map((question, index) => (
              <div key={question.id}>
                <h3 className="font-semibold mb-2">
                  Question {index + 1}: {question.text}
                </h3>
                <div className="p-4 bg-white/5 dark:bg-white/5 rounded-lg">
                  <p className="text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                    {question.answer?.answerText || 'No answer provided'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default InterviewSummary;

