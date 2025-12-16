import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { FileText, Clock, CheckCircle, User } from 'lucide-react';

interface Interview {
  id: string;
  status: string;
  createdAt: string;
  candidate: {
    name: string;
    email: string;
  };
  template?: {
    title: string;
  };
}

const InterviewerDashboard = () => {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    reviewed: 0,
  });

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const response = await api.get('/interviews');
      const data = response.data;
      setInterviews(data);

      setStats({
        total: data.length,
        pending: data.filter((i: Interview) => i.status === 'COMPLETED').length,
        reviewed: data.filter((i: Interview) => i.status === 'REVIEWED').length,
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

  const pendingInterviews = interviews.filter((i) => i.status === 'COMPLETED');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-2">Interviewer Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400">Review and provide feedback on interviews</p>
      </motion.div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Total Assigned</p>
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
              <p className="text-sm text-slate-600 dark:text-slate-400">Pending Review</p>
              <p className="text-3xl font-bold">{stats.pending}</p>
            </div>
            <Clock className="w-12 h-12 text-yellow-500" />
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
              <p className="text-sm text-slate-600 dark:text-slate-400">Reviewed</p>
              <p className="text-3xl font-bold">{stats.reviewed}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
        </motion.div>
      </div>

      {/* Pending Interviews */}
      <div className="glass-card">
        <h2 className="text-2xl font-bold mb-6">Interviews Pending Review</h2>
        {pendingInterviews.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">No interviews pending review</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingInterviews.map((interview) => (
              <Link
                key={interview.id}
                to={`/interviewer/review/${interview.id}`}
                className="block p-4 rounded-lg hover:bg-white/10 dark:hover:bg-white/5 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{interview.template?.title || 'Interview'}</h3>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-slate-600 dark:text-slate-400">
                      <div className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>{interview.candidate.name}</span>
                      </div>
                      <span>{new Date(interview.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-sm bg-yellow-500/20 text-yellow-600 dark:text-yellow-400">
                    Pending Review
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* All Interviews */}
      {interviews.length > pendingInterviews.length && (
        <div className="glass-card mt-6">
          <h2 className="text-2xl font-bold mb-6">All Interviews</h2>
          <div className="space-y-4">
            {interviews.map((interview) => (
              <Link
                key={interview.id}
                to={`/interviewer/review/${interview.id}`}
                className="block p-4 rounded-lg hover:bg-white/10 dark:hover:bg-white/5 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{interview.template?.title || 'Interview'}</h3>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-slate-600 dark:text-slate-400">
                      <div className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>{interview.candidate.name}</span>
                      </div>
                      <span>{new Date(interview.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      interview.status === 'REVIEWED'
                        ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                        : 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                    }`}
                  >
                    {interview.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewerDashboard;

