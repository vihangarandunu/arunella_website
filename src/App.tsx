import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { Home, ShoppingBag, Ticket, BarChart3, Image as ImageIcon, LayoutDashboard, Smartphone, LogIn, LogOut, GraduationCap, Heart } from 'lucide-react';
import { cn } from './lib/utils';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Public Website Views
import Landing from './views/public/Landing';
import Shop from './views/public/Shop';
import Events from './views/public/Events';
import StudentPortal from './views/public/StudentPortal';
import Gallery from './views/public/Gallery';
import Donate from './views/public/Donate';
import EventBooking from './views/public/EventBooking';
import EventSignIn from './views/public/EventSignIn';
import UserProfile from './views/public/UserProfile';

// Auth Views
import Login from './views/auth/Login';

// Admin Dashboard Views
import Dashboard from './views/admin/Dashboard';

// Teacher Views
import TeacherProfile from './views/teacher/TeacherProfile';

// Mobile App Views
import MobileApp from './views/mobile/MobileApp';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) {
  const { user, userData, loading } = useAuth();
  
  if (loading) {
    return <div className="flex-1 flex items-center justify-center">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (allowedRoles && (!userData || !allowedRoles.includes(userData.role))) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
        <div className="text-4xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
        <p className="text-gray-500 max-w-md">
          You do not have permission to view this page. {userData ? `Your current role is ${userData.role.toUpperCase()}.` : 'Your profile could not be found.'}
        </p>
      </div>
    );
  }
  
  return <>{children}</>;
}

function Navbar() {
  const { user, userData, signOut } = useAuth();
  const navigate = useNavigate();
  
  return (
    <nav className="bg-[#0D1B2A] text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F4A228] to-[#E05C1A] flex items-center justify-center text-lg shadow-lg shadow-[#F4A228]/20">
                ☀
              </div>
              <div>
                <div className="font-semibold text-[15px] tracking-wide">Arunella</div>
                <div className="text-[#F9C96B] text-[11px] font-medium font-sinhala">අරුණැල්ල</div>
              </div>
            </Link>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-2">
              <NavLink to="/" icon={<Home className="w-4 h-4" />}>Home</NavLink>
              <NavLink to="/shop" icon={<ShoppingBag className="w-4 h-4" />}>Shop</NavLink>
              <NavLink to="/events" icon={<Ticket className="w-4 h-4" />}>Events</NavLink>
              <NavLink to="/student-portal" icon={<BarChart3 className="w-4 h-4" />}>Reports</NavLink>
              <NavLink to="/gallery" icon={<ImageIcon className="w-4 h-4" />}>Gallery</NavLink>
              <NavLink to="/donate" icon={<Heart className="w-4 h-4" />}>Donate</NavLink>
              
              {/* Role-based navigation links */}
              {user && (
                <NavLink to="/profile" icon={<Ticket className="w-4 h-4" />}>My Profile</NavLink>
              )}
              {(userData?.role === 'teacher' || userData?.role === 'cic') && (
                <NavLink to="/teacher-profile" icon={<GraduationCap className="w-4 h-4" />}>My Profile</NavLink>
              )}
              {(userData?.role === 'admin' || userData?.role === 'cic') && (
                <NavLink to="/dashboard" icon={<LayoutDashboard className="w-4 h-4" />}>Admin</NavLink>
              )}
              {(userData?.role === 'admin' || userData?.role === 'cic' || userData?.role === 'teacher') && (
                <NavLink to="/mobile" icon={<Smartphone className="w-4 h-4" />}>Mobile App</NavLink>
              )}

              {/* Auth Button */}
              {user ? (
                <button 
                  onClick={() => {
                    signOut();
                    navigate('/');
                  }} 
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-400 hover:bg-white/10 transition-colors ml-2 border border-red-400/30"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              ) : (
                <Link 
                  to="/login"
                  className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold bg-white text-[#0D1B2A] hover:bg-gray-200 transition-colors ml-2"
                >
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
          <Navbar />
          <main className="flex-1 flex flex-col">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/:eventId/book" element={<EventBooking />} />
              <Route path="/student-portal" element={<StudentPortal />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/donate" element={<Donate />} />
              <Route path="/login" element={<Login />} />
              <Route path="/event-signin" element={<EventSignIn />} />
              
              {/* Public Protected Routes */}
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <UserProfile />
                  </ProtectedRoute>
                } 
              />
              
              {/* Protected Routes */}
              <Route 
                path="/teacher-profile" 
                element={
                  <ProtectedRoute allowedRoles={['teacher', 'cic']}>
                    <TeacherProfile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/dashboard/*" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'cic']}>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/mobile/*" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'cic', 'teacher']}>
                    <MobileApp />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

function NavLink({ to, children, icon }: { to: string; children: React.ReactNode; icon: React.ReactNode }) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
        "text-gray-300 hover:bg-white/10 hover:text-white"
      )}
    >
      {icon}
      {children}
    </Link>
  );
}

export default App;
