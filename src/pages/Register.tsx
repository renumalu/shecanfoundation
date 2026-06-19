import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Mail, Lock, User as UserIcon, Loader2, ArrowRight } from 'lucide-react';

export default function Register({ 
  onNavigate, 
  addToast 
}: { 
  onNavigate: (page: string) => void;
  addToast: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!name || name.trim().length < 3) {
      errs.name = 'Full name must be at least 3 characters.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!password || password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      addToast('error', 'Please fix the registration form issues.');
      return;
    }

    setIsSubmitting(true);
    const result = await register(name, email, password, confirmPassword);

    if (result.success) {
      addToast('success', 'Account registered successfully! Welcome aboard.');
      onNavigate('home');
    } else {
      setErrors({ global: result.error || 'Unable to register.' });
      addToast('error', result.error || 'Registration failed.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 flex items-center justify-center px-6 min-h-[85vh]">
      <div className="max-w-md w-full space-y-6 relative z-10">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-white text-xl mx-auto shadow-md">
            SC
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-gray-900 dark:text-white">
            Portal Registration
          </h2>
          <p className="text-xs text-gray-400">
            Create an account to join the She Can Foundation digital circle.
          </p>
        </div>

        {/* Form panel */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl shadow-xl border-white/60 dark:border-slate-800">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {errors.global && (
              <p className="p-3 text-xs bg-rose-50 dark:bg-rose-950/35 text-rose-500 rounded-xl border border-rose-200/50 font-medium">
                {errors.global}
              </p>
            )}

            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-300">
                Full Name
              </label>
              <div className="relative">
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Renuka Nair"
                  className={`w-full p-3 pl-11 rounded-xl border ${
                    errors.name ? 'border-rose-500 ring-rose-200' : 'border-gray-200 dark:border-slate-700/80'
                  } bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all`}
                  required
                />
                <UserIcon className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
              {errors.name && <p className="text-[10px] font-semibold text-rose-500">{errors.name}</p>}
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-300">
                Email Address
              </label>
              <div className="relative">
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. name@example.com"
                  className={`w-full p-3 pl-11 rounded-xl border ${
                    errors.email ? 'border-rose-500' : 'border-gray-200 dark:border-slate-700/80'
                  } bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all`}
                  required
                />
                <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
              {errors.email && <p className="text-[10px] font-semibold text-rose-500">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-300">
                Password
              </label>
              <div className="relative">
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className={`w-full p-3 pl-11 rounded-xl border ${
                    errors.password ? 'border-rose-500' : 'border-gray-200 dark:border-slate-700/80'
                  } bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all`}
                  required
                />
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
              {errors.password && <p className="text-[10px] font-semibold text-rose-500">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-300">
                Confirm Password
              </label>
              <div className="relative">
                <input 
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Verify password"
                  className={`w-full p-3 pl-11 rounded-xl border ${
                    errors.confirmPassword ? 'border-rose-500' : 'border-gray-200 dark:border-slate-700/80'
                  } bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all`}
                  required
                />
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
              {errors.confirmPassword && <p className="text-[10px] font-semibold text-rose-500">{errors.confirmPassword}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-primary text-white font-bold rounded-xl text-sm tracking-wide shadow-lg hover:shadow-primary/30 flex items-center justify-center gap-2 cursor-pointer transform active:scale-95 transition-all disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Prompt Login */}
          <div className="mt-6 text-center text-xs text-gray-400">
            Already registered?{' '}
            <button 
              onClick={() => onNavigate('login')}
              className="text-secondary hover:underline font-bold cursor-pointer"
            >
              Log in here
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
