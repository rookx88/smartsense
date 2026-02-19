import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/customer/Home';
import ItemSearch from './pages/customer/ItemSearch';
import ItemDetail from './pages/customer/ItemDetail';
import ReportForm from './pages/customer/ReportForm';
import MyReports from './pages/customer/MyReports';
import Rewards from './pages/customer/Rewards';
import AssociateQueue from './pages/associate/Queue';
import AssociateTaskDetail from './pages/associate/TaskDetail';
import AssociateInsights from './pages/associate/Insights';
import AdminDashboard from './pages/admin/Dashboard';
import Layout from './components/common/Layout';

function PrivateRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user } = useAuthStore();
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }
  
  return <>{children}</>;
}

function App() {
  const { loadUser } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/search" element={<Layout><ItemSearch /></Layout>} />
        <Route path="/items/:id" element={<Layout><ItemDetail /></Layout>} />
        <Route path="/report/:itemId" element={<Layout><ReportForm /></Layout>} />
        <Route path="/my-reports" element={<Layout><MyReports /></Layout>} />
        <Route path="/rewards" element={<Layout><Rewards /></Layout>} />
        
        <Route
          path="/associate/queue"
          element={
            <PrivateRoute allowedRoles={['associate', 'admin']}>
              <Layout><AssociateQueue /></Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/associate/task/:id"
          element={
            <PrivateRoute allowedRoles={['associate', 'admin']}>
              <Layout><AssociateTaskDetail /></Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/associate/insights"
          element={
            <PrivateRoute allowedRoles={['associate', 'admin']}>
              <Layout><AssociateInsights /></Layout>
            </PrivateRoute>
          }
        />
        
        <Route
          path="/admin"
          element={
            <PrivateRoute allowedRoles={['admin']}>
              <Layout><AdminDashboard /></Layout>
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;


