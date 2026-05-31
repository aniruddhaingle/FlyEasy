import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import api from '../utils/api';

const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const performVerification = async () => {
      if (!token) {
        setError('Missing verification token. Please click a valid link from your email registration.');
        setLoading(false);
        return;
      }

      try {
        await api.post('/auth/verify-email', { token });
        setSuccess(true);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Email verification failed. The token may be invalid or expired.');
      } finally {
        setLoading(false);
      }
    };

    performVerification();
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <Navbar />

      <main className="max-w-md w-full mx-auto px-4 py-16 flex-grow flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-2xl w-full relative overflow-hidden text-center">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-teal-400 to-cyan-500" />

          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 mb-6 shadow-sm">
            <ShieldCheck className="h-8 w-8" />
          </div>

          <h2 className="text-3xl font-black text-slate-900 mb-2">Email Verification</h2>
          <p className="text-slate-500 text-sm mb-8">Confirming your account verification status with our security servers.</p>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-6">
              <Loader2 className="h-10 w-10 text-teal-500 animate-spin mb-4" />
              <p className="text-sm font-bold text-slate-600">Verifying secure token...</p>
            </div>
          ) : error ? (
            <div className="space-y-6">
              <div className="rounded-2xl bg-rose-50 border border-rose-100 p-5 text-sm font-bold text-rose-800 flex flex-col items-center">
                <AlertCircle className="h-10 w-10 text-rose-500 mb-3" />
                <p className="font-black text-base">Verification Failed</p>
                <p className="text-xs text-rose-600 font-medium mt-1">{error}</p>
              </div>

              <Link to="/login" className="block w-full text-center bg-teal-500 hover:bg-teal-600 text-white font-black py-3 px-4 rounded-xl transition-colors shadow-lg">
                Back to Login
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-5 text-sm font-bold text-emerald-800 flex flex-col items-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-3" />
                <p className="font-black text-base">Verification Successful!</p>
                <p className="text-xs text-emerald-600 font-medium mt-1">Thank you! Your email address has been successfully verified.</p>
              </div>

              <Link to="/login" className="block w-full text-center bg-teal-500 hover:bg-teal-600 text-white font-black py-3 px-4 rounded-xl transition-colors shadow-lg">
                Proceed to Login
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VerifyEmailPage;
