import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { Users, FileText, CheckCircle, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalInterviews: 0,
    completedInterviews: 0,
    pendingInterviews: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersRes, interviewsRes] = await Promise.all([
        api.get('/users'),
        api.get('/interviews'),
      ]);

      const interviews = interviewsRes.data;
      setStats({
        totalUsers: usersRes.data.length,
        totalInterviews: interviews.length,
        completedInterviews: interviews.filter((i: any) => i.status === 'REVIEWED').length,
        pendingInterviews: interviews.filter((i: any) => i.status === 'COMPLETED').length,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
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
        <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400">Overview of the platform</p>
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
              <p className="text-sm text-slate-600 dark:text-slate-400">Total Users</p>
              <p className="text-3xl font-bold">{stats.totalUsers}</p>
            </div>
            <Users className="w-12 h-12 text-blue-500" />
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
              <p className="text-sm text-slate-600 dark:text-slate-400">Total Interviews</p>
              <p className="text-3xl font-bold">{stats.totalInterviews}</p>
            </div>
            <FileText className="w-12 h-12 text-purple-500" />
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
              <p className="text-sm text-slate-600 dark:text-slate-400">Completed</p>
              <p className="text-3xl font-bold">{stats.completedInterviews}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500" />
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
              <p className="text-sm text-slate-600 dark:text-slate-400">Pending Review</p>
              <p className="text-3xl font-bold">{stats.pendingInterviews}</p>
            </div>
            <Clock className="w-12 h-12 text-yellow-500" />
          </div>
        </motion.div>
      </div>

      {/* Quick Links */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.a
          href="/admin/users"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card hover:scale-105 transition-transform"
        >
          <Users className="w-8 h-8 text-blue-500 mb-4" />
          <h3 className="text-xl font-semibold mb-2">Manage Users</h3>
          <p className="text-slate-600 dark:text-slate-400">
            View and manage all users, assign roles
          </p>
        </motion.a>

        <motion.a
          href="/admin/templates"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card hover:scale-105 transition-transform"
        >
          <FileText className="w-8 h-8 text-purple-500 mb-4" />
          <h3 className="text-xl font-semibold mb-2">Manage Templates</h3>
          <p className="text-slate-600 dark:text-slate-400">
            Create and edit interview templates
          </p>
        </motion.a>

        <motion.a
          href="/admin/assignments"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card hover:scale-105 transition-transform"
        >
          <CheckCircle className="w-8 h-8 text-green-500 mb-4" />
          <h3 className="text-xl font-semibold mb-2">Assign Interviews</h3>
          <p className="text-slate-600 dark:text-slate-400">
            Assign interviewers to interviews
          </p>
        </motion.a>
      </div>
    </div>
  );
};

export default AdminDashboard;

