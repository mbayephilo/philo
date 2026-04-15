import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cogefor_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (email, mot_de_passe) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, mot_de_passe });
      localStorage.setItem('cogefor_token', data.token);
      localStorage.setItem('cogefor_user',  JSON.stringify(data.user));
      setUser(data.user);
      toast.success(`Bienvenue ${data.user.prenom} !`);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Connexion échouée');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cogefor_token');
    localStorage.removeItem('cogefor_user');
    setUser(null);
    toast.success('Déconnexion réussie');
  }, []);

  const hasRole = useCallback((...roles) => roles.includes(user?.role), [user]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
