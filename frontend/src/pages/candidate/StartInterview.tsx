import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { FileText, Clock, TrendingUp, CalendarDays } from 'lucide-react';

interface Template {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  questions: Array<{ id: string }>;
}

const StartInterview = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const navigate = useNavigate();

  const slots = [
    'Today • 6:00 PM',
    'Today • 8:00 PM',
    'Tomorrow • 10:00 AM',
    'Tomorrow • 3:00 PM',
  ];

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await api.get('/templates');
      setTemplates(response.data);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const startInterview = async () => {
    if (!selectedTemplateId || !selectedSlot) {
      alert('Please select an interview type and a time slot.');
      return;
    }

    setStarting(true);
    try {
      // For now we ignore the slot on the backend; it can be stored later via schema update.
      const response = await api.post('/interviews', { templateId: selectedTemplateId });
      navigate(`/candidate/interview/${response.data.id}`);
    } catch (error) {
      console.error('Failed to start interview:', error);
      alert('Failed to start interview');
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading templates...</div>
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
        <h1 className="text-4xl font-bold mb-2">Book a Mock Interview</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Choose an interview type and time slot to book your next practice session.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {templates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass-card"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs ${
                  template.difficulty === 'Easy'
                    ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                    : template.difficulty === 'Medium'
                    ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                    : 'bg-red-500/20 text-red-600 dark:text-red-400'
                }`}
              >
                {template.difficulty}
              </span>
            </div>

            <h3 className="text-xl font-semibold mb-2">{template.title}</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4 text-sm">
              {template.description}
            </p>

            <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400 mb-4">
              <div className="flex items-center space-x-1">
                <FileText className="w-4 h-4" />
                <span>{template.questions.length} questions</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{Math.ceil(template.questions.length * 3)} min</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedTemplateId(template.id)}
              className={`w-full btn-secondary ${selectedTemplateId === template.id ? 'ring-2 ring-blue-500' : ''}`}
            >
              {selectedTemplateId === template.id ? 'Selected' : 'Select Type'}
            </button>
          </motion.div>
        ))}
      </div>

      {templates.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">No templates available</p>
        </div>
      )}

      {/* Slot selection and confirmation */}
      {templates.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card mt-4 max-w-3xl mx-auto"
        >
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <CalendarDays className="w-5 h-5" />
            Select a Time Slot
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 mb-6">
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={`px-4 py-3 rounded-lg text-sm text-left transition-all duration-300 border ${
                  selectedSlot === slot
                    ? 'bg-blue-500/20 border-blue-500 text-blue-100'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-400">
              {selectedTemplateId && selectedSlot
                ? 'Ready to book your mock interview.'
                : 'Select an interview type and time slot to enable booking.'}
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={startInterview}
              disabled={starting || !selectedTemplateId || !selectedSlot}
              className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {starting ? 'Booking...' : 'Confirm & Start'}
              <TrendingUp className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default StartInterview;

