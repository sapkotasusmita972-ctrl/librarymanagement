import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Loader2,
  Sparkles,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Login3DScene from '../components/3d/Login3DScene';
import Modal from '../components/Modal';

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: true,
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data) => {
    setAuthError('');
    setIsLoading(true);
    const result = await login(data.identifier, data.password, data.rememberMe);
    setIsLoading(false);

    if (!result.success) {
      setAuthError(result.error);
      showToast({
        type: 'error',
        title: 'Authentication Failed',
        message: 'Please check your credentials and try again.',
      });
      return;
    }

    showToast({
      type: 'success',
      title: 'Welcome Back!',
      message: 'Signed in to Athenaeum Admin Dashboard.',
    });
    navigate('/dashboard', { replace: true });
  };

  const fillDemo = () => {
    setValue('identifier', 'admin@library.com', { shouldValidate: true });
    setValue('password', 'Admin@123', { shouldValidate: true });
    setAuthError('');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F7FC] dark:bg-slate-950">
      {/* Left Side: Login Form */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 xl:px-24"
      >
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center text-white shadow-lg shadow-secondary/25">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-primary dark:text-white tracking-tight">
                Athenaeum LMS
              </h1>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Institutional Library Suite
              </p>
            </div>
          </div>

          <div className="mb-7">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Admin Sign In
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Access your library catalog, circulation desk, and real-time analytics.
            </p>
          </div>

          {/* Demo Credential Quick-Fill */}
          <div className="mb-6 p-3.5 rounded-2xl bg-secondary/5 dark:bg-secondary/10 border border-secondary/20 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-secondary dark:text-blue-400 block">
                Demo Admin Account
              </span>
              <span>admin@library.com • Admin@123</span>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-secondary text-white hover:bg-blue-700 transition-colors shrink-0"
            >
              Auto Fill
            </button>
          </div>

          {authError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-medium text-red-700 dark:text-red-300"
            >
              {authError}
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                Email or Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="admin@library.com"
                  {...register('identifier', {
                    required: 'Email or username is required',
                  })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary transition-all"
                />
              </div>
              {errors.identifier && (
                <p className="text-xs text-red-500 mt-1.5">{errors.identifier.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                  })}
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 mt-1.5">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  {...register('rememberMe')}
                  className="w-4 h-4 rounded border-slate-300 text-secondary focus:ring-secondary"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-semibold text-secondary hover:text-blue-700 dark:text-blue-400"
              >
                Forgot Password?
              </button>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-primary via-secondary to-accent text-white font-semibold text-sm shadow-lg shadow-secondary/25 hover:shadow-xl hover:shadow-secondary/30 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying Credentials...
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            Protected institutional portal • LocalStorage demo persistence active
          </p>
        </div>
      </motion.div>

      {/* Right Side: 3D Animated Library Illustration */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7 }}
        className="relative w-full lg:w-1/2 min-h-[380px] lg:min-h-screen bg-gradient-to-br from-[#14213D] via-[#223B82] to-[#5B21B6] overflow-hidden flex flex-col justify-between p-8 sm:p-12"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.35),transparent_55%)] pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-white">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Interactive 3D Workspace
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-blue-100/80">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Role-Protected Admin
          </span>
        </div>

        <div className="relative z-10 flex-1 min-h-[280px] lg:min-h-[420px]">
          <Login3DScene />
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-3">
          {[
            { label: 'Catalog Titles', value: '12,400+' },
            { label: 'Active Members', value: '3,850+' },
            { label: 'Circulation Sync', value: 'Real-Time' },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-white"
            >
              <p className="text-base sm:text-lg font-bold">{item.value}</p>
              <p className="text-[11px] text-blue-100/80 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Password Recovery"
        subtitle="Demo Institutional Admin Portal"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          For this demo environment, use the default administrator credentials below or update your
          password later in <strong>Settings &rarr; Security</strong>.
        </p>
        <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
          <p>
            <span className="text-slate-500">Email:</span>{' '}
            <strong className="text-slate-900 dark:text-white">admin@library.com</strong>
          </p>
          <p>
            <span className="text-slate-500">Password:</span>{' '}
            <strong className="text-slate-900 dark:text-white">Admin@123</strong>
          </p>
        </div>
        <div className="flex justify-end mt-5">
          <button
            onClick={() => {
              fillDemo();
              setForgotOpen(false);
            }}
            className="px-4 py-2 rounded-xl bg-secondary text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Use Demo Credentials
          </button>
        </div>
      </Modal>
    </div>
  );
}
