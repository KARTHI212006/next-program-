import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/Layout';
import Store from './pages/Store';
import Library from './pages/Library';
import GameDetails from './pages/GameDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import HotDeals from './pages/HotDeals';
import Wishlist from './pages/Wishlist';
import GameCompare from './pages/GameCompare';
import Community from './pages/Community';
import Friends from './pages/Friends';
import LiveStreaming from './pages/LiveStreaming';
import ProfileDashboard from './pages/ProfileDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AIChatbot from './components/AIChatbot';
import DownloadManager from './components/DownloadManager';
import ProtectedRoute from './components/ProtectedRoute';
import './styles/main.css';

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/" element={<Layout />}>
          <Route index element={<Store />} />
          <Route path="store" element={<Navigate to="/" replace />} />
          <Route path="game/:id" element={<GameDetails />} />
          <Route path="hot-deals" element={<HotDeals />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="compare" element={<GameCompare />} />
          <Route path="community" element={<Community />} />
          <Route path="friends" element={<Friends />} />
          <Route path="streams" element={<LiveStreaming />} />
          <Route path="profile" element={<ProfileDashboard />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route
            path="library"
            element={
              <ProtectedRoute>
                <Library />
              </ProtectedRoute>
            }
          />
          <Route path="contact" element={<div style={{ padding: '5rem', textAlign: 'center', color: 'white' }}><h2>NXT Support & Discord Online</h2></div>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AnimatedRoutes />
        <AIChatbot />
        <DownloadManager />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
