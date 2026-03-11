import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, Lock, AlertCircle, Loader2, GraduationCap, Users } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function EventSignIn() {
  const [activeTab, setActiveTab] = useState<'student' | 'public'>('student');
  const [isSignUp, setIsSignUp] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [regNo, setRegNo] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signInWithEmail, signUpWithEmail, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Try to grab the event ID they were looking at before they were redirected here
  const targetEventId = location.state?.eventId || '';

  useEffect(() => {
    if (user) {
      if (targetEventId) {
        navigate(`/events/${targetEventId}/book`);
      } else {
        navigate('/events');
      }
    }
  }, [user, navigate, targetEventId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) throw new Error('Name is required for sign up');
        
        if (activeTab === 'student') {
          if (!regNo.trim()) throw new Error('University Registration Number is required');
          const emailRegex = /^[a-zA-Z0-9._%+-]+@.+\.ac\.lk$/i;
          if (!emailRegex.test(email)) {
            throw new Error('University students must use a valid .ac.lk email address');
          }
        }
        
        const assignedRole = activeTab === 'student' ? 'public' : 'public';
        await signUpWithEmail(email, password, name, assignedRole, activeTab === 'student' ? regNo : '', '', mobileNumber);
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
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-gray-50 min-h-[calc(100vh-64px)] overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1/2 bg-[#0D1B2A]"></div>
      
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-gray-100 relative z-10 overflow-hidden">
        
        {/* Header Section */}
        <div className="bg-[#0D1B2A] text-white p-8 text-center px-12 pt-12 pb-10">
          <div className="w-16 h-16 mx-auto bg-[#F4A228] rounded-2xl flex items-center justify-center text-3xl shadow-lg mb-4 text-[#0D1B2A] font-bold">
            🎟️
          </div>
          <h2 className="text-3xl font-black font-serif text-white">Event Box Office</h2>
          <p className="text-gray-300 mt-2">Sign in to purchase event tickets and verify your student status for discounts.</p>
        </div>

        {/* Form Section */}
        <div className="p-8">
          
          {/* Dual UI Toggle */}
          <div className="flex bg-gray-100 p-1.5 rounded-2xl mb-8">
             <button
               onClick={() => { setActiveTab('student'); setError(''); }}
               className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                 activeTab === 'student' ? 'bg-white text-[#0D1B2A] shadow-sm' : 'text-gray-500 hover:text-gray-700'
               }`}
             >
               <GraduationCap className="w-5 h-5" /> Univ. Student
             </button>
             <button
               onClick={() => { setActiveTab('public'); setError(''); }}
               className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                 activeTab === 'public' ? 'bg-white text-[#0D1B2A] shadow-sm' : 'text-gray-500 hover:text-gray-700'
               }`}
             >
               <Users className="w-5 h-5" /> General Public
             </button>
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

                {activeTab === 'student' ? (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">University Registration Number</label>
                    <input
                      type="text"
                      value={regNo}
                      onChange={(e) => setRegNo(e.target.value)}
                      placeholder="e.g. E/20/322"
                      className="w-full px-4 py-3 bg-gray-50 text-blue-900 border border-blue-200 rounded-xl focus:ring-2 focus:ring-[#0D1B2A] focus:border-transparent outline-none transition-all font-mono"
                      required
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Mobile Number</label>
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="0712345678"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-[#0D1B2A] focus:border-transparent outline-none transition-all"
                    />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Email Address
                {activeTab === 'student' && isSignUp && (
                  <span className="text-[#F4A228] font-bold ml-2 text-xs">(Must be a .ac.lk email)</span>
                )}
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={activeTab === 'student' ? "you@eng.pdn.ac.lk" : "you@example.com"}
                  className={`w-full pl-12 pr-4 py-3 bg-gray-50 border ${activeTab === 'student' && isSignUp ? 'border-[#F4A228]/40' : 'border-gray-200'} rounded-xl text-gray-900 focus:ring-2 focus:ring-[#0D1B2A] outline-none transition-all`}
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
              className="w-full py-4 bg-[#0D1B2A] text-white rounded-xl font-bold shadow-lg hover:bg-[#1a2d45] transition-colors disabled:opacity-70 disabled:cursor-not-allowed mt-4 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isSignUp ? 'Create User Account' : 'Sign In')}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-500 border-t border-gray-100 pt-8">
            {isSignUp ? 'Already bought a ticket before?' : "First time buying an Arunella ticket?"}{' '}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="font-bold text-[#F4A228] hover:text-[#e0921f] transition-colors"
            >
              {isSignUp ? 'Sign In Here' : 'Create an Account'}
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
}
