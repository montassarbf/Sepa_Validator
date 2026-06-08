import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';

import Login from './Login';
import Register from './Register';
import Profile from './Profile';
import Stats from './Stats';
import Amount from './Amount';
import History from './History';
import Upload from './Upload';
import Settings from './Settings';
import Navbar from './Navbar';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '680240164341-q71jlpu3lmntf3foue1ghbaaol1573h6.apps.googleusercontent.com';
// Layout wrapper for authenticated pages
function PrivateLayout({ children }) {
  return (
    <div className="wrapper">
      <Navbar />
      <div id="content">
        {children}
      </div>
    </div>
  );
}

// Route guard
function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route
          path="/upload"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <Upload />
              </PrivateLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/history"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <History />
              </PrivateLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/stats"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <Stats />
              </PrivateLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/amount"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <Amount />
              </PrivateLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <Profile />
              </PrivateLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <Settings />
              </PrivateLayout>
            </PrivateRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
    </GoogleOAuthProvider>
  );
}
