
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Store from './pages/Store';
import Library from './pages/Library';
import GameDetails from './pages/GameDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import HotDeals from './pages/HotDeals';
import Wishlist from './pages/Wishlist';
import './styles/main.css';

import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/" element={<Layout />}>
            <Route index element={<Store />} />
            <Route path="store" element={<Navigate to="/" replace />} />
            <Route path="game/:id" element={<GameDetails />} />
            <Route path="hot-deals" element={<HotDeals />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route
              path="library"
              element={
                <ProtectedRoute>
                  <Library />
                </ProtectedRoute>
              }
            />
            <Route path="community" element={<div style={{ padding: '5rem', textAlign: 'center', color: 'white' }}><h2>Community Coming Soon</h2></div>} />
            <Route path="contact" element={<div style={{ padding: '5rem', textAlign: 'center', color: 'white' }}><h2>Support Coming Soon</h2></div>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
