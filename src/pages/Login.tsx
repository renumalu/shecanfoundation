import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Mail, Lock, ShieldAlert, Loader2, ArrowRight } from 'lucide-react';

export default function Login({ 
  onNavigate, 
  addToast 
}: { 
  onNavigate: (page: string) => void;
  addToast: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setFormError('Please fill in both email and password.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    const result = await login(email, password);

    if (result.success) {
      addToast('success', 'Logged in successfully! Welcome back.');
      // Auto-refresh/redirect: let's route to admin or home depending on domain
      // We will handle redirect dynamically in the state router
      onNavigate('home');
    } else {
      setFormError(result.error || 'Authentication failed. Please verify credentials.');
      addToast('error', result.error || 'Identity verification failed.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 flex items-center justify-center px-6 min-h-[80vh]">
      <div className="max-w-md w-full space-y-6 relative z-10">
        
        {/* Logo and Greeting */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-white text-xl mx-auto shadow-md">
            SC
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-gray-900 dark:text-white">
            Portal Access
          </h2>
          <p className="text-xs text-gray-400">
            Secure sign-in for She Can Foundation staff and community users.
          </p>
        </div>

        {/* Credentials Sandbox Helper */}
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-905/30 border border-amber-200 dark:border-amber-800/40 text-xs text-amber-800 dark:text-amber-200 flex gap-3.5 items-start shadow-sm">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold font-display uppercase tracking-wider text-[10px]">Developer Sandbox Credentials</h4>
            <p className="leading-relaxed">
              Use the automatically seeded credentials to access the <strong>Admin Dashboard</strong>:
            </p>
            <div className="bg-white/40 dark:bg-amber-950/40 p-2 rounded-xl mt-1.5 font-mono space-y-0.5 select-all border border-amber-200/50">
              <p>Email: <strong className="text-gray-900 dark:text-amber-100">admin@shecanfoundation.org</strong></p>
              <p>Pass: <strong className="text-gray-900 dark:text-amber-100">Admin@123</strong></p>
            </div>
          </div>
        </div>

        {/* Sign In Box */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl shadow-xl border-white/60 dark:border-slate-800">
          <form onSubmit={handleSubmit} className="space-y-5">
            {formError && (
              <p className="p-3 text-xs bg-rose-50 dark:bg-rose-950/35 text-rose-500 rounded-xl border border-rose-200/50 font-medium">
                {formError}
              </p>
            )}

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
                  placeholder="admin@shecanfoundation.org"
                  className="w-full p-3 pl-11 rounded-xl border border-gray-200 dark:border-slate-700/80 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  required
                />
                <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10.5px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-300">
                  Password
                </label>
                <span className="text-[10px] text-primary hover:underline cursor-pointer">
                  Forgot Password?
                </span>
              </div>
              <div className="relative">
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-3 pl-11 rounded-xl border border-gray-200 dark:border-slate-700/80 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  required
                />
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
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
                  <span>Verifying Session...</span>
                </>
              ) : (
                <>
                  <span>Sign In To Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Prompt Register */}
          <div className="mt-6 text-center text-xs text-gray-400">
            Don't have a login account yet?{' '}
            <button 
              onClick={() => onNavigate('register')}
              className="text-secondary hover:underline font-bold cursor-pointer"
            >
              Register here
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
