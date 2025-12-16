import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { FileText, Plus, Edit, Trash2, AlertCircle } from 'lucide-react';

interface Question {
  text: string;
  difficulty: string;
  category?: string;
}

interface Template {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  questions: Array<{ id: string; text: string; difficulty: string }>;
}

const TemplateManagement = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    difficulty: 'Medium',
    questions: [] as Question[],
  });
  const [currentQuestion, setCurrentQuestion] = useState({
    text: '',
    difficulty: 'Medium',
    category: '',
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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

  const handleAddQuestion = () => {
    if (currentQuestion.text.trim()) {
      setFormData({
        ...formData,
        questions: [...formData.questions, { ...currentQuestion }],
      });
      setCurrentQuestion({ text: '', difficulty: 'Medium', category: '' });
    }
  };

  const handleRemoveQuestion = (index: number) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (editingTemplate) {
        await api.patch(`/templates/${editingTemplate.id}`, formData);
        setMessage({ type: 'success', text: 'Template updated successfully' });
      } else {
        await api.post('/templates', formData);
        setMessage({ type: 'success', text: 'Template created successfully' });
      }
      setShowModal(false);
      setEditingTemplate(null);
      setFormData({
        title: '',
        description: '',
        category: '',
        difficulty: 'Medium',
        questions: [],
      });
      fetchTemplates();
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to save template',
      });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setFormData({
      title: template.title,
      description: template.description || '',
      category: template.category,
      difficulty: template.difficulty,
      questions: template.questions.map((q) => ({
        text: q.text,
        difficulty: q.difficulty,
        category: '',
      })),
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      await api.delete(`/templates/${id}`);
      setMessage({ type: 'success', text: 'Template deleted successfully' });
      fetchTemplates();
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to delete template',
      });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (loading && templates.length === 0) {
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
        className="mb-8 flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-bold mb-2">Template Management</h1>
          <p className="text-slate-600 dark:text-slate-400">Create and manage interview templates</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>New Template</span>
        </button>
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

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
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
              <span>{template.questions.length} questions</span>
              <span>{template.category}</span>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => handleEdit(template)}
                className="flex-1 btn-secondary flex items-center justify-center space-x-2"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDelete(template.id)}
                className="px-4 py-2 bg-red-500/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-bold mb-6">
              {editingTemplate ? 'Edit Template' : 'Create Template'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field min-h-[100px]"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Difficulty</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="input-field"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Questions</label>
                <div className="space-y-2 mb-4">
                  {formData.questions.map((q, index) => (
                    <div key={index} className="flex items-start space-x-2 p-3 bg-white/5 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{q.text}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{q.difficulty}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(index)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <textarea
                    value={currentQuestion.text}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, text: e.target.value })}
                    className="input-field min-h-[80px]"
                    placeholder="Question text..."
                  />
                  <div className="flex space-x-2">
                    <select
                      value={currentQuestion.difficulty}
                      onChange={(e) => setCurrentQuestion({ ...currentQuestion, difficulty: e.target.value })}
                      className="input-field flex-1"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddQuestion}
                      className="btn-secondary"
                    >
                      Add Question
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <button type="submit" disabled={loading} className="flex-1 btn-primary">
                  {loading ? 'Saving...' : editingTemplate ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTemplate(null);
                    setFormData({
                      title: '',
                      description: '',
                      category: '',
                      difficulty: 'Medium',
                      questions: [],
                    });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default TemplateManagement;

