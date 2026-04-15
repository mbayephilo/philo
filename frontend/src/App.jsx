import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout/Layout';

import Login       from './pages/Login';
import Dashboard   from './pages/Dashboard';
import Forets      from './pages/Forets';
import Parcelles   from './pages/Parcelles';
import Essences    from './pages/Essences';
import Titres      from './pages/Titres';
import Operations  from './pages/Operations';
import Clients     from './pages/Clients';
import Contrats    from './pages/Contrats';
import Ventes      from './pages/Ventes';
import Finances    from './pages/Finances';
import Utilisateurs from './pages/Utilisateurs';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index              element={<Dashboard />} />
        <Route path="forets"      element={<Forets />} />
        <Route path="parcelles"   element={<Parcelles />} />
        <Route path="essences"    element={<Essences />} />
        <Route path="titres"      element={<Titres />} />
        <Route path="operations"  element={<Operations />} />
        <Route path="clients"     element={<Clients />} />
        <Route path="contrats"    element={<Contrats />} />
        <Route path="ventes"      element={<Ventes />} />
        <Route path="finances"    element={<Finances />} />
        <Route path="utilisateurs" element={<Utilisateurs />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
