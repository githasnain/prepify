import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { User, FileText, CheckCircle, AlertCircle } from 'lucide-react';

interface Interview {
  id: string;
  status: string;
  createdAt: string;
  candidate: {
    name: string;
    email: string;
  };
  interviewer?: {
    id: string;
    name: string;
  };
  template?: {
    title: string;
  };
}

interface Interviewer {
  id: string;
  name: string;
  email: string;
}

const InterviewAssignment = () => {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [interviewsRes, interviewersRes] = await Promise.all([
        api.get('/interviews'),
        api.get('/users/interviewers'),
      ]);
      setInterviews(interviewsRes.data);
      setInterviewers(interviewersRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const assignInterviewer = async (interviewId: string, interviewerId: string) => {
    try {
      await api.patch(`/interviews/${interviewId}/assign`, { interviewerId });
      setMessage({ type: 'success', text: 'Interviewer assigned successfully' });
      fetchData();
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to assign interviewer',
      });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const unassignedInterviews = interviews.filter((i) => !i.interviewerId && i.status !== 'PENDING');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-2">Interview Assignment</h1>
        <p className="text-slate-600 dark:text-slate-400">Assign interviewers to completed interviews</p>
      </motion.div>

      {message && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
            message.type === 'success'
              ? 'bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400'
              : 'bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400'
          }`}
        >
          <AlertCircle className="w-5 h-5" />
          <span>{message.text}</span>
        </motion.div>
      )}

      {/* Unassigned Interviews */}
      <div className="glass-card mb-6">
        <h2 className="text-2xl font-bold mb-6">Unassigned Interviews</h2>
        {unassignedInterviews.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">All interviews are assigned</p>
          </div>
        ) : (
          <div className="space-y-4">
            {unassignedInterviews.map((interview) => (
              <div
                key={interview.id}
                className="p-4 rounded-lg bg-white/5 dark:bg-white/5 flex items-center justify-between"
              >
                <div className="flex-1">
                  <h3 className="font-semibold">{interview.template?.title || 'Interview'}</h3>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{interview.candidate.name}</span>
                    </div>
                    <span>{new Date(interview.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      assignInterviewer(interview.id, e.target.value);
                    }
                  }}
                  className="px-4 py-2 bg-white/10 dark:bg-white/5 border border-white/20 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Assign interviewer...</option>
                  {interviewers.map((interviewer) => (
                    <option key={interviewer.id} value={interviewer.id}>
                      {interviewer.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* All Interviews */}
      <div className="glass-card">
        <h2 className="text-2xl font-bold mb-6">All Interviews</h2>
        <div className="space-y-4">
          {interviews.map((interview) => (
            <div
              key={interview.id}
              className="p-4 rounded-lg bg-white/5 dark:bg-white/5 flex items-center justify-between"
            >
              <div className="flex-1">
                <h3 className="font-semibold">{interview.template?.title || 'Interview'}</h3>
                <div className="flex items-center space-x-4 mt-2 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex items-center space-x-1">
                    <User className="w-4 h-4" />
                    <span>{interview.candidate.name}</span>
                  </div>
                  {interview.interviewer && (
                    <div className="flex items-center space-x-1">
                      <FileText className="w-4 h-4" />
                      <span>Interviewer: {interview.interviewer.name}</span>
                    </div>
                  )}
                  <span>{new Date(interview.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs ${
                    interview.status === 'REVIEWED'
                      ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                      : interview.status === 'COMPLETED'
                      ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400'
                      : 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                  }`}
                >
                  {interview.status}
                </span>
                {!interview.interviewer && interview.status !== 'PENDING' && (
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        assignInterviewer(interview.id, e.target.value);
                      }
                    }}
                    className="px-4 py-2 bg-white/10 dark:bg-white/5 border border-white/20 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Assign...</option>
                    {interviewers.map((interviewer) => (
                      <option key={interviewer.id} value={interviewer.id}>
                        {interviewer.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InterviewAssignment;

