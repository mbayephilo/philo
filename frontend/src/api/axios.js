import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Injecter le token JWT automatiquement
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cogefor_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Gestion centralisée des erreurs
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cogefor_token');
      localStorage.removeItem('cogefor_user');
      window.location.href = '/login';
    } else if (err.response?.status === 403) {
      toast.error('Accès refusé : permissions insuffisantes');
    } else if (err.response?.status >= 500) {
      toast.error('Erreur serveur. Veuillez réessayer.');
    }
    return Promise.reject(err);
  }
);

export default api;
