import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';

interface Interview {
  id: string;
  candidate: {
    name: string;
  };
  template?: {
    title: string;
  };
  feedback?: {
    communicationScore: number;
    technicalScore: number;
    confidenceScore: number;
    comments: string;
    strengths: string[];
    improvements: string[];
  };
}

const FeedbackSubmission = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [formData, setFormData] = useState({
    communicationScore: 5,
    technicalScore: 5,
    confidenceScore: 5,
    comments: '',
    strengths: [] as string[],
    improvements: [] as string[],
  });
  const [strengthInput, setStrengthInput] = useState('');
  const [improvementInput, setImprovementInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInterview();
  }, [id]);

  const fetchInterview = async () => {
    try {
      const response = await api.get(`/interviews/${id}`);
      setInterview(response.data);
      if (response.data.feedback) {
        setFormData({
          communicationScore: response.data.feedback.communicationScore,
          technicalScore: response.data.feedback.technicalScore,
          confidenceScore: response.data.feedback.confidenceScore,
          comments: response.data.feedback.comments,
          strengths: response.data.feedback.strengths || [],
          improvements: response.data.feedback.improvements || [],
        });
      }
    } catch (error) {
      console.error('Failed to fetch interview:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.type === 'number' ? parseInt(e.target.value) : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleAddStrength = () => {
    if (strengthInput.trim() && !formData.strengths.includes(strengthInput.trim())) {
      setFormData({
        ...formData,
        strengths: [...formData.strengths, strengthInput.trim()],
      });
      setStrengthInput('');
    }
  };

  const handleRemoveStrength = (strength: string) => {
    setFormData({
      ...formData,
      strengths: formData.strengths.filter((s) => s !== strength),
    });
  };

  const handleAddImprovement = () => {
    if (improvementInput.trim() && !formData.improvements.includes(improvementInput.trim())) {
      setFormData({
        ...formData,
        improvements: [...formData.improvements, improvementInput.trim()],
      });
      setImprovementInput('');
    }
  };

  const handleRemoveImprovement = (improvement: string) => {
    setFormData({
      ...formData,
      improvements: formData.improvements.filter((i) => i !== improvement),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/feedback', {
        interviewId: id,
        ...formData,
      });
      navigate('/interviewer/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  if (!interview) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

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

        <div className="glass-card mb-6">
          <h1 className="text-3xl font-bold mb-2">Submit Feedback</h1>
          <p className="text-slate-600 dark:text-slate-400">
            {interview.template?.title} - {interview.candidate.name}
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center space-x-2 text-red-600 dark:text-red-400"
          >
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Scores */}
          <div className="glass-card">
            <h2 className="text-2xl font-bold mb-6">Scores</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Communication Score: {formData.communicationScore}/10
                </label>
                <input
                  type="range"
                  name="communicationScore"
                  min="1"
                  max="10"
                  value={formData.communicationScore}
                  onChange={handleChange}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Technical Score: {formData.technicalScore}/10
                </label>
                <input
                  type="range"
                  name="technicalScore"
                  min="1"
                  max="10"
                  value={formData.technicalScore}
                  onChange={handleChange}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Confidence Score: {formData.confidenceScore}/10
                </label>
                <input
                  type="range"
                  name="confidenceScore"
                  min="1"
                  max="10"
                  value={formData.confidenceScore}
                  onChange={handleChange}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Comments */}
          <div className="glass-card">
            <h2 className="text-2xl font-bold mb-4">Comments</h2>
            <textarea
              name="comments"
              value={formData.comments}
              onChange={handleChange}
              className="input-field min-h-[200px]"
              placeholder="Provide detailed feedback..."
              required
            />
          </div>

          {/* Strengths */}
          <div className="glass-card">
            <h2 className="text-2xl font-bold mb-4">Strengths</h2>
            <div className="flex space-x-2 mb-4">
              <input
                type="text"
                value={strengthInput}
                onChange={(e) => setStrengthInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddStrength())}
                className="input-field flex-1"
                placeholder="Add a strength"
              />
              <button
                type="button"
                onClick={handleAddStrength}
                className="btn-secondary"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.strengths.map((strength) => (
                <span
                  key={strength}
                  className="px-3 py-1 bg-green-500/20 text-green-600 dark:text-green-400 rounded-full text-sm flex items-center space-x-2"
                >
                  <span>{strength}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveStrength(strength)}
                    className="hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Improvements */}
          <div className="glass-card">
            <h2 className="text-2xl font-bold mb-4">Areas for Improvement</h2>
            <div className="flex space-x-2 mb-4">
              <input
                type="text"
                value={improvementInput}
                onChange={(e) => setImprovementInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddImprovement())}
                className="input-field flex-1"
                placeholder="Add an improvement area"
              />
              <button
                type="button"
                onClick={handleAddImprovement}
                className="btn-secondary"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.improvements.map((improvement) => (
                <span
                  key={improvement}
                  className="px-3 py-1 bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 rounded-full text-sm flex items-center space-x-2"
                >
                  <span>{improvement}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveImprovement(improvement)}
                    className="hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary flex items-center justify-center space-x-2"
          >
            <Save className="w-5 h-5" />
            <span>{loading ? 'Submitting...' : 'Submit Feedback'}</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default FeedbackSubmission;

