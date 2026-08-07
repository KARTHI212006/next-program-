import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/Layout';
import SkeletonLoader from './components/SkeletonLoader';
import ProtectedRoute from './components/ProtectedRoute';
import AIChatbot from './components/AIChatbot';
import DownloadManager from './components/DownloadManager';
import './styles/main.css';

// Lazy loaded page components for optimal bundle splitting
const Store = lazy(() => import('./pages/Store'));
const GameDetails = lazy(() => import('./pages/GameDetails'));
const Library = lazy(() => import('./pages/Library'));
const HotDeals = lazy(() => import('./pages/HotDeals'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const GameCompare = lazy(() => import('./pages/GameCompare'));
const Community = lazy(() => import('./pages/Community'));
const Friends = lazy(() => import('./pages/Friends'));
const LiveStreaming = lazy(() => import('./pages/LiveStreaming'));
const ProfileDashboard = lazy(() => import('./pages/ProfileDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <Suspense fallback={<SkeletonLoader />}>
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
    </Suspense>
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
