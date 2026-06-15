import React, { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiAlertCircle } from 'react-icons/fi';
import { AuthContext } from '../../contexts/AuthContext';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import Logo from '../../components/common/Logo';

const SignupPage = () => {
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const passwordValue = watch('password');

  const onSubmit = async (data) => {
    setErrorMsg('');
    setIsSubmitting(true);
    
    const result = await signup(data.name, data.email, data.password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setErrorMsg(result.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-6 selection:bg-brand-500 selection:text-white">
      {/* Background radial glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-brand-600/10 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-[440px] glass-panel p-8 border border-white/[0.04] relative z-10"
      >
        <div className="flex flex-col items-center gap-2 mb-8 text-center">
          <Link to="/"><Logo size="md" /></Link>
          <h2 className="text-xl font-semibold text-white tracking-tight mt-4">Create your account</h2>
          <p className="text-xs text-dark-500 font-light">
            Start building your placement portfolio today.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-lg flex items-center gap-2.5">
            <FiAlertCircle className="text-base shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <InputField
            label="Full Name"
            type="text"
            placeholder="John Doe"
            error={errors.name}
            {...register('name', {
              required: 'Full Name is required',
              minLength: {
                value: 2,
                message: 'Name must be at least 2 characters'
              }
            })}
          />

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

          <InputField
            label="Password"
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

          <InputField
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            error={errors.confirmPassword}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (val) => val === passwordValue || 'Passwords do not match'
            })}
          />

          <Button
            type="submit"
            className="w-full mt-2"
            isLoading={isSubmitting}
          >
            Create Account
          </Button>
        </form>

        <div className="mt-8 text-center text-xs text-dark-500 font-light">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-400 hover:text-brand-300 transition-colors">
            Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default SignupPage;
