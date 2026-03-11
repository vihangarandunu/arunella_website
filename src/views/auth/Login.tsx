import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabase';

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [role, setRole] = useState<'teacher' | 'cic' | 'public'>('teacher');
  const [regNo, setRegNo] = useState('');
  const [centerId, setCenterId] = useState('');
  const [centers, setCenters] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingCenters, setFetchingCenters] = useState(false);

  const { signInWithEmail, signUpWithEmail, user, userData } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isSignUp && role === 'cic' && centers.length === 0) {
      const fetchCenters = async () => {
        setFetchingCenters(true);
        try {
          const { data, error } = await supabase.from('centers').select('*');
          if (error) throw error;

          setCenters(data || []);
          if (data && data.length > 0) {
            setCenterId(data[0].id);
          }
        } catch (err) {
          console.error("Error fetching centers:", err);
        } finally {
          setFetchingCenters(false);
        }
      };
      fetchCenters();
    }
  }, [isSignUp, role, centers.length]);

  useEffect(() => {
    if (user && userData) {
      if (userData.role === 'admin' || userData.role === 'cic') {
        navigate('/dashboard');
      } else if (userData.role === 'teacher') {
        navigate('/teacher-profile');
      } else {
        navigate('/');
      }
    }
  }, [user, userData, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) {
          throw new Error('Name is required for sign up');
        }
        if (role === 'teacher' || role === 'cic') {
          const emailRegex = /^e\d{5}@eng\.pdn\.ac\.lk$/i;
          if (!emailRegex.test(email)) {
            throw new Error(`${role === 'teacher' ? 'Teachers' : 'CICs'} must use a valid university email (e.g. e20322@eng.pdn.ac.lk)`);
          }
        }
        if (role === 'cic' && !centerId) {
          throw new Error('Please select a center');
        }
        if (role === 'cic' && !mobileNumber.trim()) {
          throw new Error('Mobile Number is required for CICs');
        }
        await signUpWithEmail(email, password, name, role, regNo, centerId, mobileNumber);
      } else {
        await signInWithEmail(email, password);
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      const message = err.message || 'An error occurred';
      if (message.includes('Invalid login credentials')) {
        setError('Invalid email or password');
      } else if (message.includes('User already registered')) {
        setError('An account with this email already exists');
      } else if (message.includes('Password should be at least 6 characters')) {
        setError('Password should be at least 6 characters');
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-[#F4A228] to-[#E05C1A] rounded-2xl flex items-center justify-center text-3xl shadow-lg shadow-[#F4A228]/20 mb-4">
            ☀
          </div>
          <h2 className="text-3xl font-black font-serif text-gray-900">
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className="text-gray-500 mt-2">
            {isSignUp ? 'Join the Arunella platform' : 'Sign in to access your dashboard'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-600 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {isSignUp && (
            <>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">I am a...</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`py-2.5 rounded-xl border text-sm font-bold transition-colors ${role === 'teacher' ? 'bg-[#0D1B2A] text-white border-[#0D1B2A]' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                  >
                    Teacher
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('cic')}
                    className={`py-2.5 rounded-xl border text-sm font-bold transition-colors ${role === 'cic' ? 'bg-[#0D1B2A] text-white border-[#0D1B2A]' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                  >
                    CIC
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-[#0D1B2A] focus:border-transparent outline-none transition-all"
                  required
                />
              </div>

              {role === 'cic' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Mobile Number</label>
                  <input
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="0712345678"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-[#0D1B2A] focus:border-transparent outline-none transition-all"
                    required
                  />
                </div>
              )}



              {role === 'cic' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Assigned Center</label>
                  {fetchingCenters ? (
                    <div className="flex items-center gap-2 text-sm text-gray-500 py-3">
                      <Loader2 className="w-4 h-4 animate-spin" /> Loading centers...
                    </div>
                  ) : (
                    <select
                      value={centerId}
                      onChange={(e) => setCenterId(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-[#0D1B2A] focus:border-transparent outline-none transition-all"
                      required
                    >
                      <option value="" disabled>Select a center</option>
                      {centers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.location})</option>
                      ))}
                    </select>
                  )}
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Email Address
              {(role === 'teacher' || role === 'cic') && isSignUp && (
                <span className="text-gray-400 font-normal ml-2 text-xs">(Use your University Email)</span>
              )}
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-[#0D1B2A] focus:border-transparent outline-none transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-[#0D1B2A] focus:border-transparent outline-none transition-all"
                required
                minLength={6}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#0D1B2A] text-white rounded-xl font-bold shadow-lg hover:bg-[#1a2d45] transition-colors disabled:opacity-70 disabled:cursor-not-allowed mt-2"
          >
            {loading ? 'Please wait...' : (isSignUp ? 'Sign Up' : 'Sign In')}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-500">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="font-bold text-[#1A6FA8] hover:underline"
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
      </div>
    </div>
  );
}
