import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { FileText, Clock, CheckCircle, TrendingUp } from 'lucide-react';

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

const CandidateDashboard = () => {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    averageScore: 0,
  });

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const response = await api.get('/interviews');
      const data = response.data;
      setInterviews(data);

      const completed = data.filter((i: Interview) => i.status === 'COMPLETED' || i.status === 'REVIEWED');
      const scores = completed
        .map((i: Interview) => i.feedback?.overallScore)
        .filter((s: number) => s !== undefined) as number[];
      const avgScore = scores.length > 0
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : 0;

      setStats({
        total: data.length,
        completed: completed.length,
        pending: data.filter((i: Interview) => i.status === 'IN_PROGRESS' || i.status === 'PENDING').length,
        averageScore: Math.round(avgScore * 10) / 10,
      });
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
        <h1 className="text-4xl font-bold mb-2">Candidate Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400">Track your interview progress</p>
      </motion.div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Total Interviews</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <FileText className="w-12 h-12 text-blue-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Completed</p>
              <p className="text-3xl font-bold">{stats.completed}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Pending</p>
              <p className="text-3xl font-bold">{stats.pending}</p>
            </div>
            <Clock className="w-12 h-12 text-yellow-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Average Score</p>
              <p className="text-3xl font-bold">{stats.averageScore || 'N/A'}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-500" />
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <Link
          to="/candidate/start-interview"
          className="btn-primary inline-flex items-center space-x-2"
        >
          <FileText className="w-5 h-5" />
          <span>Start New Interview</span>
        </Link>
      </div>

      {/* Recent Interviews */}
      <div className="glass-card">
        <h2 className="text-2xl font-bold mb-6">Recent Interviews</h2>
        {interviews.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400 mb-4">No interviews yet</p>
            <Link to="/candidate/start-interview" className="btn-primary">
              Start Your First Interview
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {interviews.slice(0, 5).map((interview) => (
              <Link
                key={interview.id}
                to={`/candidate/interview/${interview.id}${interview.status === 'REVIEWED' ? '/summary' : ''}`}
                className="block p-4 rounded-lg hover:bg-white/10 dark:hover:bg-white/5 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{interview.template?.title || 'Interview'}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {new Date(interview.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        interview.status === 'REVIEWED'
                          ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                          : interview.status === 'COMPLETED'
                          ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400'
                          : 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                      }`}
                    >
                      {interview.status}
                    </span>
                    {interview.feedback && (
                      <p className="text-sm mt-1">Score: {interview.feedback.overallScore.toFixed(1)}</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateDashboard;

