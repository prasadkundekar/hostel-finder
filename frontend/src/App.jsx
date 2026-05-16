import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import SearchResults from './pages/SearchResults';
import HostelDetails from './pages/HostelDetails';
import Booking from './pages/Booking';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import BookingHistory from './pages/BookingHistory';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;
  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;
  return user?.role === 'admin' ? children : <Navigate to="/dashboard" />;
};

const AppLayout = ({ children, hideNav, hideFooter }) => (
  <>
    {!hideNav && <Navbar />}
    {children}
    {!hideFooter && <Footer />}
  </>
);

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<AppLayout><Home /></AppLayout>} />
    <Route path="/login" element={<Login />} />
    <Route path="/signup" element={<Signup />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route path="/search" element={<AppLayout><SearchResults /></AppLayout>} />
    <Route path="/hostel/:id" element={<AppLayout><HostelDetails /></AppLayout>} />
    <Route path="/book/:id" element={<ProtectedRoute><AppLayout><Booking /></AppLayout></ProtectedRoute>} />
    <Route path="/dashboard" element={<ProtectedRoute><AppLayout hideFooter><Dashboard /></AppLayout></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><AppLayout hideFooter><Profile /></AppLayout></ProtectedRoute>} />
    <Route path="/favorites" element={<ProtectedRoute><AppLayout><Favorites /></AppLayout></ProtectedRoute>} />
    <Route path="/bookings" element={<ProtectedRoute><AppLayout hideFooter><BookingHistory /></AppLayout></ProtectedRoute>} />
    <Route path="/admin" element={<AdminRoute><AppLayout hideFooter><AdminDashboard /></AppLayout></AdminRoute>} />
    <Route path="/admin/*" element={<AdminRoute><AppLayout hideFooter><AdminDashboard /></AppLayout></AdminRoute>} />
    <Route path="*" element={<AppLayout><NotFound /></AppLayout>} />
  </Routes>
);

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <Router>
        <Toaster position="top-center" toastOptions={{
          duration: 3000,
          style: { background: '#1e293b', color: '#f1f5f9', borderRadius: '12px', padding: '12px 20px', fontSize: '14px' },
        }} />
        <AppRoutes />
      </Router>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
