import React, { useState, useEffect } from 'react';
import { X, Loader2, Eye, EyeOff, Github } from 'lucide-react';
import { createSupabaseBrowserClient } from '../lib/supabase-browser';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    if (isOpen) {
      const savedEmail = localStorage.getItem('healthconnect_remember_email');
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isForgotPassword) {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
        setMessage('Check your email for the password reset link.');
      } else if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (rememberMe) {
          localStorage.setItem('healthconnect_remember_email', email);
        } else {
          localStorage.removeItem('healthconnect_remember_email');
        }
        onClose();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setMessage('Check your email for the confirmation link.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: 'google' | 'apple' | 'github') => {
    setLoading(true);
    setError(null);
    try {
      const options = provider === 'google' ? {
        queryParams: {
          prompt: 'select_account'
        },
        redirectTo: window.location.origin
      } : { redirectTo: window.location.origin };
      const { error } = await supabase.auth.signInWithOAuth({ provider, options });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || `Failed to sign in with ${provider}`);
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (isForgotPassword) {
      return (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-600">
            Enter your email address and we'll send you a link to reset your password.
          </p>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[#023246] dark:text-[#023246]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-white dark:bg-white text-[#023246] dark:text-[#023246] focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="you@example.com"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 py-2.5 rounded-lg bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 mt-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
            Send Verification Code
          </button>
          <button
            type="button"
            onClick={() => { setIsForgotPassword(false); setError(null); setMessage(null); }}
            className="w-full text-sm font-medium text-[#287094] dark:text-[#287094] hover:underline"
          >
            Back to Login
          </button>
        </form>
      );
    }

    return (
      <>
        <div className="flex gap-2 mb-6 p-1 bg-[#F6F6F6] dark:bg-white rounded-lg">
          <button
            onClick={() => { setIsLogin(true); setError(null); setMessage(null); }}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all duration-300 hover:scale-[1.02] ${isLogin ? 'bg-white dark:bg-[#F6F6F6] shadow-lg text-[#023246] dark:text-[#023246]' : 'text-slate-600 hover:text-[#023246] dark:hover:text-[#023246]'}`}
          >
            Login
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(null); setMessage(null); }}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all duration-300 hover:scale-[1.02] ${!isLogin ? 'bg-white dark:bg-[#F6F6F6] shadow-lg text-[#023246] dark:text-[#023246]' : 'text-slate-600 hover:text-[#023246] dark:hover:text-[#023246]'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[#023246] dark:text-[#023246]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-white dark:bg-white text-[#023246] dark:text-[#023246] focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="you@example.com"
            />
          </div>
          
          <div className="space-y-1.5 relative">
            <label className="text-sm font-medium text-[#023246] dark:text-[#023246]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 pr-10 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg bg-white dark:bg-white text-[#023246] dark:text-[#023246] focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-600 hover:text-[#023246] dark:hover:text-[#023246] transition-all duration-300 hover:scale-[1.02]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isLogin && (
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#D4D4CE] dark:border-zinc-700 text-[#287094] focus:ring-indigo-500"
                />
                <span className="text-slate-600 dark:text-slate-600">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => { setIsForgotPassword(true); setError(null); setMessage(null); }}
                className="font-medium text-[#287094] dark:text-[#287094] hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 py-2.5 rounded-lg bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 mt-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#D4D4CE] dark:border-[#D4D4CE] pt-6">
          <p className="text-sm text-center text-slate-600 dark:text-slate-600 mb-4">Or continue with</p>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleOAuthLogin('google')}
              className="flex justify-center items-center py-2.5 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6] transition-all duration-300 hover:scale-[1.02]"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            </button>
            <button
              onClick={() => handleOAuthLogin('apple')}
              className="flex justify-center items-center py-2.5 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6] transition-all duration-300 hover:scale-[1.02]"
            >
              <svg className="w-5 h-5 text-black dark:text-white" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.1 11.2c-.1-3 2.5-4.5 2.6-4.6-1.4-2-3.6-2.3-4.4-2.3-1.9-.2-3.7 1.1-4.7 1.1-1 0-2.5-1.1-4-1.1-1.7 0-3.3 1-4.2 2.5-1.8 3.2-1 7.9.8 10.5.9 1.3 1.9 2.7 3.3 2.7 1.3 0 1.9-.8 3.5-.8 1.6 0 2.1.8 3.5.8 1.4 0 2.3-1.3 3.2-2.6.9-1.3 1.3-2.6 1.3-2.6-.1 0-2.6-1-2.6-4.1zM14.9 6.2c.7-.9 1.2-2.1 1.1-3.3-1.1.1-2.4.7-3.2 1.6-.6.8-1.2 2-1 3.3 1.2.1 2.3-.6 3.1-1.6z"/>
              </svg>
            </button>
            <button
              onClick={() => handleOAuthLogin('github')}
              className="flex justify-center items-center py-2.5 border border-[#D4D4CE] dark:border-zinc-700 rounded-lg hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6] transition-all duration-300 hover:scale-[1.02]"
            >
              <Github className="w-5 h-5 text-[#023246] dark:text-[#023246]" />
            </button>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F6F6F6]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-white rounded-2xl shadow-xl w-full max-w-md border border-[#D4D4CE] dark:border-[#D4D4CE] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-[#D4D4CE] dark:border-[#D4D4CE]">
          <h2 className="text-lg font-semibold">
            {isForgotPassword ? 'Reset Password' : isLogin ? 'Sign In' : 'Register'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[#F6F6F6] dark:hover:bg-[#F6F6F6] text-slate-600 transition-all duration-300 hover:scale-[1.02]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/10 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-900/50">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 p-3 text-sm text-[#287094] bg-[#F6F6F6] dark:bg-[#287094]/10 dark:text-[#287094] rounded-lg border border-[#287094] dark:border-[#287094]/50">
              {message}
            </div>
          )}
          
          {renderContent()}
        </div>
      </div>
    </div>
  );
};
