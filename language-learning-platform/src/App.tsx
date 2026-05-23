import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Courses from './pages/Courses';
import Practice from './pages/Practice';
import Progress from './pages/Progress';
import Community from './pages/Community';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import { useAppStore } from './stores/useAppStore';

function AppContent() {
  const { isLoggedIn } = useAppStore();
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="min-h-screen bg-gray-50">
      {!isAuthPage && <Navbar />}
      <Routes>
        <Route path="/" element={isLoggedIn ? <Home /> : <Navigate to="/login" />} />
        <Route path="/courses" element={isLoggedIn ? <Courses /> : <Navigate to="/login" />} />
        <Route path="/courses/:id" element={isLoggedIn ? <Courses /> : <Navigate to="/login" />} />
        <Route path="/practice/*" element={isLoggedIn ? <Practice /> : <Navigate to="/login" />} />
        <Route path="/progress" element={isLoggedIn ? <Progress /> : <Navigate to="/login" />} />
        <Route path="/community" element={isLoggedIn ? <Community /> : <Navigate to="/login" />} />
        <Route path="/profile" element={isLoggedIn ? <Profile /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
