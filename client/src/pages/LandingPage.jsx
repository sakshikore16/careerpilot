import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCheckCircle, FiActivity, FiLayers, FiFileText, FiCompass, FiSearch } from 'react-icons/fi';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Logo from '../components/common/Logo';

const LandingPage = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: 'easeOut' } }
  };

  const features = [
    {
      icon: FiCheckCircle,
      title: 'Task Manager',
      desc: 'Organize placement prep tasks, category filters, deadlines, and tags.'
    },
    {
      icon: FiActivity,
      title: 'Placement Tracker',
      desc: 'Track jobs, locations, CTC packages, and interview round funnels.'
    },
    {
      icon: FiLayers,
      title: 'DSA Tracker',
      desc: 'Log solved problems by platform, difficulty, topic, and revision status.'
    },
    {
      icon: FiFileText,
      title: 'Resume Manager',
      desc: 'Maintain multiple resume versions with direct secure downloads.'
    },
    {
      icon: FiSearch,
      title: 'Global Search',
      desc: 'Command-K search across all tasks, projects, notes, and records.'
    },
    {
      icon: FiCompass,
      title: 'AI Utilities',
      desc: 'Run ATS resume analyses, AI roadmaps, and mock interviews.'
    }
  ];

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col selection:bg-brand-500 selection:text-white">
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-white/[0.04]">
        <Logo size="md" />

        <nav className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-medium text-dark-300 hover:text-white transition-colors duration-200">
            Sign In
          </Link>
          <Link to="/signup">
            <Button size="sm">Get Started</Button>
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col">
        <section className="max-w-5xl mx-auto px-6 py-20 md:py-28 text-center flex flex-col items-center">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-center gap-6"
          >
            {/* Tagline Badge */}
            <motion.span
              variants={itemVariants}
              className="px-3.5 py-1 text-xs font-semibold tracking-wider uppercase text-brand-400 bg-brand-500/10 border border-brand-500/20 rounded-full"
            >
              The Placement Operating System
            </motion.span>

            {/* Title */}
            <motion.h1
              variants={itemVariants}
              className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight max-w-4xl"
            >
              Supercharge your Placement Preparation with{' '}
              <span className="bg-gradient-to-r from-brand-400 via-brand-500 to-brand-600 bg-clip-text text-transparent">
                CareerPilot
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={itemVariants}
              className="text-lg text-dark-400 max-w-2xl font-light leading-relaxed"
            >
              Replace sheets, calendars, PDFs, and notes with one professional dashboard. Track applications, log DSA progression, build projects, and run AI interviews.
            </motion.p>

            {/* Call to Action Buttons */}
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 mt-4 w-full sm:w-auto">
              <Link to="/signup" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto" icon={FiArrowRight} iconPosition="right">
                  Create Free Account
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  View Demo Dashboard
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* Feature Grid */}
        <section className="max-w-7xl mx-auto px-6 py-16 w-full border-t border-white/[0.04]">
          <div className="text-center mb-16 flex flex-col items-center gap-3">
            <h2 className="text-3xl font-bold text-white tracking-tight">Everything you need, in one place</h2>
            <p className="text-dark-400 max-w-lg font-light text-sm">
              Consolidate your placement preparation workflow with custom modules tailored for modern engineering grads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Card key={idx} className="flex flex-col gap-4 border border-white/[0.03]">
                  <div className="w-10 h-10 rounded-lg bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-brand-400 text-xl">
                    <Icon />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-base font-semibold text-white">{feature.title}</h3>
                    <p className="text-sm text-dark-400 font-light leading-relaxed">{feature.desc}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between border-t border-white/[0.04] text-xs text-dark-500 font-light gap-4">
        <span>© {new Date().getFullYear()} CareerPilot. All rights reserved.</span>
        <div className="flex gap-6">
          <a href="#" className="hover:text-dark-300 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-dark-300 transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-dark-300 transition-colors">Documentation</a>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
