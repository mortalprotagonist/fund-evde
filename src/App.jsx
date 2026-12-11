import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Home } from './pages/Home';
import { Activity } from './pages/Activity';
import { ActivityInsights } from './pages/ActivityInsights';
import { People } from './pages/People';
import { Settings } from './pages/Settings';
import { Trash } from './pages/Trash';
import { Plan } from './pages/Plan';
import { AppShell } from './components/shell/AppShell';
import { PersonDetail } from './pages/PersonDetail';
import { Login } from './pages/Login';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Analytics } from '@vercel/analytics/react';
import { Toaster } from './components/Toaster';

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
            <Route path="/" element={<Home />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/activity/insights" element={<ActivityInsights />} />
            <Route path="/people" element={<People />} />
            <Route path="/person/:id" element={<PersonDetail />} />
            <Route path="/plan" element={<Plan />} />
            <Route path="/insights" element={<Navigate to="/activity" replace />} />
            <Route path="/trash" element={<Trash />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      <Toaster />
      <Analytics />
    </AuthProvider>
  );
}

export default App;
