import React, { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiAlertCircle } from 'react-icons/fi';
import { AuthContext } from '../../contexts/AuthContext';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import Logo from '../../components/common/Logo';

const LoginPage = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setErrorMsg('');
    setIsSubmitting(true);
    
    const result = await login(data.email, data.password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setErrorMsg(result.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-6 selection:bg-brand-500 selection:text-white">
      {/* Background radial glow effect */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-brand-600/10 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-[420px] glass-panel p-8 border border-white/[0.04] relative z-10"
      >
        <div className="flex flex-col items-center gap-2 mb-8 text-center">
          <Link to="/"><Logo size="md" /></Link>
          <h2 className="text-xl font-semibold text-white tracking-tight mt-4">Welcome back</h2>
          <p className="text-xs text-dark-500 font-light">
            Sign in to access your placement dashboard.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-lg flex items-center gap-2.5">
            <FiAlertCircle className="text-base shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <InputField
            label="Email Address"
            type="email"
            placeholder="you@college.edu"
            error={errors.email}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^\S+@\S+$/i,
                message: 'Invalid email format'
              }
            })}
          />

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center w-full">
              <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                Password
              </label>
              <a href="#" className="text-xs font-medium text-brand-400 hover:text-brand-300 transition-colors">
                Forgot password?
              </a>
            </div>
            <InputField
              type="password"
              placeholder="••••••••"
              error={errors.password}
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters'
                }
              })}
            />
          </div>

          <Button
            type="submit"
            className="w-full mt-2"
            isLoading={isSubmitting}
          >
            Sign In
          </Button>
        </form>

        <div className="mt-8 text-center text-xs text-dark-500 font-light">
          Don't have an account?{' '}
          <Link to="/signup" className="font-medium text-brand-400 hover:text-brand-300 transition-colors">
            Create account
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
