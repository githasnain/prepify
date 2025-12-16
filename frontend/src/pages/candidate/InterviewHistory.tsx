import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { FileText, Calendar, TrendingUp } from 'lucide-react';

interface Interview {
  id: string;
  status: string;
  createdAt: string;
  completedAt?: string;
  template?: {
    title: string;
    category: string;
  };
  feedback?: {
    overallScore: number;
  };
}

const InterviewHistory = () => {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const response = await api.get('/interviews');
      setInterviews(response.data);
    } catch (error) {
      console.error('Failed to fetch interviews:', error);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-2">Interview History</h1>
        <p className="text-slate-600 dark:text-slate-400">View all your past interviews</p>
      </motion.div>

      {interviews.length === 0 ? (
        <div className="glass-card text-center py-12">
          <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400 mb-4">No interviews yet</p>
          <Link to="/candidate/start-interview" className="btn-primary">
            Start Your First Interview
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((interview) => (
            <motion.div
              key={interview.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card"
            >
              <Link
                to={`/candidate/interview/${interview.id}${interview.status === 'REVIEWED' ? '/summary' : ''}`}
                className="block"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <h3 className="text-xl font-semibold">
                        {interview.template?.title || 'Interview'}
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          interview.status === 'REVIEWED'
                            ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                            : interview.status === 'COMPLETED'
                            ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400'
                            : interview.status === 'IN_PROGRESS'
                            ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                            : 'bg-gray-500/20 text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {interview.status}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-400">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(interview.createdAt).toLocaleDateString()}</span>
                      </div>
                      {interview.template?.category && (
                        <span className="px-2 py-1 bg-white/10 dark:bg-white/5 rounded">
                          {interview.template.category}
                        </span>
                      )}
                    </div>
                  </div>
                  {interview.feedback && (
                    <div className="flex items-center space-x-2 ml-4">
                      <TrendingUp className="w-5 h-5 text-purple-500" />
                      <span className="text-2xl font-bold">
                        {interview.feedback.overallScore.toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InterviewHistory;

