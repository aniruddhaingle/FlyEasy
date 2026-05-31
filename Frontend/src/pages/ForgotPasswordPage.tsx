import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import api from '../utils/api';

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [resetLink, setResetLink] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    setError('');
    
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSuccess(true);
      if (data.token) {
        setResetLink(`http://localhost:5173/reset-password?token=${data.token}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <Navbar />
      
      <main className="max-w-md w-full mx-auto px-4 py-16 flex-grow flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-2xl w-full relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-teal-400 to-cyan-500" />
          
          <div className="mb-6">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Login
            </Link>
          </div>

          <h2 className="text-3xl font-black text-slate-900 mb-2">Forgot Password?</h2>
          <p className="text-slate-500 text-sm mb-6">Enter your registered email and we'll generate a secure password reset link for you.</p>

          {error && (
            <div className="mb-5 rounded-2xl bg-rose-50 border border-rose-100 p-4 text-xs font-bold text-rose-600 flex gap-2.5 items-center">
              <AlertCircle className="h-4.5 w-4.5 text-rose-500 flex-shrink-0" />
              {error}
            </div>
          )}

          {success ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-5 text-sm font-bold text-emerald-800 flex gap-3 items-start">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-black">Reset Link Generated!</p>
                  <p className="text-xs text-emerald-600 font-medium mt-1">We've generated a secure password reset token for your account.</p>
                </div>
              </div>

              {resetLink && (
                <div className="rounded-2xl bg-slate-950 p-4 font-mono text-xs text-teal-300 border border-slate-800">
                  <p className="font-bold text-[10px] text-slate-400 uppercase tracking-widest mb-2">Developer Reset Link</p>
                  <a href={resetLink} className="underline hover:text-teal-200 break-all">{resetLink}</a>
                  <p className="text-[9px] text-slate-500 mt-2 font-sans font-medium">Click the link above to proceed directly to the reset screen.</p>
                </div>
              )}

              <Link to="/login" className="block w-full text-center bg-teal-500 hover:bg-teal-600 text-white font-black py-3 px-4 rounded-xl transition-colors shadow-lg">
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-2xl border border-slate-200 pl-12 pr-4 py-3.5 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-500 hover:bg-teal-600 text-white font-black py-3.5 px-4 rounded-2xl transition-colors shadow-lg hover:shadow-xl disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Generate Reset Link'}
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ForgotPasswordPage;
