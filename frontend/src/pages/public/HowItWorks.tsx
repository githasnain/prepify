import { motion } from 'framer-motion';
import { UserPlus, FileText, MessageSquare, BarChart } from 'lucide-react';
import { Link } from 'react-router-dom';

const HowItWorks = () => {
  const steps = [
    {
      icon: UserPlus,
      title: '1. Create Account',
      description: 'Sign up as a candidate and complete your profile',
    },
    {
      icon: FileText,
      title: '2. Start Interview',
      description: 'Choose an interview template and begin answering questions',
    },
    {
      icon: MessageSquare,
      title: '3. Get Reviewed',
      description: 'An experienced interviewer reviews your answers',
    },
    {
      icon: BarChart,
      title: '4. View Feedback',
      description: 'Receive detailed feedback and track your progress',
    },
  ];

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            How It Works
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400">
            Simple steps to improve your interview skills
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card text-center"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{step.description}</p>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <Link to="/register" className="btn-primary inline-flex items-center space-x-2">
            <span>Get Started Now</span>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default HowItWorks;

